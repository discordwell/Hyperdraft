// What a card does to the piano, and the cards. A verb is what it does, how it is said and what it is worth to the test players; a card is
// a list of verbs with their numbers, and its words are made from them. `by` says who pays: he has the low keys, she the high ones.

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";
import type { Count, End, Just, Stay } from "./beam.ts";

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
  /** Whoever has the middle seat falls into the piano, and each key played takes so much more off him than the last. */
  inside(each: number): void;
  /** Everybody round the middle seat; to the end that is not this one; to where the other end is; to where he stood when the turn began. */
  sing(): void;
  back(end: Which): void;
  mirror(): void;
  rewind(): void;
  /** Everybody on it wants it so much less for each of these. */
  chorus(n: number, per: Per, each: number): void;
  /** `per`: so much more for each key of the deck that does `of`. */
  stay(what: Stay, n: number, per?: number, of?: Count): void;
  just(what: Just, n: number): void;
  draw(n: number): void;
  tips(n: number): void;
  /** That end is taken up again for nothing. */
  full(end: Which): void;
  /** Whom it is played at does now what his sign says, one of them or several. */
  now(): void;
  /** Whoever is on the floor as the turn ends stays there, carries, and wants it so much less. */
  useful(n: number): void;
  /** Whoever fell gets on again at the other end; with 2 as soon as it is level. */
  across(n: number): void;
};

