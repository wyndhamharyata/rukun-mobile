import { env } from "cloudflare:workers";
import { createMiddleware } from "hono/factory";

// Cloudflare counts per location, so a guesser slows down but a botnet does not.
export const loginLimit = createMiddleware(async (c, next) => {
  const body: unknown = await c.req.raw
    .clone()
    .json()
    .catch(() => undefined);
  const phoneNumber = typeof body === "object" && body !== null && "phoneNumber" in body ? body.phoneNumber : undefined;

  if (typeof phoneNumber !== "string") return next();

  const { success } = await env.LOGIN_LIMIT.limit({ key: phoneNumber });

  if (!success) return c.json({ code: "TOO_MANY_REQUESTS" }, 429);

  await next();
});

export const inviteLimit = createMiddleware(async (c, next) => {
  const key = c.req.header("cf-connecting-ip") ?? "local";
  const { success } = await env.INVITE_LIMIT.limit({ key });

  if (!success) return c.json({ error: "too_many_requests" }, 429);

  await next();
});
