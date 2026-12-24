// Escape puts down what a page has brought up over itself: a card looked at closer, the cards the shop takes out.

import { useEffect } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../packages/shell/src/game.ts";
import { wiki } from "../../../packages/shell/src/wiki/store.ts";

/**
 * Escape as `shut`'s, and nothing's that lies over it: a drawer or the wiki, pulled up over the card from the page's corner, shuts
 * first and leaves it up. Regression (2026-12-24): Escape out of the map put down the card she had opened it for as well.
 */
export const escapes = (store: Pick<Store<GameShape>, "getSnapshot">, shut: () => void) => (e: Pick<KeyboardEvent, "key" | "defaultPrevented" | "preventDefault">): void => {
  if (e.key !== "Escape" || e.defaultPrevented || store.getSnapshot().shell.drawer !== null || wiki.isOpen()) return;
  e.preventDefault();
  shut();
};

/** Heard while `on`, before the shell's own keys, which shut a drawer on the same press. */
export function useEscape(on: boolean, shut: () => void): void {
  const store = useStore();
  useEffect(() => {
    if (!on) return;
    const key = escapes(store, shut);
    addEventListener("keydown", key, true);
    return () => removeEventListener("keydown", key, true);
  }, [on, shut, store]);
}
