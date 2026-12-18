import { expect, test } from "vitest";
import { call, createFamily, signIn } from "./support";

type SyncBody = {
  version: number;
  rooms: { id: string; name: string; color: number }[];
};

const add = (cookie: string, familyId: string, body: unknown) =>
  call(`/api/f/${familyId}/rooms`, { method: "POST", cookie, body: JSON.stringify(body) });

const fetchSync = async (cookie: string, familyId: string): Promise<SyncBody> => {
  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie });

  if (res.status !== 200) throw new Error(`sync ${res.status}`);

  return res.json<SyncBody>();
};

test("given two names, each room joins the family with the next colour", async () => {
  const user = await signIn("+62812000000501");
  const { familyId } = await createFamily(user);

  const first = await add(user.cookie, familyId, { name: "arisan" });
  const second = await add(user.cookie, familyId, { name: "kue" });

  expect(first.status).toBe(201);
  expect(second.status).toBe(201);
  const sync = await fetchSync(user.cookie, familyId);
  expect(sync.rooms.sort((a, b) => a.color - b.color).map((room) => ({ name: room.name, color: room.color }))).toEqual([
    { name: "arisan", color: 0 },
    { name: "kue", color: 1 },
  ]);
});

test("given capitals and spaces, D1 stores the name lowercase with dashes", async () => {
  const user = await signIn("+62812000000502");
  const { familyId } = await createFamily(user);

  const res = await add(user.cookie, familyId, { name: "Arisan Bulanan" });

  expect(res.status).toBe(201);
  const sync = await fetchSync(user.cookie, familyId);
  expect(sync.rooms.map((room) => room.name)).toEqual(["arisan-bulanan"]);
});

test("given a name already in the family, the API refuses the room with taken", async () => {
  const user = await signIn("+62812000000503");
  const { familyId } = await createFamily(user);
  await add(user.cookie, familyId, { name: "arisan" });

  const res = await add(user.cookie, familyId, { name: "arisan" });

  expect(res.status).toBe(409);
  expect(await res.json()).toEqual({ error: "taken" });
  const sync = await fetchSync(user.cookie, familyId);
  expect(sync.rooms).toHaveLength(1);
});

test("given an empty, long or odd name, the API refuses the room with 400", async () => {
  const user = await signIn("+62812000000504");
  const { familyId } = await createFamily(user);
  const names = ["", "   ", "a".repeat(25), "kue!"];

  const responses = await Promise.all(names.map((name) => add(user.cookie, familyId, { name })));

  expect(responses.map((res) => res.status)).toEqual([400, 400, 400, 400]);
});

test("given another family's id or no session, the API refuses the room", async () => {
  const laras = await signIn("+62812000000505");
  const { familyId } = await createFamily(laras);
  const budi = await signIn("+62812000000506");
  await createFamily(budi);
  const body = JSON.stringify({ name: "arisan" });

  const otherFamily = await call(`/api/f/${familyId}/rooms`, { method: "POST", cookie: budi.cookie, body });
  const signedOut = await call(`/api/f/${familyId}/rooms`, { method: "POST", body });

  expect(otherFamily.status).toBe(404);
  expect(signedOut.status).toBe(401);
});

test("given colours 0 and 2 are used, a new room takes the lowest free colour 1", async () => {
  const user = await signIn("+62812000009004");
  await call("/api/auth/update-user", {
    method: "POST",
    cookie: user.cookie,
    headers: { origin: "rukun://" },
    body: JSON.stringify({ name: "Laras" }),
  });
  const created = await call("/api/families", {
    method: "POST",
    cookie: user.cookie,
    body: JSON.stringify({ name: "Anindita family", rooms: ["acara-keluarga", "kucing"] }),
  });
  const { familyId } = await created.json<{ familyId: string }>();

  const res = await add(user.cookie, familyId, { name: "arisan" });

  expect(res.status).toBe(201);
  const sync = await fetchSync(user.cookie, familyId);
  expect(sync.rooms.find((room) => room.name === "arisan")?.color).toBe(1);
});

test("given an add, the family version goes up by one", async () => {
  const user = await signIn("+62812000000507");
  const { familyId } = await createFamily(user);
  const before = await fetchSync(user.cookie, familyId);

  await add(user.cookie, familyId, { name: "arisan" });

  const after = await fetchSync(user.cookie, familyId);
  expect(after.version).toBe(before.version + 1);
});
