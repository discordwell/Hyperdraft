// The game, put together: its content, its fight and the rules of a run. The page imports this.

import { rows } from "../../../packages/run/src/parts/rows.ts";
import { runOf } from "../../../packages/run/src/run.ts";
import { fightOf } from "../fight/index.ts";
import { type Lexicon, tongue as makeTongue } from "../../../packages/run/src/verbs.ts";
import { ARTIFACTS } from "./artifacts.ts";
import { CARDS, STARTER } from "./cards.ts";
import { CLIPBOARD } from "./clipboard.ts";
import { EVENTS } from "./events.ts";
import { ACTS, FOES, GROUPS } from "./foes.ts";
import { FOE_NAMES, NAMES } from "./names.ts";
import { MAP, NUMBERS, PAYS, WEIGHTS } from "./numbers.ts";
import { SHOP } from "./shop.ts";
import { VERBS } from "./verbs.ts";
import { ALWAYS, BOSS_LINES, LAST_FIGHT, LINES, RARE } from "./voices.ts";
import { storied } from "../story/tell.ts";
import { DRIVER_WORDS, ITEM_WORDS, PHRASES } from "./words.ts";
import type { Book, Hands, Mine } from "./types.ts";

export const lexicon: Lexicon = { verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS, names: NAMES, phrases: PHRASES, weigh: WEIGHTS };
export const tongue = makeTongue<Hands>(lexicon);

/** The fight: its door for the run, and for the page all that a hand on the wheel asks of the rules. */
export const fight = fightOf({ tongue, verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS, kinds: FOES, groups: GROUPS, acts: ACTS, driverWords: DRIVER_WORDS, clipboard: CLIPBOARD, itemWords: ITEM_WORDS, drivers: FOE_NAMES });

export const book: Book = {
  tongue, cards: CARDS, starter: STARTER, artifacts: ARTIFACTS, groups: GROUPS, events: EVENTS, map: rows(MAP), numbers: NUMBERS, ...PAYS, shop: SHOP,
  door: fight.door, own: () => null,
};

/** The rules of a run of this game. */
export const run = storied(runOf<Mine>(book), book, { lines: LINES, rare: RARE, always: ALWAYS, bosses: BOSS_LINES, last: LAST_FIGHT, kinds: FOES });

/** The game as its manifest names it: what it holds and the rules of a run. Both are its own, not core's: a tool that reads core's content reads nothing here. */
export const game = { content: book, rules: run };
