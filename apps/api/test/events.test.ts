import { expect, test } from "vitest";
import { call, createFamily, createRoom, signIn } from "./support";

async function familyWithMessage(phone: string) {
  const laras = await signIn(phone);
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, familyId);
  const messageId = crypto.randomUUID();

  await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie: laras.cookie,
    body: JSON.stringify({ id: messageId, body: "Ulang tahun Ibu Sabtu jam 11 di rumah Bapak" }),
  });

  return { cookie: laras.cookie, familyId, roomId, messageId };
}

const createEvent = (cookie: string, familyId: string, body: Record<string, unknown>) =>
  call(`/api/f/${familyId}/events`, {
    method: "POST",
    cookie,
    body: JSON.stringify({
      id: crypto.randomUUID(),
      title: "Ulang tahun Ibu",
      startsOn: "2027-01-09",
      startsAt: "11:00",
      place: "Rumah Bapak",
      ...body,
    }),
  });

test("given a message, an event made from it syncs with its room, date, time and place", async () => {
  const f = await familyWithMessage("+62812000009201");
  const id = crypto.randomUUID();

  const res = await createEvent(f.cookie, f.familyId, { id, messageId: f.messageId });
  const again = await createEvent(f.cookie, f.familyId, { id, messageId: f.messageId });

  expect(res.status).toBe(201);
  expect(again.status).toBe(200);
  const sync = await (
    await call(`/api/f/${f.familyId}/sync?since=0`, { cookie: f.cookie })
  ).json<{
    events: Record<string, unknown>[];
  }>();
  expect(sync.events).toHaveLength(1);
  expect(sync.events[0]).toMatchObject({
    id,
    roomId: f.roomId,
    messageId: f.messageId,
    title: "Ulang tahun Ibu",
    startsOn: "2027-01-09",
    startsAt: "11:00",
    place: "Rumah Bapak",
  });
});

test("given no time and no place, the event is saved without them", async () => {
  const f = await familyWithMessage("+62812000009202");

  const res = await createEvent(f.cookie, f.familyId, { messageId: f.messageId, startsAt: null, place: null });

  expect(res.status).toBe(201);
});

test("given an empty or impossible date, the API answers 400", async () => {
  const f = await familyWithMessage("+62812000009203");

  expect((await createEvent(f.cookie, f.familyId, { messageId: f.messageId, startsOn: "" })).status).toBe(400);
  expect((await createEvent(f.cookie, f.familyId, { messageId: f.messageId, startsOn: "2027-02-30" })).status).toBe(
    400,
  );
  expect((await createEvent(f.cookie, f.familyId, { messageId: f.messageId, startsAt: "25:00" })).status).toBe(400);
});

test("given no session, the API answers 401", async () => {
  const f = await familyWithMessage("+62812000009204");

  expect((await createEvent("", f.familyId, { messageId: f.messageId })).status).toBe(401);
});

test("given a message from another family, the API answers 404", async () => {
  const f = await familyWithMessage("+62812000009205");
  const other = await familyWithMessage("+62812000009206");

  expect((await createEvent(f.cookie, f.familyId, { messageId: other.messageId })).status).toBe(404);
});
