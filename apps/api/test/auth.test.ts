import { env } from "cloudflare:test";
import { expect, test, vi } from "vitest";
import { call } from "./support";

const sendLoginCode = (phoneNumber: string, address?: string) =>
  call("/api/auth/phone-number/send-otp", {
    method: "POST",
    body: JSON.stringify({ phoneNumber }),
    headers: address ? { "cf-connecting-ip": address } : undefined,
  });

const verify = (phoneNumber: string, code: string) =>
  call("/api/auth/phone-number/verify", { method: "POST", body: JSON.stringify({ phoneNumber, code }) });

/** The code the phone would read out of the printed link. */
function readCode(log: { mock: { calls: unknown[][] } }): string {
  const line = log.mock.calls.map((c) => String(c[0])).find((s) => s.startsWith("login link: "));
  return /-(\d{6}) \(code \1\)$/.exec(line!)![1];
}

test("given an Indonesian number, send-otp prints a login link with the code after the #", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});

  const res = await sendLoginCode("+62812000000201");

  expect(res.status).toBe(200);
  const code = readCode(log);
  expect(String(log.mock.calls[0][0])).toBe(
    `login link: https://rukun.mwyndham.dev/m#62812000000201-${code} (code ${code})`,
  );
  log.mockRestore();
});

test("given the code from the link, verify signs in and returns a session cookie", async () => {
  const phone = "+62812000000202";
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  await sendLoginCode(phone);
  const code = readCode(log);

  const res = await verify(phone, code);

  expect(res.status).toBe(200);
  expect(res.headers.getSetCookie().some((c) => c.includes("better-auth.session_token"))).toBe(true);
  const body = await res.json<{ user: { phoneNumber: string } }>();
  expect(body.user.phoneNumber).toBe(phone);
  log.mockRestore();
});

test("given a number that is not Indonesian, send-otp answers 400", async () => {
  const phones = ["+6591234567", "081234567890"];

  const res = await Promise.all(phones.map((phone) => sendLoginCode(phone)));

  expect(res.map((r) => r.status)).toEqual([400, 400]);
});

test("given a wrong code, verify answers INVALID_OTP", async () => {
  const phone = "+62812000000204";
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  await sendLoginCode(phone);

  const res = await verify(phone, "000000");

  expect(res.status).toBe(400);
  const body = await res.json<{ code: string }>();
  expect(body.code).toBe("INVALID_OTP");
  log.mockRestore();
});

test("given three wrong codes, the API refuses even the right code", async () => {
  const phone = "+62812000000205";
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  await sendLoginCode(phone);
  const real = readCode(log);
  const wrong = real === "000000" ? "111111" : "000000";

  await verify(phone, wrong);
  await verify(phone, wrong);
  await verify(phone, wrong);

  const res = await verify(phone, real);

  expect(res.status).toBe(403);
  const body = await res.json<{ code: string }>();
  expect(body.code).toBe("TOO_MANY_ATTEMPTS");
  log.mockRestore();
});

test("given an expired code, verify answers OTP_EXPIRED", async () => {
  const phone = "+62812000000206";
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  await sendLoginCode(phone);
  const code = readCode(log);
  await env.DB.prepare("update verification set expires_at = ? where identifier = ?")
    .bind(Date.now() - 1000, "phone-number-otp-" + phone)
    .run();

  const res = await verify(phone, code);

  expect(res.status).toBe(400);
  const body = await res.json<{ code: string }>();
  expect(body.code).toBe("OTP_EXPIRED");
  log.mockRestore();
});

test("given a second send-otp within 15 minutes, send-otp prints the same code again", async () => {
  const phone = "+62812000000207";
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  await sendLoginCode(phone);
  const first = readCode(log);

  await sendLoginCode(phone);

  const second = readCode(log);
  expect(second).toBe(first);
  log.mockRestore();
});

// Eleven requests fill at least one of Cloudflare's fixed one-minute windows past its limit of five.
test("given many login requests from one address, it gets 429 while another address still gets a link", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const responses: Response[] = [];
  for (let i = 0; i < 11; i++) responses.push(await sendLoginCode(`+628120000002${10 + i}`, "203.0.113.20"));
  const other = await sendLoginCode("+62812000000208", "203.0.113.21");

  const refused = responses.find((res) => res.status === 429);
  expect(await refused?.json()).toEqual({ code: "TOO_MANY_REQUESTS" });
  expect(other.status).toBe(200);
  log.mockRestore();
});
