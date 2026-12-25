// Red Right Hand (mechanics/cage/foes/security.ts): four cards in his hand, the rest in the net.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf } from "../helpers/foe-fight.ts";

const handOf = (f: FoeFight): number[] => read(f.s, f.game).enc.piles.hand.map((h) => h.uid as number);
const netOf = (f: FoeFight, i = 0): readonly number[] => lineOf(f, i).foe?.holds ?? [];

describe("Red Right Hand", () => {

  // Regression (test/foes/no-lock.test.ts, 2026-12-24): a net kept one more card each turn, so in the end the same four came round for good.
  it("a full net of four drops the card longest in it onto his discard pile as it takes another", () => {
    let f = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    for (const n of [2, 3, 4]) {
      f = asShown(f).after;
      expect(netOf(f)).toHaveLength(n);
    }
    const [first, ...rest] = netOf(f);
    const next = asShown(f);
    expect([netOf(next.after).slice(0, 3), netOf(next.after).length, handOf(next.after).length]).toEqual([rest, 4, 4]);
    expect(read(next.after.s, next.after.game).enc.piles.discard).toContain(first);
  });
});
