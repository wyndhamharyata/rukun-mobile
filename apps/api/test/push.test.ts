import { eq } from "drizzle-orm";
import { afterEach, expect, test, vi } from "vitest";
import { db } from "../src/db";
import { pushTokens } from "../src/db/schema";
import { toDueLabel } from "../src/push";
import { call, createFamily, createRoom, joinFamily, signIn } from "./support";

const EXPO_PUSH = "https://exp.host/--/api/v2/push/send";
// Longer than the queue's one-second batch window, so a push that should not exist would have arrived.
const settleMs = 1500;

type Ticket = { status: string; message?: string; details?: { error?: string } };

afterEach(() => vi.restoreAllMocks());

const readToken = async (token: string) => (await db.select().from(pushTokens).where(eq(pushTokens.token, token)))[0];

// The queue outlives a test, so a call counts only when it carries this test's token.
const readExpoCalls = (spy: { mock: { calls: [input: RequestInfo | URL, init?: RequestInit][] } }, token: string) =>
  spy.mock.calls.filter(([url, init]) => url === EXPO_PUSH && String(init?.body).includes(token));

const expoAnswers = (status = 200) => new Response(JSON.stringify({ data: [] }), { status });

const createTask = (cookie: string, familyId: string, body: Record<string, unknown>) =>
  call(`/api/f/${familyId}/tasks`, {
    method: "POST",
    cookie,
    body: JSON.stringify({ id: crypto.randomUUID(), title: "Pesan kue", dueOn: "2027-03-06", ...body }),
  });

