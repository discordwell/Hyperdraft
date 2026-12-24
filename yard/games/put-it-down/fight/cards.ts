// What a card does to the piano, and the cards. A verb is what it does, how it is said and what it is worth to the test players; a card is
// a list of verbs with their numbers, and its words are made from them. `by` says who pays: he has the low keys, she the high ones.

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";
import { type End, type Just, PLACES, type Stay } from "./beam.ts";

/** An end by name, or the one the player chose when he let the card go. */
export type Which = End | "chosen";
/** What a verb of the fight may do (door.ts). */
export type Piano = {
  /** Up by `n`. `back`: the strength he gets if that tips it over. */
  lift(end: End, n: number, back: number): void;
  both(n: number): void;
  /** That end down by `n` or as far as it goes, the other up as many. */
  trade(end: Which, n: number): void;
  swap(): void;
  /** Both ends to where they hung when the turn began. */
  back(): void;
  /** Down to the last rung, for a strength a rung. */
  drop(end: Which): void;
  /** On the floor, until the turn ends. */
  lay(end: End): void;
  /** Up by what weighs on the other one. */
  counter(end: Which): void;
  hold(end: End, n: number): void;
  arms(end: End, n: number): void;
  /** Both have so much less next turn. */
  owe(n: number): void;
  /** Whoever holds that end gets what the other has left. */
  lend(end: Which): void;
  /** Breaks the top rung. */
  crack(end: End): void;
  /** A crate off the lid goes under it. */
  prop(end: Which, n: number): void;
  crate(end: Which, n: number): void;
  /** The one nearest that end goes so many places away from it, and each takes off `push`, or as much as it slopes if that is more. */
  shove(end: End, n: number, push: number): void;
  /** `level`: he goes on a level piano too, to the end he is nearer to. */
  startle(level: boolean): void;
  /** Everybody lets go, and each place takes off `push`, or as much as it slopes if that is more. `turn`: they hold on to nothing until the turn ends. */
  shake(push: number, turn: boolean): void;
  shut(end: End): void;
  /** Everybody on the floor gets on, and each one draws so many cards. */
  mount(draw: number): void;
  middle(plays: number): void;
  still(walk: boolean): void;
  /** Everybody on it hears it, for each rung above it, where it is level. */
  play(n: number): void;
  stay(what: Stay, n: number): void;
  just(what: Just, n: number): void;
  draw(n: number): void;
  tips(n: number): void;
  /** Everybody to the middle. */
  sing(): void;
  chorus(n: number): void;
  push(n: number, push: number): void;
  slam(end: End, n: number): void;
};

type N = { readonly n: number };
type E = { readonly e: End };
type W = { readonly e: Which };
const His = (e: End): string => (e === 0 ? "His" : "Her");
const He = (e: End): string => (e === 0 ? "He" : "She");
const his = (e: End): string => His(e).toLowerCase();
const him = (e: End): string => (e === 0 ? "him" : "her");
const off = (e: End): End => (e === 0 ? 1 : 0);
/** Said of an end by name, or of the one that was chosen. */
const of = (e: Which, named: (e: End) => string, chosen: string): string => (e === "chosen" ? chosen : named(e));
const stays = <P extends N>(what: Stay, words: (p: P) => string, each: number, more: { readonly makes?: readonly string[]; readonly reads?: readonly string[] } = {}) => verb<P, Piano>({ run: (c, p) => c.stay(what, p.n), words: (p) => `From now on ${words(p)}`, worth: (p) => p.n * each, ...more });

