import { expect, test } from "vitest";
import { call, signIn } from "./support";

type SyncBody = {
  version: number;
  families: { name: string; inviteCode: string }[];
  members: { name: string; initials: string; role: string }[];
  rooms: { name: string }[];
};

const create = (cookie: string, body: { name: string; rooms: string[] }) =>
  call("/api/families", { method: "POST", cookie, body: JSON.stringify(body) });

test("given a new account, me answers no member", async () => {
  const laras = await signIn("+62812000000301");

  const res = await call("/api/me", { cookie: laras.cookie });

  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ member: null });
});

test("given a name and three rooms, the family starts with its admin and rooms", async () => {
  const laras = await signIn("+62812000000302");
  await call("/api/auth/update-user", {
    method: "POST",
    cookie: laras.cookie,
    headers: { origin: "rukun://" },
    body: JSON.stringify({ name: "Laras" }),
  });

  const res = await create(laras.cookie, {
    name: "Keluarga Anindita",
    rooms: ["acara-keluarga", "orang-tua", "kucing"],
  });

  expect(res.status).toBe(201);
  const { familyId } = await res.json<{ familyId: string }>();
  expect(typeof familyId).toBe("string");

  const syncRes = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });
  const sync = await syncRes.json<SyncBody>();
  expect(sync.version).toBe(1);
  expect(sync.families[0].name).toBe("Keluarga Anindita");
  expect(sync.families[0].inviteCode).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  expect(sync.members.map((m) => ({ name: m.name, initials: m.initials, role: m.role }))).toEqual([
    { name: "Laras", initials: "L", role: "admin" },
  ]);
  expect(sync.rooms.map((r) => r.name).sort()).toEqual(["acara-keluarga", "kucing", "orang-tua"]);

  const meRes = await call("/api/me", { cookie: laras.cookie });
  const me = await meRes.json<{ member: { familyId: string } }>();
  expect(me.member.familyId).toBe(familyId);
});

test("given no rooms switched on, the family starts with none", async () => {
  const laras = await signIn("+62812000000303");

  const res = await create(laras.cookie, { name: "Keluarga Anindita", rooms: [] });

  expect(res.status).toBe(201);
  const { familyId } = await res.json<{ familyId: string }>();
  const syncRes = await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie });
  const sync = await syncRes.json<SyncBody>();
  expect(sync.rooms).toEqual([]);
});

test("given an account already in a family, a second family answers 409", async () => {
  const laras = await signIn("+62812000000304");
  await create(laras.cookie, { name: "Keluarga Anindita", rooms: ["kucing"] });

  const res = await create(laras.cookie, { name: "Keluarga Kedua", rooms: ["kucing"] });

  expect(res.status).toBe(409);
  expect(await res.json()).toEqual({ error: "already_in_family" });
});

test("given a bad name or room, the family is refused with 400", async () => {
  const bodies = [
    { name: "   ", rooms: ["kucing"] },
    { name: "a".repeat(41), rooms: ["kucing"] },
    { name: "Keluarga Anindita", rooms: ["arisan"] },
    { name: "Keluarga Anindita", rooms: ["kucing", "kucing"] },
  ];
  const phones = ["+62812000000305", "+62812000000306", "+62812000000307", "+62812000000308"];

  const res = await Promise.all(
    bodies.map(async (body, i) => {
      const caller = await signIn(phones[i]);
      return create(caller.cookie, body);
    }),
  );

  expect(res.map((r) => r.status)).toEqual([400, 400, 400, 400]);
});

test("given no session, creating a family answers 401", async () => {
  const res = await create("", { name: "Keluarga Anindita", rooms: ["kucing"] });

  expect(res.status).toBe(401);
});
