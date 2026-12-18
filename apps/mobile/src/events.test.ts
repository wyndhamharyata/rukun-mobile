import assert from "node:assert/strict";
import { test } from "node:test";
import {
  toDaysAway,
  toEventDay,
  toEventMeta,
  toEventReason,
  toEventTile,
  toMonthGrid,
  toUpcomingEvents,
} from "./events.ts";
import type { Rows } from "./sync/engine.ts";

const event = (fields: Partial<Rows["events"]>): Rows["events"] => ({
  id: "e1",
  familyId: "f1",
  messageId: "m1",
  roomId: "r1",
  title: "Acara",
  startsOn: "2026-12-19",
  startsAt: null,
  place: null,
  createdBy: "me",
  version: 1,
  createdAt: 0,
  ...fields,
});

test("given events, Hari ini keeps today through six days ahead, soonest first", () => {
  const events = [
    event({ id: "past", startsOn: "2026-12-17" }),
    event({ id: "sat-11", startsOn: "2026-12-19", startsAt: "11:00" }),
    event({ id: "sat-09", startsOn: "2026-12-19", startsAt: "09:00" }),
    event({ id: "today", startsOn: "2026-12-18" }),
    event({ id: "day-6", startsOn: "2026-12-24" }),
    event({ id: "day-7", startsOn: "2026-12-25" }),
  ];

  assert.deepEqual(
    toUpcomingEvents(events, "2026-12-18").map((e) => e.id),
    ["today", "sat-09", "sat-11", "day-6"],
  );
});

test("given an event, the tile and the meta line read like hi-fi 09", () => {
  assert.deepEqual(toEventTile("2026-11-21"), { month: "NOV", day: "21", weekday: "SAB" });
  assert.equal(
    toEventMeta({ startsOn: "2026-11-21", startsAt: "11:00", place: "Rumah Bapak" }),
    "SAB 11.00 · RUMAH BAPAK",
  );
  assert.equal(toEventMeta({ startsOn: "2026-11-21", startsAt: null, place: null }), "SAB");
});

test("given December 2026, the grid starts on Tuesday and pads the last week", () => {
  const grid = toMonthGrid(2026, 11);

  assert.deepEqual(grid[0], [null, null, 1, 2, 3, 4, 5]);
  assert.deepEqual(grid.at(-1), [27, 28, 29, 30, 31, null, null]);
});

test("given an event, Sederhana reads its day and the reason line like hi-fi 11S", () => {
  const event = { title: "Ulang tahun Ibu", startsOn: "2026-11-21", startsAt: "11:00" };

  assert.equal(toEventDay(event), "Sabtu, 11.00");
  assert.equal(toEventReason(event), "Untuk ulang tahun Ibu, Sabtu jam 11.00.");
  assert.equal(toEventReason({ ...event, startsAt: null }), "Untuk ulang tahun Ibu, Sabtu.");
});

test("given an event date, 15S says how far away it is", () => {
  assert.equal(toDaysAway("2026-12-18", "2026-12-18"), "Hari ini");
  assert.equal(toDaysAway("2026-12-19", "2026-12-18"), "Besok");
  assert.equal(toDaysAway("2026-12-21", "2026-12-18"), "3 hari lagi");
  assert.equal(toDaysAway("2026-12-17", "2026-12-18"), "Sudah lewat");
});
