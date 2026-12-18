import { and, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { db, writeFamily } from "./db";
import { members, tasks, waMessages, waNumbers } from "./db/schema";

export type WaJob = { waId: string };
type Kind = (typeof waMessages.$inferInsert)["kind"];

// The queue retries 3 times, so the 4th attempt is the last.
const lastAttempt = 4;

/**
 * 8.2a: the one WhatsApp sender. Decision D8: the transport is simulated. With WA_SIM (local and dev)
 * messages show on /sim/wa; production only logs them. Business-initiated messages need the number's
 * opt-in; a login link answers the member's own request, so it needs none.
 */
export async function sendWhatsApp(message: { phone: string; kind: Kind; body: string; taskId?: string }) {
  const id = crypto.randomUUID();
  const [number] = await db.select().from(waNumbers).where(eq(waNumbers.phone, message.phone));
  const optedIn = message.kind === "login" || number?.optedInAt != null;

  await db.insert(waMessages).values({ id, ...message, direction: "out", status: optedIn ? "queued" : "no_optin" });

  if (optedIn) await env.WaQueue.send({ waId: id } satisfies WaJob);

  return id;
}

/** Queue consumer. A failed delivery is retried by the queue, then recorded as failed for KIRIM ULANG. */
export async function deliverWhatsApp(message: Message<WaJob>): Promise<void> {
  const [row] = await db.select().from(waMessages).where(eq(waMessages.id, message.body.waId));

  if (!row) return message.ack();

  const [number] = await db.select().from(waNumbers).where(eq(waNumbers.phone, row.phone));

  if (env.WA_SIM && number?.unreachable) {
    if (message.attempts < lastAttempt) return message.retry();

    await db.update(waMessages).set({ status: "failed" }).where(eq(waMessages.id, row.id));
    return message.ack();
  }

  if (!env.WA_SIM) console.log(`whatsapp to ${row.phone}: ${row.body}`);

  await db.update(waMessages).set({ status: "sent" }).where(eq(waMessages.id, row.id));
  message.ack();
}

export async function resendWhatsApp(id: string): Promise<void> {
  await db.update(waMessages).set({ status: "queued" }).where(eq(waMessages.id, id));
  await env.WaQueue.send({ waId: id } satisfies WaJob);
}

/** A message from a member's WhatsApp. The webhook and the simulation both arrive here. */
export async function receiveWhatsApp(phone: string, reply: { text: string; taskId?: string }) {
  const optin = /^halo rukun/i.test(reply.text.trim());

  await db.insert(waMessages).values({
    id: crypto.randomUUID(),
    phone,
    direction: "in",
    kind: optin ? "optin" : "reply",
    body: reply.text,
    taskId: reply.taskId,
    status: "received",
  });

  if (optin) {
    await db
      .insert(waNumbers)
      .values({ phone, optedInAt: Date.now() })
      .onConflictDoUpdate({ target: waNumbers.phone, set: { optedInAt: sql`excluded.opted_in_at` } });
  }

  if (/^\s*selesai\b/i.test(reply.text)) await markDoneFromWhatsApp(phone, reply.taskId);
}

/**
 * 8.3: SELESAI from the assignee's own WhatsApp marks the task done, as 4.2 does in the app.
 * The button names its task; typed SELESAI means the task of the last message that carried one.
 * Unknown numbers, other members' tasks and tasks already done are ignored.
 */
async function markDoneFromWhatsApp(phone: string, buttonTaskId?: string): Promise<void> {
  const [last] = buttonTaskId
    ? [{ taskId: buttonTaskId }]
    : await db
        .select({ taskId: waMessages.taskId })
        .from(waMessages)
        .where(and(eq(waMessages.phone, phone), eq(waMessages.direction, "out"), isNotNull(waMessages.taskId)))
        .orderBy(desc(waMessages.createdAt))
        .limit(1);

  if (!last?.taskId) return;

  const [task] = await db
    .select({ id: tasks.id, familyId: tasks.familyId, title: tasks.title, assigneeId: tasks.assigneeId })
    .from(tasks)
    .innerJoin(members, eq(members.id, tasks.assigneeId))
    .where(and(eq(tasks.id, last.taskId), eq(members.whatsapp, phone), isNull(tasks.doneAt)));

  if (!task) return;

  await writeFamily(task.familyId, (version) => [
    db
      .update(tasks)
      .set({ doneAt: Date.now(), doneBy: task.assigneeId, version })
      .where(and(eq(tasks.id, task.id), isNull(tasks.doneAt))),
  ]);
  await sendWhatsApp({ phone, kind: "reply", body: `Terima kasih. "${task.title}" ditandai selesai.` });
}
