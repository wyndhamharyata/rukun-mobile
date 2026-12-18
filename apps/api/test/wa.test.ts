import { env } from "cloudflare:test";
import { expect, test, vi } from "vitest";
import { sendWhatsApp } from "../src/wa";
import { call } from "./support";

type Row = { body: string; kind: string; status: string; direction: string };

const readMessages = async (phone: string) =>
  (
    await env.DB.prepare("select body, kind, status, direction from wa_messages where phone = ? order by created_at")
      .bind(phone)
      .all<Row>()
  ).results;

const settle = (phone: string, status: string) =>
  vi.waitFor(async () => expect((await readMessages(phone)).at(-1)?.status).toBe(status), { timeout: 15_000 });

const sim = (phone: string, path: string, form: Record<string, string> = {}) =>
  call(`/sim/wa/${encodeURIComponent(phone)}${path}`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form).toString(),
  });

test("given a login request, the link goes out on WhatsApp without an opt-in", async () => {
  const phone = "+62812000009401";
  vi.spyOn(console, "log").mockImplementation(() => {});

  await call("/api/auth/phone-number/send-otp", { method: "POST", body: JSON.stringify({ phoneNumber: phone }) });

  await settle(phone, "sent");
  const [message] = await readMessages(phone);
  expect(message.kind).toBe("login");
  expect(message.body).toMatch(
    /^Link masuk Rukun Anda: https:\/\/rukun\.mwyndham\.dev\/m#6281200000940\d-\d{6}\nAtau ketik kode \d{6}\./,
  );
});

test("given no opt-in, a reminder is recorded but not sent; after the opt-in it is sent", async () => {
  const phone = "+62812000009402";

  await sendWhatsApp({ phone, kind: "reminder", body: "Pengingat 1" });
  expect((await readMessages(phone))[0].status).toBe("no_optin");

  await sim(phone, "/reply", { text: "Halo Rukun, saya mau terima pengingat." });
  await sendWhatsApp({ phone, kind: "reminder", body: "Pengingat 2" });

  await settle(phone, "sent");
  expect((await readMessages(phone)).map((m) => [m.kind, m.direction])).toEqual([
    ["reminder", "out"],
    ["optin", "in"],
    ["reminder", "out"],
  ]);
}, 20_000);

test("given an unreachable number, the send is retried, recorded as failed, and KIRIM ULANG sends it", async () => {
  const phone = "+62812000009403";
  await sim(phone, "/reply", { text: "Halo Rukun" });
  await sim(phone, "/reachable");

  const id = await sendWhatsApp({ phone, kind: "reminder", body: "Pengingat" });
  await settle(phone, "failed");

  await sim(phone, "/reachable");
  await sim(phone, `/resend/${id}`);
  await settle(phone, "sent");
}, 20_000);

test("given the simulation page, it is labelled SIMULASI and lists the number", async () => {
  const phone = "+62812000009404";
  await sendWhatsApp({ phone, kind: "login", body: "Link masuk" });

  const page = await (await call(`/sim/wa/${encodeURIComponent(phone)}`)).text();

  expect(page).toContain("SIMULASI");
  expect(page).toContain("Link masuk");
});
