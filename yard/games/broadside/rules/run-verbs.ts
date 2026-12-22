// The verbs of the run: what a dock, an event, an artifact or a card may do to the hull, the hold and the deck.
// A fight gives them the same hands, so a card may say them too.

import type { Begin, PickWhy, Sold } from "./types.ts";
import { type Look, verb } from "./verbs.ts";

/** What a run verb acts with. */
export type Hands = {
  gold(n: number): void;
  /** Mends (more than 0) or hurts. */
  hull(n: number): void;
  hullMax(n: number): void;
  /** Mends a share of the whole hull. */
  repair(share: number): void;
  card(id: string, level: number): void;
  /** Takes every card with this id out of the deck. */
  lose(id: string): void;
  /** Asks the player for `n` cards of the deck. */
  pick(why: PickWhy, n: number): void;
  /** Offers three cards, one to take; of one rarity, or as after a fight. */
  draft(rarity: Sold | null): void;
  /** Offers an artifact this run has not shown. */
  artifact(): void;
  /** Gives one artifact by its id. */
  gain(id: string): void;
  fight(rank: "fight" | "hard"): void;
  /** Offers three cards that were left behind, tuned up. */
  salvage(): void;
  next(how: Begin): void;
  /** That event comes first on the next road. */
  promise(id: string): void;
};

/** How each verb is said. */
export type RunWords = {
  gold(n: number): string;
  pay(n: number): string;
  heal(n: number): string;
  repair(percent: number): string;
  hurt(n: number): string;
  hullMax(n: number): string;
  card(name: string, n: number, up: boolean): string;
  lose(name: string): string;
  stays(name: string): string;
  salvage(): string;
  next(how: Begin): string;
  promise(id: string): string;
  remove(n: number): string;
  upgrade(n: number): string;
  copy(n: number): string;
  draft(rarity: Sold | null): string;
  artifact(): string;
  gain(name: string): string;
  fight(rank: "fight" | "hard"): string;
  offer(n: number): string;
  price(percent: number): string;
  repairs(percent: number): string;
};

/** What things are worth, in points of hull. */
const GOLD = 1 / 3;
const ARTIFACT = 45;
const DRAFT: Readonly<Record<Sold, number>> = { common: 8, uncommon: 16, rare: 32 };
const REMOVE = 20;
const UPGRADE = 18;
const COPY = 14;
/** What each beginning costs or gives, in points of hull: measured with `players/begins.ts`. */
const BEGIN: Readonly<Record<Begin, number>> = { tailed: -8, wrongWay: -5, cold: -7, noBrakes: -6, seen: -8, deaf: 10, late: 14 };
const PROMISE = 30;

const missing = (at: Look): number => at.hullMax - at.hull;
/** A point of hull is dearer the fewer are left. */
const dear = (at: Look): number => (at.hull < at.hullMax * 0.4 ? 1.6 : 1);
const cards = (at: Look, n: number): boolean => at.deck.length > n;

// The numbers are type aliases, not interfaces, so that content can hold them as plain JSON.
type N = { readonly n: number };
type By = { readonly by: number };

