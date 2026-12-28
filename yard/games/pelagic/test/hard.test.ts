import { describe, expect, it } from "vitest";
import { strikesOn } from "../mechanics/fall/block.ts";
import { HARDER } from "../mechanics/fall/foes.ts";
import { Water } from "./helpers/water.ts";

/** What the boss's own strikes come for on turns 2 to 4, with nobody in the way. */
function turnsOf(w: Water): number[][] {
  return [2, 3, 4].map((turn) => {
    while (w.es.enc.turn < turn) w.end();
    return strikesOn(w.es, w.s, []).flatMap((x) => (typeof x.ref === "string" ? [x.amount] : []));
  });
}

describe("a boss on Hard, and what else has more there", () => {
  it("strikes a tenth harder, and from turn 3 on as the turn after would", () => {
    // The row says 5 4, then 10 5, 13 6 3 and 16 6 4; he grows 1 on turn 1.
    expect(turnsOf(new Water({ hunt: "boss-1" }))).toEqual([[5, 4], [10, 5], [13, 6, 3]]);
    expect(turnsOf(new Water({ hunt: "boss-1", hard: true }))).toEqual([[7, 5], [15, 8, 4], [19, 8, 5]]);
  });

  it("is a plain hunt of Act 3 too, and one of them still eats, where there is food", () => {
    const shows = (food: number): string => {
      const w = new Water({ hunt: "a3-first-slime", hard: true });
      while (w.es.enc.turn < 2) w.end();
      w.s.fall = food;
      w.end();
      return String(w.es.enc.enemies[0]!.intent!.action);
    };
    expect([shows(9), shows(0)]).toEqual(["hard_turn_3", "hard_turn_3_dry"]);
  });

  it("goes on as he began in a fight begun before he had more there (2026-12-28: \"Runs under way keep the foes they have begun\")", () => {
    const w = new Water({ hunt: "boss-1", hard: true });
    delete w.s.flags[HARDER];
    w.es.enc.enemies[0]!.intent = { action: "turn_2" as never, hesitate: false };
    expect(turnsOf(w)).toEqual([[6, 5], [11, 6], [14, 7, 4]]);
  });
});
