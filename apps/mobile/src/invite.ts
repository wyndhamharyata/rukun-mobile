import { api } from "./api";
import type { Rows } from "./sync/engine";

export type Preview = {
  family: { id: string; name: string };
  members: (Pick<Rows["members"], "id" | "name" | "initials" | "color" | "role" | "noApp"> & { joined: boolean })[];
};

export type Refusal =
  | { kind: "not_found" }
  | { kind: "other_family"; familyName: string }
  | { kind: "taken" }
  | { kind: "offline" };

/** An invite opened before login waits here until the account has a name. */
let held: string | undefined;
export const holdInvite = (code: string): void => {
  held = code;
};
export const heldInvite = (): string | undefined => held;
export const releaseInvite = (): void => {
  held = undefined;
};

async function refusal(res: Response): Promise<Refusal> {
  if (res.status === 404) return { kind: "not_found" };
  const body = (await res.json().catch(() => ({}))) as { error?: string; familyName?: string };
  if (body.error === "other_family") return { kind: "other_family", familyName: body.familyName ?? "" };
  if (body.error === "taken") return { kind: "taken" };
  return { kind: "offline" };
}

export async function loadInvite(code: string): Promise<{ kind: "ready"; preview: Preview } | Refusal> {
  try {
    const res = await api(`/api/invite/${code}`);
    if (!res.ok) return refusal(res);
    return { kind: "ready", preview: (await res.json()) as Preview };
  } catch {
    return { kind: "offline" };
  }
}

/** No memberId means "Nama saya belum ada": the API adds a new row under the account's name. */
export async function claimInvite(code: string, memberId: string | undefined): Promise<{ kind: "joined" } | Refusal> {
  try {
    const res = await api(`/api/invite/${code}/claim`, { method: "POST", body: memberId ? { memberId } : {} });
    if (!res.ok) return refusal(res);
    return { kind: "joined" };
  } catch {
    return { kind: "offline" };
  }
}
