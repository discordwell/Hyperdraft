// Six cards that drew for nothing have a price each (as asked, 2026-12-27). These measure the prices, all of them and one
// at a time, against the cards as they were: every arm sets back to its old numbers what is not on trial. No player is
// offered them, and they go out with the last count.

import type { NamedTuning, TuningValue } from "../../../packages/core/src/index.ts";
import { readVariant } from "../../../packages/core/src/index.ts";

type Sets = Readonly<Record<string, TuningValue>>;

type Word = { readonly ev?: string; readonly n: number; readonly op?: string };

/** An operation of a card, at its place on both faces, or on the raised one with a number of its own. */
const word = (card: string, at: number, base: Word, upgraded: Word = base): Sets =>
  Object.fromEntries(
    Object.entries({ base, upgraded }).flatMap(([face, w]) => Object.entries(w).map(([what, v]) => [`cards.beast_${card}.${face}.effect.${at}.${what}`, v])),
  );
/** A word taken out: a look at no card is nothing in play, and the players by program count it as nothing too. */
const OFF: Word = { op: "scry", n: 0 };

/** Each card as it was before. */
const AS_WAS = {
  rehearsal: {
    "cards.beast_just_a_rehearsal.base.effect.0.ev": "takeBack",
    "cards.beast_just_a_rehearsal.upgraded.effect.0.ev": "takeBetter",
    "cards.beast_just_a_rehearsal.onlyOne": false,
  },
  nowhere: word("musical_chairs", 1, OFF),
  headcount: { ...word("head_count", 0, { op: "mech", n: 1 }), ...word("head_count", 2, { n: 0 }), "cards.beast_head_count.mech.cage.loud.base": 0, "cards.beast_head_count.mech.cage.loud.upgraded": 0 },
  give: { ...word("give_away", 1, { ev: "draw", n: 2 }), ...word("give_away", 2, { op: "topdeck", n: 1 }) },
  peek: { "cards.beast_sneak_peek.upgraded.effect.0.n": 5, ...word("sneak_peek", 1, { n: 1 }), ...word("sneak_peek", 2, OFF) },
  plan: {
    "cards.beast_read_rules.base.effect.0.n": 2,
    "cards.beast_read_rules.base.effect.1.n": 1,
    "cards.beast_read_rules.upgraded.effect.1.op": "scry",
    "cards.beast_read_rules.upgraded.effect.1.n": 0,
    "cards.beast_read_rules.upgraded.effect.2.n": 1,
  },
} as const satisfies Readonly<Record<string, Sets>>;
type Priced = keyof typeof AS_WAS;
const PRICED = Object.keys(AS_WAS) as Priced[];

const arm = (name: string, about: string, isNew: (card: Priced) => boolean): NamedTuning =>
  readVariant(name, { title: name, about, measure: true, sets: Object.assign({}, ...PRICED.filter((card) => !isNew(card)).map((card) => AS_WAS[card])) as Sets });

export const FREE: readonly NamedTuning[] = [
  arm("free-as-was", "All six cards as they were, with no price.", () => false),
  ...PRICED.map((card) => arm(`free-only-${card}`, "One card with its price, the other five as they were.", (x) => x === card)),
];
