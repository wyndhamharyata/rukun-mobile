import { expect, test } from "vitest";
import { db, writeFamily } from "../src/db";
import { rooms } from "../src/db/schema";
import { addMember } from "../src/members";
import { call, createFamily, signIn } from "./support";

type Task = {
  id: string;
  messageId: string;
  roomId: string;
  title: string;
  assigneeId: string;
  createdBy: string;
  dueOn: string;
  notify: boolean;
  doneAt: number | null;
};

type SyncBody = {
  version: number;
  tasks: Task[];
};

const createTask = (cookie: string, familyId: string, body: unknown) =>
  call(`/api/f/${familyId}/tasks`, { method: "POST", cookie, body: JSON.stringify(body) });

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

test("given a task from a message, it is stored with its assignee and shows in sync", async () => {
  const laras = await signIn("+62812000000701");
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const messageId = await sendMessage(laras.cookie, familyId, roomId);
  const sari = await addMember(familyId, { name: "Sari", display: "standard", noApp: false });
  const id = crypto.randomUUID();

  const res = await createTask(laras.cookie, familyId, {
    id,
    messageId,
    title: "Beli susu",
    assigneeId: sari,
    dueOn: "2026-12-20",
    notify: true,
  });

  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ id });
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.tasks.find((t) => t.id === id)).toMatchObject({
    id,
    messageId,
    roomId,
    title: "Beli susu",
    assigneeId: sari,
    createdBy: memberId,
    dueOn: "2026-12-20",
    notify: true,
    doneAt: null,
  });
});

test("given the same task id twice, the second answers 200 and nothing is duplicated", async () => {
  const laras = await signIn("+62812000000702");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const messageId = await sendMessage(laras.cookie, familyId, roomId);
  const id = crypto.randomUUID();
  const body = {
    id,
    messageId,
    title: "Beli susu",
    assigneeId: await addMember(familyId, { name: "Sari", display: "standard", noApp: false }),
    dueOn: "2026-12-20",
    notify: false,
  };

  const first = await createTask(laras.cookie, familyId, body);
  const second = await createTask(laras.cookie, familyId, body);

  expect(first.status).toBe(201);
  expect(second.status).toBe(200);
  expect(await second.json()).toEqual({ id });
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.tasks.filter((t) => t.id === id)).toHaveLength(1);
});

test("given a blank title or an impossible due date, the task is refused with 400", async () => {
  const laras = await signIn("+62812000000703");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const messageId = await sendMessage(laras.cookie, familyId, roomId);
  const assigneeId = await addMember(familyId, { name: "Sari", display: "standard", noApp: false });

  const blank = await createTask(laras.cookie, familyId, {
    id: crypto.randomUUID(),
    messageId,
    title: "   ",
    assigneeId,
    dueOn: "2026-12-20",
    notify: false,
  });
  const badDate = await createTask(laras.cookie, familyId, {
    id: crypto.randomUUID(),
    messageId,
    title: "Beli susu",
    assigneeId,
    dueOn: "2026-13-40",
    notify: false,
  });

  expect(blank.status).toBe(400);
  expect(badDate.status).toBe(400);
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.tasks).toHaveLength(0);
});

test("given an assignee or a message from another family, the task answers 404", async () => {
  const laras = await signIn("+62812000000704");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const messageId = await sendMessage(laras.cookie, familyId, roomId);
  const assigneeId = await addMember(familyId, { name: "Sari", display: "standard", noApp: false });
  const budi = await signIn("+62812000000705");
  const { familyId: otherFamily, memberId: otherMemberId } = await createFamily(budi, "Budi");
  const otherRoom = await createRoom(otherFamily);
  const otherMessage = await sendMessage(budi.cookie, otherFamily, otherRoom);

  const wrongAssignee = await createTask(laras.cookie, familyId, {
    id: crypto.randomUUID(),
    messageId,
    title: "Beli susu",
    assigneeId: otherMemberId,
    dueOn: "2026-12-20",
    notify: false,
  });
  const wrongMessage = await createTask(laras.cookie, familyId, {
    id: crypto.randomUUID(),
    messageId: otherMessage,
    title: "Beli susu",
    assigneeId,
    dueOn: "2026-12-20",
    notify: false,
  });

  expect(wrongAssignee.status).toBe(404);
  expect(wrongMessage.status).toBe(404);
});

test("given another family's id in the path, the task answers 404", async () => {
  const laras = await signIn("+62812000000706");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const messageId = await sendMessage(laras.cookie, familyId, roomId);
  const assigneeId = await addMember(familyId, { name: "Sari", display: "standard", noApp: false });
  const budi = await signIn("+62812000000707");
  const { familyId: otherFamily } = await createFamily(budi, "Budi");

  const res = await createTask(laras.cookie, otherFamily, {
    id: crypto.randomUUID(),
    messageId,
    title: "Beli susu",
    assigneeId,
    dueOn: "2026-12-20",
    notify: false,
  });

  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: "not_found" });
});

test("given no session, the task answers 401", async () => {
  const laras = await signIn("+62812000000708");
  const { familyId } = await createFamily(laras);

  const res = await call(`/api/f/${familyId}/tasks`, {
    method: "POST",
    body: JSON.stringify({
      id: crypto.randomUUID(),
      messageId: crypto.randomUUID(),
      title: "Beli susu",
      assigneeId: crypto.randomUUID(),
      dueOn: "2026-12-20",
      notify: false,
    }),
  });

  expect(res.status).toBe(401);
});
