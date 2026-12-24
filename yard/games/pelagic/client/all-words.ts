// Every string the client's controls and pages say at rest and in their tooltips, read together. Apart from words.ts, which
// the title needs and which would bring every page with it.

import { SAY } from "./bar.tsx";
import { ORDER } from "./foes.ts";
import { GANG_WORDS } from "./gang.tsx";
import { SHOP_WORDS } from "./shop.tsx";
import { STOP_WORDS } from "./stops.tsx";
import { GAME_WORDS } from "./words.ts";

/**
 * Every string the client's controls and pages say at rest and in their tooltips, in one table, by the page that says
 * it. Each part stays where its page is drawn (the units' own tables), and this table is where they are read together:
 * client/test/words.test.tsx holds every string of it to WORDS.md and the voice page.
 */
export const WORDS = {
  game: GAME_WORDS,
  bar: SAY,
  orders: Object.fromEntries(Object.entries(ORDER).map(([k, o]) => [k, { word: o.word, line: o.line() }])),
  stops: STOP_WORDS,
  gang: GANG_WORDS,
  shop: SHOP_WORDS,
} as const;
