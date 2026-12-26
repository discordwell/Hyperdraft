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
  // The page as it is drawn, which stays while the next one comes (hold.ts).
  const { drawn } = useStore();
  // The third argument lets tests render screens to markup in Node.
  return useSyncExternalStore(drawn.subscribe, drawn.getSnapshot, drawn.getSnapshot);
}
