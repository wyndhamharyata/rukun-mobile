import { vValidator } from "@hono/valibot-validator";
import { count, eq } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { members } from "./db/schema";
import type { AppEnv } from "./member";

const palette = 8;

export const phoneSchema = v.pipe(v.string(), v.regex(/^\+628\d{8,11}$/));

export const incomingSchema = v.variant("noApp", [
  v.object({
    name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
    display: v.picklist(["standar", "sederhana"]),
    noApp: v.literal(false),
  }),
  v.object({
    name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
    display: v.picklist(["standar", "sederhana"]),
    noApp: v.literal(true),
    whatsapp: phoneSchema,
  }),
]);

export type Outgoing = { id: string };

/** First letter, plus the next consonant when another member already uses that letter: B for Bapak, By for Bayu. */
export function toInitials(name: string, taken: string[]): string {
  const one = name.charAt(0).toUpperCase();
  const consonant = name.slice(1).match(/[^aeiou\s]/i)?.[0] ?? name.charAt(1);
  return taken.includes(one) ? one + consonant.toLowerCase() : one;
}

export async function addMember(
  familyId: string,
  row: { name: string; display: "standar" | "sederhana"; noApp: boolean; whatsapp?: string; userId?: string },
): Promise<string> {
  const existing = await db.select({ initials: members.initials }).from(members).where(eq(members.familyId, familyId));
  const [{ n }] = await db.select({ n: count() }).from(members).where(eq(members.familyId, familyId));
  const id = crypto.randomUUID();
  const initials = toInitials(
    row.name,
    existing.map((m) => m.initials),
  );

  await writeFamily(familyId, (version) => [
    db.insert(members).values({ id, familyId, ...row, initials, color: n % palette, role: "member", version }),
  ]);

  return id;
}

export const membersApi = new Hono<AppEnv>().post("/", vValidator("json", incomingSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const id = await addMember(familyId, c.req.valid("json"));
  return c.json({ id } satisfies Outgoing, 201);
});
