// Where a key goes (SPEC §6.10; game.ts `Views.keys`): the shell's own keys first (Space skips, Escape cancels, Z,
// Ctrl+Z and Command+Z undo, those two with Shift or Ctrl+Y go forward again, D and M call up the deck and the map: app/corner.ts), then the game's, then the hand's (ui/hand/now.ts: the numbers, Enter, the arrows). Nothing reaches the game, and nothing is undone, while a layer that takes the page
// is drawn over it: the run's introduction, a drawer, a panel over the page (ask T7-intro-keys: on the second game, W
// under the introduction worked the first turn before the player had seen it, and Undo could not take it back). The
// player acts on the page only once they can see it.

import type { GameShape } from "../game.ts";
import { ATTR } from "../page.ts";
import { drags } from "../ui/drag.ts";
import { handKey } from "../ui/hand/now.ts";
import type { CornerSign } from "./corner.ts";
import { cornerKey, onTheMap, pressSign } from "./corner.ts";
import { pageHeld } from "./held.ts";
import { leftByPointer } from "./input.ts";
import type { Store } from "./store.ts";
import { sendOf } from "./store.ts";

/** The part of a key press the router reads; a browser's KeyboardEvent is one. */
export type KeyPress = Pick<KeyboardEvent, "key" | "repeat" | "metaKey" | "altKey" | "ctrlKey" | "shiftKey" | "target" | "preventDefault"> & Partial<Pick<KeyboardEvent, "defaultPrevented">>;

/** Whether a key press is typing into a field, which no key of the page takes; a slider is no field, and Escape shuts the page it is on. */
export function typing(target: EventTarget | null): boolean {
  return (typeof HTMLInputElement !== "undefined" && target instanceof HTMLInputElement && target.type !== "range") || (typeof HTMLTextAreaElement !== "undefined" && target instanceof HTMLTextAreaElement);
}

/** The layer over the page now that takes it from the player (the intro, a drawer, a panel), or null. */
export function pageTakenBy<G extends GameShape>(store: Store<G>): string | null {
  const now = store.getSnapshot();
  if (now.shell.screen !== "game") return null;
  if (now.shell.intro) return "intro";
  if (now.shell.drawer !== null) return `drawer:${now.shell.drawer}`;
  if (now.shell.way === true) return "way back";
  return store.game.views.over(now.model)?.name ?? null;
}

/**
 * Whether a key press is undo's: Z, Ctrl+Z, or Command+Z as a Mac has it (the owner, 2026-12-22: "Command+Z"). A Mac's
 * browser names Command+Z's key "z", with Caps Lock on "Z".
 */
