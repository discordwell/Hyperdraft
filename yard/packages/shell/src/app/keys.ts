// Where a key goes (SPEC §6.10; game.ts `Views.keys`): the shell's own keys first (Space skips, Escape cancels, Ctrl+Z
// and Command+Z undo), then the game's, then the hand's (ui/hand/now.ts: the numbers, Enter, the arrows). Nothing reaches the game, and nothing is undone, while a layer that takes the page
// is drawn over it: the run's introduction, a drawer, a panel over the page (ask T7-intro-keys: on the second game, W
// under the introduction worked the first turn before the player had seen it, and Undo could not take it back). The
// player acts on the page only once they can see it. D and M are the corner's (`cornerKey`) wherever its signs are live.

import type { GameShape } from "../game.ts";
import { ATTR } from "../page.ts";
import { CORNER } from "../ui/corner.ts";
import { drags } from "../ui/drag.ts";
import { handKey } from "../ui/hand/now.ts";
import { pageHeld } from "./held.ts";
import { leftByPointer } from "./input.ts";
import type { Store } from "./store.ts";
import { sendOf } from "./store.ts";

/** The part of a key press the router reads; a browser's KeyboardEvent is one. */
export type KeyPress = Pick<KeyboardEvent, "key" | "repeat" | "metaKey" | "altKey" | "ctrlKey" | "shiftKey" | "target" | "preventDefault">;

/** Whether a key press is typing into a field, which no key of the page takes; a slider is no field, and Escape shuts the page it is on. */
function typing(target: EventTarget | null): boolean {
  return (typeof HTMLInputElement !== "undefined" && target instanceof HTMLInputElement && target.type !== "range") || (typeof HTMLTextAreaElement !== "undefined" && target instanceof HTMLTextAreaElement);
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

const IN_HAND = `[${ATTR.cardZone}="hand"]`;
/**
 * Whether this is Space on a button that plays a card of the hand. It is the key that skips an animation, comes a moment
 * after one as often as not, and a press by the mouse leaves the keys on the card it was for: so it plays none, and Enter
 * does. Regression (2026-12-23): in three games that draw their own hand a card pressed and put back was played by the next
 * Space, as one still up was (the shared hand has had its own rule for it since 2026-12-22: ui/hand/Hand.tsx `space`).
 */
export function spendsOnSpace(e: Pick<KeyPress, "key" | "target">): boolean {
  if (e.key !== " " || typeof Element === "undefined" || !(e.target instanceof Element)) return false;
  const button = e.target.closest(`button[${ATTR.actionKey}]`);
  return button !== null && (button.closest(IN_HAND) ?? button.querySelector(IN_HAND)) !== null;
}

/**
 * Whether this is Enter about to take a step a second time that was meant once: on the button the mouse pressed, where the
 * browser left the keys, or held down. A card of the hand is let be: the press picked it up, and Enter plays it.
 * Regression (a player's film, 2026-12-23): RIDE ON was pressed by the mouse, and Enter, meant for the next card, rode on
 * again: 13 health gone.
 */
export function pressesAgain(e: Pick<KeyPress, "key" | "repeat" | "target">): boolean {
  if (e.key !== "Enter" || typeof Element === "undefined" || !(e.target instanceof Element)) return false;
  const button = e.target.closest(`button[${ATTR.actionKey}]`);
  if (button === null || (!e.repeat && !leftByPointer(button))) return false;
  return (button.closest(IN_HAND) ?? button.querySelector(IN_HAND)) === null || e.repeat;
}

/** The keys of the corner's first two signs (ui/RunBar.tsx `Corner`), by the drawer each opens and shuts. */
const CORNER_KEYS: Readonly<Record<string, string>> = { d: CORNER.deck, m: CORNER.map };

/**
 * The drawer a key of the corner opens or shuts now, for a game that has the corner (`Views.corner`), or null: wherever a
 * press on its sign would, so on every page of a run, over a panel that draws the bar, and from one of the two drawers to
 * the other. A run on no map has no sign for it and no key.
 */
function cornerKey<G extends GameShape>(store: Store<G>, e: KeyPress): string | null {
  const name = CORNER_KEYS[e.key.toLowerCase()];
  const { views } = store.game;
  if (name === undefined || views.corner === undefined || e.ctrlKey || e.metaKey) return null;
  const { shell, model } = store.getSnapshot();
  if (shell.screen !== "game" || shell.intro) return null;
  if (shell.drawer !== null && shell.drawer !== CORNER.deck && shell.drawer !== CORNER.map) return null;
  const over = views.over(model);
  if (over !== null && over.bar !== true) return null;
  const says = views.corner(model);
  if (says === null || (name === CORNER.map && (says.map === null || says.map.here === true))) return null;
  // A card in the air is the pointer's.
  return drags.get() !== null && drags.get()!.carried !== true ? null : name;
}

/** Routes one key press. True when the page took it. */
export function routeKey<G extends GameShape>(store: Store<G>, e: KeyPress): boolean {
  // The button is not pressed again; the key goes on to the game and the hand, as from anywhere on the page.
  if (pressesAgain(e)) e.preventDefault();
  if (e.repeat || e.altKey || (e.metaKey && !undoes(e))) return false;
  if (typing(e.target)) return false;
  const now = store.getSnapshot();
  if (e.key === " ") {
    if (now.shell.busy && !pageHeld()) store.skip();
    else if (!spendsOnSpace(e)) return false;
    e.preventDefault();
    return true;
  }
  if (e.key === "Escape") {
    store.cancel();
    return true;
  }
  const drawer = cornerKey(store, e);
  if (drawer !== null) {
    // As a press on the sign does: a replay the player did not start is at its end under what opens over it.
    if (store.interceptsInput()) {
      store.skipToEnd();
      store.goOn();
    }
    store.openDrawer(drawer);
    e.preventDefault();
    return true;
  }
  if (pageTakenBy(store) !== null) return false;
  // §6.10: during a replay the player did not start, keys only skip: a letter, a number or Enter, whatever it does in the
  // player's own turn, hurries it as a press does. Regression (2026-12-23): only Space and Escape did.
  if (store.interceptsInput()) {
    if (e.ctrlKey || e.metaKey || (e.key.length > 1 && e.key !== "Enter")) return false;
    store.skip();
    e.preventDefault();
    return true;
  }
  // A card in the air is the pointer's: it is let go, or Escape puts it back (ui/drag.ts), and no key spends the turn
  // under it. Regression (a player's look, 2026-12-22): E ended the turn with a card still held over a foe.
  // One taken up by a click is up as one the keys took up is.
  if (drags.get() !== null && drags.get()!.carried !== true) return false;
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