type N = { readonly n: number };
/** What a payoff counts: those who sit on it, or what the keys of its way made in this fight; `one`: nothing. */
export type Per = Count | "sits" | "one";
/** Somebody plays: it is music, and what counts music counts it. */
export const PLAYED: readonly Per[] = ["sits", "one", "music"];
const EACH: Readonly<Record<Count, string>> = { swing: "for each swing in this fight", crate: "for each crate that fell in this fight", music: "for each time there was music in this fight", rung: "for each rung your keys broke in this fight" };
/** What holds for a whole fight and pays for a way counts the keys of the deck: it counted what they had made in the fight before, and four keys of a way were worse than two (12-24). */
/** After the first: one such key comes with any deck, and what is paid from the second on is what one builds (12-24: of 60 whole runs keys taken by chance won 85 where the first was paid too and 72 where it was not, and the picked ones 98 both times). */
const DECK: Readonly<Record<Count, string>> = { swing: "for each key after the first in your deck that lets you throw once more", crate: "for each key after the first in your deck with a crate", music: "for each key after the first in your deck with music", rung: "for each key after the first in your deck that breaks a rung" };
/** A little once, and much for each that is counted: a payoff that came before its makers is no dead key (12-24: those that began at nothing cost 7 to 16 runs of 100). */
const less = (n: number, each: number, per: Count): string => `${n} less, and ${each} less ${EACH[per]}`;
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
  crack: verb<N, Piano>({ run: (c, p) => c.crack(p.n), words: (p) => `Break ${p.n === 1 ? "a rung" : `${p.n} rungs`}`, worth: (p) => p.n * -4, makes: ["rung"] }),
  full: verb<W, Piano>({ run: (c, p) => c.full(p.e), words: (p) => `This turn ${of(p.e, (e) => `${his(e)} end`, "it")} is taken up again for nothing, however low it hangs`, worth: () => 10 }),
  letgo: verb<N, Piano>({ run: (c, p) => c.just("down", p.n), words: (p) => `This turn an end can hang ${p.n} rungs low for nothing`, worth: (p) => p.n * 3 }),
  more: verb<N, Piano>({ run: (c, p) => c.tips(p.n), words: () => "The piano is level again at no cost, and you get one more throw", worth: () => 8, makes: ["tip"] }),
  push: verb<N & { readonly push: number }, Piano>({ aims: "foe", run: (c, p) => c.push(p.n, p.push), words: (p) => `Push one of them: he slides ${places(p.n)} inwards. Each takes ${p.push} off him and off whoever he runs into`, worth: (p) => p.n * p.push * 0.4 }),
  boo: verb<N, Piano>({ aims: "foe", run: (c, p) => c.boo(p.n), words: (p) => `One of them lets go: this turn he slides at any slope, and each slide of his counts ${places(p.n)} more`, worth: (p) => 3 + p.n * 0.7 }),
  shake: verb<N, Piano>({ run: (c, p) => c.shake(p.n), words: (p) => `Everybody on it wants it ${p.n} less and lets go: this turn they slide at any slope`, worth: (p) => 2 + p.n * 0.7 }),
  soap: verb<N, Piano>({ run: (c, p) => c.just("soap", p.n), words: (p) => `This turn every slide counts ${places(p.n)} more`, worth: (p) => p.n * 1.6 }),
  again: verb<N, Piano>({ run: (c, p) => c.just("again", p.n), words: (p) => `This turn every slide after the first counts ${places(p.n)} more`, worth: (p) => p.n * 1.2, reads: ["tip"] }),
  shut: verb<E, Piano>({ run: (c, p) => c.shut(p.e), words: (p) => `Nothing falls off ${his(p.e)} end this turn`, worth: () => 4 }),
  door: verb<N, Piano>({ run: (c, p) => c.just("door", p.n), words: (p) => `The next ${p.n === 1 ? "one" : p.n} who fall off this turn get on again at the other end`, worth: (p) => p.n * 3 }),
  mount: verb<object, Piano>({ run: (c) => c.mount(), words: () => "Everybody on the floor gets on where he stands", worth: () => 6 }),
  // It said "the middle", and three people sat in it: the seat has a name, and one of them has it.
  sing: verb<object, Piano>({ run: (c) => c.sing(), words: () => "Everybody on it sits down round the middle seat", worth: () => 7 }),
  inside: verb<N, Piano>({ run: (c, p) => c.inside(p.n), words: (p) => `Whoever has the middle seat falls into the piano, for this turn and the next. Each key you play takes ${p.n} more off him than the last`, worth: (p) => p.n * 0.7 }),
  seat: verb<N, Piano>({ run: (c, p) => c.stay("seat", p.n), words: () => "From now on a slide counts four times if it begins on the middle seat or right beside it", worth: (p) => 6 + p.n * 2 }),
  heft: verb<N, Piano>({ run: (c, p) => c.just("back", p.n), words: (p) => `This turn each strength of his makes every slide count ${places(p.n)} more, instead of carrying`, worth: (p) => p.n * 6 }),
  back: verb<W, Piano>({ run: (c, p) => c.back(p.e), words: (p) => `Everybody on it steps back from ${of(p.e, (e) => `${his(e)} end`, "it")}, as far as there is room`, worth: () => 6 }),
  mirror: verb<object, Piano>({ run: (c) => c.mirror(), words: () => "Everybody and everything on it changes ends", worth: () => 7 }),
  rewind: verb<object, Piano>({ run: (c) => c.rewind(), words: () => "Whoever was on it when this turn began is there again, and stands where he stood", worth: () => 8, reads: ["tip"] }),
  crate: verb<W & N, Piano>({ run: (c, p) => c.crate(p.e, p.n), words: (p) => `Put ${crates(p.n)} on ${of(p.e, (e) => `at ${his(e)} end`, "there")}`, worth: (p) => p.n * 4, makes: ["crate"] }),
  prop: verb<W & N, Piano>({ run: (c, p) => c.prop(p.e, p.n), words: (p) => `One crate that stands ${of(p.e, (e) => `at ${his(e)} end`, "there")} goes under it. From now on it carries ${p.n}, every turn`, worth: (p) => p.n * 5 }),
  smash: verb<N, Piano>({ run: (c, p) => c.just("crash", p.n), words: (p) => `For the rest of this turn whoever a crate hits wants it ${p.n} less besides`, worth: (p) => p.n * 0.8, reads: ["crate"] }),
  chorus: verb<N & ({ readonly per: "one" | "sits" } | { readonly per: Count; readonly each: number }), Piano>({ run: (c, p) => c.chorus(p.n, p.per, "each" in p ? p.each : 0), words: (p) => `${PLAYED.includes(p.per) ? "Music: everybody" : "Everybody"} on it wants it ${"each" in p ? less(p.n, p.each, p.per) : p.per === "one" ? `${p.n} less` : `${p.n} less for each one who sits on it`}`, worth: (p) => p.n * (p.per === "one" ? 0.7 : 1.4) }),
  quiet: verb<object, Piano>({ run: (c) => c.just("quiet", 1), words: () => "Whoever is on it does nothing when this turn ends", worth: () => 6 }),
  soft: verb<object, Piano>({ run: (c) => c.just("soft", 1), words: () => "What nobody carries breaks half as many rungs this turn", worth: () => 6 }),
  one: verb<object, Piano>({ run: (c) => c.just("one", 1), words: () => "All that he can carry this turn she can carry too", worth: () => 8 }),
  fro: verb<N & { readonly each: number }, Piano>({ run: (c, p) => c.stay("fro", p.n, p.each, "swing"), words: (p) => `From now on every slide counts ${p.n > 0 ? `${places(p.n)} more, and ` : ""}${places(p.each)} more ${DECK.swing}`, worth: (p) => (p.n + p.each) * 2, reads: ["tip"] }),
  hit: verb<N & { readonly each: number }, Piano>({ run: (c, p) => c.stay("hit", p.n, p.each, "crate"), words: (p) => `From now on whoever a crate hits wants it ${p.n > 0 ? `${p.n} less, and ` : ""}${p.each} less ${DECK.crate}`, worth: (p) => (p.n + p.each) * 0.7, reads: ["crate"] }),
  straps: stays("straps", (p) => `both carry ${p.n} more, every turn`, 9),
  round: stays("round", () => "a crate that falls off gets on again at the other end", 9, { reads: ["crate"] }),
  slick: verb<object, Piano>({ run: (c) => c.stay("slick", 1), words: () => "From now on nobody can hold on: everybody slides at any slope", worth: () => 8 }),
  worn: verb<N & { readonly each: number }, Piano>({ run: (c, p) => c.stay("straps", p.n, p.each, "rung"), words: (p) => `From now on both carry ${p.n} more, and ${p.each} more ${DECK.rung}`, worth: (p) => (p.n + p.each) * 5, reads: ["rung"] }),
  tune: verb<N & { readonly more: number }, Piano>({ run: (c, p) => c.stay("tune", p.n, p.more, "music"), words: (p) => `From now on there is music when a turn ends: everybody on it wants it ${p.n > 0 ? `${p.n} less, and ` : ""}${p.more} less ${DECK.music}`, worth: (p) => p.n + p.more, makes: ["music"], reads: ["music"] }),
  // `many`: any number of them, and not one.
  now: verb<{ readonly many: boolean }, Piano>({ aims: "foe", run: (c) => c.now(), words: (p) => (p.many ? "As many of them as you like do now what the signs over their heads say" : "One of them does now what the sign over his head says"), worth: (p) => (p.many ? 9 : 5) }),
  useful: verb<N, Piano>({ run: (c, p) => c.useful(p.n), words: (p) => `When this turn ends, whoever is on the floor stays there${p.n > 0 ? "," : " and"} carries as much as he weighs${p.n > 0 ? ` and wants it ${p.n} less` : ""}`, worth: (p) => 8 + p.n * 0.3 }),
  across: verb<N, Piano>({ run: (c, p) => c.across(p.n), words: (p) => `From now on whoever fell off gets on again at the other end${p.n > 1 ? " as soon as the piano is level" : ""}`, worth: (p) => 6 + p.n * 3 }),
  heavy: verb<N, Piano>({ run: (c, p) => c.stay("heavy", p.n), words: (p) => `From now on every hit is multiplied by the weight of the one who hits${p.n > 1 ? ", plus 1" : ""}`, worth: (p) => 6 + p.n * 3 }),
  racket: verb<N, Piano>({ run: (c, p) => c.stay("racket", p.n), words: (p) => `From now on each crate that falls off is music: everybody on the piano wants it ${p.n} less for each time there was music in this fight`, worth: (p) => p.n, makes: ["music"], reads: ["crate", "music"] }),
  stand: verb<N, Piano>({ run: (c, p) => c.just("floor", p.n), words: (p) => `This turn you can put an end down on the floor. Nobody has to carry anything there, and every slide down to it counts ${p.n === 2 ? "twice" : "three times"}`, worth: (p) => 6 + p.n * 5 }),
  halves: verb<N, Piano>({ run: (c, p) => c.just("halves", p.n), words: (p) => `Each throw this turn, whoever slides at the gentlest slope that moves him wants it half as much${p.n > 1 ? ", and so does whoever he hits" : ""}`, worth: (p) => 12 + p.n * 4 }),
  follow: verb<N & { readonly by: "third" | "half" }, Piano>({ run: (c, p) => c.stay(p.by, p.n), words: (p) => `From now on, when somebody goes home, everybody at the same end wants it ${p.by === "half" ? "only half as much" : "a third less"}, behind the doors too`, worth: (p) => (p.by === "half" ? 13 : 9) }),
  next: verb<N, Piano>({ run: (c, p) => c.stay("next", p.n), words: (p) => `From now on, when a throw sends somebody home, ${p.n > 1 ? "everybody on the floor and the next one get" : "the next one gets"} on at once and you get one more throw, which counts twice as much`, worth: (p) => 8 + p.n * 4, makes: ["tip"] }),
  draw: verb<N, Piano>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${p.n}`, worth: (p) => p.n * 3 }),
};

type Does = UseOf<typeof FIGHT_VERBS>[];
export type By = "his" | "hers" | "both";
/** `by`: who pays its cost; both pay half of it each. `stays`: it is played once and holds for the whole fight. */
/** `gone`: no page offers, sells or tells of it any more, but whoever has one in a run goes on playing it: its rarity is one that is not offered. */
export type Key = Card & { readonly by: By; readonly stays?: true; readonly gone?: true };
type Up = { readonly cost?: number; readonly does?: Does };
const key = (rarity: Card["rarity"], build: string, by: By, cost: number, does: Does, up: Up, more: { readonly stays?: true; readonly gone?: true; readonly single?: true } = {}): Key => ({ rarity, build, by, cost, does, up: [up], ...more });
/** `one`: it holds or it does not, and a second one lies grey. */
const once = { stays: true } as const, one = { stays: true, single: true } as const, gone = { gone: true } as const;

/**
 * The first ten, and then the ways to win: `rock`, there and back, the same people again and again; `crates`, what rolls through all of them; `music`,
 * they sit together and somebody plays; `seat`, who has the middle seat; `one`, a steep fall at one end; `low`, rungs are spent on purpose.
 */
export const CARDS: Readonly<Record<string, Key>> = {
  brace: key("starter", "starter", "his", 1, [{ v: "carry", e: 0, n: 3 }], { does: [{ v: "carry", e: 0, n: 5 }] }),
  shove: key("starter", "starter", "his", 1, [{ v: "push", n: 3, push: 4 }], { does: [{ v: "push", n: 3, push: 7 }] }),
  toolbox: key("starter", "starter", "his", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }], { cost: 0 }),
  grip: key("starter", "starter", "hers", 1, [{ v: "carry", e: 1, n: 3 }], { does: [{ v: "carry", e: 1, n: 5 }] }),
  wax: key("starter", "starter", "hers", 1, [{ v: "soap", n: 3 }], { does: [{ v: "soap", n: 5 }] }),
  middle: key("starter", "starter", "hers", 1, [{ v: "sing" }], { cost: 0 }),
  geton: key("starter", "starter", "hers", 2, [{ v: "mount" }, { v: "more", n: 1 }], { cost: 1 }),

  // Get On Then, word for word; and Seesaw does what Over to You did, and gives a throw.
  andup: key("starter", "rock", "his", 2, [{ v: "mount" }, { v: "more", n: 1 }], { cost: 1 }, gone),
  overto: key("starter", "rock", "his", 0, [{ v: "mirror" }, { v: "draw", n: 1 }], { does: [{ v: "mirror" }, { v: "draw", n: 2 }] }, gone),
  again: key("uncommon", "rock", "hers", 0, [{ v: "again", n: 5 }, { v: "draw", n: 1 }], { does: [{ v: "again", n: 8 }, { v: "draw", n: 1 }] }),
  rock: key("uncommon", "rock", "hers", 1, [{ v: "fro", n: 2, each: 4 }], { does: [{ v: "fro", n: 3, each: 6 }] }, once),
  seasick: key("common", "rock", "his", 0, [{ v: "chorus", n: 10, per: "swing", each: 24 }], { does: [{ v: "chorus", n: 14, per: "swing", each: 33 }] }),
  seesaw: key("common", "rock", "both", 2, [{ v: "mount" }, { v: "mirror" }, { v: "more", n: 1 }, { v: "draw", n: 1 }], { cost: 0 }),
  aswere: key("rare", "rock", "both", 2, [{ v: "rewind" }, { v: "more", n: 1 }, { v: "draw", n: 1 }], { cost: 0 }),

  upstairs: key("common", "crates", "hers", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 2 }], { does: [{ v: "choose" }, { v: "crate", e: "chosen", n: 2 }, { v: "draw", n: 1 }] }),
  through: key("common", "crates", "his", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }, { v: "smash", n: 36 }], { does: [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }, { v: "smash", n: 48 }] }),
  prop: key("uncommon", "crates", "his", 1, [{ v: "choose" }, { v: "prop", e: "chosen", n: 2 }], { does: [{ v: "choose" }, { v: "prop", e: "chosen", n: 3 }] }, once),
  counter: key("common", "crates", "hers", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }, { v: "letgo", n: 2 }], { cost: 0 }),
  longway: key("uncommon", "crates", "hers", 1, [{ v: "hit", n: 12, each: 28 }], { does: [{ v: "hit", n: 16, each: 36 }] }, once),
  aside: key("common", "crates", "his", 1, [{ v: "choose" }, { v: "back", e: "chosen" }, { v: "crate", e: "chosen", n: 1 }], { does: [{ v: "choose" }, { v: "back", e: "chosen" }, { v: "crate", e: "chosen", n: 2 }] }),
  round: key("rare", "crates", "his", 1, [{ v: "round", n: 1 }, { v: "choose" }, { v: "crate", e: "chosen", n: 1 }], { does: [{ v: "round", n: 1 }, { v: "choose" }, { v: "crate", e: "chosen", n: 3 }] }, once),

  three: key("common", "seat", "both", 2, [{ v: "sing" }, { v: "carry", e: 0, n: 2 }, { v: "carry", e: 1, n: 2 }], { does: [{ v: "sing" }, { v: "carry", e: 0, n: 3 }, { v: "carry", e: 1, n: 3 }, { v: "draw", n: 1 }] }),
  play: key("common", "music", "hers", 1, [{ v: "chorus", n: 14, per: "sits" }], { does: [{ v: "chorus", n: 19, per: "sits" }] }),
  hum: key("common", "music", "his", 0, [{ v: "chorus", n: 10, per: "one" }, { v: "draw", n: 1 }], { does: [{ v: "chorus", n: 16, per: "one" }, { v: "draw", n: 1 }] }),
  encore: key("uncommon", "music", "his", 1, [{ v: "chorus", n: 15, per: "music", each: 40 }], { does: [{ v: "chorus", n: 20, per: "music", each: 55 }] }),
  quiet: key("common", "music", "hers", 0, [{ v: "chorus", n: 8, per: "one" }, { v: "quiet" }, { v: "draw", n: 1 }], { does: [{ v: "chorus", n: 8, per: "one" }, { v: "quiet" }, { v: "draw", n: 2 }] }),
  tune: key("uncommon", "music", "hers", 1, [{ v: "tune", n: 10, more: 22 }], { does: [{ v: "tune", n: 14, more: 29 }] }, once),
  inyougo: key("uncommon", "seat", "hers", 1, [{ v: "inside", n: 12 }], { does: [{ v: "inside", n: 18 }] }),
  // Written as the middle seat alone and three times. Whoever has fallen gets on at an end again, and a Shove takes him from there to the seat beside it: of 120
  // fights on floor 11, on Hard, with three good keys and this one put to the first ten, none was won, and 1 with a third Brace in its place. As it is now 18 of 100 (12-24).
  bestseat: key("uncommon", "seat", "his", 1, [{ v: "seat", n: 2 }], { cost: 0, does: [{ v: "seat", n: 2 }] }, one),

  near: key("rare", "one", "hers", 0, [{ v: "slick" }], { does: [{ v: "slick" }, { v: "draw", n: 1 }] }, one),

  heave: key("common", "one", "his", 1, [{ v: "choose" }, { v: "full", e: "chosen" }], { does: [{ v: "choose" }, { v: "full", e: "chosen" }, { v: "soap", n: 2 }] }),
  // Heave for the other end.
  hoist: key("starter", "one", "hers", 1, [{ v: "full", e: 1 }, { v: "draw", n: 1 }], { does: [{ v: "full", e: 1 }, { v: "draw", n: 2 }] }, gone),
  yourback: key("common", "one", "his", 1, [{ v: "heft", n: 1 }], { does: [{ v: "heft", n: 2 }] }),
  // Counterweight has the same 2 rungs, and a crate.
  drop: key("starter", "one", "his", 1, [{ v: "letgo", n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "letgo", n: 4 }, { v: "draw", n: 1 }] }, gone),
  foot: key("common", "rock", "hers", 1, [{ v: "shut", e: 1 }, { v: "more", n: 1 }], { cost: 0 }),
  startle: key("common", "one", "hers", 1, [{ v: "boo", n: 6 }], { does: [{ v: "boo", n: 10 }] }),
  shake: key("uncommon", "one", "hers", 1, [{ v: "shake", n: 17 }], { does: [{ v: "shake", n: 25 }] }),
  gotit: key("uncommon", "one", "his", 1, [{ v: "one" }], { cost: 0 }),
  lend: key("uncommon", "low", "hers", 1, [{ v: "spend", e: 0, n: 2 }, { v: "draw", n: 2 }], { cost: 0 }),
  straps: key("uncommon", "one", "his", 1, [{ v: "straps", n: 1 }], { does: [{ v: "straps", n: 2 }] }, once),

  afteryou: key("common", "seat", "his", 0, [{ v: "now", many: false }, { v: "draw", n: 1 }], { does: [{ v: "now", many: true }, { v: "draw", n: 1 }] }),
  useful: key("common", "one", "hers", 1, [{ v: "useful", n: 0 }], { does: [{ v: "useful", n: 30 }] }),
  otherside: key("uncommon", "one", "hers", 1, [{ v: "across", n: 1 }], { does: [{ v: "across", n: 2 }] }, one),

  ease: key("common", "low", "his", 1, [{ v: "soft" }], { does: [{ v: "soft" }, { v: "draw", n: 1 }] }),
  myback: key("common", "low", "his", 0, [{ v: "crack", n: 1 }, { v: "spend", e: 0, n: 2 }, { v: "draw", n: 2 }], { does: [{ v: "crack", n: 1 }, { v: "spend", e: 0, n: 2 }, { v: "draw", n: 3 }] }),
  allgot: key("uncommon", "low", "both", 0, [{ v: "crack", n: 1 }, { v: "burst", n: 1 }, { v: "draw", n: 2 }], { does: [{ v: "crack", n: 1 }, { v: "burst", n: 1 }, { v: "draw", n: 3 }] }),
  worn: key("uncommon", "low", "his", 1, [{ v: "worn", n: 1, each: 2 }], { cost: 0 }, once),
  guilt: key("common", "low", "hers", 1, [{ v: "chorus", n: 20, per: "rung", each: 60 }], { does: [{ v: "chorus", n: 28, per: "rung", each: 80 }] }),
  second: key("rare", "low", "his", 0, [{ v: "crack", n: 1 }, { v: "more", n: 1 }], { does: [{ v: "crack", n: 1 }, { v: "more", n: 1 }, { v: "draw", n: 1 }] }),

  // Written at 1: of 300 whole runs with it from the start 44 of 100 were won, 48 at 0 (12-24), 55 where it is tuned; a second Floor Wax makes it 51.
  heavier: key("uncommon", "one", "his", 1, [{ v: "heavy", n: 1 }], { does: [{ v: "heavy", n: 2 }] }, one),
  racket: key("uncommon", "crates", "his", 1, [{ v: "racket", n: 8 }], { does: [{ v: "racket", n: 12 }] }, once),
  nosaw: key("rare", "one", "both", 2, [{ v: "stand", n: 2 }], { does: [{ v: "stand", n: 3 }] }),
  // Written at 2, one of each: 48 of 100 were won with it, 52 at 1.
  thatlldo: key("rare", "one", "hers", 1, [{ v: "halves", n: 1 }], { does: [{ v: "halves", n: 2 }] }),
  whosnext: key("rare", "rock", "both", 2, [{ v: "next", n: 1 }], { does: [{ v: "next", n: 2 }] }, one),
  // Doubted when it was thought of, and left out by count (12-24): 51 of 100 whole runs were won with it and 56 without, 56 and 63 by the player who looks a turn further. It is all here; to offer it, take `...gone` away and make it uncommon.
  ifhegoes: key("starter", "one", "hers", 1, [{ v: "follow", n: 1, by: "third" }], { does: [{ v: "follow", n: 1, by: "half" }] }, { ...once, ...gone }),
  stuck: { rarity: "curse", build: "curse", by: "both", cost: null, does: [], up: [] },
};

/** The keys there are to be had, and told of. */
export const KEPT: readonly string[] = Object.keys(CARDS).filter((id) => CARDS[id]!.gone !== true);

/** Where a key lies among the others: his to the left and hers to the right, as the low and the high ones do. */
export const pitch = (id: string): number => ({ his: 0, both: 1, hers: 2 })[CARDS[id]!.by];
