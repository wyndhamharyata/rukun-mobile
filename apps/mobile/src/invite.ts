import { callApi } from "./api";
import { deleteItemAsync, getItem, setItem } from "./storage";
import type { Rows } from "./sync/engine";

export type Preview = {
  family: { id: string; name: string };
  members: (Pick<Rows["members"], "id" | "name" | "initials" | "color" | "role" | "noApp"> & { joined: boolean })[];
};

export type Refusal =
  | { kind: "not_found" }
  | { kind: "other_family"; familyName: string }
  | { kind: "taken" }
  | { kind: "busy" }
  | { kind: "offline" };

export const retryCopy = {
  offline: { title: "Belum tersambung", line: "Periksa internet, lalu coba lagi." },
  taken: { title: "Nama sudah dipilih", line: "Pilih nama lain." },
  busy: { title: "Terlalu sering", line: "Tunggu satu menit, lalu coba lagi." },
} as const;

const heldKey = "rukun_held_invite";
let held: string | undefined;
export const holdInvite = (code: string): void => {
  held = code;
  setItem(heldKey, code);
};
export const readHeldInvite = (): string | undefined => held ?? getItem(heldKey) ?? undefined;
export const forgetInvite = (): void => {
  held = undefined;
  void deleteItemAsync(heldKey);
};

async function readRefusal(res: Response): Promise<Refusal> {
  if (res.status === 404) return { kind: "not_found" };
  if (res.status === 429) return { kind: "busy" };

  const body = (await res.json().catch(() => ({}))) as { error?: string; familyName?: string };

  if (body.error === "other_family") return { kind: "other_family", familyName: body.familyName ?? "" };
  if (body.error === "taken") return { kind: "taken" };

  return { kind: "offline" };
}

export async function fetchInvite(code: string): Promise<{ kind: "ready"; preview: Preview } | Refusal> {
  try {
    const res = await callApi(`/api/invite/${code}`);

    if (!res.ok) return readRefusal(res);

    return { kind: "ready", preview: (await res.json()) as Preview };
  } catch {
    return { kind: "offline" };
  }
}

export async function claimInvite(code: string, memberId: string | undefined): Promise<{ kind: "joined" } | Refusal> {
  try {
    const res = await callApi(`/api/invite/${code}/claim`, { method: "POST", body: memberId ? { memberId } : {} });

    if (!res.ok) return readRefusal(res);

    return { kind: "joined" };
  } catch {
    return { kind: "offline" };
  }
}
