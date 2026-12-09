// The Fell's first minute on fork fell-turn's whole population (LN27 (1), LN30: a measure the pool must not lose): the
// Fell's seven fights x the bare starter and the Fell's four decks x 20 dev seeds, the reference player, through the
// fork's own runner. Slow (about 700 fights), so it runs with `pnpm game:soak`.

import { describe, expect, it } from "vitest";
import { fightId } from "../content/fights.ts";
import { FIRST_MINUTE, carelessTor, fellRecords, firstMinute } from "./helpers/first-minute.ts";

describe("the Fell's first minute, the whole population", () => {
  it(`order beats a random order in at least ${(FIRST_MINUTE.order * 100).toFixed(1)}% of the Fell's turns, and a budget turn could replace under ${(FIRST_MINUTE.budget * 100).toFixed(1)}%`, async () => {
    const m = await firstMinute({ seeds: 20 });
    expect(m.fights).toBe(700);
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 300_000);

  // T5 r3 looker-rules R3: the Fell on Hard, as the owner plays it first, read 44.4% before T5 r3 sized it.
  it("on Hard, with Hard's Rubble in every deck, the same two lines hold", async () => {
    const m = await firstMinute({ seeds: 20, difficulty: "hard" });
    expect(m.fights).toBe(700);
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 300_000);
});

describe("the Fell's sizing (LN32 (1))", () => {
  // Regression: with every Fell deck the reference player won the first fight on turn 1 in 27 of 100 fights.
  it("no first fight is won on turn 1 by the reference player, with any of the Fell's decks, at Regular or Hard", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const recs = fellRecords({ fights: [fightId(1)], seeds: 20, difficulty });
      expect(recs).toHaveLength(100);
      expect(recs.filter((r) => r.won && r.turns.length === 1).map((r) => [difficulty, r.deck, r.seed])).toEqual([]);
    }
  }, 300_000);

  // Regression: a row laid in a careless order won the Great Tor in 98% of fights, as the reference player did in 100%.
  it("a careless row loses the Great Tor more often than not, at Regular and Hard, where the reference player wins it more often than not", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const careless = carelessTor({ seeds: 20, difficulty });
      const reference = fellRecords({ fights: [fightId(7)], seeds: 20, difficulty });
      const won = (rs: readonly { readonly won: boolean }[]) => rs.filter((r) => r.won).length / rs.length;
      expect([difficulty, won(careless) < 0.5]).toEqual([difficulty, true]);
      expect([difficulty, won(reference) > 0.5]).toEqual([difficulty, true]);
    }
  }, 300_000);
});
