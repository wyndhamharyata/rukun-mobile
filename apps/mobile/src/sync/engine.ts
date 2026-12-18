import {
  createCollection,
  localOnlyCollectionOptions,
  safeRandomUUID,
  type Collection,
  type NonSingleResult,
  type SyncConfig,
} from "@tanstack/db";
import type { events, families, members, messages, roomReads, rooms, tasks } from "api/src/db/schema";

export type Rows = {
  families: typeof families.$inferSelect;
  members: typeof members.$inferSelect & { phone?: string | null };
  rooms: typeof rooms.$inferSelect;
  messages: typeof messages.$inferSelect;
  reads: typeof roomReads.$inferSelect;
  tasks: typeof tasks.$inferSelect;
  events: typeof events.$inferSelect;
};
type Table = keyof Rows;
type Pull = { version: number } & { [K in Table]: Rows[K][] };
type Sink<K extends Table = Table> = Parameters<SyncConfig<Rows[K], string>["sync"]>[0];

const pingMs = 25_000;
const retryMs = 15_000;
const backoffMs = 1_000;

export type Outbox = {
  id: string;
  roomId: string;
  memberId: string;
  body: string;
  voice?: boolean;
  createdAt: number;
  failed: boolean;
};

export type FamilySync = {
  collections: { [K in Table]: Collection<Rows[K], string> & NonSingleResult };
  outbox: Collection<Outbox, string> & NonSingleResult;
  /** Resolves with the outbox row id once the first attempt has finished. */
  send(roomId: string, memberId: string, body: string, voice?: boolean): Promise<string>;
  retry(id: string): Promise<void>;
  isConnected(): boolean;
  subscribeConnected(listener: () => void): () => void;
  stop(): void;
};

const keys: { [K in Table]: (row: Rows[K]) => string } = {
  families: (r) => r.id,
  members: (r) => r.id,
  rooms: (r) => r.id,
  messages: (r) => r.id,
  reads: (r) => `${r.roomId}:${r.memberId}`,
  tasks: (r) => r.id,
  events: (r) => r.id,
};

