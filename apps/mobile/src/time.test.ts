import assert from "node:assert/strict";
import { test } from "node:test";
import { toClock, toDayLabel, toListTime, toLongDate, toNewsDay } from "./time.ts";

const now = new Date(2026, 11, 10, 21, 0).getTime();

test("given a time, the clock reads hours and minutes with a dot", () => {
  assert.equal(toClock(new Date(2026, 11, 10, 9, 5).getTime()), "09.05");
});

test("given a day, the day line reads weekday, date and month", () => {
  assert.equal(toDayLabel(new Date(2026, 10, 17, 19, 2).getTime()), "SEL 17 NOV");
});

test("given a message time, the room list shows the clock, the weekday or the date", () => {
  assert.equal(toListTime(new Date(2026, 11, 10, 0, 1).getTime(), now), "00.01");
  assert.equal(toListTime(new Date(2026, 11, 9, 23, 59).getTime(), now), "RAB");
  assert.equal(toListTime(new Date(2026, 11, 4, 12, 0).getTime(), now), "JUM");
  assert.equal(toListTime(new Date(2026, 11, 3, 12, 0).getTime(), now), "3 DES");
});

test("given a day, Sederhana reads the long date and the Kabar day", () => {
  assert.equal(toLongDate(new Date(2026, 10, 19, 9, 0).getTime()), "Kamis, 19 November");
  assert.equal(toNewsDay(now - 3_600_000, now), "Hari ini");
  assert.equal(toNewsDay(new Date(2026, 11, 8, 9, 0).getTime(), now), "Selasa");
  assert.equal(toNewsDay(new Date(2026, 10, 17, 9, 0).getTime(), now), "17 Nov");
});
