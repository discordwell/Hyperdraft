// The game, put together: its content, its fight and the rules of a run. The page imports this.

import type { Book } from "../../../packages/run/src/book.ts";
import type { Hands } from "../../../packages/run/src/run-verbs.ts";
import { runOf } from "../../../packages/run/src/run.ts";
import { fightOf } from "../fight/index.ts";
import { type Lexicon, tongue as makeTongue } from "../../../packages/run/src/verbs.ts";
import { ARTIFACTS } from "./artifacts.ts";
import { CARDS, STARTER } from "./cards.ts";
import { CLIPBOARD } from "./clipboard.ts";
import { EVENTS } from "./events.ts";
import { ACTS, FOES, GROUPS } from "./foes.ts";
import { FOE_NAMES, NAMES } from "./names.ts";
import { DEAD, ENERGY, FIT, NUMBERS, OFTEN } from "./numbers.ts";
import { ODD } from "./shop.ts";
import { VERBS } from "./verbs.ts";
import { ALWAYS, BOSS_LINES, LAST_FIGHT, LINES, RARE } from "./voices.ts";
import { storied } from "../story/tell.ts";
import { DRIVER_WORDS, ITEM_WORDS, PHRASES } from "./words.ts";

export const lexicon: Lexicon = { verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS, names: NAMES, phrases: PHRASES, often: OFTEN, energy: ENERGY, dead: DEAD, fit: FIT };
export const tongue = makeTongue<Hands>(lexicon);

/** The fight: its door for the run, and for the page all that a hand on the wheel asks of the rules. */
export const fight = fightOf({ tongue, verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS, kinds: FOES, groups: GROUPS, acts: ACTS, driverWords: DRIVER_WORDS, clipboard: CLIPBOARD, itemWords: ITEM_WORDS, drivers: FOE_NAMES });

export const book: Book = {
  tongue, cards: CARDS, artifacts: ARTIFACTS, groups: GROUPS, events: EVENTS, odd: ODD, starter: STARTER, numbers: NUMBERS,
  door: fight.door,
};

/** The rules of a run of this game. */
export const run = storied(runOf(book), book, { lines: LINES, rare: RARE, always: ALWAYS, bosses: BOSS_LINES, last: LAST_FIGHT, kinds: FOES });

/** The game as its manifest names it: what it holds and the rules of a run. Both are its own, not core's: a tool that reads core's content reads nothing here. */
export const game = { content: book, rules: run };
