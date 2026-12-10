/** "0812 3456 7890", "62812…" or "+62812…" → "+6281234567890". Anything that isn't an Indonesian mobile number → undefined. */
export function toE164(input: string): string | undefined {
  const digits = input.replace(/[\s().-]/g, "");
  const prefix = ["+62", "62", "0"].find((p) => digits.startsWith(p));
  const local = prefix === undefined ? "" : digits.slice(prefix.length);
  return /^8\d{8,11}$/.test(local) ? `+62${local}` : undefined;
}

/** "+6281234567890" → "0812 3456 7890". */
export const toLocal = (e164: string): string => `0${e164.slice(3)}`.replace(/(\d{4})(?=\d)/g, "$1 ");

/** The login link's fragment: `#6281234567890-481902`. */
export function parseLoginLink(url: string): { phoneNumber: string; code: string } | undefined {
  const match = /#(628\d{8,11})-(\d{6})$/.exec(url);
  return match ? { phoneNumber: `+${match[1]}`, code: match[2] } : undefined;
}
