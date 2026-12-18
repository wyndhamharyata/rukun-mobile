import { expect, test } from "vitest";
import { call, createFamily, createRoom, joinFamily, signIn } from "./support";

const plus = (cookie: string, familyId: string, path = "", init: RequestInit = {}) =>
  call(`/api/f/${familyId}/plus${path}`, { method: "POST", cookie, ...init });

const familyPlus = async (cookie: string, familyId: string) => {
  const sync = await (
    await call(`/api/f/${familyId}/sync?since=0`, { cookie })
  ).json<{
    families: { plusSince: number | null }[];
  }>();

  return sync.families[0].plusSince;
};

async function subscribe(cookie: string, familyId: string) {
  const { purchaseToken } = await (await plus(cookie, familyId, "/purchase")).json<{ purchaseToken: string }>();

  return plus(cookie, familyId, "", { body: JSON.stringify({ purchaseToken }) });
}

test("given the admin's purchase, the server verifies it and the family is Plus until it stops", async () => {
  const laras = await signIn("+62812000009501");
  const { familyId } = await createFamily(laras);

  expect((await subscribe(laras.cookie, familyId)).status).toBe(204);
  expect(await familyPlus(laras.cookie, familyId)).toEqual(expect.any(Number));

  expect((await plus(laras.cookie, familyId, "", { method: "DELETE" })).status).toBe(204);
  expect(await familyPlus(laras.cookie, familyId)).toBeNull();
});

test("given a forged or another family's purchase token, the server refuses it with 400", async () => {
  const laras = await signIn("+62812000009502");
  const { familyId } = await createFamily(laras);
  const other = await signIn("+62812000009503");
  const { familyId: otherFamily } = await createFamily(other);
  const { purchaseToken } = await (
    await plus(other.cookie, otherFamily, "/purchase")
  ).json<{ purchaseToken: string }>();
  const forged = `rukun_plus_monthly.${familyId}.1.${"0".repeat(64)}`;

  for (const token of [purchaseToken, forged]) {
    const res = await plus(laras.cookie, familyId, "", { body: JSON.stringify({ purchaseToken: token }) });
    expect(res.status).toBe(400);
  }
  expect(await familyPlus(laras.cookie, familyId)).toBeNull();
});

test("given a member who is not the admin, subscribing and stopping answer 403", async () => {
  const laras = await signIn("+62812000009504");
  const family = await createFamily(laras);
  const sari = await joinFamily(laras, family, "+62812000009505", "Sari");

  expect((await plus(sari.cookie, family.familyId, "/purchase")).status).toBe(403);
  expect((await plus(sari.cookie, family.familyId, "", { method: "DELETE" })).status).toBe(403);
});

test("given no session, the API answers 401; another family's id, 404", async () => {
  const laras = await signIn("+62812000009506");
  await createFamily(laras);
  const other = await signIn("+62812000009507");
  const { familyId: otherFamily } = await createFamily(other);

  expect((await plus("", otherFamily, "/purchase")).status).toBe(401);
  expect((await plus(laras.cookie, otherFamily, "/purchase")).status).toBe(404);
});

test("given no Plus, a task with WhatsApp reminders is refused with 403; with Plus it is saved", async () => {
  const laras = await signIn("+62812000009508");
  const { familyId, memberId } = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, familyId);
  const messageId = crypto.randomUUID();
  await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie: laras.cookie,
    body: JSON.stringify({ id: messageId, body: "Beli gas" }),
  });
  const task = () =>
    call(`/api/f/${familyId}/tasks`, {
      method: "POST",
      cookie: laras.cookie,
      body: JSON.stringify({
        id: crypto.randomUUID(),
        messageId,
        title: "Beli gas",
        assigneeId: memberId,
        dueOn: "2027-03-06",
        notify: false,
        whatsapp: true,
      }),
    });

  expect((await task()).status).toBe(403);
  await subscribe(laras.cookie, familyId);
  expect((await task()).status).toBe(201);
});
