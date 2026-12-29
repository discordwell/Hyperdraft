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

describe("a boss, and what else has turns of its own", () => {
  it("strikes on Hard a tenth harder, and from turn 3 on as the turn after would", () => {
    // The row says 5 4, then 10 5, 13 6 3 and 16 6 4; he grows 1 on turn 1. In Act 1 Regular takes 1 off each.
    expect(turnsOf(new Water({ hunt: "boss-1" }))).toEqual([[5, 4], [10, 5], [13, 6, 3]]);
    expect(turnsOf(new Water({ hunt: "boss-1", hard: true }))).toEqual([[7, 5], [15, 8, 4], [19, 8, 5]]);
  });

  it("strikes on Regular as the row says, and that turn sooner too, from Act 2's on", () => {
    // The row says 8 5, then 14 6 4, 9 11 5 and 15 7 5; she grows 1 on turn 1.
    expect(turnsOf(new Water({ hunt: "boss-2" }))).toEqual([[9, 6], [10, 12, 6], [16, 8, 6]]);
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
    const began = (hunt: "boss-1" | "boss-2", hard: boolean): number[][] => {
      const w = new Water({ hunt, ...(hard ? { hard } : {}) });
      delete w.s.flags[HARDER];
      w.es.enc.enemies[0]!.intent = { action: "turn_2" as never, hesitate: false };
      return turnsOf(w);
    };
    expect(began("boss-1", true)).toEqual([[6, 5], [11, 6], [14, 7, 4]]);
    expect(began("boss-2", false)).toEqual([[8, 5], [14, 6, 4], [9, 11, 5]]);
  });
});
