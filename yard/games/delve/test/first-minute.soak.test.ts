// The Fell's first minute on fork fell-turn's whole population (LN27 (1), LN30: a measure the pool must not lose): the
// Fell's seven fights x the bare starter and the Fell's four decks x 20 dev seeds, the reference player, through the
// fork's own runner. Slow (about 700 fights), so it runs with `pnpm game:soak`.

import { describe, expect, it } from "vitest";
import { FIRST_MINUTE, firstMinute } from "./helpers/first-minute.ts";

describe("the Fell's first minute, the whole population", () => {
  it(`order beats a random order in at least ${(FIRST_MINUTE.order * 100).toFixed(1)}% of the Fell's turns, and a budget turn could replace under ${(FIRST_MINUTE.budget * 100).toFixed(1)}%`, async () => {
    const m = await firstMinute({ seeds: 20 });
    expect(m.fights).toBe(700);
    expect(m.orderBeatsRandom).toBeGreaterThanOrEqual(FIRST_MINUTE.order);
    expect(m.budgetTurn).toBeLessThan(FIRST_MINUTE.budget);
  }, 300_000);
});
