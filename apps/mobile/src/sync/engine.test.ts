import assert from "node:assert/strict";
import { test } from "node:test";
import { createFamilySync } from "./engine.ts";

class FakeSocket {
  static last: FakeSocket;
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onclose?: () => void;
  url: string;
  init: { headers: Record<string, string> };
  constructor(url: string, _protocols: null, init: { headers: Record<string, string> }) {
    this.url = url;
    this.init = init;
    FakeSocket.last = this;
  }
  send(): void {}
  close(): void {
    this.onclose?.();
  }
}

const empty = { families: [], members: [], rooms: [], messages: [], reads: [], tasks: [], events: [] };
const createRoom = (name: string, version: number) => ({
  id: "r1",
  familyId: "f1",
  name,
  color: 0,
  version,
  createdAt: 0,
});
const pulls: string[] = [];
const sent: { id: string; body: string; voice?: boolean }[] = [];
let sendFails = false;
let hold = false;
let release = () => {};
const answers: Record<string, object> = {
  "0": { ...empty, version: 1, members: [{ id: "m1", familyId: "f1", name: "Laras", version: 1 }] },
  "1": { ...empty, version: 2, rooms: [createRoom("family", 2)] },
  "2": { ...empty, version: 3, rooms: [createRoom("big-family", 3)] },
};

Object.assign(globalThis, {
  WebSocket: FakeSocket,
  fetch: async (url: string, init?: { method?: string; body?: string }) => {
    if (init?.method === "POST") {
      const { id, body, voice } = JSON.parse(init.body ?? "{}") as { id: string; body: string; voice: boolean };

      sent.push({ id, body, voice });

      return new Response(JSON.stringify({ id }), { status: sendFails ? 500 : 201 });
    }

    const since = new URL(url).searchParams.get("since")!;

    pulls.push(since);

    if (hold) {
      hold = false;
      await new Promise<void>((resolve) => (release = resolve));
    }

    return new Response(JSON.stringify(answers[since]));
  },
});

const waitForPulls = () => new Promise((resolve) => setTimeout(resolve, 10));

const createMessage = (id: string, body: string, createdAt: number) => ({
  id,
  familyId: "f1",
  roomId: "r1",
  memberId: "m1",
  body,
  voice: false,
  version: 3,
  createdAt,
});

test("given pokes from the hub, the engine pulls after its cursor and keeps rows current", async () => {
  const sync = createFamilySync({ baseUrl: "http://api.test", familyId: "f1", cookie: async () => "s=1" });
  await waitForPulls();
  const socket = FakeSocket.last;
  socket.onopen!();
  await waitForPulls();

  assert.equal(socket.url, "ws://api.test/api/f/f1/socket");
  assert.equal(socket.init.headers.cookie, "s=1");
  assert.equal(sync.collections.members.get("m1")?.name, "Laras");
  assert.equal(sync.collections.rooms.status, "ready");

  socket.onmessage!({ data: '{"v":2}' });
  await waitForPulls();
  assert.equal(sync.collections.rooms.get("r1")?.name, "family");

  socket.onmessage!({ data: '{"v":3}' });
  await waitForPulls();
  assert.equal(sync.collections.rooms.get("r1")?.name, "big-family");
  assert.equal(sync.collections.rooms.size, 1);

  socket.onmessage!({ data: '{"v":3}' });
  socket.onmessage!({ data: "pong" });
  await waitForPulls();
  assert.deepEqual(pulls, ["0", "1", "2"]);

  sync.stop();
});

test("given a poke during a pull, the engine pulls once more after it", async () => {
  pulls.length = 0;
  hold = true;
  const sync = createFamilySync({ baseUrl: "http://api.test", familyId: "f1", cookie: async () => "s=1" });
  await waitForPulls();
  const socket = FakeSocket.last;
  socket.onopen!();
  await waitForPulls();

  socket.onmessage!({ data: '{"v":2}' });
  release();
  await waitForPulls();

  assert.deepEqual(pulls, ["0", "1"]);

  sync.stop();
});

test("given a send, the message waits in the outbox until a pull brings it", async () => {
  pulls.length = 0;
  sent.length = 0;
  const sync = createFamilySync({ baseUrl: "http://api.test", familyId: "f1", cookie: async () => "s=1" });
  await waitForPulls();
  const socket = FakeSocket.last;

  socket.onopen!();
  await waitForPulls();
  await sync.send("r1", "m1", "Halo");
  await waitForPulls();

  assert.equal(sync.outbox.size, 1);
  assert.equal(sync.outbox.get(sent[0].id)?.body, "Halo");
  assert.equal(sync.collections.messages.size, 0);

  answers["2"] = { ...empty, version: 3, messages: [createMessage(sent[0].id, "Halo", 100)] };
  socket.onmessage!({ data: '{"v":3}' });
  await waitForPulls();

  assert.equal(sync.outbox.size, 0);
  assert.equal(sync.collections.messages.get(sent[0].id)?.body, "Halo");

  sync.stop();
});

test("given a failed send, the message stays as failed and a retry sends the same id", async () => {
  pulls.length = 0;
  sent.length = 0;
  sendFails = true;
  const sync = createFamilySync({ baseUrl: "http://api.test", familyId: "f1", cookie: async () => "s=1" });
  await waitForPulls();
  const socket = FakeSocket.last;

  socket.onopen!();
  await waitForPulls();
  await sync.send("r1", "m1", "Halo");
  await waitForPulls();

  assert.equal(sync.outbox.get(sent[0].id)?.failed, true);
  assert.equal(sync.collections.messages.size, 0);

  sendFails = false;
  await sync.retry(sent[0].id);
  await waitForPulls();

  assert.equal(sent.length, 2);
  assert.equal(sent[1].id, sent[0].id);
  assert.equal(sync.outbox.get(sent[0].id)?.failed, false);

  sync.stop();
});

test("given a stored outbox, a restart shows the unsent message as failed and keeps saving it", async () => {
  pulls.length = 0;
  sent.length = 0;
  sendFails = true;
  let saved = [{ id: "o1", roomId: "r1", memberId: "m1", body: "Lama", createdAt: 1, failed: false }];
  const store = { load: () => saved, save: (rows: typeof saved) => void (saved = rows) };
  const sync = createFamilySync({ baseUrl: "http://api.test", familyId: "f2", cookie: async () => "s=1", store });
  await waitForPulls();

  assert.equal(sync.outbox.get("o1")?.failed, true);

  const id = await sync.send("r1", "m1", "Baru");

  assert.deepEqual(saved.map((row) => [row.body, row.failed]).sort(), [
    ["Baru", true],
    ["Lama", true],
  ]);
  assert.ok(saved.some((row) => row.id === id));

  sendFails = false;
  sync.stop();
});

test("given a spoken message, the send says it was voice", async () => {
  pulls.length = 0;
  sent.length = 0;
  const sync = createFamilySync({ baseUrl: "http://api.test", familyId: "f3", cookie: async () => "s=1" });
  await waitForPulls();

  await sync.send("r1", "m1", "Siap", true);
  await sync.send("r1", "m1", "Oke");

  assert.deepEqual(
    sent.map((row) => row.voice),
    [true, false],
  );

  sync.stop();
});
