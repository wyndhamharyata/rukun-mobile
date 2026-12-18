import { env } from "cloudflare:test";
import { afterEach, expect, test, vi } from "vitest";
import { sendDueReminders } from "../src/reminders";
import { call, createFamily, createRoom, joinFamily, signIn } from "./support";

const EXPO_PUSH = "https://exp.host/--/api/v2/push/send";
const jakartaDate = (time: number) => new Date(time + 7 * 3_600_000).toISOString().slice(0, 10);
const daysFromNow = (n: number) => jakartaDate(Date.now() + n * 86_400_000);

afterEach(() => vi.restoreAllMocks());

const readMessages = async (phone: string) =>
  (
    await env.DB.prepare("select kind, body, status, task_id from wa_messages where phone = ? order by created_at")
      .bind(phone)
      .all<{ kind: string; body: string; status: string; task_id: string | null }>()
  ).results;

async function plusFamily(adminPhone: string, sariPhone: string, budiPhone: string) {
  const laras = await signIn(adminPhone);
  const family = await createFamily(laras);
  const { familyId } = family;
  const post = (path: string, body: unknown) =>
    call(`/api/f/${familyId}${path}`, { method: "POST", cookie: laras.cookie, body: JSON.stringify(body) });
  const { purchaseToken } = await (await post("/plus/purchase", {})).json<{ purchaseToken: string }>();
  await post("/plus", { purchaseToken });
  const sari = await joinFamily(laras, family, sariPhone, "Sari");
  const budi = await (
    await post("/members", { name: "Budi", display: "simple", noApp: true, whatsapp: budiPhone })
  ).json<{ id: string }>();
  const sariToken = `ExponentPushToken[${sariPhone}]`;
  await call(`/api/f/${familyId}/push-token`, {
    method: "PUT",
    cookie: sari.cookie,
    body: JSON.stringify({ token: sariToken }),
  });
  const roomId = await createRoom(laras.cookie, familyId);
  const messageId = crypto.randomUUID();
  await post(`/rooms/${roomId}/messages`, { id: messageId, body: "Siapkan arisan" });
  const task = async (title: string, assigneeId: string, dueOn: string, whatsapp: boolean) => {
    const id = crypto.randomUUID();
    await post("/tasks", { id, messageId, title, assigneeId, dueOn, notify: true, whatsapp });
    return id;
  };

  return { familyId, post, sari: sari.memberId, budi: budi.id, sariToken, task };
}

const optIn = (phone: string) =>
  call(`/sim/wa/${encodeURIComponent(phone)}/reply`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ text: "Halo Rukun, saya mau terima pengingat." }).toString(),
  });

const settle = (phone: string) =>
  vi.waitFor(async () => expect((await readMessages(phone)).at(-1)?.status).not.toBe("queued"), { timeout: 15_000 });

test("given a task with WhatsApp for a member without the app, the member gets it on WhatsApp", async () => {
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ data: [] }));
  const budi = "+62812000009603";
  const f = await plusFamily("+62812000009601", "+62812000009602", budi);
  await optIn(budi);

  const id = await f.task("Beli gas", f.budi, daysFromNow(3), true);

  await settle(budi);
  const sent = (await readMessages(budi)).at(-1)!;
  expect(sent).toMatchObject({ kind: "task", status: "sent", task_id: id });
  expect(sent.body).toMatch(/^Laras memberi Anda tugas: Beli gas\nDeadline .+ · #family\nBalas SELESAI bila sudah\.$/);
}, 30_000);

test("given open tasks due tomorrow, the evening run reminds each once, by WhatsApp or push", async () => {
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ data: [] }));
  const budi = "+62812000009606";
  const f = await plusFamily("+62812000009604", "+62812000009605", budi);
  await optIn(budi);
  const budiTask = await f.task("Bawa kursi", f.budi, daysFromNow(1), true);
  await f.task("Pesan kue", f.sari, daysFromNow(1), false);
  await f.task("Nanti saja", f.sari, daysFromNow(2), false);
  const doneTask = await f.task("Sudah", f.sari, daysFromNow(1), false);
  await f.post(`/tasks/${doneTask}/done`, { done: true });

  await sendDueReminders(Date.now());
  const again = await sendDueReminders(Date.now());

  expect(again).toBe(0);
  await settle(budi);
  expect((await readMessages(budi)).filter((m) => m.kind === "reminder")).toEqual([
    {
      kind: "reminder",
      status: "sent",
      task_id: budiTask,
      body: "Pengingat: Bawa kursi\nDeadline besok · #family\nBalas SELESAI bila sudah.",
    },
  ]);
  await vi.waitFor(
    () => {
      const reminders = spy.mock.calls
        .filter(([url, init]) => url === EXPO_PUSH && String(init?.body).includes("Pengingat tugas"))
        .flatMap(([, init]) => JSON.parse(String(init?.body)) as { to: string; body: string }[]);
      expect(reminders).toEqual([
        expect.objectContaining({ to: f.sariToken, body: expect.stringMatching(/^Pesan kue\n/) }),
      ]);
    },
    { timeout: 15_000 },
  );
}, 30_000);

test("given a family without Plus, a member without the app gets no WhatsApp reminder", async () => {
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ data: [] }));
  const budi = "+62812000009609";
  const f = await plusFamily("+62812000009607", "+62812000009608", budi);
  await optIn(budi);
  await f.task("Bawa kursi", f.budi, daysFromNow(1), true);
  await env.DB.prepare("update families set plus_since = null where id = ?").bind(f.familyId).run();

  await sendDueReminders(Date.now());

  expect((await readMessages(budi)).filter((m) => m.kind === "reminder")).toEqual([]);
}, 30_000);
