import { vValidator } from "@hono/valibot-validator";
import { env } from "cloudflare:workers";
import { Hono } from "hono";
import * as v from "valibot";
import type { AppEnv } from "./member";

const laptopTimeoutMs = 10_000;
const isoDate = v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/));
const clock = v.pipe(v.string(), v.regex(/^([01]\d|2[0-3]):[0-5]\d$/));
const place = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(120));

export const incomingSchema = v.object({
  text: v.pipe(v.string(), v.minLength(1), v.maxLength(2000)),
  sentOn: isoDate,
  guess: v.object({
    startsOn: v.optional(isoDate),
    startsAt: v.optional(clock),
    place: v.optional(place),
  }),
});

// The laptop model's answer crosses a trust boundary, so it is checked like any request.
const answerSchema = v.object({
  // The words that say the day ("Minggu", "tgl 9 bulan depan"); the phone turns them into a date.
  dateWords: v.nullable(v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(60))),
  startsAt: v.nullable(clock),
  place: v.nullable(place),
});

export type ParseOutgoing = v.InferOutput<typeof answerSchema> | { error: "offline" } | { error: "bad_answer" };

/** 5.2: the laptop model revises the phone's rule-based guess. Offline means the guess stands. */
export const parseEventApi = new Hono<AppEnv>().post("/", vValidator("json", incomingSchema), async (c) => {
  let raw: unknown;

  try {
    const res = await fetch(`${env.STT_URL}/parse-event`, {
      method: "POST",
      headers: { authorization: `Bearer ${env.STT_SECRET}`, "content-type": "application/json" },
      body: JSON.stringify(c.req.valid("json")),
      signal: AbortSignal.timeout(laptopTimeoutMs),
    });

    if (!res.ok) return c.json({ error: "offline" } satisfies ParseOutgoing, 503);

    raw = await res.json();
  } catch {
    return c.json({ error: "offline" } satisfies ParseOutgoing, 503);
  }

  const answer = v.safeParse(answerSchema, raw);

  if (!answer.success) return c.json({ error: "bad_answer" } satisfies ParseOutgoing, 502);

  return c.json(answer.output satisfies ParseOutgoing);
});
