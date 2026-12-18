import { env } from "cloudflare:test";
import { exports } from "cloudflare:workers";

export function call(path: string, init: RequestInit & { cookie?: string } = {}): Promise<Response> {
  const headers = new Headers(init.headers);

  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");

  return exports.default.fetch(new Request(`http://localhost:8787${path}`, { ...init, headers }));
}

/** Signs in through the real phone OTP flow. The verification row holds the code that the phone reads from the log. */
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

export async function createFamily(
  user: { cookie: string },
  name = "Laras",
): Promise<{ familyId: string; memberId: string; inviteCode: string }> {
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
  const synced = await call(`/api/f/${familyId}/sync?since=0`, { cookie });
  const { families } = await synced.json<{ families: { inviteCode: string }[] }>();

  return { familyId, memberId: member.id, inviteCode: families[0].inviteCode };
}

export async function createRoom(cookie: string, familyId: string, name = "family"): Promise<string> {
  const res = await call(`/api/f/${familyId}/rooms`, { method: "POST", cookie, body: JSON.stringify({ name }) });
  const { id } = await res.json<{ id: string }>();

  return id;
}

export async function addMember(cookie: string, familyId: string, name: string): Promise<string> {
  const res = await call(`/api/f/${familyId}/members`, {
    method: "POST",
    cookie,
    body: JSON.stringify({ name, display: "standard", noApp: false }),
  });
  const { id } = await res.json<{ id: string }>();

  return id;
}

export async function joinFamily(
  admin: { cookie: string },
  family: { familyId: string; inviteCode: string },
  phoneNumber: string,
  name: string,
): Promise<{ cookie: string; memberId: string }> {
  const memberId = await addMember(admin.cookie, family.familyId, name);
  const user = await signIn(phoneNumber);

  await call("/api/auth/update-user", {
    method: "POST",
    cookie: user.cookie,
    headers: { origin: "rukun://" },
    body: JSON.stringify({ name }),
  });
  const claimed = await call(`/api/invite/${family.inviteCode}/claim`, {
    method: "POST",
    cookie: user.cookie,
    body: JSON.stringify({ memberId }),
  });

  if (!claimed.ok) throw new Error(`claim ${claimed.status}`);

  return { cookie: user.cookie, memberId };
}
