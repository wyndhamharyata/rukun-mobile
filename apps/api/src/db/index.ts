import { env } from "cloudflare:workers";
import { eq, sql, type SQL } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { BatchItem } from "drizzle-orm/batch";
import * as schema from "./schema";

export const db = drizzle(env.DB, { schema });

export async function writeFamily(familyId: string, writes: (version: SQL) => BatchItem<"sqlite">[]): Promise<number> {
  const version = sql`(select ${schema.families.version} from ${schema.families} where ${schema.families.id} = ${familyId})`;
  const bump = db
    .update(schema.families)
    .set({ version: sql`${schema.families.version} + 1` })
    .where(eq(schema.families.id, familyId));
  const read = db.select({ v: schema.families.version }).from(schema.families).where(eq(schema.families.id, familyId));
  const results = await db.batch([bump, ...writes(version), read] as [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]]);
  const [row] = results.at(-1) as { v: number }[];

  await pokeHub(familyId, row.v);

  return row.v;
}

// The write is already committed. A failed poke only logs. Phones catch up on their next pull.
export async function pokeHub(familyId: string, version: number): Promise<void> {
  try {
    await env.FamilyHub.getByName(familyId).poke(version);
  } catch (error) {
    console.error("Family hub could not be poked", familyId, version, error);
  }
}
