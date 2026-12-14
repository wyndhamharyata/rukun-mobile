import { vValidator } from "@hono/valibot-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { phoneSchema } from "./auth";
import { db, writeFamily } from "./db";
import { members } from "./db/schema";
import type { AppEnv } from "./member";

const palette = 8;

export const incomingSchema = v.variant("noApp", [
  v.object({
    name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
    display: v.picklist(["standard", "simple"]),
    noApp: v.literal(false),
  }),
  v.object({
    name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
    display: v.picklist(["standard", "simple"]),
    noApp: v.literal(true),
    whatsapp: phoneSchema,
  }),
]);

export type Outgoing = { id: string };

/** First letter, plus the next consonant when another member already uses that letter: B for Bima, By for Bayu. */
export function toInitials(name: string, taken: string[]): string {
  const trimmed = name.trim();
  const one = [...trimmed][0].toUpperCase();
  const consonant = trimmed.slice(1).match(/[^aeiou\s]/i)?.[0] ?? trimmed.charAt(1);

  return taken.includes(one) ? one + consonant.toLowerCase() : one;
}

export async function addMember(
  familyId: string,
  row: { name: string; display: "standard" | "simple"; noApp: boolean; whatsapp?: string; userId?: string },
): Promise<string> {
  const existing = await db.select({ initials: members.initials }).from(members).where(eq(members.familyId, familyId));
  const id = crypto.randomUUID();
  const initials = toInitials(
    row.name,
    existing.map((m) => m.initials),
  );

  await writeFamily(familyId, (version) => [
    db
      .insert(members)
      .values({ id, familyId, ...row, initials, color: existing.length % palette, role: "member", version }),
  ]);

  return id;
}

export const meSchema = v.object({
  display: v.picklist(["standard", "simple"]),
  fontSize: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(4)),
});

export const membersApi = new Hono<AppEnv>()
  .post("/", vValidator("json", incomingSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const id = await addMember(familyId, c.req.valid("json"));
    return c.json({ id } satisfies Outgoing, 201);
  })
  .patch("/me", vValidator("json", meSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const memberId = c.get("member")!.id;

    await writeFamily(familyId, (version) => [
      db
        .update(members)
        .set({ ...c.req.valid("json"), version })
        .where(eq(members.id, memberId)),
    ]);

    return c.body(null, 204);
  });
