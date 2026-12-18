export type EventGuess = { startsOn?: string; startsAt?: string; place?: string };

const WEEKDAYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
const MONTHS = [
  ["januari", "jan"],
  ["februari", "feb", "pebruari"],
  ["maret", "mar"],
  ["april", "apr"],
  ["mei"],
  ["juni", "jun"],
  ["juli", "jul"],
  ["agustus", "agu", "agt", "ags"],
  ["september", "sep", "sept"],
  ["oktober", "okt"],
  ["november", "nov", "nop"],
  ["desember", "des"],
];
const monthOf = (word: string) => MONTHS.findIndex((names) => names.includes(word));
const pad = (n: number) => String(n).padStart(2, "0");
const toOn = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const addDays = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);

// Words that end a place: the next date or time phrase, or a new clause.
const PLACE_STOP =
  /\s+(?:jam|pukul|pkl|hari|tanggal|tgl|besok|lusa|nanti|ya|yuk|ok|oke|tolong|bawa|jangan|karena|soalnya|minggu depan|senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu|pagi|siang|sore|malam)\b.*$/i;

function findDate(text: string, sent: Date): Date | undefined {
  const today = new Date(sent.getFullYear(), sent.getMonth(), sent.getDate());
  let match = text.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);

  if (match) {
    const year = match[3] ? Number(match[3].length === 2 ? `20${match[3]}` : match[3]) : today.getFullYear();
    const date = new Date(year, Number(match[2]) - 1, Number(match[1]));

    if (!match[3] && date < today) date.setFullYear(year + 1);
    return date;
  }

  match = text.match(/\b(?:tanggal|tgl\.?)?\s*(\d{1,2})\s+([a-z]+)\b(?:\s+(\d{4}))?/);
  if (match && monthOf(match[2]) >= 0) {
    const year = match[3] ? Number(match[3]) : today.getFullYear();
    const date = new Date(year, monthOf(match[2]), Number(match[1]));

    if (!match[3] && date < today) date.setFullYear(year + 1);
    return date;
  }

  match = text.match(/\b(?:tanggal|tgl\.?)\s*(\d{1,2})\b/);
  if (match) {
    const nextMonth = /\bbulan depan\b/.test(text);
    const date = new Date(today.getFullYear(), today.getMonth() + (nextMonth ? 1 : 0), Number(match[1]));

    if (date < today) date.setMonth(date.getMonth() + 1);
    return date;
  }

  if (/\bhari ini\b|\bnanti (?:pagi|siang|sore|malam)\b|\bmalam ini\b|\bsore ini\b/.test(text)) return today;
  if (/\blusa\b/.test(text)) return addDays(today, 2);
  if (/\bbesok\b/.test(text)) return addDays(today, 1);

  // shortcut: "Sabtu depan" is read as the coming Saturday; the laptop model may revise it.
  match = text.match(/\b(minggu|senin|selasa|rabu|kamis|jumat|jum'at|sabtu)\b/);
  if (match) {
    const target = WEEKDAYS.indexOf(match[1].replace("'", ""));

    // The same weekday as the message means next week's.
    return addDays(today, (target - today.getDay() + 7) % 7 || 7);
  }

  return undefined;
}

function findTime(text: string): string | undefined {
  // "sore jam 5" puts the part of day before the time.
  const before = (index: number) =>
    text.slice(Math.max(0, index - 14), index).match(/\b(pagi|siang|sore|malam)\b/)?.[1];
  let match = text.match(/\b(?:jam|pukul|pkl\.?)\s*setengah\s+(\d{1,2})\b(?:\s+(pagi|siang|sore|malam))?/);

  if (match) return toTime(Number(match[1]) - 1, 30, match[2] ?? before(match.index ?? 0));

  match = text.match(/\b(?:jam|pukul|pkl\.?)\s*(\d{1,2})(?:[.:](\d{2}))?\b(?:\s+(pagi|siang|sore|malam))?/);
  if (match) return toTime(Number(match[1]), Number(match[2] ?? 0), match[3] ?? before(match.index ?? 0));

  match = text.match(/\b(\d{1,2})[.:](\d{2})\b(?:\s+(pagi|siang|sore|malam))?/);
  if (match && !/\d[/-]/.test(match[0])) return toTime(Number(match[1]), Number(match[2]), match[3]);

  return undefined;
}

function toTime(hour: number, minute: number, part?: string): string | undefined {
  let h = hour;

  if ((part === "sore" || part === "malam") && h < 12) h += 12;
  if (part === "siang" && h < 6) h += 12;
  if (part === "malam" && h === 24) h = 0;
  if (h > 23 || minute > 59) return undefined;

  return `${pad(h)}:${pad(minute)}`;
}

function findPlace(original: string): string | undefined {
  const match = original.match(/(?:^|\s)(?:di|ke)\s+([^.,!?\n]+)/i) ?? original.match(/(?:^|\s)dari\s+([^.,!?\n]+)/i);

  if (!match) return undefined;

  const place = match[1].replace(PLACE_STOP, "").trim();

  return place.length >= 2 && place.length <= 120 ? place : undefined;
}

/** 5.2: the first guess, on the phone, from an Indonesian message such as "Minggu jam 10 di rumah Ibu". */
export function guessEvent(text: string, sentAt: number): EventGuess {
  const sent = new Date(sentAt);
  const lower = text.toLowerCase();
  const date = findDate(lower, sent);
  const today = toOn(sent);
  const startsOn = date && toOn(date) >= today ? toOn(date) : undefined;

  return { startsOn, startsAt: findTime(lower), place: findPlace(text) };
}
