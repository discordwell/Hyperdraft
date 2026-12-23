// LN464, LN477 (A4 r3, author-act-two, 2026-12-19; the owner: "we should offer cairns without drive home because cairns
// are often pretty good"): no road's cards wait on that road's scaler. Every card offer of the run is drawn from every
// common, uncommon and rare card by the run's seed and key alone (core run/rewards.ts `rollOffer`, run/fence.ts
// `rollFenceStock`), and Keld's bench lists its three standing kinds whatever the deck holds. So a deck without Drive
// Home is offered the Cairns, and a deck without any road's scaler is offered that road's cards, the same offers a deck
// holding it is. An offer that came to read the deck for a scaler fails here.
// 2026-12-23, as asked: in Act 1 alone a card that does nothing without a Cairn, a wall, a light or Cracks waits for one
// (mechanics/course/offers.ts `offersCard`), since a stranger met a Landslide before any Cairn. So the roads are read in Act 2.

import { describe, expect, it } from "vitest";
import type { CardId, RngKey, RunState } from "../../../../packages/core/src/index.ts";
import { cloneState, createCard, newRun, rewardCards, rollCardOffer, rollFenceStock, seed, starterTier } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BENCH } from "../../content/map.ts";
import { ROAD_POOL } from "../../content/pool/skeleton.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { onlyReads, varietyOf } from "../../mechanics/course/ops/counts.ts";
import type { CourseCardData } from "../../mechanics/types.ts";

const ROLLS = 600;
const TIERS = ["normal", "elite", "boss"] as const;

/** A fresh Hard run on one seed, in the act given; `scaler` is put in its deck when given. */
function runOf(scaler?: CardId, act: 1 | 2 = 2): RunState {
  const run = cloneState(newRun(game, { seed: seed(464), difficulty: "hard" })).run;
  run.act = act;
  if (scaler !== undefined) createCard(run, scaler, 0, "run", "start");
  return run;
}

/** Every card reward roll and Trader stock over `ROLLS`, in order, on `run`. */
function offersOn(run: RunState): { readonly rewards: readonly string[][]; readonly trader: readonly string[][] } {
  const rewards: string[][] = [];
  const trader: string[][] = [];
  for (let i = 0; i < ROLLS; i++) {
    rewards.push(rollCardOffer(game, run, `offer/untied-${i}` as RngKey, TIERS[i % TIERS.length]!).map((o) => o.card));
    run.fenceVisits = i;
    trader.push(rollFenceStock(game, run).cards.map((c) => c.offer.card));
  }
  return { rewards, trader };
}

const ROADS = Object.entries(ROAD_POOL);

describe("LN464: no road's cards wait on its scaler being in the deck", () => {
  it("the starter holds no road's scaler, so the run's first offers are made to decks without one", () => {
    const deck = new Set<string>(Object.values(runOf().deck).map((c) => c.card));
    expect(ROADS.filter(([, r]) => deck.has(kindId(r.scaler))).map(([road]) => road)).toEqual([]);
  });

  it.each(ROADS)("the %s road: a deck holding its scaler is offered exactly what a deck without it is, reward by reward and stock by stock", (_road, r) => {
    const without = offersOn(runOf());
    const withIt = offersOn(runOf(kindId(r.scaler)));
    expect(withIt).toEqual(without);
    // Not an empty match: the offers are cards, and they change from roll to roll.
    expect(without.rewards.every((o) => o.length > 0)).toBe(true);
    expect(new Set(without.rewards.map((o) => o.join())).size).toBeGreaterThan(ROLLS / 2);
  });

  it("a deck without Drive Home is offered the Cairn and every card that counts as one, and Keld's bench lists the Cairn", () => {
    const seen = new Set(offersOn(runOf()).rewards.flat());
    expect(ROAD_POOL.cairn.partners.filter((k) => !seen.has(kindId(k)))).toEqual([]);
    expect(BENCH).toContain("cairn");
  });

  it("every road's cards reach a deck without its scaler: each is a reward card, or a standing kind Keld's bench lists", () => {
    const rewards = new Set<string>(rewardCards(game).map((c) => c.id));
    const seen = new Set(offersOn(runOf()).rewards.flat());
    const bench = new Set<string>(BENCH);
    const unreached = ROADS.flatMap(([road, r]) => r.partners.filter((k) => !(rewards.has(kindId(k)) && seen.has(kindId(k))) && !bench.has(k)).map((k) => `${road}: ${k}`));
    expect(unreached).toEqual([]);
  });
});

describe("in Act 1 a card that does nothing without a Cairn, a wall, a light or Cracks waits for one", () => {
  const dataOf = (id: string): CourseCardData => cardData(game, id)!;
  const own = starterTier(game);
  const readers = rewardCards(game).flatMap((c) => { const kind = onlyReads(dataOf(c.id), own); return kind === null ? [] : [{ id: c.id as string, kind }]; });
  const brings = (id: string, kind: string): boolean => (varietyOf(dataOf(id)) as readonly string[]).includes(kind) && !readers.some((r) => r.id === id && r.kind === kind);
  /** The readers in these rewards with nothing in the deck, or before them in the reward, that brings their kind. */
  const early = (run: RunState, rewards: readonly (readonly string[])[]): string[] => {
    const deck = Object.values(run.deck).map((c) => c.card as string);
    return rewards.flatMap((three) => three.filter((id, i) => { const r = readers.find((x) => x.id === id); return r !== undefined && ![...deck, ...three.slice(0, i)].some((x) => brings(x, r.kind)); }));
  };
  const LANDSLIDE = kindId("landslide") as string;
  const times = (rewards: readonly (readonly string[])[], id: string): number => rewards.filter((three) => three.includes(id)).length;

  it("the cards that wait are those of no use alone: Landslide and Capstone for a Cairn, Shatter and Brittle Ground for Cracks", () => {
    const named = (kind: string): string[] => readers.filter((r) => r.kind === kind).map((r) => game.content.cards[r.id as CardId]!.name).sort();
    expect(named("cairn")).toEqual(["Capstone", "Landslide"]);
    expect(named("cracks")).toEqual(["Brittle Ground", "Shatter"]);
    // What still does something alone is offered to anybody.
    for (const free of (["drive", "behindstones", "topple", "holdsplit"] as const).map((k) => kindId(k))) expect(onlyReads(dataOf(free), own), free).toBeNull();
  });

  it("no reward and no stall shows one to a deck without its kind, but for one beside a card that brings it; with a Cairn in the deck Landslide comes", () => {
    const run = runOf(undefined, 1);
    const { rewards, trader } = offersOn(run);
    expect(early(run, rewards)).toEqual([]);
    expect(early(run, trader)).toEqual([]);
    // Beside a Cairn it may stand, but it is no partner a player can count on.
    const beside = times(rewards, LANDSLIDE);
    expect(beside).toBeGreaterThan(0);
    const held = runOf(kindId("cairn") as CardId, 1);
    expect(times(offersOn(held).rewards, LANDSLIDE)).toBeGreaterThan(beside);
  });

  it("from Act 2 on every card is offered to every deck", () => {
    const run = runOf();
    expect(early(run, offersOn(run).rewards)).not.toEqual([]);
  });
});
