import assert from "node:assert/strict";
import { test } from "node:test";
import type { Rows } from "./sync/engine.ts";
import { toMyTasks, toTasksFromMe } from "./today.ts";

const task = (fields: Partial<Rows["tasks"]>): Rows["tasks"] => ({
  id: "t1",
  familyId: "f1",
  messageId: "m1",
  roomId: "r1",
  title: "Tugas",
  assigneeId: "me",
  createdBy: "me",
  dueOn: "2026-12-14",
  notify: true,
  doneAt: null,
  doneBy: null,
  version: 1,
  createdAt: 1,
  ...fields,
});

test("given tasks, toMyTasks keeps only my open ones, soonest first then oldest written", () => {
  const tasks = [
    task({ id: "a", dueOn: "2026-12-20", createdAt: 10 }),
    task({ id: "b", dueOn: "2026-12-18", createdAt: 20 }),
    task({ id: "c", dueOn: "2026-12-10", createdAt: 30 }),
    task({ id: "f", dueOn: "2026-12-18", createdAt: 5 }),
    task({ id: "e", assigneeId: "sari", dueOn: "2026-12-09", createdAt: 1 }),
    task({ id: "d", dueOn: "2026-12-01", doneAt: 900 }),
  ];

  const list = toMyTasks(tasks, "me");

  assert.deepEqual(
    list.map((row) => row.id),
    ["c", "f", "b", "a"],
  );
});

test("given tasks I assigned, toTasksFromMe keeps my own and hides the done ones already past", () => {
  const tasks = [
    task({ id: "mine", dueOn: "2026-12-16" }),
    task({ id: "sari-open-late", assigneeId: "sari", dueOn: "2026-12-20", createdAt: 2 }),
    task({ id: "budi-open-soon", assigneeId: "budi", dueOn: "2026-12-02", createdAt: 3 }),
    task({ id: "budi-done", assigneeId: "budi", dueOn: "2026-12-18", doneAt: 900 }),
    task({ id: "sari-done-past", assigneeId: "sari", dueOn: "2026-12-01", doneAt: 800 }),
    task({ id: "sari-handed-by-her", assigneeId: "budi", createdBy: "sari", dueOn: "2026-12-05", createdAt: 4 }),
  ];

  const result = toTasksFromMe(tasks, "me", "2026-12-14");

  assert.deepEqual(
    result.list.map((row) => row.id),
    ["budi-open-soon", "mine", "sari-open-late", "budi-done"],
  );
  assert.equal(result.done, 1);
  assert.equal(result.total, 4);
});
