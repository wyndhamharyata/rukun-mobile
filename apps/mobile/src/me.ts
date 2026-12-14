import { useSyncExternalStore } from "react";
import type { Rows } from "./sync/engine";
import { callApi } from "./api";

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

let joined = false;
export const setJoined = (value: boolean): void => {
  joined = value;
};
export const wasJoined = (): boolean => joined;

export const forgetMe = (): void => {
  created = false;
  joined = false;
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
