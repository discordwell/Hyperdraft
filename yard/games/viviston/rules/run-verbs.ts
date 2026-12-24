// The verbs of the run: what a signal, a person, a thing or a card may do to her blood, her racks, her days and her
// parts. A fight gives them the same hands, so a card may say them too.

import type { Begin, Came, Family, Known, Shown, Way } from "./types.ts";
import { type Look, verb } from "./verbs.ts";

/** What a run verb acts with. */
export type Hands = {
  /** Takes on (more than 0; what finds no rack is lost) or pays. */
  containers(n: number): void;
  /** Heals (more than 0) or hurts. */
  blood(n: number): void;
  bloodMax(n: number): void;
  racks(n: number): void;
  /** Lets days go by. */
  days(n: number): void;
  /** Lights quarters of the city again (more than 0), or puts them out. */
  lights(n: number): void;
  /** A part joins her. */
  card(id: string, level: 0 | 1, way: Way | null): void;
  /** Takes every part with this id out of the deck, or that one alone. */
  lose(id: string, uid?: string): void;
  /** Asks which part grows further. */
  further(): void;
  /** The part that has just grown further has a twin, as it was before. */
  twin(): void;
  /** Asks who goes home. */
  home(): void;
  /** Shows parts, one to take or none; of one family and one rarity, or any. */
  parts(family: Exclude<Family, "start"> | null, rarity: Shown | null): void;
  /** Somebody this run has not met asks to come aboard. */
  person(): void;
  /** One person, by their id, does. */
  gain(id: string): void;
  fight(rank: "fight" | "hard"): void;
  next(how: Begin): void;
  know(what: Known): void;
  /** Somebody comes back, and is met with that signal at a stop of the next act. */
  promise(id: string): void;
};

/** How each verb is said: as it is written, or, with `came`, as it will come out on this press. `then`: that hangs on a later one. */
export type RunWords = {
  containers(n: number, came?: Came | "then"): string;
  pay(n: number): string;
  heal(n: number, came?: Came | "then"): string;
  hurt(n: number): string;
  bloodMax(n: number, came?: Came | "then"): string;
  racks(n: number, came?: Came | "then"): string;
  days(n: number, came?: Came | "then"): string;
  lights(n: number, came?: Came | "then"): string;
  card(name: string, way: Way | null, came?: Came | "then"): string;
  lose(name: string): string;
  further(): string;
  twin(): string;
  home(): string;
  parts(family: Exclude<Family, "start"> | null, rarity: Shown | null): string;
  person(came?: Came | "then"): string;
  gain(name: string): string;
  fight(rank: "fight" | "hard"): string;
  next(how: Begin, came?: Came | "then"): string;
  know(what: Known): string;
  promise(id: string): string;
  shown(n: number): string;
  eats(percent: number): string;
  strips(n: number): string;
  heals(percent: number): string;
  prices(n: number): string;
  grows(n: number): string;
  feasts(): string;
  bothWays(n: number): string;
};

/** What things are worth, in points of blood. The lead's guesses, to be measured. */
const CONTAINER = 5;
const DAY = 4;
const RACK = 8;
const PERSON = 40;
const PARTS: Readonly<Record<Shown, number>> = { common: 8, uncommon: 16, rare: 32 };
const FURTHER = 18;
const HOME = 18;
const BEGIN: Readonly<Record<Begin, number>> = { seen: -8, tired: -7, wounded: -5, unseen: 10, rested: 10, weak: 12 };
const KNOW: Readonly<Record<Known, number>> = { lifeboat: 12, ports: 8, graveyard: 5, weak: 12 };
const PROMISE = 30;

const missing = (at: Look): number => at.bloodMax - at.blood;
/** A point of blood is dearer the fewer are left. */
const dear = (at: Look): number => (at.blood < at.bloodMax * 0.4 ? 1.6 : 1);
/** What a gain of blood comes to: nothing, once she is whole. */
const whole = (at: Look): boolean => missing(at) <= 0;
/** A part can still join: a rack is free, or a container can go overboard for it. */

// The numbers are type aliases, not interfaces, so that content can hold them as plain JSON.
type N = { readonly n: number };
type By = { readonly by: number };
type None = Record<never, never>;

