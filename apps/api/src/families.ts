import { vValidator } from "@hono/valibot-validator";
import { Hono } from "hono";
import * as v from "valibot";
import { db } from "./db";
import { families, members, rooms } from "./db/schema";
import { signedIn, type AppEnv } from "./member";
import { toInitials } from "./members";
import { starterRooms } from "./starter-rooms";

export const incomingSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(40)),
  rooms: v.pipe(
    v.array(v.picklist(starterRooms)),
    v.checkItems((room, i, all) => all.indexOf(room) === i),
  ),
});

export type MeOutgoing = { member: typeof members.$inferSelect | null };

export type CreateOutgoing = { familyId: string } | { error: "already_in_family" };

const codeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const createInviteCode = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => codeAlphabet[b % codeAlphabet.length]).join("");

export const familiesApi = new Hono<AppEnv>()
  .get("/me", signedIn, (c) => c.json({ member: c.get("member") ?? null } satisfies MeOutgoing))
  .post("/families", signedIn, vValidator("json", incomingSchema), async (c) => {
    if (c.get("member")) return c.json({ error: "already_in_family" } satisfies CreateOutgoing, 409);

    const { name, rooms: picked } = c.req.valid("json");
    const user = c.get("user");
    const familyId = crypto.randomUUID();

    // A new family starts at version 1 and nobody listens yet, so it needs no writeFamily and no poke.
    await db.batch([
      db.insert(families).values({ id: familyId, name, inviteCode: createInviteCode() }),
      db.insert(members).values({
        id: crypto.randomUUID(),
        familyId,
        userId: user.id,
        name: user.name,
        initials: toInitials(user.name, []),
        color: 0,
        role: "admin",
        display: "standard",
        version: 1,
      }),
      ...picked.map((room) =>
        db
          .insert(rooms)
          .values({ id: crypto.randomUUID(), familyId, name: room, color: starterRooms.indexOf(room), version: 1 }),
      ),
    ]);

    return c.json({ familyId } satisfies CreateOutgoing, 201);
  });
