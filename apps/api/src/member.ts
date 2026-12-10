import { eq } from "drizzle-orm";
import { createMiddleware } from "hono/factory";
import { auth } from "./auth";
import { db } from "./db";
import { members } from "./db/schema";

export type AppEnv = {
  Bindings: Env;
  Variables: { user: { id: string; name: string }; member: typeof members.$inferSelect | undefined };
};

export const signedIn = createMiddleware<AppEnv>(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });

  if (!session) return c.json({ error: "unauthorized" }, 401);

  const [member] = await db.select().from(members).where(eq(members.userId, session.user.id));

  c.set("user", session.user);
  c.set("member", member);
  await next();
});

/** For /api/f/:familyId/*. The family comes from the session, so another family's id answers 404. */
export const inFamily = createMiddleware<AppEnv & { Variables: { member: typeof members.$inferSelect } }>(
  async (c, next) => {
    const member = c.get("member");
    const isOutsideFamily = !member || member.familyId !== c.req.param("familyId");

    if (isOutsideFamily) return c.json({ error: "not_found" }, 404);

    await next();
  },
);
