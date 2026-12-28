// The game, put together: its content, its fight and the rules of a run. The page imports this.

import { door } from "../fight/door.ts";
import type { Rule } from "../fight/types.ts";
import type { Book } from "../rules/book.ts";
import type { Hands } from "../rules/run-verbs.ts";
import { runOf } from "../rules/run.ts";
import type { Arm, Person } from "../rules/types.ts";
import { type Lexicon, tongue as makeTongue } from "../rules/verbs.ts";
import { ARMS } from "./arms.ts";
import { CARDS, PARTS, STARTER } from "./cards.ts";
import { STARTS } from "./starts.ts";
import { FOES, GROUPS, KINDS } from "./foes.ts";
import { goesWith } from "./goes-with.ts";
import { NAMES } from "./names.ts";
import { NUMBERS } from "./numbers.ts";
import { keeps } from "./pays.ts";
import { beside, lies, mayShow, sure } from "./parts/found.ts";
import { PEOPLE } from "./people.ts";
import { peopleOf } from "./whose.ts";
import { NOT_YET } from "./people-2.ts";
import { SALVAGE } from "./salvage.ts";
import { SIGNALS } from "./signals.ts";
import { TRADERS } from "./traders.ts";
import { VERBS } from "./verbs.ts";
import { told } from "./words.ts";
import { cardWorth, personWorth } from "./worths.ts";

export const lexicon: Lexicon = { verbs: VERBS, cards: CARDS, people: PEOPLE, arms: ARMS, names: NAMES, told, worth: { card: cardWorth, person: personWorth } };
export const tongue = makeTongue<Hands>(lexicon);

/** What each of them does in a fight. Whoever's rule is the run's alone is not there. */
const inFights = (of: Readonly<Record<string, Person | Arm>>): Record<string, Rule<any>> =>
  Object.fromEntries(Object.entries(of).flatMap(([id, x]) => (x.fight && "on" in x.fight ? [[id, x.fight as Rule<any>]] : [])));

/** Everybody whom a run may meet. */
const people: Readonly<Record<string, Person>> = Object.fromEntries(Object.entries(PEOPLE).filter(([id]) => !NOT_YET.includes(id)));

export const book: Book = {
  tongue, mayShow, lies, sure, beside, whose: peopleOf, keeps, cards: CARDS, people, arms: ARMS, foes: FOES, groups: GROUPS, signals: SIGNALS, salvage: SALVAGE, traders: TRADERS, starter: STARTER, starts: STARTS, numbers: NUMBERS, goesWith: goesWith(CARDS, people),
  door: door({ parts: PARTS, people: inFights(PEOPLE), places: inFights(ARMS), foes: KINDS, name: tongue.name }),
};

/** The rules of a run of this game. */
export const run = runOf(book);

/** The game as its manifest names it: what it holds and the rules of a run, both its own. */
export const game = { content: book, rules: run };
