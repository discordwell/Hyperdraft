// LN464, LN477 (A4 r3, author-act-two, 2026-12-19; the owner: "we should offer cairns without drive home because cairns
// are often pretty good"): no road's cards wait on that road's scaler. Every card offer of the run is drawn from every
// common, uncommon and rare card by the run's seed and key alone (core run/rewards.ts `rollOffer`, run/fence.ts
// `rollFenceStock`), and Keld's bench lists its three standing kinds whatever the deck holds. So a deck without Drive
// Home is offered the Cairns, and a deck without any road's scaler is offered that road's cards, the same offers a deck
// holding it is. An offer that came to read the deck for a scaler fails here.
// 2026-12-23, as asked: in Act 1 alone a card that only reads Cairns or Cracks waits for one that brings them
// (mechanics/course/offers.ts `offersCard`), since a stranger met a Landslide before any Cairn. So the roads are read in Act 2.

import { describe, expect, it } from "vitest";
import type { CardId, RngKey, RunState } from "../../../../packages/core/src/index.ts";
import { cloneState, createCard, newRun, rewardCards, rollCardOffer, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BENCH } from "../../content/map.ts";
import { ROAD_POOL } from "../../content/pool/skeleton.ts";
import { kindId } from "../../mechanics/course/kinds.ts";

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

  it("every road's cards reach a deck without its scaler: each is a reward card, or a standing kind Keld's bench lists", () => {
    const rewards = new Set<string>(rewardCards(game).map((c) => c.id));
    const seen = new Set(offersOn(runOf()).rewards.flat());
    const bench = new Set<string>(BENCH);
    const unreached = ROADS.flatMap(([road, r]) => r.partners.filter((k) => !(rewards.has(kindId(k)) && seen.has(kindId(k))) && !bench.has(k)).map((k) => `${road}: ${k}`));
    expect(unreached).toEqual([]);
  });
});
