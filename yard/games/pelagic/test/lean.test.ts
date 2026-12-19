// The lean (T4 unit fall-run, promise 21's first two parts): every offer of cards leans to the deck's colours by the
// tuning's weights and never to nothing, and the shop names a colour the deck lacks. The third part (an Unknown gives a
// card only for a card given up or at the cleaners' price) is gang.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardId, Game, RunState } from "../../../packages/core/src/index.ts";
import { cardId, drawWeighted, rewardCards, rngKeys, rollCardOffer } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { deckColours, leanWeight, shopMissing, shopWeight } from "../mechanics/fall/lean.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import type { FallTuning, PelagicTuning } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { HUNT, deal, failsItsCheck, game, withFallModule } from "./helpers/fixture.ts";

/** A run whose deck is these cards by key (the fight it opens is not read). */
const runOf = (g: Game, keys: readonly string[]): RunState => deal(g, HUNT.alone, keys).run;

const GLOW_DRIFT = ["source-glow", "source-glow", "source-drift", "rockfish", "nip"];

/** One reward card of each rank against a Glow and Drift deck: all its colours held, some held, none held. */
const ALL_HELD = cardId("lanternfish");
const SOME_HELD = cardId("scale_worm");
const NONE_HELD = cardId("scaly_snail");
const COLOURLESS = cardId("feel_around");

/** `g` with the fall's tuning changed. */
function withLean(g: Game, lean: FallTuning["lean"]): Game {
  const t = g.content.tuning as PelagicTuning;
  const tuning: PelagicTuning = { ...t, mech: { ...t.mech, [FALL]: { ...fallTuning(g), lean } } };
  return { ...g, content: { ...g.content, tuning } };
}

/** `g` whose reward pool is these cards alone (every other card keeps its place in the content, the starter's too). */
function withPool(g: Game, pool: readonly CardId[]): Game {
  const cards = Object.fromEntries(Object.entries(g.content.cards).filter(([, c]) => c.type === "junk" || c.rarity === "starter" || pool.includes(c.id)));
  return { ...g, content: { ...g.content, cards: cards as Game["content"]["cards"] } };
}

/** How often each card is drawn over `n` keyed draws, as a share of `n`. */
function shares(n: number, draw: (i: number) => CardId): Map<CardId, number> {
  const out = new Map<CardId, number>();
  for (let i = 0; i < n; i++) {
    const c = draw(i);
    out.set(c, (out.get(c) ?? 0) + 1);
  }
  for (const [c, k] of out) out.set(c, k / n);
  return out;
}

/** Each share within 3 points of its weight's part of the whole (4000 draws: three standard errors are under 2.4 points). */
function expectShares(got: Map<CardId, number>, weights: readonly (readonly [CardId, number])[]): void {
  const total = weights.reduce((a, [, w]) => a + w, 0);
  for (const [c, w] of weights) expect(Math.abs((got.get(c) ?? 0) - w / total), `${c}'s share`).toBeLessThan(0.03);
}

const DRAWS = 4000;

/**
 * Promise 21's never-to-nothing check, for any game: every reward card weighs at least 1 against every deck's colours,
 * in the reward roll and on the shop's shelf.
 */
function neverToNothing(g: Game): void {
  const decks = [["rockfish"], ["source-glow"], ["source-drift"], ["source-heat"], GLOW_DRIFT, ["source-glow", "source-drift", "source-heat"]];
  for (const keys of decks) {
    const run = runOf(g, keys);
    for (const c of rewardCards(g)) {
      expect(leanWeight(g, run, c.id), `${c.id} in a reward for ${keys.join(" ")}`).toBeGreaterThanOrEqual(1);
      expect(shopWeight(g, run, c.id), `${c.id} on the shelf for ${keys.join(" ")}`).toBeGreaterThanOrEqual(1);
    }
  }
}

