import { expect, test } from "vitest";
import { db, writeFamily } from "../src/db";
import { rooms } from "../src/db/schema";
import { addMember } from "../src/members";
import { call, createFamily, signIn } from "./support";

type Task = {
  id: string;
  assigneeId: string;
  createdBy: string;
  doneAt: number | null;
  doneBy: string | null;
};

type SyncBody = { tasks: Task[] };

const markDone = (cookie: string, familyId: string, taskId: string, body: unknown) =>
  call(`/api/f/${familyId}/tasks/${taskId}/done`, { method: "POST", cookie, body: JSON.stringify(body) });

const fetchSync = async (cookie: string, familyId: string): Promise<SyncBody> => {
  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie });
  expect(res.status).toBe(200);
  return res.json<SyncBody>();
};

async function createRoom(familyId: string): Promise<string> {
  const id = crypto.randomUUID();

  await writeFamily(familyId, (version) => [
    db.insert(rooms).values({ id, familyId, name: "family", color: 0, version }),
  ]);

  return id;
}

async function sendMessage(cookie: string, familyId: string, roomId: string): Promise<string> {
  const id = crypto.randomUUID();
  const res = await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie,
    body: JSON.stringify({ id, body: "Tolong beli susu" }),
  });
  expect(res.status).toBe(201);

  return id;
}

/** Signs in a real account, then joins it to the family, the way an invite does. */
async function joinFamily(familyId: string, phone: string, name: string) {
  const user = await signIn(phone);
  const memberId = await addMember(familyId, { name, display: "standard", noApp: false, userId: user.userId });

  return { ...user, memberId };
}

async function createTask(
  cookie: string,
  familyId: string,
  roomId: string,
  assigneeId: string,
): Promise<{ id: string; messageId: string }> {
  const id = crypto.randomUUID();
  const messageId = await sendMessage(cookie, familyId, roomId);
  const res = await call(`/api/f/${familyId}/tasks`, {
    method: "POST",
    cookie,
    body: JSON.stringify({ id, messageId, title: "Beli susu", assigneeId, dueOn: "2026-12-20", notify: false }),
  });
  expect(res.status).toBe(201);

  return { id, messageId };
}

test("given a task, the assignee marks it done and the creator undoes it", async () => {
  const laras = await signIn("+62812000000801");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const sari = await joinFamily(familyId, "+62812000000802", "Sari");
  const task = await createTask(laras.cookie, familyId, roomId, sari.memberId);

  const done = await markDone(sari.cookie, familyId, task.id, { done: true });

  expect(done.status).toBe(204);
  const afterDone = (await fetchSync(laras.cookie, familyId)).tasks.find((t) => t.id === task.id)!;
  expect(typeof afterDone.doneAt).toBe("number");
  expect(afterDone.doneBy).toBe(sari.memberId);

  const undone = await markDone(laras.cookie, familyId, task.id, { done: false });

  expect(undone.status).toBe(204);
  const afterUndone = (await fetchSync(laras.cookie, familyId)).tasks.find((t) => t.id === task.id)!;
  expect(afterUndone.doneAt).toBeNull();
  expect(afterUndone.doneBy).toBeNull();
});

test("given another family member, marking the task done answers 403", async () => {
  const laras = await signIn("+62812000000803");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const sari = await joinFamily(familyId, "+62812000000804", "Sari");
  const budi = await joinFamily(familyId, "+62812000000805", "Budi");
  const task = await createTask(laras.cookie, familyId, roomId, sari.memberId);

  const res = await markDone(budi.cookie, familyId, task.id, { done: true });

  expect(res.status).toBe(403);
  expect(await res.json()).toEqual({ error: "forbidden" });
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.tasks.find((t) => t.id === task.id)!.doneAt).toBeNull();
});

test("given another family's path or an unknown task, marking done answers 404", async () => {
  const laras = await signIn("+62812000000806");
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const task = await createTask(laras.cookie, familyId, roomId, memberId);
  const budi = await signIn("+62812000000807");
  const { familyId: otherFamily } = await createFamily(budi, "Budi");

  const foreign = await markDone(laras.cookie, otherFamily, task.id, { done: true });
  const unknown = await markDone(laras.cookie, familyId, crypto.randomUUID(), { done: true });

  expect(foreign.status).toBe(404);
  expect(unknown.status).toBe(404);
});

test("given an empty body, marking the task done answers 400", async () => {
  const laras = await signIn("+62812000000808");
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const task = await createTask(laras.cookie, familyId, roomId, memberId);

  const res = await markDone(laras.cookie, familyId, task.id, {});

  expect(res.status).toBe(400);
});
