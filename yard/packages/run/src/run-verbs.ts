// The verbs of the run: what a rest, an event, an artifact or a card may do to the health, the purse and the deck. A
// fight gives them the same hands, so a card may say them too. A game has those it gives words for.

import type { PickWhy, Sold } from "./types.ts";
import { type Look, verb } from "./verbs.ts";

/** What a run verb acts with. `B`: the ways a fight can begin. */
export type Hands<B extends string = string> = {
  gold(n: number): void;
  /** Mends (more than 0) or hurts. */
  health(n: number): void;
  healthMax(n: number): void;
  /** Mends a share of the whole health. */
  mend(share: number): void;
  card(id: string, level: number): void;
  /** Takes every card with this id out of the deck. */
  lose(id: string): void;
  /** Asks the player for `n` cards of the deck. */
  pick(why: PickWhy, n: number, another?: true): void;
  /** Offers cards, one to take; of one rarity, or as after a fight. */
  draft(rarity: Sold | null): void;
  /** Offers an artifact this run has not shown. */
  artifact(): void;
  /** Gives one artifact by its id. */
  gain(id: string): void;
  fight(rank: "fight" | "hard"): void;
  /** Offers cards that were left behind, upgraded. */
  salvage(): void;
  next(how: B): void;
  /** That event comes first in the next act. */
  promise(id: string): void;
};

/** How each verb is said. */
export type RunWords<B extends string = string> = {
  gold(n: number): string;
  pay(n: number): string;
  heal(n: number): string;
  mend(percent: number): string;
  hurt(n: number): string;
  healthMax(n: number): string;
  card(name: string, n: number, up: boolean): string;
  lose(name: string): string;
  stays(name: string): string;
  salvage(): string;
  next(how: B): string;
  promise(id: string): string;
  remove(n: number): string;
  upgrade(n: number): string;
  copy(n: number): string;
  change(n: number): string;
  draft(rarity: Sold | null): string;
  artifact(): string;
  gain(name: string): string;
  fight(rank: "fight" | "hard"): string;
  offer(n: number): string;
  price(percent: number): string;
  rests(percent: number): string;
};

/** What things are worth, in points of health: the test players choose by it, and no rule but `leastMax`. What has no number here they take for nothing. */
export type Worths<B extends string = string> = {
  readonly gold?: number;
  readonly healthMax?: number;
  /** Nothing takes the most health there can be under this. */
  readonly leastMax?: number;
  /** A point of health is dearer the fewer are left: under this share, so many times. */
  readonly low?: { readonly under: number; readonly times: number };
  readonly artifact?: number;
  readonly draft?: Readonly<Record<Sold, number>>;
  readonly remove?: number;
  readonly upgrade?: number;
  readonly copy?: number;
  readonly change?: number;
  readonly promise?: number;
  /** What each beginning costs or gives. */
  readonly next?: Readonly<Record<B, number>>;
  /** What such a fight always pays, and what it costs. */
  readonly fight?: Readonly<Record<"fight" | "hard", { readonly pays: number; readonly costs: number }>>;
  /** What stands for a whole run: one more card on offer, and a price or a rest changed by its whole. */
  readonly offer?: number;
  readonly price?: number;
  readonly rests?: number;
};

const missing = (at: Look): number => at.healthMax - at.health;
/** The acts still to be played, this one counted. */
const acts = (at: Look): number => at.acts + 1 - at.act;

// The numbers are type aliases, not interfaces, so that content can hold them as plain JSON.
type N = { readonly n: number };
type By = { readonly by: number };
type None = Record<never, never>;

