import { and, eq, isNull } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { db } from "./db";
import { families, members, rooms, tasks } from "./db/schema";
import { day, jakartaDate } from "./push";
import { sendWhatsApp } from "./wa";

/**
 * 8.2c: the evening before a deadline (cron 11.00 UTC = 18.00 WIB), every open task due tomorrow is
 * reminded once: on WhatsApp for a member without the app (Plus and the task's WhatsApp toggle),
 * by push for a member with the app (the task's app notification toggle).
 */
export async function sendDueReminders(now: number): Promise<number> {
  const due = await db
    .select({
      id: tasks.id,
      title: tasks.title,
      dueOn: tasks.dueOn,
      notify: tasks.notify,
      whatsapp: tasks.whatsapp,
      assigneeId: tasks.assigneeId,
      noApp: members.noApp,
      phone: members.whatsapp,
      room: rooms.name,
      plusSince: families.plusSince,
    })
    .from(tasks)
    .innerJoin(members, eq(members.id, tasks.assigneeId))
    .innerJoin(rooms, eq(rooms.id, tasks.roomId))
    .innerJoin(families, eq(families.id, tasks.familyId))
    .where(and(eq(tasks.dueOn, jakartaDate(now + day)), isNull(tasks.doneAt), isNull(tasks.remindedAt)));
  let sent = 0;

  for (const task of due) {
    // Claim the task first, so a second run of the cron cannot remind it again.
    const claimed = await db
      .update(tasks)
      .set({ remindedAt: now })
      .where(and(eq(tasks.id, task.id), isNull(tasks.remindedAt)))
      .returning({ id: tasks.id });

    if (claimed.length === 0) continue;

    if (task.noApp) {
      if (!task.whatsapp || task.plusSince == null || !task.phone) continue;

      await sendWhatsApp({
        phone: task.phone,
        kind: "reminder",
        taskId: task.id,
        body: `Pengingat: ${task.title}\nDeadline besok · #${task.room}\nBalas SELESAI bila sudah.`,
      });
    } else if (task.notify) {
      await env.PushQueue.send({
        assigneeId: task.assigneeId,
        from: "",
        title: task.title,
        dueOn: task.dueOn,
        room: task.room,
        reminder: true,
      });
    } else continue;

    sent++;
  }

  return sent;
}
