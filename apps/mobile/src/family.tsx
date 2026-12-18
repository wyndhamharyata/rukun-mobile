import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { apiUrl, authClient } from "./auth";
import { loadPushToken, usePushTaps } from "./push";
import { getItem, setItem } from "./storage";
import { createFamilySync, type FamilySync, type Outbox } from "./sync/engine";

const FamilyContext = createContext<FamilySync | undefined>(undefined);

/** One sync engine per family, alive while a member of it is signed in. */
export function FamilyProvider(props: { familyId: string; children: ReactNode }) {
  usePushTaps();

  const [sync, setSync] = useState<FamilySync>();

  useEffect(() => {
    const outboxKey = `rukun_outbox_${props.familyId}`;
    const engine = createFamilySync({
      baseUrl: apiUrl,
      familyId: props.familyId,
      cookie: () => authClient.getCookie(),
      store: {
        load: () => JSON.parse(getItem(outboxKey) ?? "[]") as Outbox[],
        save: (rows) => setItem(outboxKey, JSON.stringify(rows)),
      },
    });

    setSync(engine);
    void loadPushToken(props.familyId);

    return () => engine.stop();
  }, [props.familyId]);

  if (!sync) return null;

  return <FamilyContext.Provider value={sync}>{props.children}</FamilyContext.Provider>;
}

export function useFamily(): FamilySync {
  const sync = useContext(FamilyContext);

  if (!sync) throw new Error("useFamily needs a FamilyProvider");

  return sync;
}

export function useConnected(): boolean {
  const sync = useFamily();

  return useSyncExternalStore(sync.subscribeConnected, sync.isConnected);
}
