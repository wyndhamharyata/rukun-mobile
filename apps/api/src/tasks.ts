import { vValidator } from "@hono/valibot-validator";
import { and, eq } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { Hono } from "hono";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { members, messages, rooms, tasks } from "./db/schema";
import type { AppEnv } from "./member";
import { hasPlus } from "./plus";
import { toDueLabel } from "./push";
import { sendWhatsApp } from "./wa";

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
  whatsapp: v.optional(v.boolean(), false),
});

export const doneSchema = v.object({ done: v.boolean() });

export type CreateOutgoing = { id: string } | { error: "not_found" } | { error: "plus_required" };

export type DoneOutgoing = { error: "not_found" } | { error: "forbidden" };

export const tasksApi = new Hono<AppEnv>()
  .post("/", vValidator("json", createSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const { id, messageId, title, assigneeId, dueOn, notify, whatsapp } = c.req.valid("json");

    const [existing] = await db.select({ id: tasks.id }).from(tasks).where(eq(tasks.id, id));

    if (existing) return c.json({ id } satisfies CreateOutgoing);

    const [message] = await db
      .select({ roomId: messages.roomId, room: rooms.name })
      .from(messages)
      .innerJoin(rooms, eq(rooms.id, messages.roomId))
      .where(and(eq(messages.id, messageId), eq(messages.familyId, familyId)));

    if (!message) return c.json({ error: "not_found" } satisfies CreateOutgoing, 404);

    const [assignee] = await db
      .select({ id: members.id, noApp: members.noApp, whatsapp: members.whatsapp })
      .from(members)
      .where(and(eq(members.id, assigneeId), eq(members.familyId, familyId)));

    if (!assignee) return c.json({ error: "not_found" } satisfies CreateOutgoing, 404);

    if (whatsapp && !(await hasPlus(familyId))) {
      return c.json({ error: "plus_required" } satisfies CreateOutgoing, 403);
    }

    const creator = c.get("member")!;
    const createdBy = creator.id;

    await writeFamily(familyId, (version) => [
      db
        .insert(tasks)
        .values({
          id,
          familyId,
          messageId,
          roomId: message.roomId,
          title,
          assigneeId,
          createdBy,
          dueOn,
          notify,
          whatsapp,
          version,
        })
        .onConflictDoNothing(),
    ]);

    if (notify) await env.PushQueue.send({ assigneeId, from: creator.name, title, dueOn, room: message.room });

    // 8.2b: a member without the app hears about the task on WhatsApp (Plus, checked above).
    if (whatsapp && assignee.noApp && assignee.whatsapp) {
      await sendWhatsApp({
        phone: assignee.whatsapp,
        kind: "task",
        taskId: id,
        body: `${creator.name} memberi Anda tugas: ${title}\nDeadline ${toDueLabel(dueOn, Date.now())} · #${message.room}\nBalas SELESAI bila sudah.`,
      });
    }

    return c.json({ id } satisfies CreateOutgoing, 201);
  })
  .post("/:taskId/done", vValidator("json", doneSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const taskId = c.req.param("taskId")!;
    const { done } = c.req.valid("json");
    const memberId = c.get("member")!.id;

    const [task] = await db
      .select({ assigneeId: tasks.assigneeId, createdBy: tasks.createdBy })
      .from(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.familyId, familyId)));

    const mayChange = task?.assigneeId === memberId || task?.createdBy === memberId;

    if (!task) return c.json({ error: "not_found" } satisfies DoneOutgoing, 404);
    if (!mayChange) return c.json({ error: "forbidden" } satisfies DoneOutgoing, 403);

    await writeFamily(familyId, (version) => [
      db
        .update(tasks)
        .set({ doneAt: done ? Date.now() : null, doneBy: done ? memberId : null, version })
        .where(and(eq(tasks.id, taskId), eq(tasks.familyId, familyId))),
    ]);

    return c.body(null, 204);
  });
