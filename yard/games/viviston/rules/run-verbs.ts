// The verbs of the run: what a signal, a person, a thing or a card may do to her blood, her racks, her days and her
// parts. A fight gives them the same hands, so a card may say them too.

import type { Begin, Came, CardInDeck, Family, Known, Shown, Use, Way } from "./types.ts";
import { fallen } from "./siege.ts";
import { type Look, type Tongue, verb } from "./verbs.ts";

/** What a run verb acts with. */
export type Hands = {
  /** Takes on (more than 0; what finds no rack is lost) or pays. */
  containers(n: number): void;
  /** Containers out of an event: those that find no free cubicle go on to the city, and each lights a light there. */
  cargo(n: number): void;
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
  /** Asks which part grows further. `taken`: the one she took off a wreck last, and no other. */
  further(taken: boolean): void;
  /** One part gets better in both ways, and another, which she says after it, is used up for it. */
  fuse(): void;
  /** The part that has just grown further has a twin, as it was before. */
  twin(): void;
  /** Asks who goes home. */
  home(): void;
  /** Her strongest hand, or one she chooses, is away for so many days, and then it is back by itself. */
  away(days: number, whose: Whose): void;
  /** What the hand that went last brings when it is back: one of these. */
  brings(gives: readonly (readonly Use[])[]): void;
  /** One arm more, a plain one, for the rest of the run. */
  arm(): void;
  /** What comes only as she lands at the city: for the last battle. */
  landing(gives: readonly Use[]): void;
  /** A container for every `per` of the grip of the hand that went last. */
  wins(per: number): void;
  /** The part she took off a wreck last leaves her. */
  giveBack(): void;
  /** Whole wrecks of these ships: each shows every part of its own, and one more. */
  wreck(foes: readonly string[]): void;
  /** Shows parts, one to take or none; of one family and one rarity, or any. */
  parts(family: Exclude<Family, "start"> | null, rarity: Shown | null, n: number): void;
  /** So many this run has not met ask to come aboard, and one may. */
  person(n: number): void;
  /** Whoever has been aboard longest gets off. */
  off(id?: string): void;
  /** One person, by their id, does. */
  gain(id: string): void;
  fight(rank: "fight" | "hard"): void;
  next(how: Begin): void;
  know(what: Known): void;
  /** Somebody comes back, and is met with that signal at a stop of the next act. */
  promise(id: string): void;
  /** The event goes on at one of these pages, each as likely as the others. */
  leads(to: readonly string[]): void;
  /** One time in `of` it goes on at that page, and what this choice gives beside it does not come. */
  risk(to: string, of: number): void;
};
/** Her strongest, one she chooses, or this very one, by its uid. */
export type Whose = "strongest" | "chosen" | (string & {});

