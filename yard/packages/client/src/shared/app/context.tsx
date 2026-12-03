// React's view of the store: one context, read with useSyncExternalStore.

import { createContext, useContext, useSyncExternalStore } from "react";
import type { Snapshot, Store } from "./store.ts";

export const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (s === null) throw new Error("useStore outside <StoreContext>");
  return s;
}

export function useSnap(): Snapshot {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