const all = <B extends string>(say: RunWords<B>, of: Worths<B>) => {
  type H = Hands<B>;
  const dear = (at: Look): number => (of.low && at.health < at.healthMax * of.low.under ? of.low.times : 1);
  const upgrade = of.upgrade ?? 0;
  return {
    gold: verb<N, H>({ run: (c, p) => c.gold(p.n), words: (p) => say.gold(p.n), worth: (p) => p.n * (of.gold ?? 0), makes: ["gold"], needs: () => [{ part: "gold" }] }),
    pay: verb<N, H>({ run: (c, p) => c.gold(-p.n), can: (at, p) => (at.gold ?? 0) >= p.n, words: (p) => say.pay(p.n), worth: (p) => -p.n * (of.gold ?? 0), needs: () => [{ part: "gold" }] }),
    heal: verb<N, H>({ run: (c, p) => c.health(p.n), can: (at) => missing(at) > 0, words: (p) => say.heal(p.n), comes: (p, at) => (missing(at) > 0 ? { ...p, n: Math.min(p.n, missing(at)) } : p), worth: (p, at) => Math.min(p.n, missing(at)) * dear(at) }),
    mend: verb<{ readonly share: number }, H>({
      run: (c, p) => c.mend(p.share),
      can: (at, p) => p.share > 0 && missing(at) > 0,
      words: (p) => say.mend(Math.round(p.share * 100)),
      worth: (p, at) => Math.min(p.share * at.healthMax, missing(at)) * dear(at),
    }),
    hurt: verb<N, H>({ run: (c, p) => c.health(-p.n), can: (at, p) => at.health > p.n, words: (p) => say.hurt(p.n), worth: (p, at) => -p.n * dear(at) }),
    healthMax: verb<N, H>({ run: (c, p) => c.healthMax(p.n), can: (at, p) => at.healthMax + p.n >= (of.leastMax ?? 1), words: (p) => say.healthMax(p.n), worth: (p) => p.n * (of.healthMax ?? 0) }),
    card: verb<{ readonly id: string; readonly n?: number; /** The level it comes at. */ readonly up?: number }, H>({
      run(c, p) {
        for (let i = 0; i < (p.n ?? 1); i++) c.card(p.id, p.up ?? 0);
      },
      words: (p, t) => say.card(t.name(p.id), p.n ?? 1, (p.up ?? 0) > 0),
      // A card is drawn many times in a run: a curse costs far more than one bad draw.
      worth: (p, at, t) => (p.n ?? 1) * t.cardWorth(p.id, p.up ?? 0, at) * acts(at),
      needs: (p) => [{ part: "cards", id: p.id }],
    }),
    lose: verb<{ readonly id: string }, H>({ run: (c, p) => c.lose(p.id), can: (at, p) => at.deck.some((c) => c.id === p.id), words: (p, t) => say.lose(t.name(p.id)), worth: (p, at, t) => -t.cardWorth(p.id, 0, at) * acts(at), needs: (p) => [{ part: "cards", id: p.id }] }),
    /** Says that a card could have gone, and does not. */
    stays: verb<{ readonly id: string }, H>({ run: () => undefined, words: (p, t) => say.stays(t.name(p.id)), worth: () => 0, needs: (p) => [{ part: "cards", id: p.id }] }),
    salvage: verb<None, H>({ run: (c) => c.salvage(), words: () => say.salvage(), worth: () => (of.draft?.uncommon ?? 0) + upgrade / 2, needs: () => [{ part: "offers" }] }),
    next: verb<{ readonly how: B }, H>({ run: (c, p) => c.next(p.how), words: (p) => say.next(p.how), worth: (p, at) => { const n = of.next?.[p.how] ?? 0; return n * (n < 0 ? dear(at) : 1); } }),
    promise: verb<{ readonly id: string }, H>({ run: (c, p) => c.promise(p.id), words: (p) => say.promise(p.id), worth: () => of.promise ?? 0, needs: (p) => [{ part: "events", id: p.id }] }),
    draft: verb<{ readonly rarity: Sold | null }, H>({ run: (c, p) => c.draft(p.rarity), words: (p) => say.draft(p.rarity), worth: (p) => of.draft?.[p.rarity ?? "common"] ?? 0, needs: () => [{ part: "offers" }] }),
    remove: verb<N, H>({ run: (c, p) => c.pick("remove", p.n), can: (at, p) => at.deck.length > p.n, words: (p) => say.remove(p.n), worth: (p) => p.n * (of.remove ?? 0), picks: true }),
    upgrade: verb<N, H>({ run: (c, p) => c.pick("upgrade", p.n), can: (at, _p, t) => at.deck.some((c) => t.more(c.id, c.level)), words: (p) => say.upgrade(p.n), worth: (p) => p.n * upgrade, picks: true }),
    copy: verb<N, H>({ run: (c, p) => c.pick("copy", p.n), words: (p) => say.copy(p.n), worth: (p) => p.n * (of.copy ?? 0), picks: true }),
    change: verb<N, H>({ run: (c, p) => c.pick("remove", p.n, true), can: (at) => at.deck.length > 1, words: (p) => say.change(p.n), worth: (p) => p.n * (of.change ?? 0), picks: true, needs: () => [{ part: "offers" }] }),
    artifact: verb<None, H>({ run: (c) => c.artifact(), words: () => say.artifact(), worth: (_p, at) => ((of.artifact ?? 0) * acts(at)) / at.acts, needs: () => [{ part: "artifacts" }] }),
    gain: verb<{ readonly id: string }, H>({ run: (c, p) => c.gain(p.id), can: (at, p) => !at.artifacts.includes(p.id), words: (p, t) => say.gain(t.name(p.id)), worth: (p, at, t) => t.artifactWorth(p.id, at), needs: (p) => [{ part: "artifacts", id: p.id }] }),
    fight: verb<{ readonly rank: "fight" | "hard" }, H>({ run: (c, p) => c.fight(p.rank), words: (p) => say.fight(p.rank), worth: (p, at) => { const f = of.fight?.[p.rank]; return f ? f.pays - f.costs * dear(at) ** 2 : 0; }, needs: (p) => [{ rank: p.rank }] }),

    // What stands as long as an artifact is held.
    offer: verb<N>({ rule: (r, p) => void (r.offer += p.n), words: (p) => say.offer(p.n), worth: (p) => p.n * (of.offer ?? 0) }),
    price: verb<By>({ rule: (r, p) => void (r.price *= 1 + p.by), words: (p) => say.price(Math.round(p.by * 100)), worth: (p) => -p.by * (of.price ?? 0) }),
    rests: verb<By>({ rule: (r, p) => void (r.rest *= 1 + p.by), words: (p) => say.rests(Math.round(p.by * 100)), worth: (p) => p.by * (of.rests ?? 0) }),
  };
};
export type RunVerbs<B extends string = string> = ReturnType<typeof all<B>>;

/** The run's verbs that a game has words for. */
export function runVerbs<B extends string = string, K extends keyof RunWords = keyof RunWords>(say: Pick<RunWords<B>, K>, of: Worths<B> = {}): Pick<RunVerbs<B>, K> {
  const verbs = all(say as unknown as RunWords<B>, of);
  return Object.fromEntries((Object.keys(say) as K[]).map((k) => [k, verbs[k]])) as unknown as Pick<RunVerbs<B>, K>;
}