const undoes = (e: KeyPress): boolean => !(e.ctrlKey && e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "z";
/** Whether it goes forward again over what was taken back: undo's own key with Shift, or Ctrl+Y as Windows has it. */
const redoes = (e: KeyPress): boolean => !e.altKey && ((e.ctrlKey !== e.metaKey && e.shiftKey && e.key.toLowerCase() === "z") || (e.ctrlKey && !e.metaKey && !e.shiftKey && e.key.toLowerCase() === "y"));

/** Whether a key press goes back or forward on the run's way, which takes every press however fast they come. */
export const onTheWay = (e: KeyPress): boolean => undoes(e) || redoes(e);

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

const SIGN_DRAWERS = ["deck", "map"] as const;
/** The drawer of the sign this key is for, in a game that draws the deck's and the map's signs on its own pages (game.ts `Views.ownCorner`); null for another key, a drawer it has not, and the map on the map's own page. */
function signDrawer<G extends GameShape>(store: Store<G>, e: KeyPress): CornerSign | null {
  const { views } = store.game;
  const sign = views.ownCorner !== true || e.ctrlKey || e.metaKey ? null : cornerKey(e.key);
  return sign === null || views.drawers[sign] === undefined || (sign === "map" && onTheMap(views, store.getSnapshot())) ? null : sign;
}

/** A replay the player did not start stands at its end under what a press opens over it. */
function endReplay<G extends GameShape>(store: Store<G>): void {
  if (!store.interceptsInput()) return;
  store.skipToEnd();
  store.goOn();
}

/** Routes one key press. True when the page took it. */
export function routeKey<G extends GameShape>(store: Store<G>, e: KeyPress): boolean {
  // The button is not pressed again; the key goes on to the game and the hand, as from anywhere on the page.
  if (pressesAgain(e)) e.preventDefault();
  if (e.repeat || e.altKey || (e.metaKey && !undoes(e) && !redoes(e))) return false;
  if (typing(e.target)) return false;
  const now = store.getSnapshot();
  if (e.key === " ") {
    if (now.shell.busy && !pageHeld()) store.skip();
    else if (!spendsOnSpace(e)) return false;
    e.preventDefault();
    return true;
  }
  const said = store.lesson();
  if (said?.shown === true) {
    // A lost turn plays by itself ("Show me"): Escape leaves it, as the last button of its box does, and no other key is its own.
    // Regression (2026-12-24): Ctrl+Z took back a step of it, and it went on as if one more had been made.
    if (e.key !== "Escape") return false;
    said.buttons.at(-1)!.go();
    e.preventDefault();
    return true;
  }
  if (e.key === "Escape") {
    // The one that shuts a layer over the page is spent on it: the page under it has an Escape of its own (ui/TakeOut.tsx).
    if (now.shell.drawer !== null || now.shell.intro) e.preventDefault();
    store.cancel();
    return true;
  }
  // D and M are presses of the corner's two signs (app/corner.ts), wherever a press on the sign would do something: over a
  // drawer they open, and at the end of a replay the player did not start. A card in the air is the pointer's.
  if (store.game.views.corner !== undefined && !e.ctrlKey && !e.metaKey && e.defaultPrevented !== true && (drags.get() === null || drags.get()!.carried === true) && pressSign(cornerKey(e.key), () => endReplay(store))) {
    e.preventDefault();
    return true;
  }
  const taken = pageTakenBy(store), sign = signDrawer(store, e);
  // §6.10: during a replay the player did not start, keys only skip: a letter, a number or Enter, whatever it does in the
  // player's own turn, hurries it as a press does. Regression (2026-12-23): only Space and Escape did.
  if (store.interceptsInput()) {
    // Undo takes back the step that plays where that can be, on Regular the foes' turn too, and is no skip of it (Store.undoesNow).
    if (undoes(e) && taken === null && store.undoesNow()) {
      store.send({ kind: "undo" });
      e.preventDefault();
      return true;
    }
    if (taken !== null || e.ctrlKey || e.metaKey || (e.key.length > 1 && e.key !== "Enter")) return false;
    store.skip();
    e.preventDefault();
    return true;
  }
  // A drawer's own key opens it and shuts it again; it is no key of the page under it.
  const drawer = now.shell.screen !== "game" || e.ctrlKey || e.metaKey || drags.get() !== null ? null : (store.game.views.drawerKey?.(e.key, now.model) ?? null);
  if (drawer !== null && (taken === null || taken === `drawer:${drawer}`)) {
    store.openDrawer(drawer);
    e.preventDefault();
    return true;
  }
  if (taken !== null) {
    // Over the deck or the map that a game's own signs opened, its key puts it away, and the other's opens that one in its place.
    if (sign !== null && SIGN_DRAWERS.some((d) => taken === `drawer:${d}`)) {
      store.openDrawer(sign);
      e.preventDefault();
      return true;
    }
    // The way back is gone by the same keys while it stands open.
    const listed = taken === "way back" && onTheWay(e);
    // What lies over the run's page with its bar on it (`Views.over`) has UNDO there, and its keys with it. Regression (2026-12-24): gone
    // back to the act's start, onto such a page, the button led back and no key led forward again.
    const barred = onTheWay(e) && now.shell.drawer === null && !now.shell.intro && store.game.views.over(now.model)?.bar === true;
    if (!listed && !barred) return false;
  }
  // A card in the air is the pointer's: it is let go, or Escape puts it back (ui/drag.ts), and no key spends the turn
  // under it. Regression (a player's look, 2026-12-22): E ended the turn with a card still held over a foe.
  // One taken up by a click is up as one the keys took up is.
  if (drags.get() !== null && drags.get()!.carried !== true) return false;
  if (onTheWay(e)) {
    if (undoes(e)) store.undo();
    else store.redo();
    e.preventDefault();
    return true;
  }
  if (e.ctrlKey || e.metaKey || now.shell.screen !== "game") return false;
  if (!store.game.views.keys(e as KeyboardEvent, now.model, sendOf(store)) && !handKey(e)) {
    if (sign === null) return false;
    store.openDrawer(sign);
  }
  e.preventDefault();
  return true;
}
