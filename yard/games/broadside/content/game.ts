// The game, put together: its content, its fight and the rules of a run. The page imports this.

import type { Book } from "../rules/book.ts";
import type { Hands } from "../rules/run-verbs.ts";
import { runOf } from "../rules/run.ts";
import { standIn } from "../rules/stand-in.ts";
import { type Lexicon, tongue as makeTongue } from "../rules/verbs.ts";
import { ARTIFACTS } from "./artifacts.ts";
import { CARDS, STARTER } from "./cards.ts";
import { EVENTS } from "./events.ts";
import { FOES, GROUPS } from "./foes.ts";
import { NAMES } from "./names.ts";
import { DEAD, ENERGY, FIT, NUMBERS, OFTEN } from "./numbers.ts";
import { ODD } from "./shop.ts";
import { VERBS } from "./verbs.ts";
import { PHRASES } from "./words.ts";

export const lexicon: Lexicon = { verbs: VERBS, cards: CARDS, artifacts: ARTIFACTS, names: NAMES, phrases: PHRASES, often: OFTEN, energy: ENERGY, dead: DEAD, fit: FIT };
export const tongue = makeTongue<Hands>(lexicon);

export const book: Book = {
  tongue, cards: CARDS, artifacts: ARTIFACTS, groups: GROUPS, events: EVENTS, odd: ODD, starter: STARTER, numbers: NUMBERS,
  door: standIn({ tongue, artifacts: ARTIFACTS, foes: FOES }),
};

/** The rules of a run of this game. */
export const run = runOf(book);
