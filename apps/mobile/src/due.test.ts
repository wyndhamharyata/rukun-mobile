import assert from "node:assert/strict";
import { test } from "node:test";
import { isOverdue, toDueChoices, toDueField, toDueOn, toDueTag, toTaskMeta } from "./due.ts";

const thu = new Date(2026, 10, 19, 9, 42).getTime();

test("given a time, the stored deadline is that local date", () => {
  assert.equal(toDueOn(thu), "2026-11-19");
});

test("given the deadline sheet, it lists 14 days from today", () => {
  const choices = toDueChoices(thu);

  assert.equal(choices.length, 14);
  assert.deepEqual(
    choices.slice(0, 3).map((c) => c.label),
    ["Hari ini", "Besok", "Sab, 21 Nov"],
  );
  assert.equal(choices[13].dueOn, "2026-12-02");
});

test("given a deadline, the field reads the weekday and date", () => {
  assert.equal(toDueField("2026-11-19"), "Kam, 19 Nov");
});

test("given today or tomorrow, the tag names the day", () => {
  assert.equal(toDueTag("2026-11-19", thu), "HARI INI");
  assert.equal(toDueTag("2026-11-20", thu), "BESOK");
});

test("given a deadline within six days, the tag is the weekday", () => {
  assert.equal(toDueTag("2026-11-21", thu), "SAB");
});

test("given a deadline past six days, the tag is the date", () => {
  assert.equal(toDueTag("2026-12-02", thu), "2 DES");
});

test("given a past deadline, the tag and overdue check say late", () => {
  assert.equal(toDueTag("2026-11-18", thu), "LEWAT");
  assert.equal(isOverdue("2026-11-18", thu), true);
  assert.equal(isOverdue("2026-11-19", thu), false);
});

test("given a task, the card meta names the assignee, app mode and time", () => {
  const open = { dueOn: "2026-11-19", doneAt: null };

  assert.equal(toTaskMeta(open, { name: "Sari", noApp: false }, thu), "SARI · HARI INI");
  assert.equal(
    toTaskMeta({ dueOn: "2026-11-21", doneAt: null }, { name: "Bapak", noApp: true }, thu),
    "BAPAK · WHATSAPP · SAB",
  );
  assert.equal(
    toTaskMeta({ ...open, doneAt: new Date(2026, 10, 19, 14, 5).getTime() }, { name: "Sari", noApp: false }, thu),
    "SARI · 14.05",
  );
});
