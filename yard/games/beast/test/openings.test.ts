// The design's rule for a fight's first turn (2026-12-22): a blow no play could have stopped does not come on turn one.
// Under the best play an ordinary room costs nothing there, and a Hard fight 5 at most, in nine openings of ten
// (players/openings.ts, which prints every room's numbers). It is read on Hard, whose blows are never the softer.

import { describe, expect, it } from "vitest";
import { MAY_COST, NINE_OF_TEN, ROOMS, leastLoss, openingOf } from "../players/openings.ts";
import { game } from "../content/index.ts";

const OPENINGS = 10;
/** States of a turn searched. A room fails here on a loss the search did not get past, so it is given enough to find most of what a turn holds. */
const NODES = 250;

/** Whether the room loses more than it may in more than one of the openings, looked at no further than the answer. */
function breaks(key: string): boolean {
  const p = ROOMS.find((x) => x.key === key)!;
  const most = Math.round(OPENINGS * (1 - NINE_OF_TEN));
  for (let nth = 0, over = 0; nth < OPENINGS; nth++) {
    if (leastLoss(game, openingOf(game, p, nth, "hard"), NODES, "chosen", MAY_COST(p)).loss > MAY_COST(p) && ++over > most) return true;
  }
  return false;
}

describe("turn one of Act 1's rooms", () => {
  const rooms = ROOMS.filter((p) => p.act === 1).map((p) => p.key);

  it.each(rooms)("%s takes no health that a play could not have saved", (key) => {
    expect(breaks(key)).toBe(false);
  });
});

// Regression (the players' runs, 2026-12-22): both guards of Act 2's last guard post shot on turn one, for 14. A third of
// the real decks had no play that lost less than 7 there, and seven runs that came in with 15 health or less ended in it.
describe("turn one of the Control Room", () => {
  it("leaves a play that loses no more than one Duck stops, a held door's price counted", () => {
    const p = ROOMS.find((x) => x.key === "a2_late")!;
    const least = Array.from({ length: OPENINGS }, (_, nth) => leastLoss(game, openingOf(game, p, nth, "hard"), NODES, "counted", 5).loss);
    expect(least.filter((x) => x > 5)).toEqual([]);
  });
});
