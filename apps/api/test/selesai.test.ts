import { env } from "cloudflare:test";
import { expect, test } from "vitest";
import { call, createFamily, createRoom, signIn } from "./support";

const reply = (phone: string, form: Record<string, string>) =>
  call(`/sim/wa/${encodeURIComponent(phone)}/reply`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form).toString(),
  });

const doneAt = async (id: string) =>
  (await env.DB.prepare("select done_at from tasks where id = ?").bind(id).first<{ done_at: number | null }>())!
    .done_at;

async function familyWithBudi(adminPhone: string, budiPhone: string) {
  const laras = await signIn(adminPhone);
  const { familyId, memberId } = await createFamily(laras);
  const post = (path: string, body: unknown) =>
    call(`/api/f/${familyId}${path}`, { method: "POST", cookie: laras.cookie, body: JSON.stringify(body) });
  const { purchaseToken } = await (await post("/plus/purchase", {})).json<{ purchaseToken: string }>();
  await post("/plus", { purchaseToken });
  const budi = await (
    await post("/members", { name: "Budi", display: "simple", noApp: true, whatsapp: budiPhone })
  ).json<{
    id: string;
  }>();
  await reply(budiPhone, { text: "Halo Rukun, saya mau terima pengingat." });
  const roomId = await createRoom(laras.cookie, familyId);
  const messageId = crypto.randomUUID();
  await post(`/rooms/${roomId}/messages`, { id: messageId, body: "Siapkan arisan" });
  const task = async (title: string, assigneeId: string) => {
    const id = crypto.randomUUID();
    await post("/tasks", { id, messageId, title, assigneeId, dueOn: "2027-03-06", notify: false, whatsapp: true });
    return id;
  };

  return { budi: budi.id, laras: memberId, task };
}

test("given the SELESAI button on a task message, that task is marked done by the member", async () => {
  const phone = "+62812000009702";
  const f = await familyWithBudi("+62812000009701", phone);
  const first = await f.task("Bawa kursi", f.budi);
  const second = await f.task("Bawa tikar", f.budi);

  await reply(phone, { text: "SELESAI", taskId: first });

  expect(await doneAt(first)).toEqual(expect.any(Number));
  expect(await doneAt(second)).toBeNull();
  const row = await env.DB.prepare("select done_by from tasks where id = ?").bind(first).first<{ done_by: string }>();
  expect(row?.done_by).toBe(f.budi);
});

test("given SELESAI typed, the task of the last message is marked done and Budi is thanked", async () => {
  const phone = "+62812000009704";
  const f = await familyWithBudi("+62812000009703", phone);
  const first = await f.task("Bawa kursi", f.budi);
  const second = await f.task("Bawa tikar", f.budi);

  await reply(phone, { text: "selesai ya" });

  expect(await doneAt(second)).toEqual(expect.any(Number));
  expect(await doneAt(first)).toBeNull();
  const thanks = await env.DB.prepare(
    "select body from wa_messages where phone = ? and kind = 'reply' and direction = 'out'",
  )
    .bind(phone)
    .first<{ body: string }>();
  expect(thanks?.body).toBe('Terima kasih. "Bawa tikar" ditandai selesai.');
});

test("given SELESAI from an unknown number or for another member's task, nothing changes", async () => {
  const phone = "+62812000009706";
  const f = await familyWithBudi("+62812000009705", phone);
  const budiTask = await f.task("Bawa kursi", f.budi);
  const larasTask = await f.task("Beli gas", f.laras);

  await reply("+62812000009799", { text: "SELESAI", taskId: budiTask });
  await reply(phone, { text: "SELESAI", taskId: larasTask });

  expect(await doneAt(budiTask)).toBeNull();
  expect(await doneAt(larasTask)).toBeNull();
});
