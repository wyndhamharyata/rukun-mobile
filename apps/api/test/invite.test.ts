import { expect, test } from "vitest";
import { call, signIn } from "./support";

type SyncBody = {
  version: number;
  families: { id: string; name: string; inviteCode: string }[];
  members: {
    id: string;
    name: string;
    initials: string;
    role: string;
    color: number;
    userId: string | null;
    noApp: boolean;
    whatsapp: string | null;
  }[];
};

const create = (cookie: string, body: { name: string; rooms: string[] }) =>
  call("/api/families", { method: "POST", cookie, body: JSON.stringify(body) });

const setName = (cookie: string, name: string) =>
  call("/api/auth/update-user", {
    method: "POST",
    cookie,
    headers: { origin: "rukun://" },
    body: JSON.stringify({ name }),
  });

const add = (cookie: string, familyId: string, body: unknown) =>
  call(`/api/f/${familyId}/members`, { method: "POST", cookie, body: JSON.stringify(body) });

const fetchSync = async (cookie: string, familyId: string): Promise<SyncBody> => {
  const res = await call(`/api/f/${familyId}/sync?since=0`, { cookie });

  if (res.status !== 200) throw new Error(`sync ${res.status}`);

  return res.json<SyncBody>();
};

const claim = (cookie: string, inviteCode: string, memberId: string) =>
  call(`/api/invite/${inviteCode}/claim`, { method: "POST", cookie, body: JSON.stringify({ memberId }) });

async function createAdmin(phone: string, name: string, familyName = name) {
  const user = await signIn(phone);
  await setName(user.cookie, name);
  const res = await create(user.cookie, { name: familyName, rooms: [] });
  const { familyId } = await res.json<{ familyId: string }>();
  const sync = await fetchSync(user.cookie, familyId);
  return { cookie: user.cookie, userId: user.userId, familyId, name, inviteCode: sync.families[0].inviteCode };
}

test("given an admin invites Mama, sync shows a plain member with initials M and colour 1", async () => {
  const laras = await createAdmin("+62812000000401", "Laras");

  const res = await add(laras.cookie, laras.familyId, { name: "Mama", display: "standard", noApp: false });

  expect(res.status).toBe(201);
  const { id } = await res.json<{ id: string }>();
  const sync = await fetchSync(laras.cookie, laras.familyId);
  expect(sync.members.find((m) => m.role === "admin")?.color).toBe(0);
  expect(sync.members.find((m) => m.id === id)).toMatchObject({
    name: "Mama",
    role: "member",
    userId: null,
    initials: "M",
    color: 1,
  });
});

test("given an admin adds Bima then Bayu, the members keep initials B and By", async () => {
  const laras = await createAdmin("+62812000000402", "Laras");
  await add(laras.cookie, laras.familyId, { name: "Bima", display: "standard", noApp: false });

  const res = await add(laras.cookie, laras.familyId, { name: "Bayu", display: "standard", noApp: false });

  expect(res.status).toBe(201);
  const sync = await fetchSync(laras.cookie, laras.familyId);
  expect(sync.members.map((m) => ({ name: m.name, initials: m.initials }))).toEqual([
    { name: "Laras", initials: "L" },
    { name: "Bima", initials: "B" },
    { name: "Bayu", initials: "By" },
  ]);
});

test("given a member named 😊 Mama, their initials start with 😊", async () => {
  const laras = await createAdmin("+62812000000421", "Laras");

  const res = await add(laras.cookie, laras.familyId, { name: "😊 Mama", display: "standard", noApp: false });

  expect(res.status).toBe(201);
  const { id } = await res.json<{ id: string }>();
  const sync = await fetchSync(laras.cookie, laras.familyId);
  expect(sync.members.find((m) => m.id === id)?.initials.startsWith("😊")).toBe(true);
});

// 121 lookups fill at least one of Cloudflare's fixed one-minute windows past its limit of 60.
test("given 121 invite lookups from one address, some answer 429", async () => {
  const laras = await createAdmin("+62812000000422", "Laras");
  const lookup = () =>
    call("/api/invite/NOPE99", { cookie: laras.cookie, headers: { "cf-connecting-ip": "203.0.113.7" } });
  const responses: Response[] = [];
  for (let i = 0; i < 121; i++) responses.push(await lookup());

  expect(responses.some((res) => res.status === 429)).toBe(true);
});