export const runVerbs = (say: RunWords) => ({
  gold: verb<N, Hands>({ run: (c, p) => c.gold(p.n), words: (p) => say.gold(p.n), worth: (p) => p.n * GOLD, makes: ["gold"] }),
  pay: verb<N, Hands>({ run: (c, p) => c.gold(-p.n), can: (at, p) => at.gold >= p.n, words: (p) => say.pay(p.n), worth: (p) => -p.n * GOLD }),
  heal: verb<N, Hands>({ run: (c, p) => c.hull(p.n), can: (at) => missing(at) > 0, words: (p) => say.heal(p.n), worth: (p, at) => Math.min(p.n, missing(at)) * dear(at) }),
  repair: verb<{ readonly share: number }, Hands>({
    run: (c, p) => c.repair(p.share),
    can: (at, p) => p.share > 0 && missing(at) > 0,
    words: (p) => say.repair(Math.round(p.share * 100)),
    worth: (p, at) => Math.min(p.share * at.hullMax, missing(at)) * dear(at),
  }),
  hurt: verb<N, Hands>({ run: (c, p) => c.hull(-p.n), can: (at, p) => at.hull > p.n, words: (p) => say.hurt(p.n), worth: (p, at) => -p.n * dear(at) }),
  hullMax: verb<N, Hands>({ run: (c, p) => c.hullMax(p.n), can: (at, p) => at.hullMax + p.n >= 20, words: (p) => say.hullMax(p.n), worth: (p) => p.n * 2.5 }),
  card: verb<{ readonly id: string; readonly n?: number; /** The level it comes at. */ readonly up?: number }, Hands>({
    run(c, p) {
      for (let i = 0; i < (p.n ?? 1); i++) c.card(p.id, p.up ?? 0);
    },
    words: (p, t) => say.card(t.name(p.id), p.n ?? 1, (p.up ?? 0) > 0),
    // A card is drawn many times in a run: a curse costs far more than one bad draw.
    worth: (p, at, t) => (p.n ?? 1) * t.cardWorth(p.id, p.up ?? 0, at) * (4 - at.act),
  }),
  lose: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.lose(p.id), can: (at, p) => at.deck.some((c) => c.id === p.id), words: (p, t) => say.lose(t.name(p.id)), worth: (p, at, t) => -t.cardWorth(p.id, 0, at) * (4 - at.act) }),
  /** Says that a card could have gone, and does not. */
  stays: verb<{ readonly id: string }, Hands>({ run: () => undefined, words: (p, t) => say.stays(t.name(p.id)), worth: () => 0 }),
  salvage: verb<Record<never, never>, Hands>({ run: (c) => c.salvage(), words: () => say.salvage(), worth: () => DRAFT.uncommon + UPGRADE / 2 }),
  next: verb<{ readonly how: Begin }, Hands>({ run: (c, p) => c.next(p.how), words: (p) => say.next(p.how), worth: (p, at) => BEGIN[p.how] * (BEGIN[p.how] < 0 ? dear(at) : 1) }),
  promise: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.promise(p.id), words: (p) => say.promise(p.id), worth: () => PROMISE }),
  draft: verb<{ readonly rarity: Sold | null }, Hands>({ run: (c, p) => c.draft(p.rarity), words: (p) => say.draft(p.rarity), worth: (p) => DRAFT[p.rarity ?? "common"] }),
  remove: verb<N, Hands>({ run: (c, p) => c.pick("remove", p.n), can: (at, p) => cards(at, p.n), words: (p) => say.remove(p.n), worth: (p) => p.n * REMOVE, picks: true }),
  upgrade: verb<N, Hands>({ run: (c, p) => c.pick("upgrade", p.n), can: (at, _p, t) => at.deck.some((c) => t.more(c.id, c.level)), words: (p) => say.upgrade(p.n), worth: (p) => p.n * UPGRADE, picks: true }),
  copy: verb<N, Hands>({ run: (c, p) => c.pick("copy", p.n), words: (p) => say.copy(p.n), worth: (p) => p.n * COPY, picks: true }),
  artifact: verb<Record<never, never>, Hands>({ run: (c) => c.artifact(), words: () => say.artifact(), worth: (_p, at) => (ARTIFACT * (4 - at.act)) / 3 }),
  gain: verb<{ readonly id: string }, Hands>({ run: (c, p) => c.gain(p.id), can: (at, p) => !at.artifacts.includes(p.id), words: (p, t) => say.gain(t.name(p.id)), worth: (p, at, t) => t.artifactWorth(p.id, at) }),
  // Worth what such a fight always pays, less what it costs the hull.
  fight: verb<{ readonly rank: "fight" | "hard" }, Hands>({
    run: (c, p) => c.fight(p.rank),
    words: (p) => say.fight(p.rank),
    worth: (p, at) => (p.rank === "hard" ? 50 : 14) - (p.rank === "hard" ? 24 : 9) * dear(at) ** 2,
  }),

  // What stands as long as an artifact is held.
  offer: verb<N>({ rule: (r, p) => void (r.offer += p.n), words: (p) => say.offer(p.n), worth: (p) => p.n * 22 }),
  price: verb<By>({ rule: (r, p) => void (r.price *= 1 + p.by), words: (p) => say.price(Math.round(p.by * 100)), worth: (p) => -p.by * 180 }),
  repairs: verb<By>({ rule: (r, p) => void (r.repair *= 1 + p.by), words: (p) => say.repairs(Math.round(p.by * 100)), worth: (p) => p.by * 60 }),
});
