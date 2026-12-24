// The wiki's key on a page of the shell's (key.ts says what it does): where the pointer is, by the way an explanation leads.

import { flushSync } from "react-dom";
import type { KeyPress } from "../app/keys.ts";
import { typing } from "../app/keys.ts";
import type { GameShape } from "../game.ts";
import type { Store } from "../app/store.ts";
import { drags } from "../ui/drag.ts";
import { pageOfOpen } from "../ui/Tip.tsx";
import { isWikiKey, openByKey, pointedEl } from "./key.ts";
import { hasPage } from "./pages.ts";
import { wiki } from "./store.ts";

export { GLANCE_MS, WIKI_KEY, isLooking, isWikiKey } from "./key.ts";

/** The page of what the pointer is on, where the wiki has one. */
export function pointedAt(doc: Document = document): string | null {
  const el = pointedEl(doc);
  const page = el === null ? null : pageOfOpen({ el, words: { title: el.getAttribute("data-tip") ?? "", line: "" } });
  return hasPage(page) ? page : null;
}

let waits = false;
/**
 * Runs `then` once the page that comes stands on the glass (app/turn.ts), with whether the key is still down: a page just
 * drawn is asked in vain what lies at a place of it, for until then the browser draws none. Pressed twice meanwhile, the key is one press.
 */
function onceHere<G extends GameShape>(store: Store<G>, then: (down: boolean) => void): void {
  if (waits) return;
  waits = true;
  let down = true;
  const up = (u: KeyboardEvent): void => void (isWikiKey(u.key) && (down = false));
  addEventListener("keyup", up);
  const off = store.page.follow(() => {
    if (store.turning === "goes" || store.turning === "comes") return;
    off();
    removeEventListener("keyup", up);
    waits = false;
    then(down);
  });
}

/**
 * The key with the wiki shut (app/App.tsx, before every other key of the page): on every page of the game, over a drawer
 * too, but with a card in the air, or while something is typed. True where it opened the wiki. The page under it is held
 * still, whatever plays there, and goes on after.
 */
export function wikiTakes<G extends GameShape>(store: Store<G>, e: KeyPress & { readonly code?: string; readonly timeStamp?: number }): boolean {
  if (store.game.wiki?.frame === undefined || !isWikiKey(e.key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented === true || typing(e.target)) return false;
  if (drags.get() !== null && drags.get()!.carried !== true) return false;
  e.preventDefault();
  const opens = (down: boolean): void => {
    // Regression (2026-12-24): with the list of UNDO open the page under it is still, so nothing on it was lit and the wiki
    // opened at how to play, and Escape shut the list under it first. The list goes before the page is read.
    if (store.getSnapshot().shell.way === true) flushSync(() => store.closeWay());
    if (down) return openByKey(wiki, pointedAt(), e);
    wiki.open(pointedAt());
    wiki.types();
  };
  // Regression (2026-12-24, on a slow machine): pressed as the settings gave way to the page, it opened at how to play too.
  if (store.turning === "comes") onceHere(store, opens);
  else opens(true);
  return true;
}
