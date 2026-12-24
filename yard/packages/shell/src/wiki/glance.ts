// W, the wiki's key: it opens the wiki as its sign does, and on what the pointer is on, that thing's page. Held down it is
// only a look: let go, and the page is back as it was.
//
// The owner's Mac, 2026-12-24: "W held down is only a glance"; "point at it and its short answer stands beside it, press it
// (with the book open, or W while pointing) and its page opens over the map."

import type { KeyPress } from "../app/keys.ts";
import { typing } from "../app/keys.ts";
import type { GameShape } from "../game.ts";
import type { Store } from "../app/store.ts";
import { drags } from "../ui/drag.ts";
import { pageOfOpen } from "../ui/Tip.tsx";
import { hasPage } from "./pages.ts";
import { wiki } from "./store.ts";

/** The wiki's key, as a keycap says it. A question mark does the same. */
export const WIKI_KEY = "W";
const isKey = (key: string): boolean => key.toUpperCase() === WIKI_KEY || key === "?";

/** Held this long, ms, with the wiki in sight: letting the key go shuts it again. */
export const GLANCE_MS = 380;

let looking = false;
/** Whether the key that opened the wiki is still down: its repeats are no letters for the search. */
export const isLooking = (): boolean => looking;

/** The page of what the pointer is on, where the wiki has one. */
export function pointedAt(doc: Document = document): string | null {
  const over = [...doc.querySelectorAll(":hover")].at(-1);
  const el = over?.closest<HTMLElement>("[data-term], [data-thing], [data-card-uid], [data-tip]") ?? null;
  if (el === null || el.closest('[data-region="corner"]') !== null) return null;
  const page = pageOfOpen({ el, words: { title: el.getAttribute("data-tip") ?? "", line: "" } });
  return hasPage(page) ? page : null;
}

/**
 * The key with the wiki shut (app/App.tsx, before every other key of the page): on every page of the game, over a drawer
 * too, but with a card in the air, or while something is typed. True where it opened the wiki. The page under it is held
 * still, whatever plays there, and goes on after.
 */
export function wikiTakes<G extends GameShape>(store: Store<G>, e: KeyPress & { readonly code?: string; readonly timeStamp?: number }): boolean {
  if (store.game.wiki?.frame === undefined || !isKey(e.key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented === true || typing(e.target)) return false;
  if (drags.get() !== null && drags.get()!.carried !== true) return false;
  e.preventDefault();
  looking = true;
  wiki.open(pointedAt());
  const opened = wiki.get();
  // Not in sight before the page is drawn again.
  let seen = Infinity;
  requestAnimationFrame(() => (seen = performance.now()));
  const over = (): void => {
    looking = false;
    removeEventListener("keyup", up);
    removeEventListener("blur", over);
  };
  const up = (u: KeyboardEvent): void => {
    if (e.code !== undefined && u.code !== "" ? u.code !== e.code : !isKey(u.key)) return;
    over();
    // Regression (2026-12-24): the key was held from the moment it was read, so on a page that took 380 ms to draw the
    // wiki a tap shut it again before it was seen.
    const held = Math.min(u.timeStamp - (e.timeStamp ?? 0), performance.now() - seen);
    // Whoever has gone on to another page meanwhile is reading.
    if (held >= GLANCE_MS && wiki.get() === opened) wiki.close();
    else wiki.types();
  };
  addEventListener("keyup", up);
  // A window left with the key down never hears it let go: the wiki stays.
  addEventListener("blur", over);
  return true;
}
