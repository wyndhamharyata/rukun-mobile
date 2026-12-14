import assert from "node:assert/strict";
import { test } from "node:test";
import { kabarItems } from "./kabar.ts";
import type { Rows } from "./sync/engine.ts";

const message = (id: string, memberId: string, roomId: string, createdAt: number): Rows["messages"] =>
  ({ id, memberId, roomId, body: id, createdAt }) as Rows["messages"];

const member = (id: string, role: "admin" | "member"): Rows["members"] => ({ id, role }) as Rows["members"];

const read = (roomId: string, memberId: string, readAt: number): Rows["reads"] =>
  ({ roomId, memberId, readAt }) as Rows["reads"];

test("given a family, kabar shows only admin messages, newest first", () => {
  const messages = [
    message("budi-a", "budi", "a", 100),
    message("sari-a", "sari", "a", 200),
    message("me-a", "me", "a", 300),
    message("budi-b", "budi", "b", 400),
  ];
  const members = [member("me", "admin"), member("budi", "admin"), member("sari", "member")];
  const reads = [read("a", "me", 250)];

  const items = kabarItems(messages, members, reads, "me");

  assert.deepEqual(
    items.map((item) => item.message.id),
    ["budi-b", "me-a", "budi-a"],
  );
  assert.deepEqual(
    items.map((item) => item.isNew),
    [true, false, false],
  );
});

test("given my own admin message, it is never new even when nobody has read it", () => {
  const messages = [message("me-a", "me", "a", 900)];
  const members = [member("me", "admin")];

  const items = kabarItems(messages, members, [], "me");

  assert.equal(items.length, 1);
  assert.equal(items[0].isNew, false);
});
