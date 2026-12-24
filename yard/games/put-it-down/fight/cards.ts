// What a card does to the piano, and the cards. A verb is what it does, how it is said and what it is worth to the test players; a card is
// a list of verbs with their numbers, and its words are made from them. `by` says who pays: he has the low keys, she the high ones.

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";
import type { End, Just, Stay } from "./beam.ts";

/** An end by name, or the one the player chose when he let the card go. */
export type Which = End | "chosen";
/** What a verb of the fight may do (door.ts). None moves an end: that is the player's hand, once a turn. */
export type Piano = {
  /** Carries so much more this turn. */
  carry(end: End, n: number): void;
  /** So much more to spend on keys this turn, and for both so much less in the next. */
  spend(end: End, n: number): void;
  winded(n: number): void;
  /** That many rungs break. */
  crack(n: number): void;
  crate(end: Which, n: number): void;
  /** A crate goes under it, for good. */
  prop(end: Which, n: number): void;
  /** One goes so many places away from the end he is nearer to, and each takes off `push`. */
  push(n: number, push: number): void;
  /** One lets go, and each of his slides counts so many places more. */
  boo(n: number): void;
  /** Everybody lets go, and wants it so much less. */
  shake(n: number): void;
  shut(end: End): void;
  /** Everybody on the floor gets on. */
  mount(): void;
  /** Everybody to the middle; to the end that is not this one; to where the other end is; to where he stood when the turn began. */
  sing(): void;
  back(end: Which): void;
  mirror(): void;
  rewind(): void;
  /** Everybody on it hears it, for each one who sits there. */
  chorus(n: number): void;
  stay(what: Stay, n: number): void;
  just(what: Just, n: number): void;
  draw(n: number): void;
  tips(n: number): void;
};

type N = { readonly n: number };
type E = { readonly e: End };
type W = { readonly e: Which };
const His = (e: End): string => (e === 0 ? "His" : "Her");
const He = (e: End): string => (e === 0 ? "He" : "She");
const his = (e: End): string => His(e).toLowerCase();
/** Said of an end by name, or of the one that was chosen. */
const of = (e: Which, named: (e: End) => string, chosen: string): string => (e === "chosen" ? chosen : named(e));
const crates = (n: number): string => (n === 1 ? "a crate" : `${n} crates`);
const places = (n: number): string => (n === 1 ? "1 place" : `${n} places`);
const stays = <P extends N>(what: Stay, words: (p: P) => string, each: number, more: { readonly makes?: readonly string[]; readonly reads?: readonly string[] } = {}) => verb<P, Piano>({ run: (c, p) => c.stay(what, p.n), words: (p) => `From now on ${words(p)}`, worth: (p) => p.n * each, ...more });

