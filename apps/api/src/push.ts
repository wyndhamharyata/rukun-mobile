import { vValidator } from "@hono/valibot-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { pushTokens } from "./db/schema";
import type { AppEnv } from "./member";

const EXPO_PUSH = "https://exp.host/--/api/v2/push/send";

export const tokenSchema = v.object({ token: v.pipe(v.string(), v.regex(/^Expo(nent)?PushToken\[.+\]$/)) });

/** One row per device token. A token that moves to another account follows it. */
export const pushApi = new Hono<AppEnv>().put("/", vValidator("json", tokenSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const memberId = c.get("member")!.id;
  const { token } = c.req.valid("json");

  await db
    .insert(pushTokens)
    .values({ token, familyId, memberId })
    .onConflictDoUpdate({ target: pushTokens.token, set: { familyId, memberId } });

  return c.body(null, 204);
});

// shortcut: one attempt inside waitUntil, no retry. Move to a Cloudflare Queue when a missed push matters.
export async function pushNewTask(task: { assigneeId: string; title: string }, from: string): Promise<void> {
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
          title: `${from} memberi Anda tugas`,
          body: task.title,
          data: { url: "/today" },
        })),
      ),
    });

    if (!res.ok) console.error("Expo push refused", res.status, await res.text());
  } catch (error) {
    console.error("Expo push failed", error);
  }
}
