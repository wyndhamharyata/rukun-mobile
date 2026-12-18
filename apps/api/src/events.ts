import { vValidator } from "@hono/valibot-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { events, messages } from "./db/schema";
import type { AppEnv } from "./member";

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const createSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  messageId: v.pipe(v.string(), v.uuid()),
  title: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(120)),
  startsOn: v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/), v.check(isRealDate)),
  startsAt: v.nullable(v.pipe(v.string(), v.regex(/^([01]\d|2[0-3]):[0-5]\d$/))),
  place: v.nullable(v.pipe(v.string(), v.trim(), v.maxLength(120))),
});

export type CreateOutgoing = { id: string } | { error: "not_found" };

export const eventsApi = new Hono<AppEnv>().post("/", vValidator("json", createSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const { id, messageId, title, startsOn, startsAt, place } = c.req.valid("json");
  const [existing] = await db.select({ id: events.id }).from(events).where(eq(events.id, id));

  if (existing) return c.json({ id } satisfies CreateOutgoing);

  const [message] = await db
    .select({ roomId: messages.roomId })
    .from(messages)
    .where(and(eq(messages.id, messageId), eq(messages.familyId, familyId)));

  if (!message) return c.json({ error: "not_found" } satisfies CreateOutgoing, 404);

  await writeFamily(familyId, (version) => [
    db
      .insert(events)
      .values({
        id,
        familyId,
        messageId,
        roomId: message.roomId,
        title,
        startsOn,
        startsAt,
        place: place || null,
        createdBy: c.get("member")!.id,
        version,
      })
      .onConflictDoNothing(),
  ]);

  return c.json({ id } satisfies CreateOutgoing, 201);
});
