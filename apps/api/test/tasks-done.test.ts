import { expect, test } from "vitest";
import { call, createFamily, createRoom, joinFamily, signIn } from "./support";

type Task = {
  id: string;
  assigneeId: string;
  createdBy: string;
  doneAt: number | null;
  doneBy: string | null;
};

type SyncBody = { tasks: Task[] };

const callDone = (cookie: string, familyId: string, taskId: string, body: unknown) =>
  call(`/api/f/${familyId}/tasks/${taskId}/done`, { method: "POST", cookie, body: JSON.stringify(body) });

const fetchSync = async (cookie: string, familyId: string): Promise<SyncBody> => {
  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie });

  if (res.status !== 200) throw new Error(`sync ${res.status}`);

  return res.json<SyncBody>();
};

async function sendMessage(cookie: string, familyId: string, roomId: string): Promise<string> {
  const id = crypto.randomUUID();
  const res = await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie,
    body: JSON.stringify({ id, body: "Tolong beli susu" }),
  });

  if (res.status !== 201) throw new Error(`message ${res.status}`);

  return id;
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

  if (res.status !== 201) throw new Error(`task ${res.status}`);

  return { id, messageId };
}

test("given a task, the assignee marks it done", async () => {
  const laras = await signIn("+62812000000801");
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const sari = await joinFamily(laras, family, "+62812000000802", "Sari");
  const task = await createTask(laras.cookie, family.familyId, roomId, sari.memberId);

  const done = await callDone(sari.cookie, family.familyId, task.id, { done: true });

  expect(done.status).toBe(204);
  const afterDone = (await fetchSync(laras.cookie, family.familyId)).tasks.find((t) => t.id === task.id)!;
  expect(typeof afterDone.doneAt).toBe("number");
  expect(afterDone.doneBy).toBe(sari.memberId);
});

test("given a done task, the creator undoes it", async () => {
  const laras = await signIn("+62812000000803");
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const sari = await joinFamily(laras, family, "+62812000000804", "Sari");
  const task = await createTask(laras.cookie, family.familyId, roomId, sari.memberId);

  await callDone(sari.cookie, family.familyId, task.id, { done: true });
  const undone = await callDone(laras.cookie, family.familyId, task.id, { done: false });

  expect(undone.status).toBe(204);
  const afterUndone = (await fetchSync(laras.cookie, family.familyId)).tasks.find((t) => t.id === task.id)!;
  expect(afterUndone.doneAt).toBeNull();
  expect(afterUndone.doneBy).toBeNull();
});

test("given another family member, marking the task done answers 403", async () => {
  const laras = await signIn("+62812000000805");
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const sari = await joinFamily(laras, family, "+62812000000806", "Sari");
  const budi = await joinFamily(laras, family, "+62812000000807", "Budi");
  const task = await createTask(laras.cookie, family.familyId, roomId, sari.memberId);

  const res = await callDone(budi.cookie, family.familyId, task.id, { done: true });

  expect(res.status).toBe(403);
  expect(await res.json()).toEqual({ error: "forbidden" });
  const sync = await fetchSync(laras.cookie, family.familyId);
  expect(sync.tasks.find((t) => t.id === task.id)!.doneAt).toBeNull();
});

test("given another family's path or an unknown task, marking done answers 404", async () => {
  const laras = await signIn("+62812000000808");
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const task = await createTask(laras.cookie, family.familyId, roomId, family.memberId);
  const budi = await signIn("+62812000000810");
  const { familyId: otherFamily } = await createFamily(budi, "Budi");

  const foreign = await callDone(laras.cookie, otherFamily, task.id, { done: true });
  const unknown = await callDone(laras.cookie, family.familyId, crypto.randomUUID(), { done: true });

  expect(foreign.status).toBe(404);
  expect(unknown.status).toBe(404);
});

test("given an empty body, marking the task done answers 400", async () => {
  const laras = await signIn("+62812000000811");
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const task = await createTask(laras.cookie, family.familyId, roomId, family.memberId);

  const res = await callDone(laras.cookie, family.familyId, task.id, {});

  expect(res.status).toBe(400);
});

test("given no session, marking the task done answers 401", async () => {
  const laras = await signIn("+62812000000812");
  const family = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, family.familyId);
  const task = await createTask(laras.cookie, family.familyId, roomId, family.memberId);

  const res = await call(`/api/f/${family.familyId}/tasks/${task.id}/done`, {
    method: "POST",
    body: JSON.stringify({ done: true }),
  });

  expect(res.status).toBe(401);
});
