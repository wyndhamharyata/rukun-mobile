import { vValidator } from "@hono/valibot-validator";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { families, members, rooms } from "./db/schema";
import { signedIn, type AppEnv } from "./member";

export const starterRooms = ["acara-keluarga", "orang-tua", "kucing"] as const;

export const incomingSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
  rooms: v.pipe(
    v.array(v.picklist(starterRooms)),
    v.checkItems((room, i, all) => all.indexOf(room) === i),
  ),
});

export type Outgoing =
  { member: typeof members.$inferSelect | null } | { familyId: string } | { error: "already_in_family" };

// No 0/O or 1/I, so a code read aloud over the phone survives.
const codeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const inviteCode = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => codeAlphabet[b % codeAlphabet.length]).join("");

export const familiesApi = new Hono<AppEnv>()
  .get("/me", signedIn, (c) => c.json({ member: c.get("member") ?? null } satisfies Outgoing))
  .post("/families", signedIn, vValidator("json", incomingSchema), async (c) => {
    if (c.get("member")) return c.json({ error: "already_in_family" } satisfies Outgoing, 409);
    const { name, rooms: picked } = c.req.valid("json");
    const user = c.get("user");
    const familyId = crypto.randomUUID();

    // A new family starts at version 1 and nobody listens yet, so it needs no familyWrite and no poke.
    await db.batch([
      db.insert(families).values({ id: familyId, name, inviteCode: inviteCode() }),
      db.insert(members).values({
        id: crypto.randomUUID(),
        familyId,
        userId: user.id,
        name: user.name,
        initials: user.name.trim().charAt(0).toUpperCase(),
        color: 0,
        role: "admin",
        display: "standar",
        version: 1,
      }),
      ...picked.map((room) =>
        db
          .insert(rooms)
          .values({ id: crypto.randomUUID(), familyId, name: room, color: starterRooms.indexOf(room), version: 1 }),
      ),
    ]);
    return c.json({ familyId } satisfies Outgoing, 201);
  });
