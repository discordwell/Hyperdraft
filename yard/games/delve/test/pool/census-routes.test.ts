// The dud census's route decks (players/census.ts; LN79, A3 r2 B7 and R7): each road's cards, added to the starter, make
// that road's best deck, and every card the census reads in a route is the pack's own.

import { describe, expect, it } from "vitest";
import { statedRoutesOf } from "../../../../packages/discover/src/census-read.ts";
import { game } from "../../content/index.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { BEST_DECKS } from "../../players/decks.ts";
import { censusRoutes } from "../../players/census.ts";

const tally = (xs: readonly string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const x of xs) out[x] = (out[x] ?? 0) + 1;
  return out;
};

describe("the census's route decks (LN79)", () => {
  it("states one route a road, read at the census's boundary", () => {
    const read = statedRoutesOf(censusRoutes, game.content.cards);
    expect(read.map((r) => r.id).sort()).toEqual(Object.keys(BEST_DECKS).sort());
  });

  it("each road's cards with the starter are the road's best deck, copies and all", () => {
    for (const r of censusRoutes) {
      const best = BEST_DECKS[r.id as keyof typeof BEST_DECKS].cards.filter((k) => k in KINDS).map((k) => kindId(k as keyof typeof KINDS) as string);
      const starterKept = STARTER.map((k) => kindId(k) as string);
      const built = tally([...starterKept, ...r.cards]);
      const want = tally(best);
      // The starter's cards the best deck removed at Tansy's door are the only difference.
      for (const [card, n] of Object.entries(want)) expect([r.id, card, built[card]! >= n]).toEqual([r.id, card, true]);
      for (const [card, n] of Object.entries(built)) if (!(card in want) || n > want[card]!) expect([r.id, card, starterKept.includes(card)]).toEqual([r.id, card, true]);
    }
  });

  it("Light the Room is read in the lamplight deck, where its lights are", () => {
    const lamplight = censusRoutes.find((r) => r.id === "lamplight")!;
    expect(lamplight.cards).toContain(kindId("lightroom"));
    expect(lamplight.cards.filter((c) => c === kindId("glowworm") || c === kindId("lamp") || c === kindId("moonstone") || c === kindId("niche")).length).toBeGreaterThanOrEqual(3);
  });
});
