// The game, put together: its content, its fight and the rules of a run. The page imports this.

import type { Book } from "../rules/book.ts";
import type { Hands } from "../rules/run-verbs.ts";
import { runOf } from "../rules/run.ts";
import { standIn } from "../rules/stand-in.ts";
import { type Lexicon, tongue as makeTongue } from "../rules/verbs.ts";
import { ARMS } from "./arms.ts";
import { CARDS, STARTER } from "./cards.ts";
import { FOES, GROUPS } from "./foes.ts";
import { NAMES } from "./names.ts";
import { DEAD, FIT, HAND, NUMBERS, OFTEN } from "./numbers.ts";
import { PEOPLE } from "./people.ts";
import { SALVAGE } from "./salvage.ts";
import { SIGNALS } from "./signals.ts";
import { TRADERS } from "./traders.ts";
import { VERBS } from "./verbs.ts";
import { PHRASES } from "./words.ts";

export const lexicon: Lexicon = { verbs: VERBS, cards: CARDS, people: PEOPLE, arms: ARMS, names: NAMES, phrases: PHRASES, often: OFTEN, hand: HAND, dead: DEAD, fit: FIT };
export const tongue = makeTongue<Hands>(lexicon);

export const book: Book = {
  tongue, cards: CARDS, people: PEOPLE, arms: ARMS, foes: FOES, groups: GROUPS, signals: SIGNALS, salvage: SALVAGE, traders: TRADERS, starter: STARTER, numbers: NUMBERS,
  door: standIn({ tongue, foes: FOES, people: PEOPLE }),
};

/** The rules of a run of this game. */
export const run = runOf(book);

/** The game as its manifest names it: what it holds and the rules of a run, both its own. */
export const game = { content: book, rules: run };