/** The socket sends `{v}` and the engine then pulls every row changed after its cursor. */
export function createFamilySync(opts: {
  baseUrl: string;
  familyId: string;
  cookie: () => Promise<string>;
  /** Keeps unsent messages across app restarts. */
  store?: { load(): Outbox[]; save(rows: Outbox[]): void };
}): FamilySync {
  const base = `${opts.baseUrl}/api/f/${opts.familyId}`;
  let cursor = 0;
  let pulling: Promise<void> | undefined;
  let again = false;
  let socket: WebSocket | undefined;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  let attempt = 0;
  let stopped = false;
  let connected = false;
  const connectionListeners = new Set<() => void>();
  // The web build stores no cookie. The browser sends its own when credentials are included.
  const withSession = async (headers: Record<string, string> = {}): Promise<RequestInit> => {
    const cookie = await opts.cookie();

    return cookie ? { headers: { ...headers, cookie } } : { headers, credentials: "include" };
  };

  const createTable = <K extends Table>(table: K) => {
    const synced = new Set<string>();
    let sink: Sink<K> | undefined;
    const collection = createCollection<Rows[K], string>({
      id: `${opts.familyId}:${table}`,
      getKey: keys[table],
      startSync: true,
      gcTime: 0,
      sync: { rowUpdateMode: "full", sync: (params) => void (sink = params) },
    });
    const write = (rows: Rows[K][], first: boolean): void => {
      if (!sink) return;

      sink.begin();

      for (const row of rows) {
        const key = keys[table](row);
        sink.write({ type: synced.has(key) ? "update" : "insert", value: row });
        synced.add(key);
      }

      sink.commit();
      if (first) sink.markReady();
    };

    return { collection, write };
  };
  const tables = {
    families: createTable("families"),
    members: createTable("members"),
    rooms: createTable("rooms"),
    messages: createTable("messages"),
    reads: createTable("reads"),
    tasks: createTable("tasks"),
    events: createTable("events"),
  };
  const collections = {
    families: tables.families.collection,
    members: tables.members.collection,
    rooms: tables.rooms.collection,
    messages: tables.messages.collection,
    reads: tables.reads.collection,
    tasks: tables.tasks.collection,
    events: tables.events.collection,
  };
  const outbox = createCollection(
    localOnlyCollectionOptions<Outbox, string>({
      id: `${opts.familyId}:outbox`,
      getKey: (row) => row.id,
      // A message left from the last run is not being sent, so it shows ULANGI.
      initialData: (opts.store?.load() ?? []).map((row) => ({ ...row, failed: true })),
    }),
  );
  const saving = opts.store ? outbox.subscribeChanges(() => opts.store?.save([...outbox.state.values()])) : undefined;

  const setConnected = (value: boolean): void => {
    connected = value;

    for (const listener of connectionListeners) listener();
  };

  async function sendRow(row: Outbox): Promise<void> {
    try {
      const res = await fetch(`${base}/rooms/${row.roomId}/messages`, {
        method: "POST",
        ...(await withSession({ "content-type": "application/json" })),
        body: JSON.stringify({ id: row.id, body: row.body, voice: row.voice ?? false }),
      });

      if (!res.ok) throw new Error(`send ${res.status}`);

      void pull().catch(() => socket?.close());
    } catch {
      if (!outbox.has(row.id)) return;

      outbox.update(row.id, (draft) => {
        draft.failed = true;
      });
    }
  }

  async function send(roomId: string, memberId: string, body: string, voice = false): Promise<string> {
    const row: Outbox = { id: safeRandomUUID(), roomId, memberId, body, voice, createdAt: Date.now(), failed: false };

    outbox.insert(row);
    await sendRow(row);

    return row.id;
  }

  async function retry(id: string): Promise<void> {
    const row = outbox.get(id);

    if (!row) return;

    outbox.update(id, (draft) => {
      draft.failed = false;
    });
    await sendRow(row);
  }

  async function pullOnce(): Promise<void> {
    const res = await fetch(`${base}/sync?since=${cursor}`, await withSession());

    if (!res.ok) throw new Error(`sync ${res.status}`);

    const body = (await res.json()) as Pull;
    const first = cursor === 0;

    tables.families.write(body.families, first);
    tables.members.write(body.members, first);
    tables.rooms.write(body.rooms, first);
    tables.messages.write(body.messages, first);
    tables.reads.write(body.reads, first);
    tables.tasks.write(body.tasks, first);
    tables.events.write(body.events, first);
    cursor = body.version;

    const arrived = new Set(body.messages.map((row) => row.id));
    const delivered = [...outbox.state.values()].filter((row) => arrived.has(row.id)).map((row) => row.id);

    if (delivered.length > 0) outbox.delete(delivered);
  }

  function pull(): Promise<void> {
    if (pulling) {
      again = true;
      return pulling;
    }

    pulling = pullOnce().finally(() => {
      pulling = undefined;

      const isPullQueued = again && !stopped;

      if (!isPullQueued) return;
      again = false;
      void pull().catch(() => socket?.close());
    });

    return pulling;
  }

  async function createSocket(): Promise<void> {
    const cookie = await opts.cookie();

    if (stopped) return;

    const url = `${base.replace("http", "ws")}/socket`;
    const ws = cookie ? new WebSocket(url, null, { headers: { cookie } }) : new WebSocket(url);
    socket = ws;
    ws.onopen = () => {
      attempt = 0;
      setConnected(true);
      ping = setInterval(() => ws.send("ping"), pingMs);
      void pull().catch(() => ws.close());
    };
    ws.onmessage = (event) => {
      if (event.data === "pong") return;

      const { v } = JSON.parse(String(event.data)) as { v: number };

      if (v > cursor) void pull().catch(() => ws.close());
    };
    ws.onclose = () => {
      clearInterval(ping);
      setConnected(false);
      if (stopped) return;
      retryTimer = setTimeout(() => void createSocket(), Math.min(retryMs, backoffMs * 2 ** attempt++));
    };
  }

  void createSocket();

  return {
    collections,
    outbox,
    send,
    retry,
    isConnected: () => connected,
    subscribeConnected: (listener: () => void): (() => void) => {
      connectionListeners.add(listener);

      return () => {
        connectionListeners.delete(listener);
      };
    },
    stop(): void {
      stopped = true;
      clearTimeout(retryTimer);
      clearInterval(ping);
      socket?.close();
      saving?.unsubscribe();
      for (const c of Object.values(collections)) void c.cleanup({ dependents: true });
      void outbox.cleanup({ dependents: true });
    },
  };
}