test("given noApp without a WhatsApp number, the API refuses the member with 400", async () => {
  const laras = await createAdmin("+62812000000403", "Laras");

  const res = await add(laras.cookie, laras.familyId, { name: "Mama", display: "standard", noApp: true });

  expect(res.status).toBe(400);
  const sync = await fetchSync(laras.cookie, laras.familyId);
  expect(sync.members).toHaveLength(1);
});

test("given noApp with a WhatsApp number, the API adds the member with no app", async () => {
  const laras = await createAdmin("+62812000000404", "Laras");

  const res = await add(laras.cookie, laras.familyId, {
    name: "Mama",
    display: "standard",
    noApp: true,
    whatsapp: "+6281234567890",
  });

  expect(res.status).toBe(201);
  const { id } = await res.json<{ id: string }>();
  const sync = await fetchSync(laras.cookie, laras.familyId);
  expect(sync.members.find((m) => m.id === id)).toMatchObject({ noApp: true, whatsapp: "+6281234567890" });
});

test("given no session or another family's member, the API refuses the member", async () => {
  const laras = await createAdmin("+62812000000405", "Laras");
  const budi = await createAdmin("+62812000000406", "Budi");
  const body = JSON.stringify({ name: "Mama", display: "standard", noApp: false });

  const signedOut = await call(`/api/f/${laras.familyId}/members`, { method: "POST", body });
  const otherFamily = await call(`/api/f/${laras.familyId}/members`, { method: "POST", cookie: budi.cookie, body });

  expect(signedOut.status).toBe(401);
  expect(otherFamily.status).toBe(404);
  expect(await otherFamily.json()).toEqual({ error: "not_found" });
});

test("given an add, the family version goes up by one", async () => {
  const laras = await createAdmin("+62812000000407", "Laras");
  const before = await fetchSync(laras.cookie, laras.familyId);

  await add(laras.cookie, laras.familyId, { name: "Mama", display: "standard", noApp: false });

  const after = await fetchSync(laras.cookie, laras.familyId);
  expect(after.version).toBe(before.version + 1);
});

test("given a code nobody holds, the invite preview answers 404 and signed out answers 401", async () => {
  const laras = await createAdmin("+62812000000408", "Laras");

  const missing = await call("/api/invite/NOPE99", { cookie: laras.cookie });
  const signedOut = await call("/api/invite/NOPE99");

  expect(missing.status).toBe(404);
  expect(await missing.json()).toEqual({ error: "not_found" });
  expect(signedOut.status).toBe(401);
});

test("given a code in lowercase, the preview shows the family and who has joined", async () => {
  const laras = await createAdmin("+62812000000409", "Laras", "Anindita family");
  await add(laras.cookie, laras.familyId, { name: "Mama", display: "standard", noApp: false });

  const res = await call(`/api/invite/${laras.inviteCode.toLowerCase()}`, { cookie: laras.cookie });

  expect(res.status).toBe(200);
  const preview = await res.json<{ family: { name: string }; members: { name: string; joined: boolean }[] }>();
  expect(preview.family.name).toBe("Anindita family");
  expect(preview.members.map((m) => ({ name: m.name, joined: m.joined }))).toEqual([
    { name: "Laras", joined: true },
    { name: "Mama", joined: false },
  ]);
});

test("given a new user claims a code without a memberId, they join as a plain member", async () => {
  const laras = await createAdmin("+62812000000410", "Laras", "Anindita family");
  const sari = await signIn("+62812000000411");
  await setName(sari.cookie, "Sari");

  const res = await call(`/api/invite/${laras.inviteCode}/claim`, { method: "POST", cookie: sari.cookie, body: "{}" });

  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ familyId: laras.familyId });
  const meRes = await call("/api/me", { cookie: sari.cookie });
  const me = await meRes.json<{ member: { familyId: string; role: string } }>();
  expect(me.member.familyId).toBe(laras.familyId);
  expect(me.member.role).toBe("member");
  const previewRes = await call(`/api/invite/${laras.inviteCode}`, { cookie: laras.cookie });
  const preview = await previewRes.json<{ members: { name: string; joined: boolean }[] }>();
  expect(preview.members.find((m) => m.name === "Sari")?.joined).toBe(true);
});

