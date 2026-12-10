import { expect, test } from "vitest";
import { call, createFamily, signIn } from "./support";

test("given a member of the family, sync returns the family at its version", async () => {
  const laras = await signIn("+6281200000001");
  const { familyId } = await createFamily(laras.userId);

  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });

  expect(res.status).toBe(200);
  const body = await res.json<{ version: number; members: { name: string }[] }>();
  expect(body.version).toBe(1);
  expect(body.members.map((m) => m.name)).toEqual(["Laras"]);
});

test("given another family's id, sync answers 404", async () => {
  const laras = await signIn("+6281200000002");
  await createFamily(laras.userId);
  const other = await signIn("+6281200000003");
  const { familyId: otherFamily } = await createFamily(other.userId);

  const res = await call(`/api/f/${otherFamily}/sync?since=0`, { cookie: laras.cookie });

  expect(res.status).toBe(404);
});
