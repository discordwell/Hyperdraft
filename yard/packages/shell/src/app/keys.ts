// Where a key goes (SPEC §6.10; game.ts `Views.keys`): the shell's own keys first (Space skips, Escape cancels, Ctrl+Z
// and Command+Z undo), then the game's, then the hand's (ui/hand/now.ts: the numbers, Enter, the arrows). Nothing reaches the game, and nothing is undone, while a layer that takes the page
// is drawn over it: the run's introduction, a drawer, a panel over the page (ask T7-intro-keys: on the second game, W
// under the introduction worked the first turn before the player had seen it, and Undo could not take it back). The
// player acts on the page only once they can see it.

import type { GameShape } from "../game.ts";
import { drags } from "../ui/drag.ts";
import { handKey } from "../ui/hand/now.ts";
import type { Store } from "./store.ts";
import { sendOf } from "./store.ts";

/** The part of a key press the router reads; a browser's KeyboardEvent is one. */
export type KeyPress = Pick<KeyboardEvent, "key" | "repeat" | "metaKey" | "altKey" | "ctrlKey" | "shiftKey" | "target" | "preventDefault">;

/** Whether a key press is typing into a field, which no key of the page takes. */
function typing(target: EventTarget | null): boolean {
  return (typeof HTMLInputElement !== "undefined" && target instanceof HTMLInputElement) || (typeof HTMLTextAreaElement !== "undefined" && target instanceof HTMLTextAreaElement);
}

/** The layer over the page now that takes it from the player (the intro, a drawer, a panel), or null. */
export function pageTakenBy<G extends GameShape>(store: Store<G>): string | null {
  const now = store.getSnapshot();
  if (now.shell.screen !== "game") return null;
  if (now.shell.intro) return "intro";
  if (now.shell.drawer !== null) return `drawer:${now.shell.drawer}`;
  return store.game.views.over(now.model)?.name ?? null;
}

/**
 * Whether a key press is undo's: Ctrl+Z, or Command+Z as a Mac has it (the owner, 2026-12-22: "Command+Z"); with Shift,
 * which is redo elsewhere, neither. A Mac's browser names Command+Z's key "z", with Caps Lock on "Z".
 */
const undoes = (e: KeyPress): boolean => e.ctrlKey !== e.metaKey && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "z";

/** Routes one key press. True when the page took it. */
export function routeKey<G extends GameShape>(store: Store<G>, e: KeyPress): boolean {
  if (e.repeat || e.altKey || (e.metaKey && !undoes(e))) return false;
  if (typing(e.target)) return false;
  const now = store.getSnapshot();
  if (e.key === " ") {
    if (!now.shell.busy) return false;
    store.skip();
    e.preventDefault();
    return true;
  }
  if (e.key === "Escape") {
    store.cancel();
    return true;
  }
  // §6.10: during a replay the player did not start, keys only skip.
  if (store.interceptsInput()) return false;
  if (pageTakenBy(store) !== null) return false;
  // A card in the air is the pointer's: it is let go, or Escape puts it back (ui/drag.ts), and no key spends the turn
  // under it. Regression (a player's look, 2026-12-22): E ended the turn with a card still held over a foe.
  if (drags.get() !== null) return false;
  if (e.ctrlKey || e.metaKey) {
    if (!undoes(e)) return false;
    store.undo();
    e.preventDefault();
    return true;
  }
  if (now.shell.screen !== "game") return false;
  if (!store.game.views.keys(e as KeyboardEvent, now.model, sendOf(store)) && !handKey(e)) return false;
  e.preventDefault();
  return true;
}
