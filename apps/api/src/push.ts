import { vValidator } from "@hono/valibot-validator";
import { and, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { pushTokens } from "./db/schema";
import type { AppEnv } from "./member";

const EXPO_PUSH = "https://exp.host/--/api/v2/push/send";
const NEW_TASK = "memberi Anda tugas";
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

// shortcut: one attempt inside waitUntil, no retry. Move to a Cloudflare Queue when a missed push matters.
export async function sendTaskPush(task: { assigneeId: string; title: string }, from: string): Promise<void> {
  const rows = await db
    .select({ token: pushTokens.token })
    .from(pushTokens)
    .where(eq(pushTokens.memberId, task.assigneeId));

  if (rows.length === 0) return;

  try {
    const res = await fetch(EXPO_PUSH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(
        rows.map((row) => ({
          to: row.token,
          title: `${from} ${NEW_TASK}`,
          body: task.title,
          data: { url: "/today" },
        })),
      ),
      signal: AbortSignal.timeout(expoTimeoutMs),
    });

    if (!res.ok) {
      console.error("Expo push refused", res.status, await res.text());
      return;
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
  } catch (error) {
    console.error("Expo push failed", error);
  }
}
