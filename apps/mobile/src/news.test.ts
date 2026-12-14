import assert from "node:assert/strict";
import { test } from "node:test";
import { toNewsItems } from "./news.ts";
import type { Rows } from "./sync/engine.ts";

const message = (fields: Partial<Rows["messages"]>): Rows["messages"] => ({
  id: "m1",
  familyId: "f1",
  roomId: "a",
  memberId: "budi",
  body: "",
  version: 1,
  createdAt: 0,
  ...fields,
});

const member = (fields: Partial<Rows["members"]>): Rows["members"] => ({
  id: "me",
  familyId: "f1",
  userId: null,
  name: "Saya",
  initials: "S",
  color: 0,
  role: "member",
  display: "standard",
  fontSize: 1,
  noApp: false,
  whatsapp: null,
  version: 1,
  createdAt: 0,
  ...fields,
});

const read = (fields: Partial<Rows["reads"]>): Rows["reads"] => ({
  familyId: "f1",
  roomId: "a",
  memberId: "me",
  readAt: 0,
  version: 1,
  ...fields,
});

test("given a family, news shows only admin messages, newest first", () => {
  const messages = [
    message({ id: "budi-a", memberId: "budi", roomId: "a", createdAt: 100 }),
    message({ id: "sari-a", memberId: "sari", roomId: "a", createdAt: 200 }),
    message({ id: "me-a", memberId: "me", roomId: "a", createdAt: 300 }),
    message({ id: "budi-b", memberId: "budi", roomId: "b", createdAt: 400 }),
  ];
  const members = [member({ id: "me", role: "admin" }), member({ id: "budi", role: "admin" }), member({ id: "sari" })];
  const reads = [read({ roomId: "a", readAt: 250 })];

  const items = toNewsItems(messages, members, reads, "me");

  assert.deepEqual(
    items.map((item) => item.message.id),
    ["budi-b", "me-a", "budi-a"],
  );
  assert.deepEqual(
    items.map((item) => item.isNew),
    [true, false, false],
  );
});

test("given my own admin message, it is never new even when nobody read it", () => {
  const messages = [message({ id: "me-a", memberId: "me", roomId: "a", createdAt: 900 })];
  const members = [member({ id: "me", role: "admin" })];

  const items = toNewsItems(messages, members, [], "me");

  assert.equal(items.length, 1);
  assert.equal(items[0].isNew, false);
});