export const FIGHT_VERBS = {
  /** The player says which end: what comes after it in the card is done there. */
  choose: verb<object, Piano>({ aims: "place", run: () => {}, words: () => "Choose an end", worth: () => 2 }),
  up: verb<E & N & { readonly back?: number }, Piano>({ run: (c, p) => c.lift(p.e, p.n, p.back ?? 0), words: (p) => `${His(p.e)} end up ${p.n}${p.back === undefined ? "" : `. If that tips it over, ${He(p.e).toLowerCase()} gets ${p.back} strength back`}`, worth: (p) => p.n * 2 + (p.back ?? 0) * 2, makes: ["tip"] }),
  both: verb<N, Piano>({ run: (c, p) => c.both(p.n), words: (p) => `Both ends up ${p.n}`, worth: (p) => p.n * 4 }),
  trade: verb<W & N, Piano>({ run: (c, p) => c.trade(p.e, p.n), words: (p) => of(p.e, (e) => `${His(e)} end down ${p.n}. ${His(off(e))} end up as many as ${his(e)} came down`, `It goes down ${p.n}. The other goes up as many as it came down`), worth: (p) => p.n * 2.5, makes: ["tip"] }),
  swap: verb<object, Piano>({ run: (c) => c.swap(), words: () => "The two ends change heights", worth: () => 8, makes: ["tip"] }),
  back: verb<object, Piano>({ run: (c) => c.back(), words: () => "Both ends go back to where they hung when this turn began", worth: () => 9, makes: ["tip"] }),
  drop: verb<W, Piano>({ run: (c, p) => c.drop(p.e), words: (p) => of(p.e, (e) => `${His(e)} end drops to 1. ${He(e)} gets 1 strength for each rung it fell`, "It drops to 1. Whoever holds it gets 1 strength for each rung it fell"), worth: () => 6, makes: ["tip"] }),
  lay: verb<E, Piano>({ run: (c, p) => c.lay(p.e), words: (p) => `Put ${his(p.e)} end on the floor. Lift it before the turn ends, or the run is lost`, worth: () => 0, makes: ["tip"] }),
  counter: verb<W, Piano>({ run: (c, p) => c.counter(p.e), words: (p) => of(p.e, (e) => `${His(e)} end up by all that weighs on ${his(off(e))}, the piano too`, "It goes up by all that weighs on the other, the piano too"), worth: () => 9, makes: ["tip"], reads: ["crate"] }),
  hold: verb<E & N, Piano>({ run: (c, p) => c.hold(p.e, p.n), words: (p) => `${He(p.e)} holds ${p.n} more this turn`, worth: (p) => p.n * 1.6 }),
  arms: verb<E & N, Piano>({ run: (c, p) => c.arms(p.e, p.n), words: (p) => `${He(p.e)} gets ${p.n} strength`, worth: (p) => p.n * 3 }),
  burst: verb<N & { readonly less: number }, Piano>({ run: (c, p) => { c.arms(0, p.n); c.arms(1, p.n); c.owe(p.less); }, words: (p) => `Both get ${p.n} strength. Next turn both have ${p.less} less`, worth: (p) => p.n * 4 - p.less * 3 }),
  crack: verb<E & N, Piano>({ run: (c, p) => { c.crack(p.e); c.arms(p.e, p.n); }, words: (p) => `Break ${his(p.e)} top rung. ${He(p.e)} gets ${p.n} strength`, worth: (p) => p.n * 3 - 4, makes: ["broken"] }),
  lend: verb<W, Piano>({ run: (c, p) => c.lend(p.e), words: (p) => of(p.e, (e) => `All the strength ${He(off(e)).toLowerCase()} has left is ${e === 0 ? "his" : "hers"} this turn`, "Whoever holds it gets all the strength the other has left"), worth: () => 6 }),
  prop: verb<W & N, Piano>({ run: (c, p) => c.prop(p.e, p.n), words: (p) => of(p.e, (e) => `A crate off the lid goes under ${his(e)} end. It holds ${p.n} there, until that end moves`, `A crate off the lid goes under it. It holds ${p.n} there, until that end moves`), worth: (p) => p.n * 2.5, reads: ["crate"] }),
  crate: verb<W & N, Piano>({ run: (c, p) => c.crate(p.e, p.n), words: (p) => `Put ${p.n === 1 ? "a crate" : `${p.n} crates`} on ${of(p.e, (e) => `at ${his(e)} end`, "there")}`, worth: (p) => p.n * 4, makes: ["crate"] }),
  shove: verb<E & N & { readonly push: number }, Piano>({ run: (c, p) => c.shove(p.e, p.n, p.push), words: (p) => `The one nearest ${him(p.e)} goes ${p.n < PLACES - 1 ? `${p.n} places along` : "along until something stops him"}, as hard as at a slope of ${p.push}`, worth: (p) => p.n * p.push * 0.5 }),
  startle: verb<{ readonly level?: true }, Piano>({ aims: "foe", run: (c, p) => c.startle(p.level === true), words: (p) => `One lets go and slides at any slope${p.level === true ? ". If it is level, he slides to the end he is nearer to" : ""}`, worth: (p) => (p.level === true ? 8 : 5) }),
  shake: verb<{ readonly push: number; readonly turn?: true }, Piano>({ run: (c, p) => c.shake(p.push, p.turn === true), words: (p) => `Everybody on it lets go and slides, as hard as at a slope of ${p.push}${p.turn === true ? ". Until the turn ends nobody holds on again" : ""}`, worth: (p) => 2 + p.push * 2 + (p.turn === true ? 3 : 0) }),
  shut: verb<E, Piano>({ run: (c, p) => c.shut(p.e), words: (p) => `Nothing falls off ${his(p.e)} end this turn`, worth: () => 4 }),
  mount: verb<{ readonly draw?: number }, Piano>({ run: (c, p) => c.mount(p.draw ?? 0), words: (p) => `Everybody on the floor gets on now, each at his own end${p.draw === undefined ? "" : `. Draw ${p.draw} for each who does`}`, worth: (p) => 8 + 4 * (p.draw ?? 0) }),
  middle: verb<{ readonly plays?: number }, Piano>({ aims: "foe", run: (c, p) => c.middle(p.plays ?? 0), words: (p) => `One of them goes to the middle of the lid${p.plays === undefined ? "" : `. If the turn ends level with him there, he plays: everybody else on it wants it ${p.plays} less`}`, worth: (p) => 7 + (p.plays ?? 0) / 3, reads: ["level"] }),
  still: verb<{ readonly walk?: true }, Piano>({ run: (c, p) => c.still(p.walk === true), words: (p) => `Whoever is on the floor now does nothing this turn${p.walk === true ? ", and goes to the lower end" : ""}`, worth: (p) => (p.walk === true ? 9 : 7) }),
  play: verb<N, Piano>({ run: (c, p) => c.play(p.n), words: (p) => `If it is level, everybody on it wants it ${p.n} less for each rung above it`, worth: (p) => p.n * 2, reads: ["level", "broken"] }),
  quiet: verb<{ readonly all?: true }, Piano>({ run: (c, p) => c.just("quiet", p.all === true ? 2 : 1), words: (p) => `If the turn ends level, nobody ${p.all === true ? "" : "on it "}does anything`, worth: (p) => (p.all === true ? 10 : 7), reads: ["level"] }),
  soft: verb<object, Piano>({ run: (c) => c.just("soft", 1), words: () => "What nobody holds this turn sinks its end, but breaks no rung", worth: () => 8 }),
  one: verb<object, Piano>({ run: (c) => c.just("one", 1), words: () => "All that holds his end this turn holds hers too", worth: () => 8 }),
  again: verb<N, Piano>({ run: (c, p) => c.just("again", p.n), words: (p) => `A second slide of the same one this turn counts ${p.n} places more, a third ${2 * p.n} more`, worth: (p) => p.n * 1.8, reads: ["tip"] }),
  far: stays("far", (p) => `every slide counts ${p.n === 1 ? "1 place" : `${p.n} places`} more`, 5),
  hit: stays("hit", (p) => `whoever is hit wants it ${p.n} less for each weight that hit him`, 1.7, { reads: ["crate"] }),
  high: stays("high", (p) => `a fall takes ${p.n} more for each rung that end hangs over the floor`, 5, { reads: ["crate"] }),
  rock: stays("rock", (p) => `draw ${p.n} each time it tips over`, 10, { reads: ["tip"] }),
  straps: stays("straps", (p) => `both hold ${p.n} more, every turn`, 9),
  round: stays("round", () => "a crate that falls off gets on again at the other end", 9, { reads: ["crate"] }),
  near: stays("near", (p) => `a slope of ${p.n} or less counts as level`, 5, { makes: ["level"] }),
  worn: stays("worn", (p) => `for every 2 rungs broken every slide counts ${p.n === 1 ? "1 place" : `${p.n} places`} more`, 9, { reads: ["broken"] }),
  wornHold: stays("wornHold", (p) => `both hold ${p.n} more for every 4 rungs broken`, 6, { reads: ["broken"] }),
  tune: verb<N & { readonly more: number }, Piano>({ run: (c, p) => { c.stay("tune", p.n); c.stay("tuneUp", p.more); }, words: (p) => `From now on, when a turn ends level, everybody on it wants it ${p.n} less, and ${p.more} more each time`, worth: (p) => p.n + p.more, reads: ["level"] }),
  carry: verb<E & N, Piano>({ run: (c, p) => c.hold(p.e, p.n), words: (p) => `${He(p.e)} carries ${p.n} more this turn`, worth: (p) => p.n * 1.6 }),
  soap: verb<N, Piano>({ run: (c, p) => c.just("soap", p.n), words: (p) => `This turn every slide counts ${p.n} places more`, worth: (p) => p.n * 1.6 }),
  door: verb<N, Piano>({ run: (c, p) => c.just("door", p.n), words: (p) => `The next ${p.n === 1 ? "one" : p.n} who falls off this turn gets on again at the other end`, worth: (p) => p.n * 3 }),
  more: verb<N, Piano>({ run: (c, p) => c.tips(p.n), words: () => "You may tip it once more this turn", worth: () => 8 }),
  letgo: verb<N, Piano>({ run: (c, p) => c.just("down", p.n), words: (p) => `In a tip this turn the low end goes ${p.n} further down`, worth: (p) => p.n * 3 }),
  sing: verb<object, Piano>({ run: (c) => c.sing(), words: () => "Everybody on it goes to the middle and sits down there", worth: () => 7 }),
  push: verb<N & { readonly push: number }, Piano>({ aims: "foe", run: (c, p) => c.push(p.n, p.push), words: (p) => `One of them goes ${p.n} places away from the end he is nearer to. Each place takes ${p.push} off him and off whoever he runs into`, worth: (p) => p.n * p.push * 0.4 }),
  smash: verb<N, Piano>({ run: (c, p) => c.just("crash", p.n), words: (p) => `This turn whoever a crate hits wants it ${p.n} less besides`, worth: (p) => p.n * 0.8 }),
  chorus: verb<N, Piano>({ run: (c, p) => c.chorus(p.n), words: (p) => `Everybody on it wants it ${p.n} less for each one who sits on it`, worth: (p) => p.n * 1.4 }),
  slam: verb<E & N, Piano>({ run: (c, p) => c.slam(p.e, p.n), words: (p) => `The one nearest ${him(p.e)} wants it ${p.n} less`, worth: (p) => p.n * 0.3 }),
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
 * The first ten, and then the five ways to win: `rock`, there and back, the same people again and again; `crates`, weight is what hits, what
 * lifts and what an end stands on; `music`, it hangs level and full, and somebody plays; `one`, one lets go and the other has all the strength;
 * `low`, height and rungs are spent on purpose.
 */
export const CARDS: Readonly<Record<string, Key>> = {
  heave: key("starter", "starter", "his", 2, [{ v: "up", e: 0, n: 3 }], { does: [{ v: "up", e: 0, n: 5 }] }),
  brace: key("starter", "starter", "his", 1, [{ v: "hold", e: 0, n: 4 }], { does: [{ v: "hold", e: 0, n: 4 }, { v: "hold", e: 1, n: 2 }] }),
  grip: key("starter", "starter", "hers", 1, [{ v: "hold", e: 1, n: 3 }], { does: [{ v: "hold", e: 1, n: 3 }, { v: "draw", n: 1 }] }),
  shove: key("starter", "starter", "his", 1, [{ v: "shove", e: 0, n: 4, push: 3 }], { does: [{ v: "shove", e: 0, n: 8, push: 3 }] }),
  hoist: key("starter", "starter", "hers", 1, [{ v: "up", e: 1, n: 2 }], { does: [{ v: "up", e: 1, n: 4 }] }),
  startle: key("starter", "starter", "hers", 1, [{ v: "startle" }], { does: [{ v: "startle", level: true }] }),
  foot: key("starter", "starter", "hers", 1, [{ v: "shut", e: 1 }], { does: [{ v: "shut", e: 1 }, { v: "draw", n: 1 }] }),

  carry: key("starter", "starter", "his", 1, [{ v: "carry", e: 0, n: 3 }], {}),
  carries: key("starter", "starter", "hers", 1, [{ v: "carry", e: 1, n: 3 }], {}),
  push: key("starter", "starter", "his", 1, [{ v: "push", n: 3, push: 4 }], {}),
  box: key("starter", "starter", "his", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 1 }], {}),
  soap: key("starter", "starter", "hers", 1, [{ v: "soap", n: 3 }], {}),
  sing: key("starter", "starter", "hers", 1, [{ v: "sing" }], {}),
  andback: key("starter", "starter", "hers", 2, [{ v: "mount" }, { v: "more", n: 1 }], {}),
  // there and back
  backagain: key("common", "rock", "hers", 1, [{ v: "mount" }, { v: "more", n: 1 }], {}),
  letgo: key("common", "rock", "his", 1, [{ v: "letgo", n: 2 }, { v: "draw", n: 1 }], {}),
  waxed: key("uncommon", "rock", "hers", 1, [{ v: "far", n: 3 }], {}, once),
  dizzy: key("uncommon", "rock", "his", 1, [{ v: "again", n: 8 }], {}),
  // crates
  moving: key("common", "crates", "his", 1, [{ v: "choose" }, { v: "crate", e: "chosen", n: 2 }], {}),
  safe: key("common", "crates", "his", 1, [{ v: "smash", n: 14 }, { v: "draw", n: 1 }], {}),
  heavy: key("uncommon", "crates", "hers", 1, [{ v: "hit", n: 9 }], {}, once),
  // music
  waltz: key("common", "music", "hers", 1, [{ v: "sing" }, { v: "carry", e: 0, n: 1 }, { v: "carry", e: 1, n: 1 }], {}),
  tuned: key("uncommon", "music", "hers", 1, [{ v: "tune", n: 6, more: 4 }], {}, once),
  encore: key("common", "music", "his", 1, [{ v: "chorus", n: 5 }], {}),
  // holding
  strap: key("uncommon", "one", "his", 2, [{ v: "straps", n: 1 }], {}, once),
  wrongdoor: key("common", "one", "his", 1, [{ v: "door", n: 2 }, { v: "draw", n: 1 }], {}),
  andup: key("common", "rock", "his", 1, [{ v: "up", e: 0, n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "up", e: 0, n: 2, back: 1 }, { v: "draw", n: 1 }] }),
  overto: key("common", "rock", "his", 0, [{ v: "trade", e: 0, n: 2 }], { does: [{ v: "choose" }, { v: "trade", e: "chosen", n: 2 }] }),
  shoulder: key("common", "rock", "his", 1, [{ v: "shut", e: 0 }, { v: "draw", n: 1 }], { cost: 0 }),
  geton: key("common", "rock", "hers", 2, [{ v: "mount" }], { does: [{ v: "mount", draw: 1 }] }),
  toolbox: key("common", "crates", "his", 1, [{ v: "crate", e: 0, n: 1 }], { cost: 0 }),
  upstairs: key("common", "crates", "hers", 2, [{ v: "crate", e: 1, n: 2 }], { does: [{ v: "choose" }, { v: "crate", e: "chosen", n: 2 }] }),
  aside: key("common", "crates", "his", 1, [{ v: "still" }], { does: [{ v: "still", walk: true }] }),
  middle: key("common", "music", "hers", 1, [{ v: "middle" }], { does: [{ v: "middle", plays: 9 }] }),
  play: key("common", "music", "hers", 2, [{ v: "play", n: 5 }], { cost: 1 }),
  quiet: key("common", "music", "hers", 1, [{ v: "quiet", all: true }], { cost: 0 }),
  three: key("common", "music", "both", 2, [{ v: "both", n: 3 }], { does: [{ v: "both", n: 4 }] }),
  drop: key("common", "low", "his", 0, [{ v: "drop", e: 0 }], { does: [{ v: "choose" }, { v: "drop", e: "chosen" }] }),
  ease: key("common", "low", "his", 1, [{ v: "soft" }], { cost: 0 }),
  lend: key("common", "one", "hers", 0, [{ v: "lend", e: 1 }, { v: "draw", n: 1 }], { does: [{ v: "choose" }, { v: "lend", e: "chosen" }, { v: "draw", n: 1 }] }),

  seesaw: key("uncommon", "rock", "his", 1, [{ v: "swap" }], { cost: 0 }),
  wax: key("uncommon", "rock", "hers", 1, [{ v: "far", n: 3 }], { does: [{ v: "far", n: 4 }] }, once),
  again: key("uncommon", "rock", "hers", 1, [{ v: "again", n: 6 }], { does: [{ v: "again", n: 9 }] }),
  shake: key("uncommon", "rock", "hers", 1, [{ v: "shake", push: 3 }], { does: [{ v: "shake", push: 3, turn: true }] }),
  counter: key("uncommon", "crates", "hers", 1, [{ v: "counter", e: 1 }], { does: [{ v: "choose" }, { v: "counter", e: "chosen" }] }),
  through: key("uncommon", "crates", "his", 1, [{ v: "hit", n: 3 }], { does: [{ v: "hit", n: 5 }] }, once),
  prop: key("uncommon", "one", "his", 1, [{ v: "prop", e: 0, n: 6 }], { does: [{ v: "choose" }, { v: "prop", e: "chosen", n: 6 }] }),
  gotit: key("uncommon", "one", "his", 1, [{ v: "one" }], { cost: 0 }),
  aswere: key("uncommon", "low", "both", 2, [{ v: "back" }, { v: "draw", n: 1 }], { cost: 0 }),
  allgot: key("uncommon", "low", "both", 0, [{ v: "burst", n: 3, less: 2 }], { does: [{ v: "burst", n: 4, less: 2 }] }),
  myback: key("uncommon", "low", "his", 0, [{ v: "crack", e: 0, n: 3 }], { does: [{ v: "crack", e: 0, n: 3 }, { v: "draw", n: 1 }] }),
  straps: key("uncommon", "one", "his", 3, [{ v: "straps", n: 1 }], { does: [{ v: "straps", n: 2 }] }, once),
  tune: key("uncommon", "music", "hers", 1, [{ v: "tune", n: 12, more: 6 }], { does: [{ v: "tune", n: 12, more: 10 }] }, once),

  rock: key("rare", "rock", "both", 2, [{ v: "rock", n: 1 }], { cost: 0 }, once),
  round: key("rare", "crates", "his", 1, [{ v: "round", n: 1 }], { does: [{ v: "round", n: 1 }, { v: "crate", e: 0, n: 1 }] }, once),
  longway: key("rare", "crates", "hers", 2, [{ v: "high", n: 3 }], { cost: 1 }, once),
  near: key("rare", "music", "hers", 1, [{ v: "near", n: 3 }], { does: [{ v: "near", n: 4 }] }, once),
  second: key("rare", "low", "his", 0, [{ v: "lay", e: 0 }, { v: "draw", n: 3 }], { does: [{ v: "lay", e: 0 }, { v: "draw", n: 3 }, { v: "arms", e: 0, n: 2 }] }),
  worn: key("rare", "low", "his", 1, [{ v: "worn", n: 2 }], { does: [{ v: "worn", n: 2 }, { v: "wornHold", n: 1 }] }, once),
  stuck: { rarity: "curse", build: "curse", by: "both", cost: null, does: [], up: [] },
};

/** Where a key lies among the others: his to the left and hers to the right, as the low and the high ones do. */
export const pitch = (id: string): number => ({ his: 0, both: 1, hers: 2 })[CARDS[id]!.by];
