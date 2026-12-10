import { expect, test } from "vitest";
import { db, writeFamily } from "../src/db";
import { rooms } from "../src/db/schema";
import { call, createFamily, signIn } from "./support";

test("given one writeFamily, the family version goes up by one and the row carries it", async () => {
  const laras = await signIn("+6281200000111");
  const { familyId } = await createFamily(laras.userId);

  const version = await writeFamily(familyId, (v) => [
    db.insert(rooms).values({ id: crypto.randomUUID(), familyId, name: "keluarga", color: 0, version: v }),
  ]);

  expect(version).toBe(2);
  const res = await call(`/api/f/${familyId}/sync?since=1`, { cookie: laras.cookie });
  expect(res.status).toBe(200);
  const body = await res.json<{ version: number; members: unknown[]; rooms: { name: string; version: number }[] }>();
  expect(body.version).toBe(2);
  expect(body.rooms.map((r) => ({ name: r.name, version: r.version }))).toEqual([{ name: "keluarga", version: 2 }]);
  expect(body.members).toEqual([]);
});

test("given twenty concurrent writes, versions are unique and consecutive", async () => {
  const laras = await signIn("+6281200000112");
  const { familyId } = await createFamily(laras.userId);

  const versions = await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      writeFamily(familyId, (v) => [
        db.insert(rooms).values({ id: crypto.randomUUID(), familyId, name: `kamar ${i}`, color: 0, version: v }),
      ]),
    ),
  );

  expect([...versions].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 2));
  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });
  expect(res.status).toBe(200);
  const body = await res.json<{ rooms: { version: number }[] }>();
  expect(body.rooms.map((r) => r.version).sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 2));
});

test("given a since cursor, sync returns only rows changed after it", async () => {
  const laras = await signIn("+6281200000113");
  const { familyId } = await createFamily(laras.userId);
  await writeFamily(familyId, (v) => [
    db.insert(rooms).values({ id: crypto.randomUUID(), familyId, name: "A", color: 0, version: v }),
  ]);
  await writeFamily(familyId, (v) => [
    db.insert(rooms).values({ id: crypto.randomUUID(), familyId, name: "B", color: 0, version: v }),
  ]);

  const res = await call(`/api/f/${familyId}/sync?since=2`, { cookie: laras.cookie });

  expect(res.status).toBe(200);
  const body = await res.json<{ rooms: { name: string }[] }>();
  expect(body.rooms.map((r) => r.name)).toEqual(["B"]);
});

test("given a negative or non-numeric since, sync answers 400", async () => {
  const laras = await signIn("+6281200000114");
  const { familyId } = await createFamily(laras.userId);

  const negative = await call(`/api/f/${familyId}/sync?since=-1`, { cookie: laras.cookie });
  const text = await call(`/api/f/${familyId}/sync?since=abc`, { cookie: laras.cookie });

  expect(negative.status).toBe(400);
  expect(text.status).toBe(400);
});

test("given no session, sync answers 401", async () => {
  const laras = await signIn("+6281200000115");
  const { familyId } = await createFamily(laras.userId);

  const res = await call(`/api/f/${familyId}/sync?since=0`);

  expect(res.status).toBe(401);
});