export const runVerbs = (say: RunWords) => ({
  containers: verb<N, Hands>({ run: (c, p) => c.containers(p.n), idle: (at) => at.racks <= at.containers + at.deck.filter((c) => c.from !== "start").length, words: (p, _t, came) => say.containers(p.n, came), worth: (p) => p.n * CONTAINER }),
  pay: verb<N, Hands>({ run: (c, p) => c.containers(-p.n), can: (at, p) => at.containers >= p.n, words: (p) => say.pay(p.n), worth: (p) => -p.n * CONTAINER }),
  heal: verb<N, Hands>({ run: (c, p) => c.blood(p.n), idle: whole, words: (p, _t, came) => say.heal(p.n, came), worth: (p, at) => Math.min(p.n, missing(at)) * dear(at) }),
  hurt: verb<N, Hands>({ run: (c, p) => c.blood(-p.n), can: (at, p) => at.blood > p.n, words: (p) => say.hurt(p.n), worth: (p, at) => -p.n * dear(at) }),
  bloodMax: verb<N, Hands>({ run: (c, p) => c.bloodMax(p.n), can: (at, p) => at.bloodMax + p.n >= 20, words: (p, _t, came) => say.bloodMax(p.n, came), worth: (p) => p.n * 2 }),
  racks: verb<N, Hands>({ run: (c, p) => c.racks(p.n), can: (at, p) => at.racks + p.n >= at.deck.filter((c) => c.from !== "start").length, words: (p, _t, came) => say.racks(p.n, came), worth: (p) => p.n * RACK }),
  days: verb<N, Hands>({ run: (c, p) => c.days(p.n), can: (at, p) => Math.max(0, p.n - at.lights) * at.dark < at.blood, words: (p, _t, came) => say.days(p.n, came), worth: (p) => -p.n * DAY }),
  lights: verb<N, Hands>({ run: (c, p) => c.lights(p.n), can: (at, p) => at.lights + p.n >= 0, idle: (at, p) => p.n > 0 && at.lights >= at.lightsMax, words: (p, _t, came) => say.lights(p.n, came), worth: (p) => p.n * DAY }),
  card: verb<{ readonly id: string; readonly way?: Way }, Hands>({
    run: (c, p) => c.card(p.id, p.way ? 1 : 0, p.way ?? null),
    words: (p, t, came) => say.card(t.name(p.id), p.way ?? null, came),
    worth: (p, at, t) => t.cardWorth(p.id, p.way ?? null) * (4 - at.act) / 3,
  }),
  lose: verb<{ readonly id: string; readonly uid?: string }, Hands>({ run: (c, p) => c.lose(p.id, p.uid), can: (at, p) => at.deck.some((c) => c.id === p.id), words: (p, t) => say.lose(t.name(p.id)), worth: (p, at, t) => -t.cardWorth(p.id, null) * (4 - at.act) / 3 }),
  further: verb<None, Hands>({ run: (c) => c.further(), can: (at, _p, t) => at.deck.some((c) => c.level === 0 && t.more(c.id)), idle: (at, _p, t) => !at.deck.some((c) => c.level === 0 && t.more(c.id)), words: () => say.further(), worth: () => FURTHER }),
  twin: verb<None, Hands>({ run: (c) => c.twin(), words: () => say.twin(), worth: () => 10 }),
  home: verb<None, Hands>({ run: (c) => c.home(), can: (at) => at.deck.length > 1, words: () => say.home(), worth: () => HOME }),
  parts: verb<{ readonly family: Exclude<Family, "start"> | null; readonly rarity: Shown | null }, Hands>({ run: (c, p) => c.parts(p.family, p.rarity), words: (p) => say.parts(p.family, p.rarity), worth: (p) => PARTS[p.rarity ?? "common"] }),
  person: verb<None, Hands>({ run: (c) => c.person(), words: (_p, _t, came) => say.person(came), worth: (_p, at) => (PERSON * (4 - at.act)) / 3 }),
  gain: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.gain(p.id), can: (at, p) => !at.people.includes(p.id), words: (p, t) => say.gain(t.name(p.id)), worth: (p, at, t) => t.personWorth(p.id) * (4 - at.act) / 3 }),
  // Worth what such a fight pays, less what it costs her.
  fight: verb<{ readonly rank: "fight" | "hard" }, Hands>({ run: (c, p) => c.fight(p.rank), words: (p) => say.fight(p.rank), worth: (p, at) => (p.rank === "hard" ? 50 : 18) - (p.rank === "hard" ? 24 : 10) * dear(at) ** 2 }),
  next: verb<{ readonly how: Begin }, Hands>({ run: (c, p) => c.next(p.how), words: (p, _, came) => say.next(p.how, came), worth: (p, at) => BEGIN[p.how] * (BEGIN[p.how] < 0 ? dear(at) : 1) }),
  know: verb<{ readonly what: Known }, Hands>({ run: (c, p) => c.know(p.what), idle: (at, p) => !at.knowable.includes(p.what), words: (p) => say.know(p.what), worth: (p) => KNOW[p.what] }),
  promise: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.promise(p.id), idle: (at) => at.act >= at.acts, words: (p) => say.promise(p.id), worth: () => PROMISE }),

  // What stands as long as a person is aboard, or an arm is hers.
  shown: verb<N>({ rule: (r, p) => void (r.shown += p.n), words: (p) => say.shown(p.n), worth: (p) => p.n * 25 }),
  eats: verb<By>({ rule: (r, p) => void (r.eat *= 1 + p.by), words: (p) => say.eats(Math.round(p.by * 100)), worth: (p) => p.by * 50 }),
  strips: verb<N>({ rule: (r, p) => void (r.strip += p.n), words: (p) => say.strips(p.n), worth: (p) => p.n * 25 }),
  heals: verb<By>({ rule: (r, p) => void (r.heal *= 1 + p.by), words: (p) => say.heals(Math.round(p.by * 100)), worth: (p) => p.by * 60 }),
  prices: verb<N>({ rule: (r, p) => void (r.price += p.n), words: (p) => say.prices(p.n), worth: (p) => -p.n * 35 }),
  grows: verb<N>({ rule: (r, p) => void (r.grown += p.n), words: (p) => say.grows(p.n), worth: (p) => p.n * 12 }),
  feasts: verb<None>({ rule: (r) => void (r.feasts = 1), words: () => say.feasts(), worth: () => 40 }),
  bothWays: verb<N>({ rule: (r, p) => void (r.bothWays = p.n), words: (p) => say.bothWays(p.n), worth: () => 30 }),
});
