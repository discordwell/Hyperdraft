// The sign of every place: the thing the place has, the number that counts, and what the rule does (docs/yard/only-skating/
// signs.md). A row's words, prices and pays stay in mechanics/line/spots*.ts; this says only what the small sign shows of
// them. `n` is an example on Hard, for the sheet: in the game it is counted, from what `shows` says.

import { MARKS, struck, type SpotThing } from "./things.ts";

/** What a rule does, one mark each (signs.md, "The marks"). */
export type Does = "spares" | "strikes" | "costs" | "over" | "nobody" | "comes" | "out" | "takes" | "forbids" | "harder" | "up" | "plate";
/** The glyph of the client each mark is, or how it is made of one. The three that are not simply a glyph are in things.ts. */
export const DOES: { readonly [K in Does]: { readonly glyph?: string; readonly struck?: string; readonly own?: keyof typeof MARKS; readonly means: string } } = {
  spares: { struck: "hit", means: "does not hit her" },
  strikes: { own: "strikes", means: "hits them" },
  costs: { glyph: "health", means: "costs her health" },
  over: { own: "over", means: "the fight is over" },
  nobody: { struck: "arrive", means: "nobody else comes in" },
  comes: { glyph: "arrive", means: "one more comes in" },
  out: { glyph: "flee", means: "is out of the fight" },
  takes: { glyph: "seized", means: "takes a trick of hers" },
  forbids: { struck: "trick", means: "does not go here: with a 0 it scores nothing, as on a card's stamp" },
  harder: { glyph: "hit", means: "hits her harder" },
  up: { glyph: "gets_up", means: "gets up again" },
  plate: { glyph: "plate", means: "tears a plate off the Pay Wagon" },
};
export { struck };

export type Mark = { readonly does: Does; readonly n?: string; /** The kind a struck mark is about, in place of any trick. */ readonly kind?: "spin" | "grind" | "hands" | "flip"; /** Only while this is so. */ readonly when?: string };
export type PlaceSign = {
  readonly thing: SpotThing;
  /** An example of the number, or none where the thing alone says it. */
  readonly n?: string;
  /** What the number is, counted. */
  readonly shows?: string;
  /** What wakes the sign: the line as it stands does it, or the place does it this turn. */
  readonly wakes: string;
  /** The kind of trick it turns on, in that kind's own ink beside the number. */
  readonly kind?: "spin" | "grind" | "hands" | "flip";
  readonly marks: readonly Mark[];
};

