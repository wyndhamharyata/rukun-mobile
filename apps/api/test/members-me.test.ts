import { expect, test } from "vitest";
import { call, createFamily, signIn } from "./support";

type SyncBody = { members: { id: string; display: string; fontSize: number }[] };

const callMe = (cookie: string | undefined, familyId: string, body: unknown) =>
  call(`/api/f/${familyId}/members/me`, { method: "PATCH", cookie, body: JSON.stringify(body) });

test("given a display and font size, my member row saves them and sync shows them", async () => {
  const laras = await signIn("+62812000000901");
  const { familyId, memberId } = await createFamily(laras);

  const res = await callMe(laras.cookie, familyId, { display: "simple", fontSize: 3 });

  expect(res.status).toBe(204);
  const synced = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });
  const sync = await synced.json<SyncBody>();
  expect(sync.members.find((m) => m.id === memberId)).toMatchObject({ display: "simple", fontSize: 3 });
});

test("given a font size outside 0 to 4 or an unknown display, the API refuses the change with 400", async () => {
  const laras = await signIn("+62812000000902");
  const { familyId, memberId } = await createFamily(laras);

  const bigFont = await callMe(laras.cookie, familyId, { display: "standard", fontSize: 5 });
  const badDisplay = await callMe(laras.cookie, familyId, { display: "big", fontSize: 3 });

  expect(bigFont.status).toBe(400);
  expect(badDisplay.status).toBe(400);
  const synced = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });
  const sync = await synced.json<SyncBody>();
  expect(sync.members.find((m) => m.id === memberId)).toMatchObject({ display: "standard", fontSize: 1 });
});

test("given no session, the change answers 401", async () => {
  const laras = await signIn("+62812000000903");
  const { familyId } = await createFamily(laras);

  const res = await callMe(undefined, familyId, { display: "simple", fontSize: 3 });

  expect(res.status).toBe(401);
});

test("given another family's id, PATCH members/me answers 404", async () => {
  const laras = await signIn("+62812000000904");
  await createFamily(laras);
  const budi = await signIn("+62812000000905");
  const { familyId: otherFamily } = await createFamily(budi, "Budi");

  const res = await callMe(laras.cookie, otherFamily, { display: "simple", fontSize: 3 });

  expect(res.status).toBe(404);
});
