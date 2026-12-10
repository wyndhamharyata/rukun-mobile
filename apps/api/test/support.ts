import { env } from "cloudflare:test";
import { exports } from "cloudflare:workers";

export function call(path: string, init: RequestInit & { cookie?: string } = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.body) headers.set("content-type", "application/json");
  return exports.default.fetch(new Request(`http://localhost:8787${path}`, { ...init, headers }));
}

/** Signs in through the real phone OTP flow. The code is read from the verification row, the way a phone reads the log. */
export async function signIn(phoneNumber: string): Promise<{ cookie: string; userId: string }> {
  const sent = await call("/api/auth/phone-number/send-otp", { method: "POST", body: JSON.stringify({ phoneNumber }) });
  if (!sent.ok) throw new Error(`send-otp ${sent.status}: ${await sent.text()}`);
  const row = await env.DB.prepare("select value from verification where identifier = ?")
    .bind(`phone-number-otp-${phoneNumber}`)
    .first<{ value: string }>();
  const code = row!.value.split(":")[0];

  const res = await call("/api/auth/phone-number/verify", {
    method: "POST",
    body: JSON.stringify({ phoneNumber, code }),
  });
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  const body = await res.json<{ user: { id: string } }>();
  return { cookie, userId: body.user.id };
}

/** Until 1.2a adds the create-family route, tests insert a family and its admin member straight into D1. */
export async function seedFamily(
  userId: string,
  familyId = crypto.randomUUID(),
): Promise<{ familyId: string; memberId: string }> {
  const memberId = crypto.randomUUID();
  await env.DB.batch([
    env.DB.prepare("insert into families (id, name, invite_code) values (?, 'Anindita', ?)").bind(
      familyId,
      familyId.slice(0, 8),
    ),
    env.DB.prepare(
      "insert into members (id, family_id, user_id, name, initials, color, role, display, version) values (?, ?, ?, 'Laras', 'L', 0, 'admin', 'standar', 1)",
    ).bind(memberId, familyId, userId),
  ]);
  return { familyId, memberId };
}
