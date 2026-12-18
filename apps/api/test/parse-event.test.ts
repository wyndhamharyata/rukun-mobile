import { afterEach, expect, test, vi } from "vitest";
import { call, createFamily, signIn } from "./support";

const LAPTOP = "http://localhost:8179/parse-event";

afterEach(() => vi.restoreAllMocks());

const body = {
  text: "Minggu jam 10 di rumah Ibu",
  sentOn: "2026-12-18",
  guess: { startsOn: "2026-12-20", startsAt: "10:00", place: "rumah Ibu" },
};

const parse = (cookie: string, familyId: string, sent: unknown = body) =>
  call(`/api/f/${familyId}/parse-event`, { method: "POST", cookie, body: JSON.stringify(sent) });

const laptopAnswers = (answer: unknown) =>
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (String(url) !== LAPTOP) throw new Error(`unexpected ${String(url)}`);
    if (answer === "offline") throw new Error("tunnel down");

    return Response.json(answer);
  });

test("given the laptop online, the model's revision comes back", async () => {
  const spy = laptopAnswers({ dateWords: "Minggu", startsAt: "10:00", place: "Rumah Ibu" });
  const laras = await signIn("+62812000009301");
  const { familyId } = await createFamily(laras);

  const res = await parse(laras.cookie, familyId);

  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ dateWords: "Minggu", startsAt: "10:00", place: "Rumah Ibu" });
  const [, init] = spy.mock.calls[0];
  expect(new Headers(init?.headers).get("authorization")).toBe("Bearer test-stt-secret");
  expect(JSON.parse(String(init?.body))).toEqual(body);
});

test("given the laptop offline, the API answers 503 so the phone keeps its guess", async () => {
  laptopAnswers("offline");
  const laras = await signIn("+62812000009302");
  const { familyId } = await createFamily(laras);

  expect((await parse(laras.cookie, familyId)).status).toBe(503);
});

test("given a model answer that is not a date, time and place, the API answers 502", async () => {
  laptopAnswers({ dateWords: "Minggu", startsAt: "10", place: "" });
  const laras = await signIn("+62812000009303");
  const { familyId } = await createFamily(laras);

  expect((await parse(laras.cookie, familyId)).status).toBe(502);
});

test("given no text, the API answers 400", async () => {
  const laras = await signIn("+62812000009304");
  const { familyId } = await createFamily(laras);

  expect((await parse(laras.cookie, familyId, { ...body, text: "" })).status).toBe(400);
});

test("given no session, the API answers 401", async () => {
  const laras = await signIn("+62812000009305");
  const { familyId } = await createFamily(laras);

  expect((await parse("", familyId)).status).toBe(401);
});

test("given another family's id, the API answers 404", async () => {
  const laras = await signIn("+62812000009306");
  await createFamily(laras);
  const other = await signIn("+62812000009307");
  const { familyId } = await createFamily(other);

  expect((await parse(laras.cookie, familyId)).status).toBe(404);
});
