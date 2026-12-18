import { expect, test } from "vitest";
import { call, createFamily, createRoom, signIn } from "./support";

async function familyWithThings(phone: string) {
  const laras = await signIn(phone);
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, familyId);
  const post = (path: string, body: unknown) =>
    call(`/api/f/${familyId}${path}`, { method: "POST", cookie: laras.cookie, body: JSON.stringify(body) });
  const messageId = crypto.randomUUID();
  await post(`/rooms/${roomId}/messages`, { id: messageId, body: "Ulang tahun Ibu Sabtu jam 11 di rumah Bapak" });
  const eventId = crypto.randomUUID();
  await post("/events", {
    id: eventId,
    messageId,
    title: "Ulang tahun Ibu",
    startsOn: "2027-01-09",
    startsAt: "11:00",
    place: "Rumah Bapak",
  });
  const taskId = crypto.randomUUID();
  await post("/tasks", {
    id: taskId,
    messageId,
    title: "Pesan kue ulang tahun Ibu",
    assigneeId: memberId,
    dueOn: "2027-01-08",
    notify: false,
  });

  return { cookie: laras.cookie, familyId, roomId, messageId, eventId, taskId };
}

const search = (cookie: string, familyId: string, query: string) =>
  call(`/api/f/${familyId}/search?${query}`, { cookie });

test("given a keyword, search finds the event, the message and the task, each with its message and room", async () => {
  const f = await familyWithThings("+62812000009801");

  const res = await search(f.cookie, f.familyId, "q=ulang+tahun");

  expect(res.status).toBe(200);
  expect((await res.json<{ hits: unknown[] }>()).hits).toEqual([
    { kind: "event", id: f.eventId, messageId: f.messageId, roomId: f.roomId },
    { kind: "message", id: f.messageId, messageId: f.messageId, roomId: f.roomId },
    { kind: "task", id: f.taskId, messageId: f.messageId, roomId: f.roomId },
  ]);
});

test("given a type filter, only that kind comes back; a place matches its event", async () => {
  const f = await familyWithThings("+62812000009802");

  const tasks = await (await search(f.cookie, f.familyId, "q=ulang&type=task")).json<{ hits: { kind: string }[] }>();
  const events = await (
    await search(f.cookie, f.familyId, "q=rumah+bapak&type=event")
  ).json<{ hits: { kind: string }[] }>();

  expect(tasks.hits.map((hit) => hit.kind)).toEqual(["task"]);
  expect(events.hits.map((hit) => hit.kind)).toEqual(["event"]);
});

test("given % or _ in the keyword, they match only themselves", async () => {
  const f = await familyWithThings("+62812000009803");

  const res = await (await search(f.cookie, f.familyId, "q=%25%25")).json<{ hits: unknown[] }>();

  expect(res.hits).toEqual([]);
});

test("given another family's words, search shows only my family's rows", async () => {
  const mine = await familyWithThings("+62812000009804");
  await familyWithThings("+62812000009805");

  const res = await (await search(mine.cookie, mine.familyId, "q=ulang")).json<{ hits: { roomId: string }[] }>();

  expect(res.hits.every((hit) => hit.roomId === mine.roomId)).toBe(true);
  expect(res.hits).toHaveLength(3);
});

test("given a one-letter keyword, 400; no session, 401; another family's id, 404", async () => {
  const f = await familyWithThings("+62812000009806");
  const other = await familyWithThings("+62812000009807");

  expect((await search(f.cookie, f.familyId, "q=u")).status).toBe(400);
  expect((await search("", f.familyId, "q=ulang")).status).toBe(401);
  expect((await search(f.cookie, other.familyId, "q=ulang")).status).toBe(404);
});
