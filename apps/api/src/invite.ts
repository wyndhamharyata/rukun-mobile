import { vValidator } from "@hono/valibot-validator";
import { and, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { db, familyWrite } from "./db";
import { families, members } from "./db/schema";
import { signedIn, type AppEnv } from "./member";
import { addMember } from "./members";

export const incomingSchema = v.object({ memberId: v.optional(v.string()) });

type Preview = {
  family: { id: string; name: string };
  members: {
    id: string;
    name: string;
    initials: string;
    color: number;
    role: "admin" | "member";
    noApp: boolean;
    joined: boolean;
  }[];
};

export type Outgoing =
  | Preview
  | { familyId: string }
  | { error: "not_found" }
  | { error: "other_family"; familyName: string }
  | { error: "taken" };

export async function findFamilyByCode(code: string): Promise<typeof families.$inferSelect | undefined> {
  const [family] = await db.select().from(families).where(eq(families.inviteCode, code.toUpperCase()));
  return family;
}

export async function preview(family: typeof families.$inferSelect): Promise<Preview> {
  const rows = await db.select().from(members).where(eq(members.familyId, family.id)).orderBy(members.createdAt);
  return {
    family: { id: family.id, name: family.name },
    members: rows.map((m) => ({
      id: m.id,
      name: m.name,
      initials: m.initials,
      color: m.color,
      role: m.role,
      noApp: m.noApp,
      joined: m.userId !== null,
    })),
  };
}

async function otherFamilyName(member: AppEnv["Variables"]["member"], familyId: string): Promise<string | undefined> {
  if (!member || member.familyId === familyId) return undefined;
  const [own] = await db.select({ name: families.name }).from(families).where(eq(families.id, member.familyId));
  return own.name;
}

/** J1 and J2. The code is the secret: anyone holding it may see the family's names and join. */
export const inviteApi = new Hono<AppEnv>()
  .use(signedIn)
  .get("/:code", async (c) => {
    const family = await findFamilyByCode(c.req.param("code"));
    if (!family) return c.json({ error: "not_found" } satisfies Outgoing, 404);
    const familyName = await otherFamilyName(c.get("member"), family.id);
    if (familyName !== undefined) return c.json({ error: "other_family", familyName } satisfies Outgoing, 409);
    return c.json((await preview(family)) satisfies Outgoing);
  })
  .post("/:code/claim", vValidator("json", incomingSchema), async (c) => {
    const family = await findFamilyByCode(c.req.param("code"));
    if (!family) return c.json({ error: "not_found" } satisfies Outgoing, 404);
    const member = c.get("member");
    if (member?.familyId === family.id) return c.json({ familyId: family.id } satisfies Outgoing);
    const familyName = await otherFamilyName(member, family.id);
    if (familyName !== undefined) return c.json({ error: "other_family", familyName } satisfies Outgoing, 409);

    const user = c.get("user");
    const { memberId } = c.req.valid("json");
    if (!memberId) {
      await addMember(family.id, { name: user.name, display: "standar", noApp: false, userId: user.id });
      return c.json({ familyId: family.id } satisfies Outgoing);
    }

    // Only an unclaimed row of this family changes hands, so two people picking "Sari" at once can't both win.
    await familyWrite(family.id, (version) => [
      db
        .update(members)
        .set({ userId: user.id, noApp: false, whatsapp: null, version })
        .where(and(eq(members.id, memberId), eq(members.familyId, family.id), isNull(members.userId))),
    ]);
    const [row] = await db.select({ userId: members.userId }).from(members).where(eq(members.id, memberId));
    if (row?.userId !== user.id) return c.json({ error: "taken" } satisfies Outgoing, 409);
    return c.json({ familyId: family.id } satisfies Outgoing);
  });
