// What a present at each house brings, for its sign on the map. (the owner, 2026-12-25: "on the map there should be a toggle to show which presents do what,
// help me plan out my route") An artifact is its own picture and name; of the other gifts, which are something done, here are the few words. The full
// words are the desk's own (developers.ts `gets`).

import type { Developer } from "../content/developers.ts";
import { game } from "../content/index.ts";

/** What is drawn: a painted picture by its art key, or a sign of the page's: a heart, a cookie, or cards with what is done to each. */
export type GiftPicture = { readonly art: string } | { readonly glyph: "health" | "gold"; /** What stands in it where no name is beside it. */ readonly n: string } | { readonly cards: readonly ("out" | "better" | "rare" | "same")[] };
export type Gift = { readonly picture: GiftPicture; readonly name: string; readonly words: string; /** Its page in the wiki. */ readonly page: string | null };

const DONE: Readonly<Record<string, readonly [name: string, picture: GiftPicture]>> = {
  wanjiru: ["2 cards out", { cards: ["out", "out"] }],
  meera: ["Improve 2 cards", { cards: ["better", "better"] }],
  kwame: ["Copy a card", { cards: ["same", "same"] }],
  ingrid: ["30 health", { glyph: "health", n: "30" }],
  siobhan: ["1 rare card", { cards: ["rare"] }],
  paulina: ["Swap a card", { cards: ["out", "better"] }],
  freya: ["2 artifacts", { art: "relic/freya" }],
  chidi: ["Take Out the Test", { art: "card/notest" }],
  darnell: ["Better Quick Fixes", { art: "card/fix" }],
  dolores: ["Double cookies", { glyph: "gold", n: "x2" }],
  camille: ["1 out, 1 improved", { cards: ["out", "better"] }],
  hank: ["All your health", { glyph: "health", n: "all" }],
  putri: ["2 rare cards", { cards: ["rare", "rare"] }],
};

/** What a present left with `d` brings. */
export function giftOf(d: Developer): Gift {
  const done = DONE[d.id], relic = d.gives.flatMap((g) => ("relic" in g ? [game.content.relics[g.relic]!] : []))[0];
  if (done !== undefined) return { name: done[0], picture: done[1], words: d.gets, page: null };
  return relic === undefined ? { name: d.gets, picture: { cards: ["same"] }, words: d.gets, page: null } : { name: relic.name, picture: { art: `relic/${relic.id}` }, words: d.gets, page: `r:${relic.id}` };
}
