import { expect, test } from "vitest";
import { addMember, call, createFamily, joinFamily, signIn } from "./support";

test("given a member of the family, sync returns the family at its version", async () => {
  const laras = await signIn("+6281200000001");
  const { familyId } = await createFamily(laras);

  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });

  expect(res.status).toBe(200);
  const body = await res.json<{ version: number; members: { name: string }[] }>();
  expect(body.version).toBe(1);
  expect(body.members.map((m) => m.name)).toEqual(["Laras"]);
});

test("given another family's id, sync answers 404", async () => {
  const laras = await signIn("+6281200000002");
  await createFamily(laras);
  const other = await signIn("+6281200000003");
  const { familyId: otherFamily } = await createFamily(other);

  const res = await call(`/api/f/${otherFamily}/sync?since=0`, { cookie: laras.cookie });

  expect(res.status).toBe(404);
});

test("given claimed and no-app members, sync gives each the number to call", async () => {
  const laras = await signIn("+6281200000004");
  const family = await createFamily(laras);
  await joinFamily(laras, family, "+6281200000005", "Sari");
  await call(`/api/f/${family.familyId}/members`, {
    method: "POST",
    cookie: laras.cookie,
    body: JSON.stringify({ name: "Mama", display: "simple", noApp: true, whatsapp: "+6281200000006" }),
  });
  await addMember(laras.cookie, family.familyId, "Budi");

  const res = await call(`/api/f/${family.familyId}/sync?since=0`, { cookie: laras.cookie });

  const body = await res.json<{ members: { name: string; phone: string | null }[] }>();
  expect(Object.fromEntries(body.members.map((m) => [m.name, m.phone]))).toEqual({
    Laras: "+6281200000004",
    Sari: "+6281200000005",
    Mama: "+6281200000006",
    Budi: null,
  });
});
