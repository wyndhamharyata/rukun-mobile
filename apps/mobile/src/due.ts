const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAY_MS = 86_400_000;

const pad = (n: number): string => String(n).padStart(2, "0");
const toDate = (dueOn: string): Date => {
  const [y, m, d] = dueOn.split("-").map(Number);

  return new Date(y, m - 1, d);
};
const daysFrom = (dueOn: string, now: number): number =>
  Math.round((toDate(dueOn).getTime() - new Date(now).setHours(0, 0, 0, 0)) / DAY_MS);

/** The phone's local date as stored in tasks.due_on: 2026-12-19. */
export function toDueOn(ms: number): string {
  const date = new Date(ms);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 07's field: Kam, 19 Nov. */
export function toDueField(dueOn: string): string {
  const date = toDate(dueOn);

  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** The deadline sheet: Hari ini, Besok, then Sab, 19 Des. */
export function dueChoices(now: number, count = 14): { dueOn: string; label: string }[] {
  return Array.from({ length: count }, (_, i) => {
    const dueOn = toDueOn(new Date(now).setHours(12, 0, 0, 0) + i * DAY_MS);
    const label = i === 0 ? "Hari ini" : i === 1 ? "Besok" : toDueField(dueOn);

    return { dueOn, label };
  });
}

/** 09 and 11: HARI INI, BESOK, SAB within six days, 19 DES later, LEWAT once past. */
export function toDueTag(dueOn: string, now: number): string {
  const days = daysFrom(dueOn, now);
  const date = toDate(dueOn);

  if (days < 0) return "LEWAT";
  if (days === 0) return "HARI INI";
  if (days === 1) return "BESOK";
  if (days <= 6) return DAYS[date.getDay()].toUpperCase();

  return `${date.getDate()} ${MONTHS[date.getMonth()].toUpperCase()}`;
}

export const isOverdue = (dueOn: string, now: number): boolean => daysFrom(dueOn, now) < 0;

/** 09: SARI · HARI INI, BAPAK · WHATSAPP · SAB, and SARI · 14.05 once done. */
export function toTaskMeta(
  task: { dueOn: string; doneAt: number | null },
  assignee: { name: string; noApp: boolean } | undefined,
  now: number,
): string {
  const name = (assignee?.name ?? "").toUpperCase();

  if (task.doneAt !== null) {
    const done = new Date(task.doneAt);

    return `${name} · ${pad(done.getHours())}.${pad(done.getMinutes())}`;
  }

  return [name, assignee?.noApp ? "WHATSAPP" : undefined, toDueTag(task.dueOn, now)].filter(Boolean).join(" · ");
}
