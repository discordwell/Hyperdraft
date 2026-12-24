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

/**
 * The key with the wiki shut (app/App.tsx, before every other key of the page): on every page of the game, over a drawer
 * too, but with a card in the air, or while something is typed. True where it opened the wiki. The page under it is held
 * still, whatever plays there, and goes on after.
 */
export function wikiTakes<G extends GameShape>(store: Store<G>, e: KeyPress & Pick<KeyboardEvent, "timeStamp"> & { readonly code?: string }): boolean {
  if (store.game.wiki?.frame === undefined || !isWikiKey(e.key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented === true || typing(e.target)) return false;
  if (drags.get() !== null && drags.get()!.carried !== true) return false;
  e.preventDefault();
  // Regression (Delve!, 2026-12-24): with the list of UNDO open the page under it is still, so nothing on it was lit and the wiki
  // opened at how to play, and Escape shut the list under it first. The list goes before the page is read.
  if (store.getSnapshot().shell.way === true) flushSync(() => store.closeWay());
  openByKey(wiki, pointedAt(), e);
  return true;
}
