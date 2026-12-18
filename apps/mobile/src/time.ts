export const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const DAYS = days.map((day) => day.toUpperCase());
export const MONTHS = months.map((month) => month.toUpperCase());
export const dayMs = 86_400_000;

export const pad = (n: number): string => String(n).padStart(2, "0");
const toMidnight = (ms: number): number => new Date(ms).setHours(0, 0, 0, 0);

export function toClock(ms: number): string {
  const date = new Date(ms);

  return `${pad(date.getHours())}.${pad(date.getMinutes())}`;
}

export function toDayLabel(ms: number): string {
  const date = new Date(ms);

  return `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** 04: 09.12 today, SEN within six days, 17 NOV before that. */
export function toListTime(ms: number, now = Date.now()): string {
  const dayCount = Math.round((toMidnight(now) - toMidnight(ms)) / dayMs);
  const date = new Date(ms);

  if (dayCount === 0) return toClock(ms);
  if (dayCount <= 6) return DAYS[date.getDay()];

  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export const LONG_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const LONG_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function toLongDate(ms: number): string {
  const date = new Date(ms);

  return `${LONG_DAYS[date.getDay()]}, ${date.getDate()} ${LONG_MONTHS[date.getMonth()]}`;
}

export function toNewsDay(ms: number, now = Date.now()): string {
  const dayCount = Math.round((toMidnight(now) - toMidnight(ms)) / dayMs);
  const date = new Date(ms);

  if (dayCount === 0) return "Hari ini";
  if (dayCount <= 6) return LONG_DAYS[date.getDay()];

  return `${date.getDate()} ${LONG_MONTHS[date.getMonth()].slice(0, 3)}`;
}
