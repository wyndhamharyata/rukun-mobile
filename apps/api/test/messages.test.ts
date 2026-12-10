import { expect, test } from "vitest";
import { db, writeFamily } from "../src/db";
import { rooms } from "../src/db/schema";
import { call, createFamily, signIn } from "./support";

type SyncBody = {
  version: number;
  messages: { id: string; roomId: string; memberId: string; body: string }[];
  reads: { roomId: string; memberId: string; readAt: number }[];
};

const send = (cookie: string, familyId: string, roomId: string, body: unknown) =>
  call(`/api/f/${familyId}/rooms/${roomId}/messages`, { method: "POST", cookie, body: JSON.stringify(body) });

const setRead = (cookie: string, familyId: string, roomId: string, readAt: number) =>
  call(`/api/f/${familyId}/rooms/${roomId}/read`, { method: "POST", cookie, body: JSON.stringify({ readAt }) });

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

test("given a message, it is stored with its author and shows in sync", async () => {
  const laras = await signIn("+62812000000601");
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const id = crypto.randomUUID();

  const res = await send(laras.cookie, familyId, roomId, { id, body: "Halo" });

  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ id });
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.messages.find((m) => m.id === id)).toMatchObject({ id, roomId, memberId, body: "Halo" });
});

test("given the same message id twice, the second answers 200 and nothing is duplicated", async () => {
  const laras = await signIn("+62812000000602");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const id = crypto.randomUUID();

  const first = await send(laras.cookie, familyId, roomId, { id, body: "Halo" });
  const second = await send(laras.cookie, familyId, roomId, { id, body: "Halo" });

  expect(first.status).toBe(201);
  expect(second.status).toBe(200);
  expect(await second.json()).toEqual({ id });
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.messages.filter((m) => m.id === id)).toHaveLength(1);
});

test("given an empty body or a bad id, the message is refused with 400", async () => {
  const laras = await signIn("+62812000000603");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);

  const empty = await send(laras.cookie, familyId, roomId, { id: crypto.randomUUID(), body: "   " });
  const badId = await send(laras.cookie, familyId, roomId, { id: "not-a-uuid", body: "Halo" });

  expect(empty.status).toBe(400);
  expect(badId.status).toBe(400);
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.messages).toHaveLength(0);
});

test("given another family's room, the message answers 404", async () => {
  const laras = await signIn("+62812000000604");
  const { familyId } = await createFamily(laras);
  const budi = await signIn("+62812000000605");
  const { familyId: otherFamily } = await createFamily(budi);
  const otherRoom = await createRoom(otherFamily);

  const res = await send(laras.cookie, familyId, otherRoom, { id: crypto.randomUUID(), body: "Halo" });

  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: "not_found" });
});

test("given another family's id, the message answers 404", async () => {
  const laras = await signIn("+62812000000606");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const budi = await signIn("+62812000000607");
  const { familyId: otherFamily } = await createFamily(budi);

  const res = await send(laras.cookie, otherFamily, roomId, { id: crypto.randomUUID(), body: "Halo" });

  expect(res.status).toBe(404);
  expect(await res.json()).toEqual({ error: "not_found" });
});

test("given a message, the family socket receives the new version", async () => {
  const laras = await signIn("+62812000000608");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);
  const res = await call(`/api/f/${familyId}/socket`, { cookie: laras.cookie, headers: { upgrade: "websocket" } });
  const ws = res.webSocket!;
  ws.accept();
  const received = new Promise<string>((resolve) =>
    ws.addEventListener("message", (e) => resolve(e.data as string), { once: true }),
  );

  const sent = await send(laras.cookie, familyId, roomId, { id: crypto.randomUUID(), body: "Halo" });

  expect(sent.status).toBe(201);
  expect(JSON.parse(await received)).toEqual({ v: 3 });
  expect(res.status).toBe(101);
});

test("given a read marker, sync shows it, and an older one never moves it back", async () => {
  const laras = await signIn("+62812000000609");
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(familyId);

  const first = await setRead(laras.cookie, familyId, roomId, 2000);
  const older = await setRead(laras.cookie, familyId, roomId, 1000);

  expect(first.status).toBe(204);
  expect(older.status).toBe(204);
  const sync = await fetchSync(laras.cookie, familyId);
  expect(sync.reads.find((r) => r.roomId === roomId)).toMatchObject({ roomId, memberId, readAt: 2000 });
});

test("given no session, the message and the read answer 401", async () => {
  const laras = await signIn("+62812000000610");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(familyId);

  const message = await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    body: JSON.stringify({ id: crypto.randomUUID(), body: "Halo" }),
  });
  const read = await call(`/api/f/${familyId}/rooms/${roomId}/read`, {
    method: "POST",
    body: JSON.stringify({ readAt: 1000 }),
  });

  expect(message.status).toBe(401);
  expect(read.status).toBe(401);
});
