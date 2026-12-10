import { expect, test } from "vitest";
import { db, writeFamily } from "../src/db";
import { rooms } from "../src/db/schema";
import { call, createFamily, signIn } from "./support";

test("given a member, the socket receives the new version after a write", async () => {
  const laras = await signIn("+6281200000116");
  const { familyId } = await createFamily(laras.userId);
  const res = await call(`/api/f/${familyId}/socket`, { cookie: laras.cookie, headers: { upgrade: "websocket" } });
  const ws = res.webSocket!;
  ws.accept();
  const received = new Promise<string>((resolve) =>
    ws.addEventListener("message", (e) => resolve(e.data as string), { once: true }),
  );

  await writeFamily(familyId, (v) => [
    db.insert(rooms).values({ id: crypto.randomUUID(), familyId, name: "keluarga", color: 0, version: v }),
  ]);

  expect(JSON.parse(await received)).toEqual({ v: 2 });
  expect(res.status).toBe(101);
});

test("given another family's id, the socket answers 404", async () => {
  const laras = await signIn("+6281200000117");
  await createFamily(laras.userId);
  const other = await signIn("+6281200000118");
  const { familyId: otherFamily } = await createFamily(other.userId);

  const res = await call(`/api/f/${otherFamily}/socket`, { cookie: laras.cookie, headers: { upgrade: "websocket" } });

  expect(res.status).toBe(404);
});

test("given no session, the socket answers 401", async () => {
  const laras = await signIn("+6281200000119");
  const { familyId } = await createFamily(laras.userId);

  const res = await call(`/api/f/${familyId}/socket`, { headers: { upgrade: "websocket" } });

  expect(res.status).toBe(401);
});

test("given a ping, the hub answers pong", async () => {
  const laras = await signIn("+6281200000120");
  const { familyId } = await createFamily(laras.userId);
  const res = await call(`/api/f/${familyId}/socket`, { cookie: laras.cookie, headers: { upgrade: "websocket" } });
  const ws = res.webSocket!;
  ws.accept();
  const received = new Promise<string>((resolve) =>
    ws.addEventListener("message", (e) => resolve(e.data as string), { once: true }),
  );

  ws.send("ping");

  expect(await received).toBe("pong");
  expect(res.status).toBe(101);
});
