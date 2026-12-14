import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { apiUrl, authClient } from "./auth";
import { openPushTaps, registerPush } from "./push";
import { createFamilySync, type FamilySync } from "./sync/engine";

const FamilyContext = createContext<FamilySync | undefined>(undefined);

/** One sync engine per family, alive while a member of it is signed in. */
export function FamilyProvider(props: { familyId: string; children: ReactNode }) {
  const [sync, setSync] = useState<FamilySync>();

  useEffect(() => {
    const engine = createFamilySync({
      baseUrl: apiUrl,
      familyId: props.familyId,
      cookie: () => authClient.getCookie(),
    });

    setSync(engine);
    void registerPush(props.familyId);
    const closeTaps = openPushTaps();

    return () => {
      engine.stop();
      closeTaps();
    };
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
