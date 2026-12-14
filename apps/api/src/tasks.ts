import { vValidator } from "@hono/valibot-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { members, messages, tasks } from "./db/schema";
import type { AppEnv } from "./member";

export const createSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  messageId: v.pipe(v.string(), v.uuid()),
  title: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(120)),
  assigneeId: v.pipe(v.string(), v.minLength(1)),
  dueOn: v.pipe(
    v.string(),
    v.regex(/^\d{4}-\d{2}-\d{2}$/),
    v.check((value) => {
      const date = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }),
  ),
  notify: v.boolean(),
});

export type CreateOutgoing = { id: string } | { error: "not_found" };

export const tasksApi = new Hono<AppEnv>().post("/", vValidator("json", createSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const { id, messageId, title, assigneeId, dueOn, notify } = c.req.valid("json");

  const [existing] = await db.select({ id: tasks.id }).from(tasks).where(eq(tasks.id, id));

  if (existing) return c.json({ id } satisfies CreateOutgoing);

  const [message] = await db
    .select({ roomId: messages.roomId })
    .from(messages)
    .where(and(eq(messages.id, messageId), eq(messages.familyId, familyId)));

  if (!message) return c.json({ error: "not_found" } satisfies CreateOutgoing, 404);

  const [assignee] = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.id, assigneeId), eq(members.familyId, familyId)));

  if (!assignee) return c.json({ error: "not_found" } satisfies CreateOutgoing, 404);

  const createdBy = c.get("member")!.id;

  await writeFamily(familyId, (version) => [
    db
      .insert(tasks)
      .values({ id, familyId, messageId, roomId: message.roomId, title, assigneeId, createdBy, dueOn, notify, version })
      .onConflictDoNothing(),
  ]);

  return c.json({ id } satisfies CreateOutgoing, 201);
});
