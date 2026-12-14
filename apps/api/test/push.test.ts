import { afterEach, expect, test, vi } from "vitest";
import { db, writeFamily } from "../src/db";
import { pushTokens, rooms } from "../src/db/schema";
import { addMember } from "../src/members";
import { call, createFamily, signIn } from "./support";

const EXPO_PUSH = "https://exp.host/--/api/v2/push/send";

afterEach(() => vi.restoreAllMocks());

async function familyWithMessage(phone: string) {
  const laras = await signIn(phone);
  const { familyId, memberId } = await createFamily(laras);
  const roomId = crypto.randomUUID();

  await writeFamily(familyId, (version) => [
    db.insert(rooms).values({ id: roomId, familyId, name: "family", color: 0, version }),
  ]);

  const messageId = crypto.randomUUID();
  await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie: laras.cookie,
    body: JSON.stringify({ id: messageId, body: "Tolong pesan kue" }),
  });
  const sari = await addMember(familyId, { name: "Sari", display: "standard", noApp: false });

  await db.insert(pushTokens).values({ token: `ExponentPushToken[${phone}]`, familyId, memberId: sari });

  return { cookie: laras.cookie, familyId, memberId, messageId, sari };
}

const createTask = (cookie: string, familyId: string, body: Record<string, unknown>) =>
  call(`/api/f/${familyId}/tasks`, {
    method: "POST",
    cookie,
    body: JSON.stringify({ id: crypto.randomUUID(), title: "Pesan kue", dueOn: "2026-12-19", ...body }),
  });

const expoCalls = (spy: ReturnType<typeof vi.spyOn>) =>
  (spy.mock.calls as [string, RequestInit][]).filter(([url]) => url === EXPO_PUSH);

test("given a push token, PUT stores it and a malformed token answers 400", async () => {
  const laras = await signIn("+62812000001001");
  const { familyId } = await createFamily(laras);

  const ok = await call(`/api/f/${familyId}/push-token`, {
    method: "PUT",
    cookie: laras.cookie,
    body: JSON.stringify({ token: "ExponentPushToken[abc]" }),
  });
  const bad = await call(`/api/f/${familyId}/push-token`, {
    method: "PUT",
    cookie: laras.cookie,
    body: JSON.stringify({ token: "abc" }),
  });

  expect(ok.status).toBe(204);
  expect(bad.status).toBe(400);
});

test("given a new task with app notifications on, the assignee's phone gets one Expo push", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
  const f = await familyWithMessage("+62812000001002");

  const res = await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.sari, notify: true });

  expect(res.status).toBe(201);
  await vi.waitFor(() => expect(expoCalls(spy)).toHaveLength(1));
  const [message] = JSON.parse(String(expoCalls(spy)[0][1].body)) as { to: string; title: string; body: string }[];
  expect(message).toMatchObject({
    to: "ExponentPushToken[+62812000001002]",
    title: "Laras memberi Anda tugas",
    body: "Pesan kue",
    data: { url: "/today" },
  });
});

test("given notifications off, or a task for myself, no push is sent", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
  const f = await familyWithMessage("+62812000001003");

  await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.sari, notify: false });
  await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.memberId, notify: true });
  await new Promise((resolve) => setTimeout(resolve, 100));

  expect(expoCalls(spy)).toHaveLength(0);
});