async function createFamilyWithMessage(adminPhone: string, sariPhone: string) {
  const laras = await signIn(adminPhone);
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const messageId = crypto.randomUUID();

  await call(`/api/f/${family.familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie: laras.cookie,
    body: JSON.stringify({ id: messageId, body: "Tolong pesan kue" }),
  });
  const sari = await joinFamily(laras, family, sariPhone, "Sari");
  const myToken = `ExponentPushToken[${adminPhone}]`;
  const sariToken = `ExponentPushToken[${sariPhone}]`;

  await call(`/api/f/${family.familyId}/push-token`, {
    method: "PUT",
    cookie: laras.cookie,
    body: JSON.stringify({ token: myToken }),
  });
  await call(`/api/f/${family.familyId}/push-token`, {
    method: "PUT",
    cookie: sari.cookie,
    body: JSON.stringify({ token: sariToken }),
  });

  return {
    cookie: laras.cookie,
    familyId: family.familyId,
    memberId: family.memberId,
    messageId,
    sari: sari.memberId,
    myToken,
    sariToken,
  };
}

test("given a push token, PUT answers 204 and D1 stores the row", async () => {
  const laras = await signIn("+62812000001109");
  const { familyId, memberId } = await createFamily(laras);
  const token = "ExponentPushToken[abc]";

  const res = await call(`/api/f/${familyId}/push-token`, {
    method: "PUT",
    cookie: laras.cookie,
    body: JSON.stringify({ token }),
  });

  expect(res.status).toBe(204);
  expect(await readToken(token)).toMatchObject({ token, memberId });
});

test("given a malformed token, PUT answers 400", async () => {
  const laras = await signIn("+62812000001110");
  const { familyId } = await createFamily(laras);

  const res = await call(`/api/f/${familyId}/push-token`, {
    method: "PUT",
    cookie: laras.cookie,
    body: JSON.stringify({ token: "abc" }),
  });

  expect(res.status).toBe(400);
});

test("given no session, PUT answers 401", async () => {
  const laras = await signIn("+62812000001111");
  const { familyId } = await createFamily(laras);

  const res = await call(`/api/f/${familyId}/push-token`, {
    method: "PUT",
    body: JSON.stringify({ token: "ExponentPushToken[abc]" }),
  });

  expect(res.status).toBe(401);
});

test("given another family's id, PUT answers 404", async () => {
  const laras = await signIn("+62812000001112");
  await createFamily(laras);
  const budi = await signIn("+62812000001113");
  const { familyId: otherFamily } = await createFamily(budi, "Budi");

  const res = await call(`/api/f/${otherFamily}/push-token`, {
    method: "PUT",
    cookie: laras.cookie,
    body: JSON.stringify({ token: "ExponentPushToken[abc]" }),
  });

  expect(res.status).toBe(404);
});

test("given my token, DELETE answers 204 and D1 drops the row", async () => {
  const laras = await signIn("+62812000001114");
  const { familyId } = await createFamily(laras);
  const token = "ExponentPushToken[abc]";

  await call(`/api/f/${familyId}/push-token`, { method: "PUT", cookie: laras.cookie, body: JSON.stringify({ token }) });
  const res = await call(`/api/f/${familyId}/push-token`, {
    method: "DELETE",
    cookie: laras.cookie,
    body: JSON.stringify({ token }),
  });

  expect(res.status).toBe(204);
  expect(await readToken(token)).toBeUndefined();
});

test("given a malformed token, DELETE answers 400", async () => {
  const laras = await signIn("+62812000001115");
  const { familyId } = await createFamily(laras);

  const res = await call(`/api/f/${familyId}/push-token`, {
    method: "DELETE",
    cookie: laras.cookie,
    body: JSON.stringify({ token: "abc" }),
  });

  expect(res.status).toBe(400);
});

test("given no session, DELETE answers 401", async () => {
  const laras = await signIn("+62812000001116");
  const { familyId } = await createFamily(laras);

  const res = await call(`/api/f/${familyId}/push-token`, {
    method: "DELETE",
    body: JSON.stringify({ token: "ExponentPushToken[abc]" }),
  });

  expect(res.status).toBe(401);
});

test("given another family's id, DELETE answers 404", async () => {
  const laras = await signIn("+62812000001117");
  await createFamily(laras);
  const budi = await signIn("+62812000001118");
  const { familyId: otherFamily } = await createFamily(budi, "Budi");

  const res = await call(`/api/f/${otherFamily}/push-token`, {
    method: "DELETE",
    cookie: laras.cookie,
    body: JSON.stringify({ token: "ExponentPushToken[abc]" }),
  });

  expect(res.status).toBe(404);
});

test("given another member's token, DELETE answers 204 and D1 keeps the row", async () => {
  const laras = await signIn("+62812000001119");
  const family = await createFamily(laras);
  const sari = await joinFamily(laras, family, "+62812000001120", "Sari");
  const sariToken = "ExponentPushToken[sari]";

  await call(`/api/f/${family.familyId}/push-token`, {
    method: "PUT",
    cookie: sari.cookie,
    body: JSON.stringify({ token: sariToken }),
  });
  const res = await call(`/api/f/${family.familyId}/push-token`, {
    method: "DELETE",
    cookie: laras.cookie,
    body: JSON.stringify({ token: sariToken }),
  });

  expect(res.status).toBe(204);
  expect(await readToken(sariToken)).toMatchObject({ token: sariToken, memberId: sari.memberId });
});

test("given a new task with app notifications on, the assignee's phone gets one Expo push", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => expoAnswers());
  const f = await createFamilyWithMessage("+62812000001101", "+62812000001102");

  const res = await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.sari, notify: true });

  expect(res.status).toBe(201);
  await vi.waitFor(() => expect(readExpoCalls(spy, f.sariToken)).toHaveLength(1), { timeout: 5000 });
  const [first] = readExpoCalls(spy, f.sariToken);
  const sent = JSON.parse(String(first[1]?.body)) as { to: string; title: string; body: string; data: unknown }[];
  expect(sent).toEqual([
    {
      to: f.sariToken,
      title: "Laras memberi Anda tugas",
      body: "Pesan kue\nDeadline Sab, 6 Mar · #family",
      data: { url: "/today" },
    },
  ]);
});

test("given notifications off, the API sends no push", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => expoAnswers());
  const f = await createFamilyWithMessage("+62812000001103", "+62812000001104");

  await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.sari, notify: false });
  await new Promise((resolve) => setTimeout(resolve, settleMs));

  expect(readExpoCalls(spy, f.sariToken)).toHaveLength(0);
});

test("given a task for myself, my own phone gets the push", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => expoAnswers());
  const f = await createFamilyWithMessage("+62812000001105", "+62812000001106");

  await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.memberId, notify: true });

  await vi.waitFor(() => expect(readExpoCalls(spy, f.myToken)).toHaveLength(1), { timeout: 5000 });
  const sent = JSON.parse(String(readExpoCalls(spy, f.myToken)[0][1]?.body)) as { to: string }[];
  expect(sent.map((push) => push.to)).toEqual([f.myToken]);
});

test("given Expo fails once, the queue sends the push again", async () => {
  let calls = 0;
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => expoAnswers(++calls === 1 ? 500 : 200));
  const f = await createFamilyWithMessage("+62812000001131", "+62812000001132");

  await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.sari, notify: true });

  await vi.waitFor(() => expect(readExpoCalls(spy, f.sariToken)).toHaveLength(2), { timeout: 5000 });
});

test("given Expo answers DeviceNotRegistered, D1 drops that token", async () => {
  const ticket: Ticket = { status: "error", message: "gone", details: { error: "DeviceNotRegistered" } };
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify({ data: [ticket] })));
  const f = await createFamilyWithMessage("+62812000001107", "+62812000001108");

  await createTask(f.cookie, f.familyId, { messageId: f.messageId, assigneeId: f.sari, notify: true });

  await vi.waitFor(async () => expect(await readToken(f.sariToken)).toBeUndefined(), { timeout: 5000 });
  expect(await readToken(f.myToken)).toBeDefined();
});

test("given a deadline, the push says hari ini, besok, or the short date in Jakarta time", () => {
  const lateEvening = Date.parse("2026-12-18T16:30:00Z"); // 23.30 in Jakarta

  expect(toDueLabel("2026-12-18", lateEvening)).toBe("hari ini");
  expect(toDueLabel("2026-12-19", lateEvening)).toBe("besok");
  expect(toDueLabel("2026-12-26", lateEvening)).toBe("Sab, 26 Des");
});
