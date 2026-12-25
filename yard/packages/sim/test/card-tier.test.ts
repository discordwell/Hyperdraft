// Regression (yard/notes/delve-why/WHY.md ask 11): `sim:runs --card` gives the run its whole starting deck, and a
// deck given whole named no tier, so every card started at tier 0: the second game's stone starter played at wood in
// every --card arm. A card named with no tier starts where a found card does, the game's starter tier (core
// initialRun), so an arm that adds a card plays the starter the game deals.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { caseId, newRun, seed } from "@yard/core";
import { encounterState, makeBot, newStats, playMeasuredRun } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

const STRIKE = "scaffold_strike";
const slate: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1, topTier: 3 } } };
const junk = (g: Game, card: string) => g.content.cards[card as never]?.type === "junk";

/** The tiers of the run's first state's cards, junk apart: the run's first hand is dealt from these. */
function firstTiers(game: Game, cards: readonly string[], difficulty: "regular" | "hard"): { readonly cards: number[]; readonly junk: number[] } {
  let first: GameState | null = null;
  const bot = makeBot(game, { bot: "greedy" });
  playMeasuredRun(game, 5, bot, newStats(), {
    difficulty,
    cap: 3,
    tier0: "off",
    cards,
    onStep: (s) => {
      first ??= s.before;
    },
  });
  const deck = Object.values(first!.run.deck);
  return { cards: deck.filter((c) => !junk(game, c.card)).map((c) => c.tier), junk: deck.filter((c) => junk(game, c.card)).map((c) => c.tier) };
}

describe("a --card arm plays the starter at the game's own tier", () => {
  // Stays: Delve!: every --card arm played the starter a tier too low, 11 December 2026.
  it("the starter and the card added start at the starter's tier, as in a run with no card added", () => {
    const plain = firstTiers(slate, [], "hard");
    const added = firstTiers(slate, [STRIKE], "hard");
    expect(new Set(plain.cards)).toEqual(new Set([1]));
    expect(new Set(added.cards)).toEqual(new Set([1]));
    // Hard's junk is as the game deals it in both.
    expect(added.junk).toEqual(plain.junk);
  });

  it("the first hand of a --card run shows the starter at tier 1", () => {
    const s = encounterState(slate, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: slate.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    const hand = s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!).filter((c) => !junk(slate, c.card));
    expect(hand.length).toBeGreaterThan(0);
    expect(new Set(hand.map((c) => c.tier))).toEqual(new Set([1]));
  });

  it("a card named upgraded starts a tier above none, never below the starter's; a tier named is kept", () => {
    const run = (deck: { card: string; upgraded: boolean; tier?: number }[], g: Game) => Object.values(newRun(g, { seed: seed(3), difficulty: "regular", deck: deck as never }).run.deck).map((c) => c.tier);
    expect(run([{ card: STRIKE, upgraded: false }, { card: STRIKE, upgraded: true }, { card: STRIKE, upgraded: false, tier: 0 }], slate)).toEqual([1, 1, 0]);
    // The first game's starter tier is 0: a card named with no tier is as it was, 0, or 1 upgraded.
    expect(run([{ card: STRIKE, upgraded: false }, { card: STRIKE, upgraded: true }], fixture)).toEqual([0, 1]);
  });
});
