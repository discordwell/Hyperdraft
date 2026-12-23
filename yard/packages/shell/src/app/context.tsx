// React's view of the store: one context, read with useSyncExternalStore. The store is the page's one game's; a shell
// part reads it as a store of any game (`GameShape`), and a game's views get their own model and `send` as props.

import type { ComponentType } from "react";
import { createContext, useContext, useSyncExternalStore } from "react";
import type { GameClient, GameShape, StageProps } from "../game.ts";
import type { Snapshot, Store } from "./store.ts";

export const StoreContext = createContext<Store<GameShape> | null>(null);

export function useStore(): Store<GameShape> {
  const s = useContext(StoreContext);
  if (s === null) throw new Error("useStore outside <StoreContext>");
  return s;
}

export function useSnap(): Snapshot<GameShape> {
  const store = useStore();
  // A test's stand-in for the store may be of one page, and say nothing of its turning (app/turn.ts).
  const { page = store } = store as Partial<Pick<typeof store, "page">>;
  // The third argument lets tests render pages to markup in Node.
  return useSyncExternalStore(page.subscribe, page.getSnapshot, page.getSnapshot);
}

/**
 * The parts the boot hands the app that are not the store's: the stage (the stage builder's `Stage`, drawn behind the
 * fight from `views.stage`). A test hands a stand-in, or none.
 */
export type ShellParts = {
  readonly Stage: ComponentType<StageProps> | null;
  /** Loads the pictures of figures the stage will stand (`Views.soon`), so it stands them as it opens. Absent: it loads each as it stands it. */
  readonly load?: (game: Pick<GameClient<GameShape>, "art" | "stage">, figures: readonly string[]) => void;
};

export const PartsContext = createContext<ShellParts>({ Stage: null });

export const useParts = (): ShellParts => useContext(PartsContext);
