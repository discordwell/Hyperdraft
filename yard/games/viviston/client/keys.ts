// What the game's own pages keep in the browser, beside what the shell keeps and under the same name. Whoever reads a key at its start
// reads it after this file has run, so what the page of the new look kept is here by then.

import { KEY, namespaceOf, storageKey } from "../../../packages/shell/src/game.ts";

const NS = namespaceOf("viviston");
export const ownKey = (name: string): string => storageKey(NS, name);

type Kept = Pick<Storage, "length" | "key" | "getItem" | "setItem">;

/** What the new look kept while it stood on a page of its own, until 2026-12-24. */
const WAS = "yard.look.viviston.";

/**
 * The new look became the game: a run begun on its own page goes on here, once. Where a run of the game itself lies already it is set
 * aside, and the shell brings it back when the other is over (`bringBack`); of everything else the game's own stays as it is.
 */
export function bringOver(store: Kept): void {
  const done = ownKey("brought");
  if (store.getItem(done) !== null) return;
  const had = Array.from({ length: store.length }, (_, i) => store.key(i) ?? "").filter((k) => k.startsWith(WAS));
  const save = ownKey(KEY.save), here = store.getItem(save);
  if (here !== null && had.includes(WAS + KEY.save)) store.setItem(ownKey(KEY.aside), here);
  for (const k of had) {
    const to = ownKey(k.slice(WAS.length)), what = store.getItem(k);
    if (what !== null && (to === save || store.getItem(to) === null)) store.setItem(to, what);
  }
  store.setItem(done, "1");
}

try { bringOver(localStorage); } catch { /* A browser that keeps nothing, or has no room: the game begins anew. */ }
