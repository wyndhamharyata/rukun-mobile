import { vValidator } from "@hono/valibot-validator";
import { and, desc, eq, or, sql, type SQLWrapper } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { events, messages, tasks } from "./db/schema";
import type { AppEnv } from "./member";

const limit = 30;

export const incomingSchema = v.object({
  q: v.pipe(v.string(), v.trim(), v.minLength(2), v.maxLength(100)),
  // Hi-fi 15: SEMUA, ACARA, TUGAS. Messages show under SEMUA only.
  type: v.optional(v.picklist(["all", "event", "task"]), "all"),
});

export type SearchHit = { kind: "event" | "message" | "task"; id: string; messageId: string; roomId: string };
export type SearchOutgoing = { hits: SearchHit[] };

// shortcut: LIKE scans one family's rows. Move to a D1 FTS5 table once a family has tens of thousands of messages.
const contains = (q: string) => `%${q.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
const matches = (column: SQLWrapper, pattern: string) => sql`${column} like ${pattern} escape '\\'`;

/** 9.1a: keyword search over the family's events, messages and tasks, newest first in each kind. */
export const searchApi = new Hono<AppEnv>().get("/", vValidator("query", incomingSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const { q, type } = c.req.valid("query");
  const pattern = contains(q);
  const hits: SearchHit[] = [];

  if (type !== "task") {
    const rows = await db
      .select({ id: events.id, messageId: events.messageId, roomId: events.roomId })
      .from(events)
      .where(and(eq(events.familyId, familyId), or(matches(events.title, pattern), matches(events.place, pattern))))
      .orderBy(desc(events.startsOn))
      .limit(limit);

    hits.push(...rows.map((row) => ({ kind: "event" as const, ...row })));
  }

  if (type === "all") {
    const rows = await db
      .select({ id: messages.id, messageId: messages.id, roomId: messages.roomId })
      .from(messages)
      .where(and(eq(messages.familyId, familyId), matches(messages.body, pattern)))
      .orderBy(desc(messages.createdAt))
      .limit(limit);

    hits.push(...rows.map((row) => ({ kind: "message" as const, ...row })));
  }

  if (type !== "event") {
    const rows = await db
      .select({ id: tasks.id, messageId: tasks.messageId, roomId: tasks.roomId })
      .from(tasks)
      .where(and(eq(tasks.familyId, familyId), matches(tasks.title, pattern)))
      .orderBy(desc(tasks.createdAt))
      .limit(limit);

    hits.push(...rows.map((row) => ({ kind: "task" as const, ...row })));
  }

  return c.json({ hits } satisfies SearchOutgoing);
});
