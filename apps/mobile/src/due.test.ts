import assert from "node:assert/strict";
import { test } from "node:test";
import { dueChoices, isOverdue, toDueField, toDueOn, toDueTag, toTaskMeta } from "./due.ts";

const thu = new Date(2026, 10, 19, 9, 42).getTime();

test("given a time, the stored deadline is that local date", () => {
  assert.equal(toDueOn(thu), "2026-11-19");
});

test("given the deadline sheet, it lists 14 days from today", () => {
  const choices = dueChoices(thu);

  assert.equal(choices.length, 14);
  assert.deepEqual(
    choices.slice(0, 3).map((c) => c.label),
    ["Hari ini", "Besok", "Sab, 21 Nov"],
  );
  assert.equal(choices[13].dueOn, "2026-12-02");
  assert.equal(toDueField("2026-11-19"), "Kam, 19 Nov");
});

test("given a deadline, the tag reads today, tomorrow, a weekday, a date or past", () => {
  assert.equal(toDueTag("2026-11-19", thu), "HARI INI");
  assert.equal(toDueTag("2026-11-20", thu), "BESOK");
  assert.equal(toDueTag("2026-11-21", thu), "SAB");
  assert.equal(toDueTag("2026-12-02", thu), "2 DES");
  assert.equal(toDueTag("2026-11-18", thu), "LEWAT");
  assert.equal(isOverdue("2026-11-18", thu), true);
  assert.equal(isOverdue("2026-11-19", thu), false);
});

test("given a task, the card meta names the assignee, WhatsApp for no-app members, and the deadline or done time", () => {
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
