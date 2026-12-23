// What a card does to the piano, and the cards. A verb is what it does, how it is said and what it is worth to the test players; a card is
// a list of verbs with their numbers, and its words are made from them. `by` says who pays: he has the low keys, she the high ones.

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";
import type { End, Stay } from "./beam.ts";

/** What a verb of the fight may do (door.ts). */
export type Piano = {
  /** Up by `n`, down by less than 0. */
  lift(end: End, n: number): void;
  swap(): void;
  level(): void;
  hold(end: End, n: number): void;
  arms(end: End, n: number): void;
  /** The one nearest that end goes so many places away from it. */
  shove(end: End, n: number): void;
  startle(): void;
  shut(end: End): void;
  crate(end: End, n: number): void;
  /** Wants it less: the one it is played at, everyone on it, or everyone on this floor. */
  tell(n: number, who: "aim" | "on" | "all"): void;
  /** Everyone on it: `n` for each crate on it. */
  slam(n: number): void;
  play(n: number, level: number): void;
  stay(what: Stay, n: number): void;
  draw(n: number): void;
};

type N = { readonly n: number };
type E = { readonly e: End };
const His = (e: End): string => (e === 0 ? "His" : "Her");
const He = (e: End): string => (e === 0 ? "He" : "She");
const his = (e: End): string => His(e).toLowerCase();
const stays = <P extends N>(what: Stay, words: (p: P) => string, each: number) => verb<P, Piano>({ run: (c, p) => c.stay(what, p.n), words, worth: (p) => p.n * each });

