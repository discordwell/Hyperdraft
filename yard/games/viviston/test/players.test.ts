// The players that measure the game: a number they give is worth nothing where they do not see what there is to do.

import { describe, expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import { NUMBERS } from "../content/numbers.ts";
import { start } from "../fight/engine.ts";
import { player, playOut, PLAYERS } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import { board, K, press } from "./board.ts";

const DECK = ["palm", "palm", "palm", "palm", "palm", "seam", "seam", "sling", "sling", "greatArm", "whip", "coatHooks", "hug"];
const against = (group: string, seed: number): State => {
  const g = GROUPS[group] as (typeof GROUPS)[string];
  return start(K, {
    seed, group, act: g.act, rank: g.rank, foes: g.foes, deck: DECK.map((id) => ({ uid: null, id, way: null })), people: [], places: Array.from({ length: NUMBERS.start.arms + g.act - 1 }, () => "plain"),
    blood: 70, max: 70, containers: 9, lights: 30, city: 0, hits: 1, begins: [], carry: {},
  });
};

describe("the quick player", () => {
  // 2026-12-22: it ended its turns against The Usual Channels, farmed the pigeon loft for wrecks, and never hauled in Proper Distance's cable.
  it.each(Object.keys(GROUPS))("fights %s to an end, and does something about it on the first turn", (group) => {
    for (const seed of [1, 2]) {
      const s = against(group, seed);
      expect(player(K, PLAYERS.QUICK, seed)(s)).not.toBe("end");
      expect(playOut(K, s, PLAYERS.QUICK, seed, 40).over).not.toBeNull();
    }
  });
  // 2026-12-22: no player ever let go of a hand that had acted, though for a dozen parts that is the attack.
  it("lets go where the letting go is the attack", () => {
    let s = press(board({ hand: ["whip"], foes: [{ hull: 3, pull: 9, acts: [{ t: "shot", rib: 2, n: 20 }] }] }), "grab:a0:f1");
    const next = player(K, PLAYERS.QUICK, 1);
    s = press(s, next(s));
    expect(s.foes).toEqual([]);
  });
});
