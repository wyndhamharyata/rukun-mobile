import { useSyncExternalStore } from "react";
import type { Rows } from "./sync/engine";
import { api } from "./api";

/** The caller's member row: undefined while loading, null before they belong to a family, "offline" when the load failed. */
let me: Rows["members"] | null | undefined | "offline";
const listeners = new Set<() => void>();
const set = (value: typeof me) => {
  me = value;
  for (const listener of listeners) listener();
};

export async function loadMe(): Promise<void> {
  try {
    const res = await api("/api/me");
    if (!res.ok) throw new Error(`me ${res.status}`);
    set(((await res.json()) as { member: Rows["members"] | null }).member);
  } catch {
    set("offline");
  }
}

let created = false;
export const setCreated = (value: boolean): void => {
  created = value;
};
export const wasCreated = (): boolean => created;

export const forgetMe = (): void => {
  created = false;
  set(undefined);
};

export const useMe = (): typeof me =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => me,
  );