describe("the lean", () => {
  it("promise 21: a card reward leans to the deck's colours by the stated 3, 2 and 1, and a card of weight 1 appears", () => {
    const g = withFallModule(withPool(game, [ALL_HELD, SOME_HELD, NONE_HELD]), { offerWeight: leanWeight });
    const run = runOf(g, GLOW_DRIFT);
    expect(fallTuning(g).lean.reward).toEqual([3, 2, 1]);
    // The reward roll's first card, through core's roll with the fall's weight: three commons, so every slot draws from all three.
    const got = shares(DRAWS, (i) => rollCardOffer(g, { ...run }, rngKeys.prize(1, `lean${i}`, "card"), "normal")[0]!.card);
    expectShares(got, [
      [ALL_HELD, 3],
      [SOME_HELD, 2],
      [NONE_HELD, 1],
    ]);
    expect(got.get(NONE_HELD) ?? 0).toBeGreaterThan(0);
  });

  it("promise 21: a colourless card leans as one whose colours are partly held", () => {
    const run = runOf(game, GLOW_DRIFT);
    expect(leanWeight(game, run, COLOURLESS)).toBe(leanWeight(game, run, SOME_HELD));
    expect(leanWeight(game, run, cardId("glass_shrimp"))).toBe(leanWeight(game, run, ALL_HELD));
  });

  it("promise 21: the shop's shelf leans by the stated 2, 2 and 1", () => {
    const run = runOf(game, GLOW_DRIFT);
    expect(fallTuning(game).lean.shop).toEqual([2, 2, 1]);
    const pool = [ALL_HELD, SOME_HELD, NONE_HELD];
    const got = shares(DRAWS, (i) => drawWeighted(run.seed, rngKeys.prize(1, `shelf${i}`, "card"), 0, pool, (c) => c, (c) => shopWeight(game, run, c))!);
    expectShares(got, [
      [ALL_HELD, 2],
      [SOME_HELD, 2],
      [NONE_HELD, 1],
    ]);
  });

  it("promise 21: every card offered weighs at least 1 against every deck", () => {
    neverToNothing(game);
  });

  it("break: a lean weight of 0, caught by promise 21's never-to-nothing check", () => {
    failsItsCheck(() => neverToNothing(withLean(game, { reward: [3, 2, 0], shop: [2, 2, 1], missing: true })));
    failsItsCheck(() => neverToNothing(withLean(game, { reward: [3, 2, 1], shop: [2, 2, 0], missing: true })));
  });

  it("the weights are the tuning's: F8's weights-421 arm and F12's reward-lean arm change them", () => {
    const run = runOf(game, GLOW_DRIFT);
    const f8 = withLean(game, { ...fallTuning(game).lean, reward: [4, 2, 1] });
    expect([ALL_HELD, SOME_HELD, NONE_HELD].map((c) => leanWeight(f8, run, c))).toEqual([4, 2, 1]);
    const f12 = withLean(game, { ...fallTuning(game).lean, shop: [3, 2, 1], missing: false });
    expect([ALL_HELD, SOME_HELD, NONE_HELD].map((c) => shopWeight(f12, run, c))).toEqual([3, 2, 1]);
    expect(shopMissing(f12, run)).toBeNull();
  });

  it("promise 21: the shop names the colour the deck lacks, and none when it lacks none", () => {
    expect(shopMissing(game, runOf(game, GLOW_DRIFT))).toBe("heat");
    expect(shopMissing(game, runOf(game, ["source-heat", "source-glow"]))).toBe("drift");
    expect(shopMissing(game, runOf(game, ["source-glow", "source-drift", "source-heat"]))).toBeNull();
    expect(shopMissing(withLean(game, { reward: [3, 2, 1], shop: [2, 2, 1], missing: false }), runOf(game, GLOW_DRIFT))).toBeNull();
  });

  it("the deck's colours are its sources', and a basic source is out of every offer by its rarity, not by a weight", () => {
    const run = runOf(game, GLOW_DRIFT);
    expect([...deckColours(game, run)].sort()).toEqual(["drift", "glow"]);
    expect(rewardCards(game).some((c) => c.id === cardId(idOf("source-glow")))).toBe(false);
    expect(leanWeight(game, run, cardId(idOf("source-glow")))).toBe(3);
    expect(leanWeight(game, run, cardId(idOf("source-heat")))).toBe(1);
  });
});
