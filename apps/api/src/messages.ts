import { vValidator } from "@hono/valibot-validator";
import { and, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { messages, roomReads, rooms } from "./db/schema";
import type { AppEnv } from "./member";

export const sendSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  body: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(2000)),
  voice: v.optional(v.boolean(), false),
});

export const readSchema = v.object({ readAt: v.pipe(v.number(), v.integer(), v.minValue(0)) });

export type SendOutgoing = { id: string } | { error: "not_found" };

export type ReadOutgoing = { error: "not_found" };

async function isMissingRoom(familyId: string, roomId: string): Promise<boolean> {
  const [room] = await db
    .select({ id: rooms.id })
    .from(rooms)
    .where(and(eq(rooms.id, roomId), eq(rooms.familyId, familyId)));

  return !room;
}

export const messagesApi = new Hono<AppEnv>()
  .post("/messages", vValidator("json", sendSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const roomId = c.req.param("roomId")!;

    if (await isMissingRoom(familyId, roomId)) return c.json({ error: "not_found" } satisfies SendOutgoing, 404);

    const { id, body, voice } = c.req.valid("json");
    const [existing] = await db.select({ id: messages.id }).from(messages).where(eq(messages.id, id));

    if (existing) return c.json({ id } satisfies SendOutgoing);

    const memberId = c.get("member")!.id;

    await writeFamily(familyId, (version) => [
      db.insert(messages).values({ id, familyId, roomId, memberId, body, voice, version }).onConflictDoNothing(),
    ]);

    return c.json({ id } satisfies SendOutgoing, 201);
  })
  .post("/read", vValidator("json", readSchema), async (c) => {
    const familyId = c.req.param("familyId")!;
    const roomId = c.req.param("roomId")!;

    if (await isMissingRoom(familyId, roomId)) return c.json({ error: "not_found" } satisfies ReadOutgoing, 404);

    const { readAt } = c.req.valid("json");
    const memberId = c.get("member")!.id;

    await writeFamily(familyId, (version) => [
      db
        .insert(roomReads)
        .values({ familyId, roomId, memberId, readAt, version })
        .onConflictDoUpdate({
          target: [roomReads.roomId, roomReads.memberId],
          set: { readAt: sql`max(${roomReads.readAt}, excluded.read_at)`, version },
        }),
    ]);

    return c.body(null, 204);
  });
