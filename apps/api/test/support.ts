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

/** Names the account, then makes its family through `POST /api/families`, the way the phone does. */
export async function createFamily(
  user: { cookie: string },
  name = "Laras",
): Promise<{ familyId: string; memberId: string }> {
  const { cookie } = user;

  await call("/api/auth/update-user", {
    method: "POST",
    cookie,
    headers: { origin: "rukun://" },
    body: JSON.stringify({ name }),
  });

  const created = await call("/api/families", {
    method: "POST",
    cookie,
    body: JSON.stringify({ name: "Anindita family", rooms: [] }),
  });
  const { familyId } = await created.json<{ familyId: string }>();
  const me = await call("/api/me", { cookie });
  const { member } = await me.json<{ member: { id: string } }>();

  return { familyId, memberId: member.id };
}
