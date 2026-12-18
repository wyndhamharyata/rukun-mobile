import { env } from "cloudflare:workers";
import { createMiddleware } from "hono/factory";

// Cloudflare counts per location, so a guesser slows down but a botnet does not.
// Cloudflare always sets cf-connecting-ip; only local dev and tests go without it, and stay unlimited.
const perAddress = (limiter: "LOGIN_LIMIT" | "INVITE_LIMIT", refusal: object) =>
  createMiddleware(async (c, next) => {
    const key = c.req.header("cf-connecting-ip");

    if (key && !(await env[limiter].limit({ key })).success) return c.json(refusal, 429);

    await next();
  });

export const loginLimit = perAddress("LOGIN_LIMIT", { code: "TOO_MANY_REQUESTS" });
export const inviteLimit = perAddress("INVITE_LIMIT", { error: "too_many_requests" });
