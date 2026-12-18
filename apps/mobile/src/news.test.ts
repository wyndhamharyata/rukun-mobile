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

const read = (fields: Partial<Rows["reads"]>): Rows["reads"] => ({
  familyId: "f1",
  roomId: "a",
  memberId: "me",
  readAt: 0,
  version: 1,
  ...fields,
});

test("given a family, news shows messages from every member, newest first", () => {
  const messages = [
    message({ id: "budi-a", memberId: "budi", roomId: "a", createdAt: 100 }),
    message({ id: "sari-a", memberId: "sari", roomId: "a", createdAt: 200 }),
    message({ id: "me-a", memberId: "me", roomId: "a", createdAt: 300 }),
    message({ id: "sari-b", memberId: "sari", roomId: "b", createdAt: 400 }),
  ];
  const reads = [read({ roomId: "a", readAt: 250 })];

  const items = toNewsItems(messages, reads, "me");

  assert.deepEqual(
    items.map((item) => item.message.id),
    ["sari-b", "me-a", "sari-a", "budi-a"],
  );
  assert.deepEqual(
    items.map((item) => item.isNew),
    [true, false, false, false],
  );
});

test("given my own message, it is never new even when nobody read it", () => {
  const messages = [message({ id: "me-a", memberId: "me", roomId: "a", createdAt: 900 })];

  const items = toNewsItems(messages, [], "me");

  assert.equal(items.length, 1);
  assert.equal(items[0].isNew, false);
});
