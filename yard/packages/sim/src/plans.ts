// PLANS: decks somebody has worked out beforehand. A plan is a few cards that belong together, with how many of each; which
// start cards go out for them; and which are made better first. bin/find-plans.ts finds the ones that win, by playing whole
// runs with each forced on them, and keeps the best in players/plans/GAME.json; plan-draft.ts builds a run's deck by them.
//
// A kit file (kit.ts).

import type { Game } from "@yard/core";

export type Plan = {
  readonly name: string;
  /** How many of each card the deck is to hold, by the card's id; the card that matters most first. Three: as many as come. */
  readonly cards: Readonly<Record<string, number>>;
  /** Relics taken and bought before anything else, wherever they lie. */
  readonly relics?: readonly string[];
  /** Start cards that are put out where one may go, the first named first. */
  readonly out: readonly string[];
  /** Cards made better before any other, the first named first. */
  readonly better: readonly string[];
  /**
   * Who chooses where none of its cards lies there: the player under it by its own choice, or trial fights (trial-draft.ts).
   * Without it the others are passed. Which is right hangs on the game: over 42 runs of Pelagic with the others passed not
   * one was won, where the player's own choice wins one in three; on Santa Claude passing them costs nothing (2026-12-26).
   */
  readonly others?: "own" | "trials" | undefined;
};

/** What the runs with a plan forced on them came to. `acts`: acts come through on the mean, a win counted once more (`cameTo`). */
export type Proven = Plan & { readonly build: string; readonly player: string; readonly runs: number; readonly won: number; readonly acts: number };

/** Where a game's plans lie, from the yard folder. */
export const PLANS_DIR = "packages/sim/players/plans";

export type Plans = { readonly v: 1; readonly game: string; readonly plans: readonly Proven[] };

/** `game`: whose plans they have to be. */
export function readPlans(text: string, game?: string): Plans {
  const its = JSON.parse(text) as Plans;
  if (its.v !== 1 || !Array.isArray(its.plans) || its.plans.length === 0) throw new Error("it holds no plans");
  if (game !== undefined && its.game !== game) throw new Error(`its plans are ${its.game}'s, and the game is ${game}`);
  return its;
}

/** The plan without the cards this build does not have; null where that leaves fewer than two of its cards. A plan may have none from the first: the start deck, made thin. */
export function onBuild<P extends Plan>(p: P, game: Game): P | null {
  const has = (id: string): boolean => Object.hasOwn(game.content.cards, id);
  const cards = Object.fromEntries(Object.entries(p.cards).filter(([id]) => has(id)));
  const left = Object.keys(cards).length;
  return left < Math.min(2, Object.keys(p.cards).length) ? null : { ...p, cards, ...(p.relics === undefined ? {} : { relics: p.relics.filter((id) => Object.hasOwn(game.content.relics, id)) }), out: p.out.filter(has), better: p.better.filter(has) };
}

/** A plan forced on a player, in the words of `--turned` (turned.ts): its relics and its cards wherever they lie until the deck holds them, no others unless the plan says so (`others`), the cards to make better and to put out wherever that is open. */
export function forcing(p: Plan): string {
  const often = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : "always");
  const its = Object.entries(p.cards);
  return [
    ...(p.relics ?? []).flatMap((id) => [`always take relic:${id}`, `always buy relic:${id}`]),
    ...["take", "buy"].flatMap((how) => its.map(([id, n]) => `${often(n)} ${how} card:${id}`)),
    ...p.better.map((id) => `always better card:${id}`),
    ...p.out.map((id) => `always remove card:${id}`),
    ...(p.others !== undefined ? [] : ["never take card:", "never buy card:"]),
  ].join("; ");
}

/**
 * How far a run came: the act it was lost in, and for one that won an act more than there are, and one for the win. Over
 * 288 forced decks and players of 58 builds that win at most one run in three, six runs of an arm by this measure foretold
 * the share won on its other starts at r 0.55, by wins alone 0.52, by fights won 0.45; health added nothing (2026-12-25).
 */
export function cameTo(r: { readonly result: string; readonly act: number; readonly fights: readonly { readonly act: number }[] }): number {
  return r.result === "won" ? Math.max(1, ...r.fights.map((f) => f.act)) + 2 : r.act;
}

/** How much of two plans is the same cards: 0 to 1. */
export function alike(a: Plan, b: Plan): number {
  const ids = new Set([...Object.keys(a.cards), ...Object.keys(b.cards)]);
  let both = 0, all = 0;
  for (const id of ids) {
    both += Math.min(a.cards[id] ?? 0, b.cards[id] ?? 0);
    all += Math.max(a.cards[id] ?? 0, b.cards[id] ?? 0);
  }
  return all === 0 ? 1 : both / all;
}