test("given a new user claims an unclaimed row, they take that row", async () => {
  const laras = await createAdmin("+62812000000412", "Laras", "Anindita family");
  const added = await add(laras.cookie, laras.familyId, { name: "Dimas", display: "standard", noApp: false });
  const { id } = await added.json<{ id: string }>();
  const dimas = await signIn("+62812000000413");
  await setName(dimas.cookie, "Dimas");

  const res = await call(`/api/invite/${laras.inviteCode}/claim`, {
    method: "POST",
    cookie: dimas.cookie,
    body: JSON.stringify({ memberId: id }),
  });

  expect(res.status).toBe(200);
  const meRes = await call("/api/me", { cookie: dimas.cookie });
  const me = await meRes.json<{ member: { id: string } }>();
  expect(me.member.id).toBe(id);
});

test("given a new user claims a no-app row, the WhatsApp number stays and noApp turns false", async () => {
  const laras = await createAdmin("+62812000009001", "Laras", "Anindita family");
  const added = await add(laras.cookie, laras.familyId, {
    name: "Mama",
    display: "standard",
    noApp: true,
    whatsapp: "+6281234567890",
  });
  const { id } = await added.json<{ id: string }>();
  const mama = await signIn("+62812000009002");
  await setName(mama.cookie, "Mama");

  const res = await claim(mama.cookie, laras.inviteCode, id);

  expect(res.status).toBe(200);
  const sync = await fetchSync(mama.cookie, laras.familyId);
  expect(sync.members.find((m) => m.id === id)).toMatchObject({ whatsapp: "+6281234567890", noApp: false });
});

test("given two users claim the same row, the API refuses the second user with taken", async () => {
  const laras = await createAdmin("+62812000000414", "Laras", "Anindita family");
  const added = await add(laras.cookie, laras.familyId, { name: "Dimas", display: "standard", noApp: false });
  const { id } = await added.json<{ id: string }>();
  const first = await signIn("+62812000000415");
  const second = await signIn("+62812000000416");

  const won = await claim(first.cookie, laras.inviteCode, id);
  const lost = await claim(second.cookie, laras.inviteCode, id);

  expect(won.status).toBe(200);
  expect(lost.status).toBe(409);
  expect(await lost.json()).toEqual({ error: "taken" });
  const meRes = await call("/api/me", { cookie: second.cookie });
  expect(await meRes.json()).toEqual({ member: null });
});

test("given a user already in another family, the API refuses the code with that family's name", async () => {
  const laras = await createAdmin("+62812000000417", "Laras", "Anindita family");
  const second = await createAdmin("+62812000000418", "Budi", "Second family");

  const res = await call(`/api/invite/${second.inviteCode}/claim`, {
    method: "POST",
    cookie: laras.cookie,
    body: "{}",
  });

  expect(res.status).toBe(409);
  expect(await res.json()).toEqual({ error: "other_family", familyName: "Anindita family" });

  const opened = await call(`/api/invite/${second.inviteCode}`, { cookie: laras.cookie });
  expect(opened.status).toBe(409);
  expect(await opened.json()).toEqual({ error: "other_family", familyName: "Anindita family" });
});

test("given a user already in the family claims its code again, the claim adds no member", async () => {
  const laras = await createAdmin("+62812000000419", "Laras", "Anindita family");
  const before = await fetchSync(laras.cookie, laras.familyId);

  const res = await call(`/api/invite/${laras.inviteCode}/claim`, { method: "POST", cookie: laras.cookie, body: "{}" });

  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ familyId: laras.familyId });
  const after = await fetchSync(laras.cookie, laras.familyId);
  expect(after.members).toHaveLength(before.members.length);
});

test("given a code, the invite page shows the family, the code and the app link", async () => {
  const laras = await createAdmin("+62812000000420", "Laras", "Anindita family");

  const res = await call(`/j/${laras.inviteCode}`);

  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toContain("text/html");
  const html = await res.text();
  expect(html.startsWith("<!doctype html>")).toBe(true);
  expect(html).toContain("Anindita family");
  expect(html).toContain(laras.inviteCode);
  expect(html).toContain(`rukun://j/${laras.inviteCode}`);
  expect(html).toContain("Belum punya aplikasinya?");
});

test("given a code nobody holds, the invite page answers 404", async () => {
  const res = await call("/j/NOPE99");

  expect(res.status).toBe(404);
});

test("given the asset links file, it names the Android package and its fingerprints", async () => {
  const res = await call("/.well-known/assetlinks.json");

  expect(res.status).toBe(200);
  const [link] = await res.json<{ target: { package_name: string; sha256_cert_fingerprints: string[] } }[]>();
  expect(link.target.package_name).toBe("dev.mwyndham.rukun");
  expect(link.target.sha256_cert_fingerprints.length).toBeGreaterThan(0);
});
