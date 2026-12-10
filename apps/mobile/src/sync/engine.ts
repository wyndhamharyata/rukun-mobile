import { createCollection, type SyncConfig } from "@tanstack/db";
import type { families, members, messages, roomReads, rooms } from "api/src/db/schema";

export type Rows = {
  families: typeof families.$inferSelect;
  members: typeof members.$inferSelect;
  rooms: typeof rooms.$inferSelect;
  messages: typeof messages.$inferSelect;
  reads: typeof roomReads.$inferSelect;
};
type Table = keyof Rows;
type Pull = { version: number } & { [K in Table]: Rows[K][] };
type Sink = Parameters<SyncConfig<any, string>["sync"]>[0];

const keys: { [K in Table]: (row: Rows[K]) => string } = {
  families: (r) => r.id,
  members: (r) => r.id,
  rooms: (r) => r.id,
  messages: (r) => r.id,
  reads: (r) => `${r.roomId}:${r.memberId}`,
};

/**
 * Poke, then pull: the family hub sends `{v}` over the socket, and the engine pulls every row changed after its cursor.
 * D1 decides the order, so a lost poke only delays rows until the next poke or reconnect.
 */
export function createFamilySync(opts: { baseUrl: string; familyId: string; cookie: () => Promise<string> }) {
  const base = `${opts.baseUrl}/api/f/${opts.familyId}`;
  const sinks = {} as Record<Table, Sink>;
  const synced = {} as Record<Table, Set<string>>;
  let cursor = 0;
  let pulling: Promise<void> | undefined;
  let again = false;
  let socket: WebSocket | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  let attempt = 0;
  let stopped = false;

  const collection = <K extends Table>(table: K) => {
    synced[table] = new Set();
    return createCollection<Rows[K], string>({
      id: `${opts.familyId}:${table}`,
      getKey: keys[table],
      startSync: true,
      gcTime: 0,
      sync: { rowUpdateMode: "full", sync: (params) => void (sinks[table] = params) },
    });
  };
  const collections = {
    families: collection("families"),
    members: collection("members"),
    rooms: collection("rooms"),
    messages: collection("messages"),
    reads: collection("reads"),
  };

  async function pullOnce(): Promise<void> {
    const res = await fetch(`${base}/sync?since=${cursor}`, { headers: { cookie: await opts.cookie() } });
    if (!res.ok) throw new Error(`sync ${res.status}`);
    const body = (await res.json()) as Pull;
    const first = cursor === 0;
    for (const table of Object.keys(keys) as Table[]) {
      const sink = sinks[table];
      sink.begin();
      for (const row of body[table]) {
        const key = keys[table](row as never);
        sink.write({ type: synced[table].has(key) ? "update" : "insert", value: row });
        synced[table].add(key);
      }
      sink.commit();
      if (first) sink.markReady();
    }
    cursor = body.version;
  }

  /** Coalesces pokes: one pull at a time, plus one more if a poke came in during it. */
  function pull(): Promise<void> {
    if (pulling) {
      again = true;
      return pulling;
    }
    pulling = pullOnce().finally(() => {
      pulling = undefined;
      if (!again || stopped) return;
      again = false;
      void pull().catch(() => socket?.close());
    });
    return pulling;
  }

  async function connect(): Promise<void> {
    const cookie = await opts.cookie();
    if (stopped) return;
    const ws = new WebSocket(`${base.replace(/^http/, "ws")}/socket`, null, { headers: { cookie } });
    socket = ws;
    ws.onopen = () => {
      attempt = 0;
      ping = setInterval(() => ws.send("ping"), 25_000);
      void pull().catch(() => ws.close());
    };
    ws.onmessage = (event) => {
      if (event.data === "pong") return;
      const { v } = JSON.parse(String(event.data)) as { v: number };
      if (v > cursor) void pull().catch(() => ws.close());
    };
    ws.onclose = () => {
      clearInterval(ping);
      if (stopped) return;
      retry = setTimeout(() => void connect(), Math.min(15_000, 1_000 * 2 ** attempt++));
    };
  }

  void connect();

  return {
    collections,
    stop(): void {
      stopped = true;
      clearTimeout(retry);
      clearInterval(ping);
      socket?.close();
      // The provider unmounts before the screens' live queries do.
      for (const c of Object.values(collections)) void c.cleanup({ dependents: true });
    },
  };
}
