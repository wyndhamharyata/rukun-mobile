import { env } from "cloudflare:test";
import { afterEach, expect, test, vi } from "vitest";
import { call, createFamily, createRoom, signIn } from "./support";

const STT = "http://localhost:8179/transcribe";
const audio = btoa("fake m4a bytes");
const laptop = { authorization: "Bearer test-stt-secret" };

afterEach(() => vi.restoreAllMocks());

const upload = (cookie: string, familyId: string, id = crypto.randomUUID(), body = audio) =>
  call(`/api/f/${familyId}/voice`, { method: "POST", cookie, body: JSON.stringify({ id, audio: body }) });

const laptopIs = (answer: "online" | "offline") =>
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (String(url) !== STT || answer === "offline") throw new Error("tunnel down");

    return Response.json({ text: "Iya, Mama bawa nasi kuning ya." });
  });

test("given the laptop online, a recording comes back as text at once", async () => {
  const spy = laptopIs("online");
  const laras = await signIn("+62812000009101");
  const { familyId } = await createFamily(laras);

  const res = await upload(laras.cookie, familyId);

  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ text: "Iya, Mama bawa nasi kuning ya." });
  const [, init] = spy.mock.calls.find(([url]) => String(url) === STT)!;
  expect(new Headers(init?.headers).get("authorization")).toBe("Bearer test-stt-secret");
});

test("given the laptop offline, the recording waits until the laptop drains it", async () => {
  laptopIs("offline");
  const laras = await signIn("+62812000009102");
  const { familyId } = await createFamily(laras);
  const id = crypto.randomUUID();

  expect((await upload(laras.cookie, familyId, id)).status).toBe(202);
  expect((await call(`/api/f/${familyId}/voice/${id}`, { cookie: laras.cookie })).status).toBe(202);

  const drained = await call("/api/stt/jobs", { headers: laptop });
  const { jobs } = await drained.json<{ jobs: { id: string; audio: string }[] }>();
  expect(jobs.find((job) => job.id === id)?.audio).toBe(audio);

  await call(`/api/stt/jobs/${id}`, { method: "POST", headers: laptop, body: JSON.stringify({ text: "Siap" }) });

  const done = await call(`/api/f/${familyId}/voice/${id}`, { cookie: laras.cookie });
  expect(done.status).toBe(200);
  expect(await done.json()).toEqual({ text: "Siap" });
});

test("given audio that is not base64, the API answers 400", async () => {
  const laras = await signIn("+62812000009103");
  const { familyId } = await createFamily(laras);

  expect((await upload(laras.cookie, familyId, crypto.randomUUID(), "not base64!")).status).toBe(400);
});

test("given no session, the API answers 401", async () => {
  const laras = await signIn("+62812000009104");
  const { familyId } = await createFamily(laras);

  expect((await upload("", familyId)).status).toBe(401);
});

test("given another family's recording, the API answers 404", async () => {
  laptopIs("offline");
  const laras = await signIn("+62812000009105");
  const { familyId } = await createFamily(laras);
  const other = await signIn("+62812000009106");
  const { familyId: otherFamily } = await createFamily(other);
  const id = crypto.randomUUID();
  await upload(other.cookie, otherFamily, id);

  expect((await call(`/api/f/${otherFamily}/voice/${id}`, { cookie: laras.cookie })).status).toBe(404);
  expect((await call(`/api/f/${familyId}/voice/${id}`, { cookie: laras.cookie })).status).toBe(404);
});

test("given no laptop secret, the job routes answer 401", async () => {
  expect((await call("/api/stt/jobs")).status).toBe(401);
  expect((await call("/api/stt/jobs", { headers: { authorization: "Bearer wrong" } })).status).toBe(401);
});

test("given a recording waiting more than 7 days, it is dropped", async () => {
  laptopIs("offline");
  const laras = await signIn("+62812000009107");
  const { familyId } = await createFamily(laras);
  const id = crypto.randomUUID();
  await upload(laras.cookie, familyId, id);
  await env.DB.prepare("update voice_jobs set created_at = ? where id = ?")
    .bind(Date.now() - 8 * 86_400_000, id)
    .run();

  expect((await call(`/api/f/${familyId}/voice/${id}`, { cookie: laras.cookie })).status).toBe(404);
  expect(await env.DB.prepare("select id from voice_jobs where id = ?").bind(id).first()).toBeNull();
});

test("given a spoken message, sync marks it as voice", async () => {
  const laras = await signIn("+62812000009108");
  const { familyId } = await createFamily(laras);
  const roomId = await createRoom(laras.cookie, familyId);
  const id = crypto.randomUUID();

  await call(`/api/f/${familyId}/rooms/${roomId}/messages`, {
    method: "POST",
    cookie: laras.cookie,
    body: JSON.stringify({ id, body: "Siap", voice: true }),
  });

  const sync = await (
    await call(`/api/f/${familyId}/sync?since=0`, { cookie: laras.cookie })
  ).json<{
    messages: { id: string; voice: boolean }[];
  }>();
  expect(sync.messages.find((m) => m.id === id)?.voice).toBe(true);
});