export const SIGNS: { readonly [key: string]: PlaceSign } = {
  // ---- Act 1 ----
  "a1-first-boots": { thing: "helmets", n: "2", shows: "men behind the front one, two at most", wakes: "a line up, so she can ride on", marks: [{ does: "spares" }] },
  "a1-first-shrine": { thing: "pram", n: "1", shows: "the Wright who would run after it: 1 with an energy left, else 0", wakes: "an energy left", marks: [{ does: "spares" }] },
  "a1-first-bell": { thing: "bell", n: "1", shows: "turns until it rings; no number on the turn it rings", wakes: "the turn it rings", marks: [{ does: "spares" }] },
  "a1-sacks": { thing: "doors", n: "2", shows: "his men still up", wakes: "a landing that fells the Sergeant with one of them up", marks: [{ does: "over" }, { does: "plate", n: "80", when: "40 for each of them, at the Pay Wagon" }] },
  "a1-pilgrims": { thing: "steps", n: "=1", shows: "tricks a landing must have", wakes: "exactly one trick on the line", marks: [] },
  "a1-knees": { thing: "flight", n: ">24", shows: "the landing to beat, once there is one; before that 0/3", wakes: "a landing bigger than that", marks: [] },
  "a1-hung": { thing: "wheels", n: "2/3", shows: "tricks on the line, of the three it wants", wakes: "three or more, first and last of one kind", marks: [] },
  "a1-rite": { thing: "wheel", n: "2", shows: "turns he must still stand; his picture of her trick once he has it", wakes: "he has it", marks: [{ does: "takes", when: "until he has one" }] },
  "a1-poster": { thing: "poster", wakes: "while she has not played the kind", marks: [{ does: "forbids", kind: "flip" }, { does: "spares" }] },
  "a1-bells": { thing: "great-bell", n: "3", shows: "bells still up (their own numbers are chalked on them)", wakes: "one, two or three tricks on the line, and that bell still up", marks: [{ does: "strikes", n: "18" }] },
  "a1-curfew": { thing: "windows", wakes: "until her first landing; then it goes", marks: [{ does: "spares" }] },
  "a1-shares": { thing: "scales", n: "=1", shows: "how many a landing must fell", wakes: "a landing that fells just one", marks: [{ does: "spares" }] },
  "a1-again": { thing: "tram", n: "1", shows: "turns until it comes; no number on the turn it comes", wakes: "the turn it comes", marks: [{ does: "strikes", n: "25" }, { does: "costs", n: "−25", when: "she has landed this turn, or LAND is pointed at" }] },
  "a1-marble": { thing: "reflection", wakes: "a ride that leaves her first trick on the line", marks: [] },
  "a1-label": { thing: "stopper", wakes: "the kind not yet played this turn", marks: [{ does: "forbids", kind: "grind", n: "0" }, { does: "strikes", n: "12" }] },
  "a1-statue": { thing: "statue", n: "≤12", shows: "the most a landing on the knight may be", wakes: "a landing on him that small", marks: [{ does: "out", n: "1" }] },
  "a1-bridge": { thing: "parapet", wakes: "he shows his Hammer", marks: [{ does: "spares" }] },
  "a1-under-robe": { thing: "bones", n: "2", shows: "what he is once felled", wakes: "never", marks: [{ does: "forbids", kind: "spin", n: "0" }] },
  "a1-under-safety": { thing: "rules", n: "≥12", shows: "what a landing must be for the Inspector", wakes: "a landing that big", marks: [{ does: "harder", n: "+3", when: "she has ridden: three for each turn of it" }] },
  "a1-under-hush": { thing: "lamp", n: "2/3", shows: "tricks played this turn", wakes: "the next trick is the third", marks: [{ does: "forbids", n: "0" }] },
  "a1-under-last": { thing: "signs", n: "3", shows: "signs that stand", wakes: "a landing that takes one down", marks: [{ does: "up" }] },
  "a1-boss": { thing: "doors", n: "3", shows: "men who still want their pay", wakes: "her Block stops one of them", marks: [{ does: "plate", n: "40" }] },
  // ---- Act 2 ----
  "a2-first-scouts": { thing: "furrow", wakes: "he has her, and she can ride on", marks: [{ does: "strikes", n: "21", when: "half of what he has left" }, { does: "costs", n: "−5", when: "on a landing" }] },
  "a2-first-swarm": { thing: "holes", n: "2", shows: "holes still open", wakes: "a landing that stops in one", marks: [{ does: "over" }] },
  "a2-seal": { thing: "stamp", wakes: "a landing on a Privateer that leaves him up; then it goes", marks: [{ does: "costs", n: "−4" }] },
  "a2-bigger": { thing: "forms", n: "2", shows: "pages he has still to read", wakes: "a landing on him that leaves him up", marks: [{ does: "costs", n: "−5", when: "while he reads" }, { does: "harder", n: "×2", when: "once he has read them all" }] },
  "a2-bowl": { thing: "chains", n: "1/3", shows: "rides before her first landing, and so how much less a hit takes: one third, two, all of it", wakes: "a line up, so she can ride on", marks: [{ does: "spares" }] },
  "a2-air": { thing: "floater", n: "2/4", shows: "tricks running, each worth more than the last", wakes: "four of them", marks: [{ does: "nobody" }] },
  "a2-debt": { thing: "letters", n: "1/3", kind: "flip", shows: "letters he has; beside it the kind of his trick", wakes: "her last trick is of his kind", marks: [{ does: "spares" }, { does: "costs", n: "−4", when: "it is not" }] },
  "a2-gravy": { thing: "lid", n: "3/8", shows: "cards played", wakes: "the next card is the eighth", marks: [{ does: "strikes", n: "80" }, { does: "costs", n: "−12" }] },
  "a2-fees": { thing: "poles", n: "1", shows: "how much longer her longest row is than the next; no number once they are level", wakes: "they are level", marks: [{ does: "spares" }] },
  "a2-larder": { thing: "shelves", n: "4", shows: "shelves still full", wakes: "two tricks or more on the line, all of one kind, its shelf still full", marks: [{ does: "spares" }] },
  "a2-rubble": { thing: "steps", n: "4", shows: "steps left", wakes: "a Crawler will be up as the turn ends", marks: [{ does: "over" }] },
  "a2-trench": { thing: "daylight", n: "2", shows: "rides still to go, one straight after the other", wakes: "a line up, so she can ride on", marks: [{ does: "over" }] },
  "a2-pots": { thing: "pots", wakes: "a landing on the pots", marks: [{ does: "strikes", n: "34", when: "half the line" }, { does: "costs", n: "−7", when: "a tenth of it, ten at most" }] },
  "a2-gap": { thing: "gap", n: "90–120", shows: "what a landing must be", wakes: "the line lands between the two", marks: [{ does: "nobody" }, { does: "costs", n: "−6" }] },
  "a2-road": { thing: "eyes", n: "3", shows: "tricks until the next one wakes", wakes: "in the colour of a loss when it is one", marks: [{ does: "comes" }, { does: "costs", n: "−8" }] },
  "a2-boss": { thing: "pot", n: "≥150", shows: "the heat of the pot: what a landing on it must be", wakes: "a landing that big", marks: [{ does: "strikes", n: "150" }] },
  // ---- Act 3 ----
  "a3-first-brooms": { thing: "case", n: "2", shows: "last tricks they would take", wakes: "a line up, so she can ride on", marks: [{ does: "takes" }, { does: "spares" }] },
  "a3-first-play": { thing: "sea", n: "1/3", shows: "the three kinds in order, each lit once the line has it", wakes: "the line is those three and no more", marks: [{ does: "out", n: "1" }] },
  "a3-ledges": { thing: "ledges", n: "3/6", shows: "tricks on the line", wakes: "exactly six", marks: [{ does: "costs", n: "−6", when: "counted from the line" }] },
  "a3-seen": { thing: "rope", kind: "hands", wakes: "in the colour of a loss while a hand trick is on the line", marks: [{ does: "costs", n: "−2", when: "2 for each hand trick on the line" }] },
  "a3-masks": { thing: "shadow", n: "2/3", shows: "tricks this turn", wakes: "a fourth trick: then ×2 stands in the marks' place", marks: [{ does: "forbids", n: "0" }, { does: "costs", n: "−4" }] },
  "a3-ditch": { thing: "water", n: "2", shows: "men who are wet", wakes: "one is wet and she can ride on", marks: [{ does: "out" }, { does: "costs", n: "−20" }] },
  "a3-review": { thing: "stars", n: "2", shows: "stars the line would get, landed now", wakes: "one star or more", marks: [] },
  "a3-hook": { thing: "frame", n: "×2", shows: "what the trick he has framed scores, landed on him", wakes: "he has one up, and the line lands on him", marks: [{ does: "takes", when: "until he has one" }] },
  "a3-blind": { thing: "letter", wakes: "a ride on which nothing will hurt her", marks: [{ does: "out", n: "1" }, { does: "costs", n: "−3", when: "on a landing" }] },
  "a3-next": { thing: "number", n: "3", shows: "men in the line, the one to come too: so often the first one hits", wakes: "in the colour of a loss when a landing fells two", marks: [{ does: "harder" }, { does: "costs", n: "−8", when: "a landing would fell two" }] },
  "a3-bids": { thing: "paddle", wakes: "a first landing that leaves one up", marks: [{ does: "out", n: "1" }] },
  "a3-early": { thing: "shapes", wakes: "a landing that fells one whose kind is not on the line", marks: [{ does: "costs", n: "−2", when: "a kind of theirs was played this turn" }] },
  "a3-rewrite": { thing: "curtain", n: "0", shows: "Grip she still has", wakes: "none, and a hit that will get through", marks: [{ does: "over" }, { does: "costs", n: "−3", when: "a landing with Grip left" }] },
  "a3-lost": { thing: "bag", n: "1", shows: "men still to fell, all but one", wakes: "one left up, so she can ride on", marks: [{ does: "over" }] },
  "a3-famous": { thing: "wall", n: ">1,234", shows: "her biggest landing", wakes: "a landing bigger than that", marks: [{ does: "costs", n: "−6" }] },
  "a3-oath": { thing: "hand", n: "3", shows: "tricks until the next fist", wakes: "in the colour of a loss when it is one", marks: [{ does: "costs", n: "−4", when: "all the fists there are, counted" }] },
  "a3-private": { thing: "cloth", n: "×7/10", shows: "the line's multiplier, of the next ten", wakes: "in the colour of a loss from ×10 on", marks: [{ does: "costs", n: "−5", when: "counted from the line" }] },
  "a3-boss": { thing: "marks", n: "2/4", shows: "marks on his floor, of those it wants before she can land on him; from then on only how many", wakes: "it has them", marks: [{ does: "strikes", n: "160", when: "80 a mark, as the turn ends" }, { does: "costs", n: "−2", when: "1 a mark, 2 on the last floor" }] },
  // ---- the Last Park ----
  "a4-park": { thing: "receiver", n: "7", shows: "cards she has out", wakes: "never", marks: [{ does: "up" }, { does: "costs", n: "−7" }] },
};
