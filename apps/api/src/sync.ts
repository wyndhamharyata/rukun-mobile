import { vValidator } from "@hono/valibot-validator";
import { and, eq, getTableColumns, gt, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { user } from "./db/auth-schema";
import { events, families, members, messages, roomReads, rooms, tasks } from "./db/schema";
import type { AppEnv } from "./member";

export const incomingSchema = v.object({
  since: v.optional(v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(0)), "0"),
});

export type Outgoing = {
  version: number;
  families: (typeof families.$inferSelect)[];
  members: (typeof members.$inferSelect & { phone: string | null })[];
  rooms: (typeof rooms.$inferSelect)[];
  messages: (typeof messages.$inferSelect)[];
  reads: (typeof roomReads.$inferSelect)[];
  tasks: (typeof tasks.$inferSelect)[];
  events: (typeof events.$inferSelect)[];
};

// shortcut: the first pull returns the whole family history. Page it once a family passes a few thousand messages.
export const sync = new Hono<AppEnv>().get("/", vValidator("query", incomingSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const { since } = c.req.valid("query");
  const [family, memberRows, roomRows, messageRows, readRows, taskRows, eventRows] = await db.batch([
    db.select().from(families).where(eq(families.id, familyId)),
    // phone is what the Telepon tab dials: the account's number once claimed, else the WhatsApp number from B1
    db
      .select({
        ...getTableColumns(members),
        phone: sql<string | null>`coalesce(${user.phoneNumber}, ${members.whatsapp})`,
      })
      .from(members)
      .leftJoin(user, eq(user.id, members.userId))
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
    db
      .select()
      .from(events)
      .where(and(eq(events.familyId, familyId), gt(events.version, since))),
  ]);

  return c.json({
    version: family[0].version,
    families: family,
    members: memberRows,
    rooms: roomRows,
    messages: messageRows,
    reads: readRows,
    tasks: taskRows,
    events: eventRows,
  } satisfies Outgoing);
});
