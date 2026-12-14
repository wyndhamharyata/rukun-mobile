import assert from "node:assert/strict";
import { test } from "node:test";
import type { Rows } from "./sync/engine.ts";
import { myTasks, tasksFromMe } from "./today.ts";

const open = (id: string, assigneeId: string, dueOn: string, createdAt: number, createdBy = "me"): Rows["tasks"] =>
  ({ id, assigneeId, createdBy, dueOn, createdAt, doneAt: null }) as Rows["tasks"];

const done = (id: string, assigneeId: string, dueOn: string, doneAt: number, createdBy = "me"): Rows["tasks"] =>
  ({ id, assigneeId, createdBy, dueOn, createdAt: 1, doneAt }) as Rows["tasks"];

test("given tasks, myTasks keeps only my open ones, soonest first then oldest written", () => {
  const tasks = [
    open("a", "me", "2026-12-20", 10),
    open("b", "me", "2026-12-18", 20),
    open("c", "me", "2026-12-10", 30),
    open("f", "me", "2026-12-18", 5),
    open("e", "sari", "2026-12-09", 1),
    done("d", "me", "2026-12-01", 900),
  ];

  const list = myTasks(tasks, "me");

  assert.deepEqual(
    list.map((task) => task.id),
    ["c", "f", "b", "a"],
  );
});

test("given tasks I assigned, tasksFromMe hides my own and the done ones already past", () => {
  const tasks = [
    open("mine", "me", "2026-12-16", 1),
    open("sari-open-late", "sari", "2026-12-20", 2),
    open("budi-open-soon", "budi", "2026-12-02", 3),
    done("budi-done", "budi", "2026-12-18", 900),
    done("sari-done-past", "sari", "2026-12-01", 800),
    open("sari-handed-by-her", "budi", "2026-12-05", 4, "sari"),
  ];

  const result = tasksFromMe(tasks, "me", "2026-12-14");

  assert.deepEqual(
    result.list.map((task) => task.id),
    ["budi-open-soon", "sari-open-late", "budi-done"],
  );
  assert.equal(result.done, 1);
  assert.equal(result.total, 3);
});
