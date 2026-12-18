import { vValidator } from "@hono/valibot-validator";
import { and, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { pushTokens } from "./db/schema";
import type { AppEnv } from "./member";

const EXPO_PUSH = "https://exp.host/--/api/v2/push/send";
const NEW_TASK = "memberi Anda tugas";
const REMINDER = "Pengingat tugas";
const expoTimeoutMs = 10_000;

export const tokenSchema = v.object({ token: v.pipe(v.string(), v.regex(/^Expo(nent)?PushToken\[.+\]$/)) });

export const pushApi = new Hono<AppEnv>()
  .put("/", vValidator("json", tokenSchema), async (c) => {
    const memberId = c.get("member")!.id;
    const { token } = c.req.valid("json");

    await db
      .insert(pushTokens)
      .values({ token, memberId })
      .onConflictDoUpdate({ target: pushTokens.token, set: { memberId } });

    return c.body(null, 204);
  })
  .delete("/", vValidator("json", tokenSchema), async (c) => {
    const memberId = c.get("member")!.id;
    const { token } = c.req.valid("json");

    await db.delete(pushTokens).where(and(eq(pushTokens.token, token), eq(pushTokens.memberId, memberId)));

    return c.body(null, 204);
  });

export type TaskPush = {
  assigneeId: string;
  from: string;
  title: string;
  dueOn: string;
  room: string;
  reminder?: boolean;
};

export const day = 86_400_000;
export const jakartaDate = (time: number) => new Date(time + 7 * 3_600_000).toISOString().slice(0, 10);
const shortDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** The deadline as hi-fi 10 says it: "hari ini", "besok", or "Sab, 19 Des". */
export function toDueLabel(dueOn: string, now: number): string {
  if (dueOn === jakartaDate(now)) return "hari ini";
  if (dueOn === jakartaDate(now + day)) return "besok";

  return shortDate.format(new Date(`${dueOn}T00:00:00Z`));
}

/** Queue consumer: a push Expo didn't take is retried by the queue, up to max_retries. */
export async function sendTaskPushes(batch: MessageBatch<TaskPush>): Promise<void> {
  for (const message of batch.messages) {
    if (await sendTaskPush(message.body)) message.ack();
    else message.retry();
  }
}

async function sendTaskPush(push: TaskPush): Promise<boolean> {
  const rows = await db
    .select({ token: pushTokens.token })
    .from(pushTokens)
    .where(eq(pushTokens.memberId, push.assigneeId));

  if (rows.length === 0) return true;

  try {
    const res = await fetch(EXPO_PUSH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(
        rows.map((row) => ({
          to: row.token,
          title: push.reminder ? REMINDER : `${push.from} ${NEW_TASK}`,
          body: `${push.title}\nDeadline ${toDueLabel(push.dueOn, Date.now())} · #${push.room}`,
          data: { url: "/today" },
        })),
      ),
      signal: AbortSignal.timeout(expoTimeoutMs),
    });

    if (!res.ok) {
      console.error("Expo push refused", res.status, await res.text());
      return false;
    }

    const { data } = (await res.json()) as {
      data: { status: string; message?: string; details?: { error?: string } }[];
    };
    const dead: string[] = [];

    for (const [i, ticket] of data.entries()) {
      if (ticket.status === "ok") continue;

      console.error("Expo push refused a ticket", ticket.message);
      if (ticket.details?.error === "DeviceNotRegistered") dead.push(rows[i].token);
    }

    if (dead.length > 0) await db.delete(pushTokens).where(inArray(pushTokens.token, dead));

    return true;
  } catch (error) {
    console.error("Expo push failed", error);
    return false;
  }
}
