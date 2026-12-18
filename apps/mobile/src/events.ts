import type { Rows } from "./sync/engine";
import { DAYS, LONG_DAYS, MONTHS, dayMs } from "./time.ts";

const toDate = (startsOn: string): Date => {
  const [y, m, d] = startsOn.split("-").map(Number);

  return new Date(y, m - 1, d);
};

/** Hari ini shows events from today through the next 6 days, soonest first. */
export function toUpcomingEvents(events: Rows["events"][], today: string, days = 7): Rows["events"][] {
  const last = new Date(toDate(today).getTime() + (days - 1) * dayMs + dayMs / 2);
  const lastOn = `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, "0")}-${String(last.getDate()).padStart(2, "0")}`;

  return events
    .filter((event) => event.startsOn >= today && event.startsOn <= lastOn)
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn) || (a.startsAt ?? "").localeCompare(b.startsAt ?? ""));
}

/** The calendar tile: NOV, 21, SAB. */
export function toEventTile(startsOn: string): { month: string; day: string; weekday: string } {
  const date = toDate(startsOn);

  return { month: MONTHS[date.getMonth()], day: String(date.getDate()), weekday: DAYS[date.getDay()] };
}

/** Hi-fi 09 and 11: SAB 11.00 · RUMAH BAPAK. */
export function toEventMeta(event: Pick<Rows["events"], "startsOn" | "startsAt" | "place">): string {
  const weekday = DAYS[toDate(event.startsOn).getDay()];

  const when = event.startsAt ? `${weekday} ${event.startsAt.replace(":", ".")}` : weekday;

  return event.place ? `${when} · ${event.place.toUpperCase()}` : when;
}

/** The days of one month as weeks of seven, Sunday first; null pads the first and last week. */
export function toMonthGrid(year: number, month: number): (number | null)[][] {
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [...Array<null>(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];

  while (cells.length % 7 !== 0) cells.push(null);

  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/** Hi-fi 11S: "Sabtu, 11.00", or "Sabtu" without a time. */
export function toEventDay(event: Pick<Rows["events"], "startsOn" | "startsAt">): string {
  const weekday = LONG_DAYS[toDate(event.startsOn).getDay()];

  return event.startsAt ? `${weekday}, ${event.startsAt.replace(":", ".")}` : weekday;
}

/** Hi-fi 11S, the line under a task whose message became an event: "Untuk ulang tahun Ibu, Sabtu jam 11.00." */
export function toEventReason(event: Pick<Rows["events"], "title" | "startsOn" | "startsAt">): string {
  const weekday = LONG_DAYS[toDate(event.startsOn).getDay()];
  const title = event.title.charAt(0).toLowerCase() + event.title.slice(1);
  const when = event.startsAt ? `${weekday} jam ${event.startsAt.replace(":", ".")}` : weekday;

  return `Untuk ${title}, ${when}.`;
}

/** Hi-fi 15S under "Acara berikutnya": Hari ini, Besok, 2 hari lagi, or Sudah lewat. */
export function toDaysAway(startsOn: string, today: string): string {
  const count = Math.round((toDate(startsOn).getTime() - toDate(today).getTime()) / dayMs);

  if (count < 0) return "Sudah lewat";
  if (count === 0) return "Hari ini";
  if (count === 1) return "Besok";

  return `${count} hari lagi`;
}