/** How each verb is said: as it is written, or, with `came`, as it will come out on this press. `then`: that hangs on a later one. */
export type RunWords = {
  containers(n: number, came?: Came | "then"): string;
  cargo(n: number, came?: Came | "then"): string;
  pay(n: number): string;
  heal(n: number, came?: Came | "then"): string;
  hurt(n: number): string;
  bloodMax(n: number, came?: Came | "then"): string;
  racks(n: number, came?: Came | "then"): string;
  days(n: number, came?: Came | "then"): string;
  lights(n: number, came?: Came | "then"): string;
  card(name: string, way: Way | null, came?: Came | "then"): string;
  lose(name: string): string;
  further(taken: boolean, name: string | null): string;
  fuse(): string;
  twin(): string;
  home(): string;
  /** `name`: which hand it is, where it is known. */
  away(days: number, whose: Whose, name: string | null): string;
  /** What each of these is, in words. */
  brings(gives: readonly string[]): string;
  wins(per: number, came?: Came | "then"): string;
  arm(): string;
  /** What it gives, in words. */
  landing(gives: string): string;
  giveBack(name: string | null): string;
  wreck(names: readonly string[]): string;
  leads(to: readonly string[]): string;
  risk(to: string, of: number): string;
  parts(family: Exclude<Family, "start"> | null, rarity: Shown | null, n: number): string;
  person(n: number, came?: Came | "then", free?: boolean): string;
  off(name: string | null): string;
  gain(name: string, free?: boolean): string;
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

/**
 * What things are worth, in points of blood. The lead's guesses of 22 December, mended by what was counted on the 27th: 785 pages of events out of runs on Hard, each played on to its end as it was and with one thing given for nothing (QUICK).
 * Of a hundred runs so many more were won: 0.8 for each light, 1.1 for a cubicle, 0.3 for a point more blood that she can hold, 4.7 for a part that gets better, 1.1 for a first turn on which they do nothing, 0.1 for a point of blood; and about
 * nothing, give or take 2, for a rare part to choose, for somebody aboard, for a hand more on a first turn and for knowing where the ship at the way out is thin. An arm came to about 11 before its price. By that a light had too little here (4), a
 * part that gets better (18) and an arm (60) too, and a rare part (32), somebody aboard (40) and the thin place (12) too much. They are moved half of the way, for chance has 1.2 to 1.9 in each of these numbers.
 */
const CONTAINER = 5;
const DAY = 6;
const RACK = 8;
const PERSON = 28;
const PARTS: Readonly<Record<Shown, number>> = { common: 8, uncommon: 14, rare: 26 };
const FURTHER = 22;
const HOME = 18;
/** A day without her strongest hand: a fight falls on about every third. */
const AWAY = 2.5;
/** So many days she does without it if her strongest hand goes for good. */
const LAST_DAYS = 9;
/** Every part of a wreck to choose from, and otherwise a meal. */
const WRECK = 18;
/** One hand more in every turn of every fight. */
const ARM = 90;
const FUSE = 38;
/** What the parts she took last are worth beyond a place in the deck. */
const TAKEN = 6;
const BEGIN: Readonly<Record<Begin, number>> = { seen: -8, tired: -7, wounded: -5, unseen: 10, rested: 9, weak: 8 };
const KNOW: Readonly<Record<Known, number>> = { lifeboat: 12, ports: 8, graveyard: 5, weak: 8 };
/** Whoever is promised comes back with what stands on their page, and four of five are met (measured over 300 runs, 2026-12-24). It was one number for all of them, 13, until 2026-12-27, and nobody took the first step of a long story. */
const MET = 0.8;
/** What comes only as she lands is there for the last battle alone. */
const LATE = 0.8;
/** What is lost of the page that was hoped for, where a risk goes wrong. */
const LEADS = 16;

/** The part she took off a wreck last, of those she still has. */
export const lastTaken = (deck: readonly CardInDeck[], t: Pick<Tongue<never>, "card">): CardInDeck | undefined => deck.findLast((c) => t.card(c.id, null).family === "taken");
/** How strong a hand is, as it has grown. */
export const gripOf = (c: CardInDeck, t: Pick<Tongue<never>, "card">): number => t.card(c.id, c.both ? "both" : c.way).grip;
/** The hand with the most grip; of two alike the one she has had longer. */
export const strongest = (deck: readonly CardInDeck[], t: Pick<Tongue<never>, "card">): CardInDeck | undefined => deck.reduce<CardInDeck | undefined>((best, c) => (best === undefined || gripOf(c, t) > gripOf(best, t) ? c : best), undefined);
/** She has more hands than come in one turn, so that one can be spared (asked for so by the lead, 2026-12-24). */
const spare = (at: Look): boolean => at.deck.length > at.arms.length;
const nameOf = (t: { name(id: string): string }, came: Came | "then" | undefined): string | null => (came === undefined || came === "then" || came.who === undefined ? null : t.name(came.who));

const missing = (at: Look): number => at.bloodMax - at.blood;
/** A point of blood is dearer the fewer are left. */
const dear = (at: Look): number => (at.blood < at.bloodMax * 0.4 ? 1.6 : 1);
/** Free cubicles. */
const room = (at: Look): number => at.racks - at.containers - at.deck.filter((c) => c.from !== "start").length;
/** What a gain of blood comes to: nothing, once she is whole. */
const whole = (at: Look): boolean => missing(at) <= 0;
/** A part can still join: a rack is free, or a container can go overboard for it. */

// The numbers are type aliases, not interfaces, so that content can hold them as plain JSON.
type N = { readonly n: number };
type By = { readonly by: number };
type None = Record<never, never>;

export const runVerbs = (say: RunWords) => ({
  containers: verb<N, Hands>({ run: (c, p) => c.containers(p.n), idle: (at) => room(at) <= 0, words: (p, _t, came) => say.containers(p.n, came), worth: (p) => p.n * CONTAINER }),
  cargo: verb<N, Hands>({ run: (c, p) => c.cargo(p.n), idle: (at) => room(at) <= 0 && at.lights >= at.lightsMax, words: (p, _t, came) => say.cargo(p.n, came), worth: (p, at) => { const fit = Math.min(p.n, Math.max(0, room(at))); return fit * CONTAINER + (p.n - fit) * DAY; } }),
  pay: verb<N, Hands>({ run: (c, p) => c.containers(-p.n), can: (at, p) => at.containers >= p.n, words: (p) => say.pay(p.n), worth: (p) => -p.n * CONTAINER }),
  heal: verb<N, Hands>({ run: (c, p) => c.blood(p.n), idle: whole, words: (p, _t, came) => say.heal(p.n, came), worth: (p, at) => Math.min(p.n, missing(at)) * dear(at) }),
  hurt: verb<N, Hands>({ run: (c, p) => c.blood(-p.n), can: (at, p) => at.blood > p.n, words: (p) => say.hurt(p.n), worth: (p, at) => -p.n * dear(at) }),
  bloodMax: verb<N, Hands>({ run: (c, p) => c.bloodMax(p.n), can: (at, p) => at.bloodMax + p.n >= 20, words: (p, _t, came) => say.bloodMax(p.n, came), worth: (p) => p.n * 2 }),
  racks: verb<N, Hands>({ run: (c, p) => c.racks(p.n), can: (at, p) => at.racks + p.n >= at.deck.filter((c) => c.from !== "start").length, words: (p, _t, came) => say.racks(p.n, came), worth: (p) => p.n * RACK }),
  days: verb<N, Hands>({ run: (c, p) => c.days(p.n), can: (at, p) => !fallen(at.lights - p.n), words: (p, _t, came) => say.days(p.n, came), worth: (p) => -p.n * DAY }),
  lights: verb<N, Hands>({ run: (c, p) => c.lights(p.n), can: (at, p) => !fallen(at.lights + p.n), idle: (at, p) => p.n > 0 && at.lights >= at.lightsMax, words: (p, _t, came) => say.lights(p.n, came), worth: (p) => p.n * DAY }),
  card: verb<{ readonly id: string; readonly way?: Way }, Hands>({
    run: (c, p) => c.card(p.id, p.way ? 1 : 0, p.way ?? null),
    words: (p, t, came) => say.card(t.name(p.id), p.way ?? null, came),
    worth: (p, at, t) => t.cardWorth(p.id, p.way ?? null) * (4 - at.act) / 3,
  }),
  lose: verb<{ readonly id: string; readonly uid?: string }, Hands>({ run: (c, p) => c.lose(p.id, p.uid), can: (at, p) => at.deck.some((c) => c.id === p.id), words: (p, t) => say.lose(t.name(p.id)), worth: (p, at, t) => -t.cardWorth(p.id, null) * (4 - at.act) / 3 - (p.uid !== undefined && strongest(at.deck, t)?.uid === p.uid ? LAST_DAYS * AWAY : 0) }),
  further: verb<{ readonly taken?: true }, Hands>({
    run: (c, p) => c.further(p.taken === true),
    can: (at, p, t) => at.deck.some((c) => c.level === 0 && t.more(c.id) && (p.taken !== true || c === lastTaken(at.deck, t))),
    idle: (at, p, t) => !at.deck.some((c) => c.level === 0 && t.more(c.id) && (p.taken !== true || c === lastTaken(at.deck, t))),
    words: (p, t, came) => say.further(p.taken === true, nameOf(t, came)), worth: () => FURTHER,
  }),
  fuse: verb<None, Hands>({ run: (c) => c.fuse(), can: (at, _p, t) => spare(at) && at.deck.some((c) => c.level === 0 && t.more(c.id)), words: () => say.fuse(), worth: () => FUSE }),
  away: verb<{ readonly days: number; readonly whose: Whose }, Hands>({ run: (c, p) => c.away(p.days, p.whose), can: spare, words: (p, t, came) => say.away(p.days, p.whose, nameOf(t, came)), worth: (p) => -p.days * AWAY }),
  brings: verb<{ readonly gives: readonly (readonly Use[])[] }, Hands>({ run: (c, p) => c.brings(p.gives), words: (p, t) => say.brings(p.gives.map((uses) => t.words(uses))), worth: (p, at, t) => p.gives.reduce((sum, uses) => sum + t.worth(uses, at), 0) / p.gives.length }),
  wins: verb<{ readonly per: number }, Hands>({ run: (c, p) => c.wins(p.per), words: (p, _t, came) => say.wins(p.per, came), worth: (p, at, t) => { const best = strongest(at.deck, t); return best === undefined ? 0 : Math.floor(gripOf(best, t) / p.per) * CONTAINER; } }),
  arm: verb<None, Hands>({ run: (c) => c.arm(), words: () => say.arm(), worth: (_p, at) => (ARM * (4 - at.act)) / 3 }),
  landing: verb<{ readonly gives: readonly Use[] }, Hands>({ run: (c, p) => c.landing(p.gives), words: (p, t) => say.landing(t.words(p.gives)), worth: (p, at, t) => LATE * t.worth(p.gives, at) }),
  giveBack: verb<None, Hands>({ run: (c) => c.giveBack(), can: (at, _p, t) => spare(at) && lastTaken(at.deck, t) !== undefined, words: (_p, t, came) => say.giveBack(nameOf(t, came)), worth: () => -TAKEN }),
  wreck: verb<{ readonly foes: readonly string[] }, Hands>({ run: (c, p) => c.wreck(p.foes), words: (p, t) => say.wreck(p.foes.map((id) => t.name(id))), worth: (p) => p.foes.length * WRECK }),
  off: verb<{ readonly id?: string }, Hands>({ run: (c, p) => c.off(p.id), can: (at, p) => (p.id === undefined ? at.people.length > 0 : at.people.includes(p.id)), words: (p, t, came) => say.off(p.id === undefined ? nameOf(t, came) : t.name(p.id)), worth: (p, at, t) => (-t.personWorth(p.id ?? (at.people[0] as string)) * (4 - at.act)) / 3 }),
  // What waits on those pages is weighed by whoever stands there.
  leads: verb<{ readonly to: readonly string[] }, Hands>({ run: (c, p) => c.leads(p.to), words: (p) => say.leads(p.to), worth: (p, at) => p.to.reduce((n, id) => n + at.page(id), 0) / p.to.length }),
  risk: verb<{ readonly to: string; readonly of: number }, Hands>({ run: (c, p) => c.risk(p.to, p.of), words: (p) => say.risk(p.to, p.of), worth: (p, at) => (at.page(p.to) - LEADS) / p.of }),
  twin: verb<None, Hands>({ run: (c) => c.twin(), words: () => say.twin(), worth: () => 10 }),
  home: verb<None, Hands>({ run: (c) => c.home(), can: (at) => at.deck.length > 1, words: () => say.home(), worth: () => HOME }),
  // `n`: how many to choose from; three, if nothing is said. Whoever may choose among three finds somebody better.
  parts: verb<{ readonly family: Exclude<Family, "start"> | null; readonly rarity: Shown | null; readonly n?: number }, Hands>({ run: (c, p) => c.parts(p.family, p.rarity, p.n ?? 3), words: (p) => say.parts(p.family, p.rarity, p.n ?? 3), worth: (p) => PARTS[p.rarity ?? "common"] }),
  person: verb<{ readonly n?: number }, Hands>({ run: (c, p) => c.person(p.n ?? 1), words: (p, _t, came, free) => say.person(p.n ?? 1, came, free), worth: (p, at) => ((PERSON * (4 - at.act)) / 3) * ((p.n ?? 1) > 1 ? 1.4 : 1) }),
  gain: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.gain(p.id), can: (at, p) => !at.people.includes(p.id), words: (p, t, _came, free) => say.gain(t.name(p.id), free), worth: (p, at, t) => t.personWorth(p.id) * (4 - at.act) / 3 }),
  // Worth what such a fight pays, less what it costs her.
  fight: verb<{ readonly rank: "fight" | "hard" }, Hands>({ run: (c, p) => c.fight(p.rank), words: (p) => say.fight(p.rank), worth: (p, at) => (p.rank === "hard" ? 50 : 18) - (p.rank === "hard" ? 24 : 10) * dear(at) ** 2 }),
  next: verb<{ readonly how: Begin }, Hands>({ run: (c, p) => c.next(p.how), words: (p, _, came) => say.next(p.how, came), worth: (p, at) => BEGIN[p.how] * (BEGIN[p.how] < 0 ? dear(at) : 1) }),
  know: verb<{ readonly what: Known }, Hands>({ run: (c, p) => c.know(p.what), idle: (at, p) => !at.knowable.includes(p.what), words: (p) => say.know(p.what), worth: (p, at) => (at.knowable.includes(p.what) ? KNOW[p.what] : 0) }),
  promise: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.promise(p.id), idle: (at, p) => !at.comes(p.id), words: (p) => say.promise(p.id), worth: (p, at) => (at.comes(p.id) ? MET * at.page(p.id) : 0) }),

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
