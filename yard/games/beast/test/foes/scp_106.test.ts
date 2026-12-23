// SCP-106 (mechanics/cage/foes/scp_106.ts): he is behind one card of the hand, playing moves him on along the row, and the
// card he is behind frightens him three times over.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { asksText } from "../../mechanics/cage/foes/words.ts";
import { slotsOf } from "../../mechanics/cage/row.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const behind = (f: FoeFight): readonly (number | undefined)[] => {
  const at = lineOf(f, 0).foe?.behind;
  return [at?.card, at?.next?.card];
};
const uids = (f: FoeFight, ...of: readonly number[]) => of.map((i) => f.hand[i]);
const FIVE = ["duck", "surprise", "duck", "surprise", "duck"] as const;

describe("SCP-106", () => {
  it("is behind the first card as the turn starts, and each other card played moves him on to the next", () => {
    const f = foeFight(["scp_106"], [...FIVE]);
    expect(behind(f)).toEqual(uids(f, 0, 1));
    const third = playIn(f, 2, null);
    expect(third.signs).toEqual([{ foe: f.things[0], kind: "comesUp", on: { card: f.hand[1] } }]);
    expect(behind(third)).toEqual(uids(f, 1, 3));
    // The card with the stain on it is played itself, so he goes to the one after it.
    expect(behind(playIn(third, 3, 0))).toEqual(uids(f, 4, 0));
    // Past the last he goes round to the first.
    expect(behind(playIn(playIn(third, 3, 0), 1, 0))).toEqual(uids(f, 0, 4));
  });

  it("takes the card he is behind three times over, and is behind none until the next turn", () => {
    const f = foeFight(["scp_106"], [...FIVE]);
    const once = lineOf(playIn(f, 1, 0), 0).fright;
    const caught = playIn(playIn(f, 0 + 2, null), 1, 0);
    expect(lineOf(caught, 0).fright).toBe(3 * once);
    expect(caught.signs).toEqual([{ foe: f.things[0], kind: "caught", on: { thing: f.things[0] }, n: 2 * once }]);
    expect(caught.said).toContain(`Your card catches SCP-106 behind it: he takes ${2 * once} more Fright.`);
    expect(behind(caught)).toEqual([undefined, undefined]);
    expect(lineOf(playIn(caught, 3, 0), 0).fright).toBe(4 * once);
    const next = asShown(caught).after;
    expect(lineOf(next, 0).foe?.behind).toBeDefined();
  });

  it("runs in on what comes again, with no panic from it", () => {
    const once = lineOf(playIn(foeFight(["scp_106"], ["duck", "surprise"]), 1, 0), 0).fright;
    const f = foeFight([{ key: "scp_106", fright: lineOf(foeFight(["scp_106"]), 0).nerve - once - 1 }], ["surprise", "duck"]);
    const x = lineOf(playIn(f, 0, 0), 0);
    expect([x.inCage, x.panic, x.foe?.behind]).toEqual([true, 0, undefined]);
  });

  it("is behind no card while he is in the cage", () => {
    expect(lineOf(foeFight([{ key: "scp_106", in: true }], ["duck", "duck"], { bars: 60 }), 0).foe?.behind).toBeUndefined();
  });

  it("says which card he is behind, and which is next", () => {
    expect(asksText(lineOf(foeFight(["scp_106"], ["duck", "surprise"]), 0)).at(-1)).toBe("He is behind Duck now, and Surprise! is next.");
  });

  // The coordinator, 2026-12-23: the card he goes to next is certain before every play, cards drawn and played out of the
  // row too. So he goes by the row the page draws, and always to the card with the stain on it.
  it("goes to the card shown as next, the one that stands next on the page, whatever is played and drawn", () => {
    let [moved, drawn] = [0, 0];
    for (const order of [[2, 0, 1], [4, 3, 0], [1, 2, 4], [3, 4, 2]]) {
      let f = foeFight(["scp_106"], ["surprise", "duck", "encore", "duck", "surprise"], { pile: ["surprise", "duck", "surprise", "duck", "surprise", "duck"] });
      let row: ReadonlyMap<number, number> = new Map();
      const hand = (x: FoeFight): number[] => { const o = observe(x.game, x.s); return o.screen.view === "encounter" ? o.screen.hand.map((h) => h.uid as unknown as number) : []; };
      row = slotsOf(row, hand(f), null);
      for (const i of order) {
        const card = f.hand[i] as CardUid;
        const [at, next] = behind(f);
        if (at === undefined) break;
        const stand = hand(f).filter((c) => c !== at).sort((a, b) => row.get(a)! - row.get(b)!);
        expect(next).toBe(stand.find((c) => row.get(c)! > row.get(at)!) ?? stand[0]);
        const l = legalActions(f.game, f.s).find((x) => x.action.t === "play" && x.action.card === card)!;
        const r = step(f.game, f.s, l.action);
        if (!r.ok) throw new Error(r.rejected.reason);
        f = { ...f, s: r.state };
        drawn += hand(f).filter((c) => !row.has(c)).length;
        row = slotsOf(row, hand(f), card as unknown as number);
        if (card !== at && next !== card) { expect(behind(f)[0]).toBe(next); moved++; }
      }
    }
    expect(moved).toBeGreaterThan(4);
    expect(drawn).toBeGreaterThan(1);
  });
});
