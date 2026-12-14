import { vValidator } from "@hono/valibot-validator";
import { and, eq, gt } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { families, members, messages, roomReads, rooms, tasks } from "./db/schema";
import type { AppEnv } from "./member";

export const incomingSchema = v.object({
  since: v.optional(v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(0)), "0"),
});

export type Outgoing = {
  version: number;
  families: (typeof families.$inferSelect)[];
  members: (typeof members.$inferSelect)[];
  rooms: (typeof rooms.$inferSelect)[];
  messages: (typeof messages.$inferSelect)[];
  reads: (typeof roomReads.$inferSelect)[];
  tasks: (typeof tasks.$inferSelect)[];
};

// shortcut: the first pull returns the whole family history. Page it once a family passes a few thousand messages.
export const sync = new Hono<AppEnv>().get("/", vValidator("query", incomingSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const { since } = c.req.valid("query");
  const [family, memberRows, roomRows, messageRows, readRows, taskRows] = await db.batch([
    db.select().from(families).where(eq(families.id, familyId)),
    db
      .select()
      .from(members)
      .where(and(eq(members.familyId, familyId), gt(members.version, since))),
    db
      .select()
      .from(rooms)
      .where(and(eq(rooms.familyId, familyId), gt(rooms.version, since))),
    db
      .select()
      .from(messages)
      .where(and(eq(messages.familyId, familyId), gt(messages.version, since))),
    db
      .select()
      .from(roomReads)
      .where(and(eq(roomReads.familyId, familyId), gt(roomReads.version, since))),
    db
      .select()
      .from(tasks)
      .where(and(eq(tasks.familyId, familyId), gt(tasks.version, since))),
  ]);

  return c.json({
    version: family[0].version,
    families: family,
    members: memberRows,
    rooms: roomRows,
    messages: messageRows,
    reads: readRows,
    tasks: taskRows,
  } satisfies Outgoing);
});
