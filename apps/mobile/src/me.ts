import { useSyncExternalStore } from "react";
import type { Rows } from "./sync/engine";
import { callApi } from "./api";
import { deleteItemAsync, getItemAsync, setItemAsync } from "./storage";

const CACHE = "rukun_member";

/** The caller's member row: "loading" before the load answers, null before they belong to a family, "offline" when it failed. */
let me: Rows["members"] | null | "offline" | "loading" = "loading";
const listeners = new Set<() => void>();
const set = (value: typeof me) => {
  me = value;
  for (const listener of listeners) listener();
};

export async function loadMe(): Promise<void> {
  try {
    const res = await callApi("/api/me");

    if (!res.ok) throw new Error(`me ${res.status}`);

    const { member } = (await res.json()) as { member: Rows["members"] | null };

    set(member);
    void setItemAsync(CACHE, JSON.stringify(member));
  } catch {
    // The last member row opens the app offline; the headers say "Menghubungkan…" until sync connects.
    const cached = await getItemAsync(CACHE).catch(() => null);

    set(cached ? (JSON.parse(cached) as Rows["members"] | null) : "offline");
  }
}

let created = false;
export const setCreated = (value: boolean): void => {
  created = value;
};
export const wasCreated = (): boolean => created;

let joined = false;
export const setJoined = (value: boolean): void => {
  joined = value;
};
export const wasJoined = (): boolean => joined;

export const forgetMe = (): void => {
  created = false;
  joined = false;
  void deleteItemAsync(CACHE);
  set("loading");
};

export const useMe = (): typeof me =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => me,
  );

export function useMember(): Rows["members"] | undefined {
  const current = useMe();

  return typeof current === "object" && current !== null ? current : undefined;
}
