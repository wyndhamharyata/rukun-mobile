import { vValidator } from "@hono/valibot-validator";
import { and, eq, isNull, lt } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import * as v from "valibot";
import { db } from "./db";
import { voiceJobs } from "./db/schema";
import type { AppEnv } from "./member";

const liveTimeoutMs = 20_000;
const keepMs = 7 * 86_400_000;
const drainBatch = 5;

// D1 keeps a row under 2 MB, so the base64 audio stays below that.
export const uploadSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  audio: v.pipe(v.string(), v.minLength(1), v.maxLength(1_900_000), v.base64()),
});

export const textSchema = v.object({ text: v.pipe(v.string(), v.maxLength(10_000)) });

export type VoiceOutgoing = { text: string } | { status: "waiting" } | { error: "not_found" };

/** The laptop transcriber, through its tunnel. Undefined when it is offline or failed. */
async function transcribeLive(audio: string): Promise<string | undefined> {
  try {
    const res = await fetch(`${env.STT_URL}/transcribe`, {
      method: "POST",
      headers: { authorization: `Bearer ${env.STT_SECRET}`, "content-type": "application/octet-stream" },
      body: Uint8Array.from(atob(audio), (char) => char.charCodeAt(0)),
      signal: AbortSignal.timeout(liveTimeoutMs),
    });

    if (!res.ok) return undefined;

    return ((await res.json()) as { text: string }).text;
  } catch {
    return undefined;
  }
}

const expired = () => lt(voiceJobs.createdAt, Date.now() - keepMs);

export const voiceApi = new Hono<AppEnv>()
  .post("/", vValidator("json", uploadSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const { id, audio } = c.req.valid("json");
    const [existing] = await db.select({ text: voiceJobs.text }).from(voiceJobs).where(eq(voiceJobs.id, id));

    if (existing)
      return existing.text === null
        ? c.json({ status: "waiting" } satisfies VoiceOutgoing, 202)
        : c.json({ text: existing.text } satisfies VoiceOutgoing);

    const text = await transcribeLive(audio);

    if (text !== undefined) return c.json({ text } satisfies VoiceOutgoing);

    await db
      .insert(voiceJobs)
      .values({ id, familyId, memberId: c.get("member")!.id, audio })
      .onConflictDoNothing();

    return c.json({ status: "waiting" } satisfies VoiceOutgoing, 202);
  })
  .get("/:jobId", async (c) => {
    const familyId = c.req.param("familyId")!;
    const jobId = c.req.param("jobId");

    await db.delete(voiceJobs).where(and(eq(voiceJobs.id, jobId), isNull(voiceJobs.text), expired()));

    const [job] = await db
      .select({ text: voiceJobs.text })
      .from(voiceJobs)
      .where(and(eq(voiceJobs.id, jobId), eq(voiceJobs.familyId, familyId)));

    if (!job) return c.json({ error: "not_found" } satisfies VoiceOutgoing, 404);
    if (job.text === null) return c.json({ status: "waiting" } satisfies VoiceOutgoing, 202);

    return c.json({ text: job.text } satisfies VoiceOutgoing);
  });

const laptopOnly = createMiddleware(async (c, next) => {
  const given = new TextEncoder().encode(c.req.header("authorization") ?? "");
  const wanted = new TextEncoder().encode(`Bearer ${env.STT_SECRET}`);
  const same = given.byteLength === wanted.byteLength && crypto.subtle.timingSafeEqual(given, wanted);

  if (!same) return c.json({ error: "unauthorized" }, 401);

  await next();
});

/** The laptop drains waiting recordings here when it comes back online. */
export const sttApi = new Hono()
  .use(laptopOnly)
  .get("/jobs", async (c) => {
    await db.delete(voiceJobs).where(and(isNull(voiceJobs.text), expired()));

    const jobs = await db
      .select({ id: voiceJobs.id, audio: voiceJobs.audio })
      .from(voiceJobs)
      .where(isNull(voiceJobs.text))
      .orderBy(voiceJobs.createdAt)
      .limit(drainBatch);

    return c.json({ jobs });
  })
  .post("/jobs/:jobId", vValidator("json", textSchema), async (c) => {
    const { text } = c.req.valid("json");

    await db
      .update(voiceJobs)
      .set({ text, audio: null })
      .where(and(eq(voiceJobs.id, c.req.param("jobId")), isNull(voiceJobs.text)));

    return c.body(null, 204);
  });
