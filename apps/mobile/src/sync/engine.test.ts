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

const empty = { families: [], members: [], rooms: [], messages: [], reads: [] };
const createRoom = (name: string, version: number) => ({
  id: "r1",
  familyId: "f1",
  name,
  color: 0,
  version,
  createdAt: 0,
});
const pulls: string[] = [];
let hold = false;
let release = () => {};
const answers: Record<string, object> = {
  "0": { ...empty, version: 1, members: [{ id: "m1", familyId: "f1", name: "Laras", version: 1 }] },
  "1": { ...empty, version: 2, rooms: [createRoom("keluarga", 2)] },
  "2": { ...empty, version: 3, rooms: [createRoom("keluarga-besar", 3)] },
};

Object.assign(globalThis, {
  WebSocket: FakeSocket,
  fetch: async (url: string) => {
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
  assert.equal(sync.collections.rooms.get("r1")?.name, "keluarga");

  socket.onmessage!({ data: '{"v":3}' });
  await waitForPulls();
  assert.equal(sync.collections.rooms.get("r1")?.name, "keluarga-besar");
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