export const FIGHT_VERBS = {
  /** The player says which end: what comes after it in the card is done there. */
  choose: verb<object, Piano>({ aims: "place", run: () => {}, words: () => "Choose an end", worth: () => 2 }),
  carry: verb<E & N, Piano>({ run: (c, p) => c.carry(p.e, p.n), words: (p) => `${He(p.e)} carries ${p.n} more this turn`, worth: (p) => p.n * 1.6 }),
  spend: verb<E & N, Piano>({ run: (c, p) => c.spend(p.e, p.n), words: (p) => `${He(p.e)} can spend ${p.n} more on keys this turn`, worth: (p) => p.n * 4 }),
  burst: verb<N, Piano>({ run: (c, p) => { c.spend(0, p.n); c.spend(1, p.n); c.winded(p.n); }, words: (p) => `Both can spend ${p.n} more on keys this turn, and ${p.n} less in the next`, worth: (p) => p.n * 4 }),
  crack: verb<N, Piano>({ run: (c, p) => c.crack(p.n), words: (p) => `Break ${p.n === 1 ? "a rung" : `${p.n} rungs`}`, worth: (p) => p.n * -4, makes: ["broken"] }),
  full: verb<E, Piano>({ run: (c, p) => c.just(p.e === 0 ? "full0" : "full1", 1), words: (p) => `In a tip this turn ${his(p.e)} end comes up all the way, whatever stands on it`, worth: () => 10 }),
  higher: verb<N, Piano>({ run: (c, p) => c.just("up", p.n), words: (p) => `In a tip this turn the high end comes up ${p.n} more, whatever stands on it`, worth: (p) => p.n * 3 }),
  letgo: verb<N, Piano>({ run: (c, p) => c.just("down", p.n), words: (p) => `In a tip this turn the low end goes ${p.n} further down`, worth: (p) => p.n * 3 }),
  more: verb<N, Piano>({ run: (c, p) => c.tips(p.n), words: () => "You may tip it once more this turn", worth: () => 8, makes: ["tip"] }),
  push: verb<N & { readonly push: number }, Piano>({ aims: "foe", run: (c, p) => c.push(p.n, p.push), words: (p) => `One of them goes ${p.n} places away from the end he is nearer to. Each place takes ${p.push} off him and off whoever he runs into`, worth: (p) => p.n * p.push * 0.4 }),
  boo: verb<N, Piano>({ aims: "foe", run: (c, p) => c.boo(p.n), words: (p) => `One of them lets go: this turn he slides at any slope, and each slide of his counts ${places(p.n)} more`, worth: (p) => 3 + p.n * 0.7 }),
  shake: verb<N, Piano>({ run: (c, p) => c.shake(p.n), words: (p) => `Everybody on it wants it ${p.n} less and lets go: this turn they slide at any slope`, worth: (p) => 2 + p.n * 0.7 }),
  soap: verb<N, Piano>({ run: (c, p) => c.just("soap", p.n), words: (p) => `This turn every slide counts ${places(p.n)} more`, worth: (p) => p.n * 1.6 }),
  again: verb<N, Piano>({ run: (c, p) => c.just("again", p.n), words: (p) => `A second slide of the same one this turn counts ${p.n} places more, a third ${2 * p.n} more`, worth: (p) => p.n * 1.2, reads: ["tip"] }),
  shut: verb<E, Piano>({ run: (c, p) => c.shut(p.e), words: (p) => `Nothing falls off ${his(p.e)} end this turn`, worth: () => 4 }),
  door: verb<N, Piano>({ run: (c, p) => c.just("door", p.n), words: (p) => `The next ${p.n === 1 ? "one" : p.n} who fall off this turn get on again at the other end`, worth: (p) => p.n * 3 }),
  mount: verb<object, Piano>({ run: (c) => c.mount(), words: () => "Everybody on the floor gets on now, where he stands", worth: () => 6 }),
  sing: verb<object, Piano>({ run: (c) => c.sing(), words: () => "Everybody on it goes to the middle and sits down there", worth: () => 7 }),
  back: verb<W, Piano>({ run: (c, p) => c.back(p.e), words: (p) => `Everybody on it steps back from ${of(p.e, (e) => `${his(e)} end`, "it")}, as far as there is room`, worth: () => 6 }),
  mirror: verb<object, Piano>({ run: (c) => c.mirror(), words: () => "Everybody and everything on it changes ends", worth: () => 7 }),
  rewind: verb<object, Piano>({ run: (c) => c.rewind(), words: () => "Whoever was on it when this turn began is there again, and stands where he stood", worth: () => 8, reads: ["tip"] }),
  crate: verb<W & N, Piano>({ run: (c, p) => c.crate(p.e, p.n), words: (p) => `Put ${crates(p.n)} on ${of(p.e, (e) => `at ${his(e)} end`, "there")}`, worth: (p) => p.n * 4, makes: ["crate"] }),
  prop: verb<W & N, Piano>({ run: (c, p) => c.prop(p.e, p.n), words: (p) => `A crate goes under ${of(p.e, (e) => `${his(e)} end`, "it")}. From now on it carries ${p.n} there, every turn`, worth: (p) => p.n * 5 }),
  smash: verb<N, Piano>({ run: (c, p) => c.just("crash", p.n), words: (p) => `This turn whoever a crate hits wants it ${p.n} less besides`, worth: (p) => p.n * 0.8, reads: ["crate"] }),
  chorus: verb<N, Piano>({ run: (c, p) => c.chorus(p.n), words: (p) => `Everybody on it wants it ${p.n} less for each one who sits on it`, worth: (p) => p.n * 1.4 }),
  quiet: verb<object, Piano>({ run: (c) => c.just("quiet", 1), words: () => "Whoever is on it does nothing when this turn ends", worth: () => 6 }),
  soft: verb<object, Piano>({ run: (c) => c.just("soft", 1), words: () => "What nobody carries this turn breaks no rung", worth: () => 8 }),
  one: verb<object, Piano>({ run: (c) => c.just("one", 1), words: () => "All that he can carry this turn she can carry too", worth: () => 8 }),
  fro: stays("fro", (p) => `a tip that goes the other way than the last one makes every slide count ${places(p.n)} more`, 3, { reads: ["tip"] }),
  hit: stays("hit", (p) => `whoever is hit wants it ${p.n} less for each weight that hit him`, 1.7, { reads: ["crate"] }),
  straps: stays("straps", (p) => `both carry ${p.n} more, every turn`, 9),
  round: stays("round", () => "a crate that falls off gets on again at the other end", 9, { reads: ["crate"] }),
  slick: verb<object, Piano>({ run: (c) => c.stay("slick", 1), words: () => "From now on nobody can hold on: everybody slides at any slope", worth: () => 8 }),
  worn: stays("worn", (p) => `for every 2 broken rungs every slide counts ${places(p.n)} more`, 9, { reads: ["broken"] }),
  tune: verb<N & { readonly more: number }, Piano>({ run: (c, p) => { c.stay("tune", p.n); c.stay("tuneUp", p.more); }, words: (p) => `From now on, each time a turn ends, everybody on it wants it ${p.n} less, and then ${p.more} more each time`, worth: (p) => p.n + p.more }),
  draw: verb<N, Piano>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${p.n}`, worth: (p) => p.n * 3 }),
};

type Does = UseOf<typeof FIGHT_VERBS>[];
export type By = "his" | "hers" | "both";
/** `by`: who pays its cost; both pay half of it each. `stays`: it is played once and holds for the whole fight. */
export type Key = Card & { readonly by: By; readonly stays?: true };
type Up = { readonly cost?: number; readonly does?: Does };
const key = (rarity: Card["rarity"], build: string, by: By, cost: number, does: Does, up: Up, more: { readonly stays?: true } = {}): Key => ({ rarity, build, by, cost, does, up: [up], ...more });
const once = { stays: true } as const;

/**
 * The first ten, and then the ways to win: `rock`, there and back, the same people again and again; `crates`, what rolls through all of them; `music`,
 * they sit together and somebody plays; `one`, a steep fall at one end; `low`, rungs are spent on purpose.
 */
export const CARDS: Readonly<Record<string, Key>> = {
  brace: key("starter", "starter", "his", 1, [{ v: "carry", e: 0, n: 3 }], { does: [{ v: "carry", e: 0, n: 5 }] }),
  shove: key("starter", "starter", "his", 1, [{ v: "push", n: 3, push: 4 }], { does: [{ v: "push", n: 3, push: 7 }] }),
  toolbox: key("starter", "starter", "his", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }], { cost: 0 }),
  grip: key("starter", "starter", "hers", 1, [{ v: "carry", e: 1, n: 3 }], { does: [{ v: "carry", e: 1, n: 5 }] }),
  wax: key("starter", "starter", "hers", 1, [{ v: "soap", n: 3 }], { does: [{ v: "soap", n: 5 }] }),
  middle: key("starter", "starter", "hers", 1, [{ v: "sing" }], { cost: 0 }),
  geton: key("starter", "starter", "hers", 2, [{ v: "mount" }, { v: "more", n: 1 }], { cost: 1 }),

  andup: key("common", "rock", "his", 1, [{ v: "mount" }, { v: "more", n: 1 }], { cost: 0 }),
  overto: key("common", "rock", "his", 0, [{ v: "mirror" }, { v: "draw", n: 1 }], { does: [{ v: "mirror" }, { v: "draw", n: 2 }] }),
  again: key("uncommon", "rock", "hers", 0, [{ v: "again", n: 10 }, { v: "draw", n: 1 }], { does: [{ v: "again", n: 16 }, { v: "draw", n: 1 }] }),
  rock: key("uncommon", "rock", "hers", 1, [{ v: "fro", n: 8 }], { does: [{ v: "fro", n: 12 }] }, once),
  seesaw: key("uncommon", "rock", "both", 2, [{ v: "mount" }, { v: "mirror" }, { v: "more", n: 1 }], { cost: 0 }),
  aswere: key("rare", "rock", "both", 2, [{ v: "rewind" }, { v: "more", n: 1 }, { v: "draw", n: 1 }], { cost: 0 }),

  upstairs: key("common", "crates", "hers", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 2 }], { does: [{ v: "choose" }, { v: "crate", e: "chosen", n: 2 }, { v: "draw", n: 1 }] }),
  through: key("common", "crates", "his", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }, { v: "smash", n: 18 }], { does: [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }, { v: "smash", n: 26 }] }),
  prop: key("uncommon", "crates", "his", 1, [{ v: "choose" }, { v: "prop", e: "chosen", n: 2 }], { does: [{ v: "choose" }, { v: "prop", e: "chosen", n: 3 }] }, once),
  counter: key("common", "crates", "hers", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }, { v: "higher", n: 2 }], { cost: 0 }),
  longway: key("uncommon", "crates", "hers", 1, [{ v: "hit", n: 11 }], { does: [{ v: "hit", n: 16 }] }, once),
  round: key("rare", "crates", "his", 1, [{ v: "round", n: 1 }, { v: "choose" }, { v: "crate", e: "chosen", n: 1 }], { does: [{ v: "round", n: 1 }, { v: "choose" }, { v: "crate", e: "chosen", n: 3 }] }, once),

  three: key("common", "music", "both", 2, [{ v: "sing" }, { v: "carry", e: 0, n: 2 }, { v: "carry", e: 1, n: 2 }], { does: [{ v: "sing" }, { v: "carry", e: 0, n: 3 }, { v: "carry", e: 1, n: 3 }, { v: "draw", n: 1 }] }),
  play: key("common", "music", "hers", 1, [{ v: "chorus", n: 8 }], { does: [{ v: "chorus", n: 11 }] }),
  quiet: key("common", "music", "hers", 0, [{ v: "quiet" }, { v: "draw", n: 1 }], { does: [{ v: "quiet" }, { v: "draw", n: 2 }] }),
  tune: key("uncommon", "music", "hers", 1, [{ v: "tune", n: 10, more: 5 }], { does: [{ v: "tune", n: 14, more: 7 }] }, once),
  near: key("rare", "one", "hers", 0, [{ v: "slick" }], { does: [{ v: "slick" }, { v: "draw", n: 1 }] }, once),

  heave: key("common", "one", "his", 1, [{ v: "full", e: 0 }, { v: "soap", n: 3 }], { does: [{ v: "full", e: 0 }, { v: "soap", n: 5 }] }),
  hoist: key("common", "one", "hers", 1, [{ v: "full", e: 1 }, { v: "draw", n: 1 }], { does: [{ v: "full", e: 1 }, { v: "draw", n: 2 }] }),
  drop: key("common", "one", "his", 1, [{ v: "letgo", n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "letgo", n: 3 }, { v: "draw", n: 1 }] }),
  foot: key("common", "rock", "hers", 0, [{ v: "shut", e: 1 }, { v: "more", n: 1 }], { does: [{ v: "shut", e: 1 }, { v: "more", n: 1 }, { v: "draw", n: 1 }] }),
  shoulder: key("common", "one", "his", 0, [{ v: "door", n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "door", n: 4 }, { v: "draw", n: 1 }] }),
  startle: key("common", "one", "hers", 1, [{ v: "boo", n: 9 }], { does: [{ v: "boo", n: 14 }] }),
  aside: key("common", "one", "his", 0, [{ v: "back", e: 0 }, { v: "draw", n: 1 }], { does: [{ v: "choose" }, { v: "back", e: "chosen" }, { v: "draw", n: 1 }] }),
  shake: key("uncommon", "one", "hers", 1, [{ v: "shake", n: 12 }], { does: [{ v: "shake", n: 18 }] }),
  gotit: key("uncommon", "one", "his", 1, [{ v: "one" }], { cost: 0 }),
  lend: key("uncommon", "low", "hers", 1, [{ v: "spend", e: 0, n: 2 }, { v: "draw", n: 2 }], { cost: 0 }),
  straps: key("uncommon", "one", "his", 1, [{ v: "straps", n: 1 }], { does: [{ v: "straps", n: 2 }] }, once),

  ease: key("common", "low", "his", 2, [{ v: "soft" }], { cost: 1 }),
  myback: key("common", "low", "his", 0, [{ v: "crack", n: 1 }, { v: "spend", e: 0, n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "crack", n: 1 }, { v: "spend", e: 0, n: 2 }, { v: "draw", n: 2 }] }),
  allgot: key("uncommon", "low", "both", 0, [{ v: "burst", n: 1 }, { v: "draw", n: 2 }], { does: [{ v: "burst", n: 1 }, { v: "draw", n: 3 }] }),
  worn: key("uncommon", "low", "his", 1, [{ v: "worn", n: 1 }], { cost: 0 }, once),
  second: key("rare", "low", "his", 0, [{ v: "crack", n: 1 }, { v: "letgo", n: 3 }, { v: "draw", n: 1 }], { does: [{ v: "letgo", n: 3 }, { v: "draw", n: 1 }] }),
  stuck: { rarity: "curse", build: "curse", by: "both", cost: null, does: [], up: [] },
};

/** Where a key lies among the others: his to the left and hers to the right, as the low and the high ones do. */
export const pitch = (id: string): number => ({ his: 0, both: 1, hers: 2 })[CARDS[id]!.by];
