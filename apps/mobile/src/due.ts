import { DAYS, MONTHS, dayMs, days, months, pad, toClock } from "./time.ts";

const toDate = (dueOn: string): Date => {
  const [y, m, d] = dueOn.split("-").map(Number);

  return new Date(y, m - 1, d);
};
const daysFrom = (dueOn: string, now: number): number =>
  Math.round((toDate(dueOn).getTime() - new Date(now).setHours(0, 0, 0, 0)) / dayMs);

export function toDueOn(ms: number): string {
  const date = new Date(ms);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toDueField(dueOn: string): string {
  const date = toDate(dueOn);

  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
}

export function toDueChoices(now: number, count = 14): { dueOn: string; label: string }[] {
  return Array.from({ length: count }, (_, i) => {
    const dueOn = toDueOn(new Date(now).setHours(12, 0, 0, 0) + i * dayMs);
    let label = toDueField(dueOn);

    if (i === 0) label = "Hari ini";
    else if (i === 1) label = "Besok";

    return { dueOn, label };
  });
}

/** 09 and 11: HARI INI, BESOK, SAB within six days, 19 DES later, LEWAT once past. */
export function toDueTag(dueOn: string, now: number): string {
  const dayCount = daysFrom(dueOn, now);
  const date = toDate(dueOn);

  if (dayCount < 0) return "LEWAT";
  if (dayCount === 0) return "HARI INI";
  if (dayCount === 1) return "BESOK";
  if (dayCount <= 6) return DAYS[date.getDay()].toUpperCase();

  return `${date.getDate()} ${MONTHS[date.getMonth()].toUpperCase()}`;
}

export const isOverdue = (dueOn: string, now: number): boolean => daysFrom(dueOn, now) < 0;

export function toTaskMeta(
  task: { dueOn: string; doneAt: number | null },
  assignee: { name: string; noApp: boolean } | undefined,
  now: number,
): string {
  const name = (assignee?.name ?? "").toUpperCase();

  if (task.doneAt !== null) return `${name} · ${toClock(task.doneAt)}`;

  return [name, assignee?.noApp ? "WHATSAPP" : undefined, toDueTag(task.dueOn, now)].filter(Boolean).join(" · ");
}
