const DAYS = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
const DAY_MS = 86_400_000;

const pad = (n: number): string => String(n).padStart(2, "0");
const toMidnight = (ms: number): number => new Date(ms).setHours(0, 0, 0, 0);

/** 09.12 */
export function toClock(ms: number): string {
  const date = new Date(ms);

  return `${pad(date.getHours())}.${pad(date.getMinutes())}`;
}

/** SEL 17 NOV, for the day lines on 05 and the date under Hari ini. */
export function toDayLabel(ms: number): string {
  const date = new Date(ms);

  return `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** 04: 09.12 today, SEN within six days, 17 NOV before that. */
export function toListTime(ms: number, now = Date.now()): string {
  const days = Math.round((toMidnight(now) - toMidnight(ms)) / DAY_MS);
  const date = new Date(ms);

  if (days === 0) return toClock(ms);
  if (days <= 6) return DAYS[date.getDay()];

  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}