export const FIGHT_VERBS = {
  up: verb<E & N, Piano>({ run: (c, p) => c.lift(p.e, p.n), words: (p) => `${His(p.e)} end up ${p.n}`, worth: (p) => p.n * 2, makes: ["tip"] }),
  down: verb<E & N, Piano>({ run: (c, p) => c.lift(p.e, -p.n), words: (p) => `${His(p.e)} end down ${p.n}`, worth: () => 0 }),
  swap: verb<object, Piano>({ run: (c) => c.swap(), words: () => "The two ends change heights", worth: () => 8, makes: ["tip"] }),
  level: verb<object, Piano>({ run: (c) => c.level(), words: () => "Both ends go to the height between", worth: () => 4, makes: ["level"] }),
  hold: verb<E & N, Piano>({ run: (c, p) => c.hold(p.e, p.n), words: (p) => `${He(p.e)} holds ${p.n} more this turn`, worth: (p) => p.n * 1.6 }),
  arms: verb<E & N, Piano>({ run: (c, p) => c.arms(p.e, p.n), words: (p) => `${He(p.e)} gets ${p.n} strength`, worth: (p) => p.n * 3 }),
  shove: verb<E & N, Piano>({ run: (c, p) => c.shove(p.e, p.n), words: (p) => `The one nearest ${p.e === 0 ? "him" : "her"} goes ${p.n} places along`, worth: (p) => p.n * 1.4 }),
  startle: verb<object, Piano>({ aims: "foe", run: (c) => c.startle(), words: () => "One lets go and slides at any slope", worth: () => 5 }),
  shut: verb<E, Piano>({ run: (c, p) => c.shut(p.e), words: (p) => `Nothing falls off ${his(p.e)} end this turn`, worth: () => 4 }),
  crate: verb<E & N, Piano>({ run: (c, p) => c.crate(p.e, p.n), words: (p) => `Put ${p.n === 1 ? "a crate" : `${p.n} crates`} on at ${his(p.e)} end`, worth: (p) => p.n * 3, makes: ["crate"] }),
  tell: verb<N, Piano>({ aims: "foe", run: (c, p) => c.tell(p.n, "aim"), words: (p) => `One wants it ${p.n} less`, worth: (p) => p.n }),
  tellAll: verb<N, Piano>({ run: (c, p) => c.tell(p.n, "all"), words: (p) => `Everybody wants it ${p.n} less`, worth: (p) => p.n * 2 }),
  slam: verb<N, Piano>({ run: (c, p) => c.slam(p.n), words: (p) => `Everybody on it wants it ${p.n} less for each crate on it`, worth: (p) => p.n * 4, reads: ["crate"] }),
  play: verb<N & { readonly level: number }, Piano>({ run: (c, p) => c.play(p.n, p.level), words: (p) => `Everybody on it wants it ${p.n} less, ${p.level} while it is level`, worth: (p) => p.n + p.level, reads: ["level"] }),
  far: stays("far", (p) => `Every slide counts ${p.n} further`, 5),
  rock: stays("rock", (p) => `Each time it tips over: he gets ${p.n} strength, draw ${p.n}`, 10),
  straps: stays("straps", (p) => `Both hold ${p.n} more, every turn`, 9),
  round: stays("round", () => "A crate that falls off gets on again at the other end", 9),
  tune: stays("tune", (p) => `A turn that ends level: everybody on it wants it ${p.n} less, and 1 more each time`, 5),
  draw: verb<N, Piano>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${p.n}`, worth: (p) => p.n * 3 }),
};

type Does = UseOf<typeof FIGHT_VERBS>[];
export type By = "his" | "hers" | "both";
/** `by`: who pays its cost; both pay half of it each. `stays`: it is played once and holds for the whole fight. */
export type Key = Card & { readonly by: By; readonly stays?: true };
type Up = { readonly cost?: number; readonly does?: Does };
const key = (rarity: Card["rarity"], build: string, by: By, cost: number, does: Does, up: Up, more: { readonly stays?: true } = {}): Key => ({ rarity, build, by, cost, does, up: [up], ...more });
const once = { stays: true } as const;

export const CARDS: Readonly<Record<string, Key>> = {
  heave: key("starter", "starter", "his", 2, [{ v: "up", e: 0, n: 3 }], { does: [{ v: "up", e: 0, n: 5 }] }),
  brace: key("starter", "starter", "his", 1, [{ v: "hold", e: 0, n: 4 }], { does: [{ v: "hold", e: 0, n: 4 }, { v: "hold", e: 1, n: 3 }] }),
  shove: key("starter", "starter", "his", 1, [{ v: "shove", e: 0, n: 4 }], { does: [{ v: "shove", e: 0, n: 8 }] }),
  hoist: key("starter", "starter", "hers", 1, [{ v: "up", e: 1, n: 2 }], { does: [{ v: "up", e: 1, n: 4 }] }),
  startle: key("starter", "starter", "hers", 1, [{ v: "startle" }], { cost: 0 }),
  foot: key("starter", "starter", "hers", 1, [{ v: "shut", e: 1 }], { does: [{ v: "shut", e: 1 }, { v: "draw", n: 1 }] }),
  // To and fro: the same people the whole length of it, again and again.
  seesaw: key("uncommon", "rock", "both", 2, [{ v: "swap" }], { cost: 0 }),
  backswing: key("common", "rock", "his", 1, [{ v: "up", e: 0, n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "up", e: 0, n: 3 }, { v: "draw", n: 1 }] }),
  toss: key("common", "rock", "hers", 0, [{ v: "up", e: 1, n: 1 }], { does: [{ v: "up", e: 1, n: 1 }, { v: "draw", n: 1 }] }),
  shoulder: key("common", "rock", "his", 1, [{ v: "shut", e: 0 }], { cost: 0 }),
  wax: key("uncommon", "rock", "hers", 1, [{ v: "far", n: 2 }], { does: [{ v: "far", n: 3 }] }, once),
  rock: key("rare", "rock", "both", 2, [{ v: "rock", n: 1 }], { cost: 0 }, once),
  bump: key("common", "rock", "hers", 1, [{ v: "shove", e: 1, n: 4 }], { does: [{ v: "shove", e: 1, n: 8 }] }),
  // Crates: weight that is ammunition.
  toolbox: key("common", "crates", "his", 0, [{ v: "crate", e: 0, n: 1 }], { does: [{ v: "crate", e: 0, n: 2 }] }),
  upstairs: key("common", "crates", "hers", 1, [{ v: "crate", e: 1, n: 2 }], { does: [{ v: "crate", e: 1, n: 2 }, { v: "draw", n: 1 }] }),
  slam: key("uncommon", "crates", "his", 1, [{ v: "slam", n: 2 }, { v: "down", e: 0, n: 1 }, { v: "down", e: 1, n: 1 }], { does: [{ v: "slam", n: 3 }, { v: "down", e: 0, n: 1 }, { v: "down", e: 1, n: 1 }] }),
  round: key("rare", "crates", "his", 1, [{ v: "round", n: 1 }], { does: [{ v: "round", n: 1 }, { v: "crate", e: 0, n: 1 }] }, once),
  straps: key("uncommon", "crates", "his", 2, [{ v: "straps", n: 1 }], { cost: 1 }, once),
  // Level and full, and somebody plays.
  play: key("common", "music", "hers", 1, [{ v: "play", n: 2, level: 5 }], { does: [{ v: "play", n: 3, level: 8 }] }),
  level: key("common", "music", "his", 1, [{ v: "level" }, { v: "draw", n: 1 }], { cost: 0 }),
  tune: key("uncommon", "music", "hers", 1, [{ v: "tune", n: 2 }], { does: [{ v: "tune", n: 4 }] }, once),
  encore: key("rare", "music", "hers", 2, [{ v: "play", n: 3, level: 6 }, { v: "play", n: 3, level: 6 }], { cost: 1 }),
  // Anybody's.
  word: key("common", "any", "hers", 1, [{ v: "tell", n: 6 }], { does: [{ v: "tell", n: 10 }] }),
  breath: key("common", "any", "his", 0, [{ v: "arms", e: 1, n: 1 }, { v: "draw", n: 1 }], { does: [{ v: "arms", e: 1, n: 1 }, { v: "arms", e: 0, n: 1 }, { v: "draw", n: 1 }] }),
  grip: key("common", "any", "hers", 1, [{ v: "hold", e: 1, n: 3 }, { v: "draw", n: 1 }], { does: [{ v: "hold", e: 1, n: 5 }, { v: "draw", n: 1 }] }),
  three: key("uncommon", "any", "both", 2, [{ v: "up", e: 0, n: 2 }, { v: "up", e: 1, n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "up", e: 0, n: 3 }, { v: "up", e: 1, n: 3 }, { v: "draw", n: 1 }] }),
  meeting: key("uncommon", "any", "hers", 2, [{ v: "tellAll", n: 5 }], { does: [{ v: "tellAll", n: 8 }] }),
  second: key("rare", "any", "both", 0, [{ v: "arms", e: 0, n: 2 }, { v: "arms", e: 1, n: 2 }], { does: [{ v: "arms", e: 0, n: 2 }, { v: "arms", e: 1, n: 2 }, { v: "draw", n: 1 }] }),
  stuck: { rarity: "curse", build: "curse", by: "both", cost: null, does: [], up: [] },
};
