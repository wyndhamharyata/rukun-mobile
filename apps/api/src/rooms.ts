import { vValidator } from "@hono/valibot-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { rooms } from "./db/schema";
import type { AppEnv } from "./member";

const roomColors = 6; // The same length as roomPalette in the phone's theme.

export const incomingSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.toLowerCase(),
    v.transform((name) => name.replace(/\s+/g, "-")),
    v.regex(/^[a-z0-9-]{1,24}$/),
  ),
});

export type Outgoing = { id: string } | { error: "taken" };

export const roomsApi = new Hono<AppEnv>().post("/", vValidator("json", incomingSchema), async (c) => {
  const familyId = c.req.param("familyId")!;
  const { name } = c.req.valid("json");
  const existing = await db
    .select({ name: rooms.name, color: rooms.color })
    .from(rooms)
    .where(eq(rooms.familyId, familyId));

  if (existing.some((room) => room.name === name)) {
    return c.json({ error: "taken" } satisfies Outgoing, 409);
  }

  const id = crypto.randomUUID();
  const used = new Set(existing.map((room) => room.color));
  const free = Array.from({ length: roomColors }, (_, i) => i).find((i) => !used.has(i));
  const color = free ?? existing.length % roomColors;

  await writeFamily(familyId, (version) => [
    db.insert(rooms).values({ id, familyId, name, color, version }).onConflictDoNothing(),
  ]);

  return c.json({ id } satisfies Outgoing, 201);
});
