import { vValidator } from "@hono/valibot-validator";
import { eq } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import * as v from "valibot";
import { db, writeFamily } from "./db";
import { families } from "./db/schema";
import type { AppEnv } from "./member";

export const PRODUCT = "rukun_plus_monthly";

const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
const sign = async (data: string) => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(`play:${env.BETTER_AUTH_SECRET}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(data)));
};

// shortcut: there is no Play Console account (decision 10.1), so this module stands in for Google Play:
// it issues purchase tokens and checks them. Swap both for Play Billing and the Play Developer API with an account.
export async function issuePurchaseToken(familyId: string): Promise<string> {
  const body = `${PRODUCT}.${familyId}.${Date.now()}`;

  return `${body}.${await sign(body)}`;
}

export async function verifyPurchaseToken(token: string, familyId: string): Promise<boolean> {
  const parts = token.split(".");
  const body = parts.slice(0, 3).join(".");

  return parts.length === 4 && parts[0] === PRODUCT && parts[1] === familyId && parts[3] === (await sign(body));
}

export const hasPlus = async (familyId: string): Promise<boolean> => {
  const [family] = await db.select({ plusSince: families.plusSince }).from(families).where(eq(families.id, familyId));

  return family?.plusSince != null;
};

const adminOnly = createMiddleware<AppEnv>(async (c, next) => {
  if (c.get("member")?.role !== "admin") return c.json({ error: "forbidden" }, 403);

  await next();
});

export const purchaseSchema = v.object({ purchaseToken: v.pipe(v.string(), v.minLength(1), v.maxLength(300)) });

export type PlusOutgoing = { purchaseToken: string } | { error: "forbidden" } | { error: "invalid_purchase" };

/** 10.1: the admin subscribes the family to Rukun Plus, and can stop it. */
export const plusApi = new Hono<AppEnv>()
  .use(adminOnly)
  // The SIMULASI sheet stands in for the Google Play purchase dialog.
  .post("/purchase", async (c) =>
    c.json({ purchaseToken: await issuePurchaseToken(c.req.param("familyId")!) } satisfies PlusOutgoing),
  )
  .post("/", vValidator("json", purchaseSchema), async (c) => {
    const familyId = c.req.param("familyId")!;

    if (!(await verifyPurchaseToken(c.req.valid("json").purchaseToken, familyId))) {
      return c.json({ error: "invalid_purchase" } satisfies PlusOutgoing, 400);
    }

    await writeFamily(familyId, () => [
      db.update(families).set({ plusSince: Date.now() }).where(eq(families.id, familyId)),
    ]);

    return c.body(null, 204);
  })
  .delete("/", async (c) => {
    const familyId = c.req.param("familyId")!;

    await writeFamily(familyId, () => [db.update(families).set({ plusSince: null }).where(eq(families.id, familyId))]);

    return c.body(null, 204);
  });
