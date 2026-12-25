// SCP-106 (mechanics/cage/foes/scp_106.ts): he is behind one card of the hand, playing moves him on along the row, and the
// card he is behind frightens him three times over. The one he is behind as the turn ends goes with him.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { createLog, encSim, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { slotsOf } from "../../mechanics/cage/row.ts";
import { cageObserve } from "../../mechanics/cage/words.ts";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const behind = (f: FoeFight): readonly (number | undefined)[] => {
  const at = lineOf(f, 0).foe?.behind;
  return [at?.card, at?.next?.card];
};
const has = (f: FoeFight): readonly number[] => lineOf(f, 0).foe?.holds ?? [];
const piles = (f: FoeFight) => { const p = read(f.s, f.game).enc.piles; return { hand: p.hand.map((h) => h.uid as number), discard: p.discard.map(Number), all: [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard].map(Number) }; };

describe("SCP-106", () => {

  // Regression (2026-12-24): Wait For It put the hand by before he took it, so he took nothing.
  it("takes the card he is behind out of a hand Wait For It keeps, and the next hand is counted without it", () => {
    const f = playIn(foeFight(["scp_106"], ["surprise", "wait_for_it", "duck", "surprise", "duck"]), 1);
    const said = (cageObserve(encSim({ game: f.game, state: f.s, log: createLog(false) }), cageIn(f.s)) as { nextHand?: number }).nextHand;
    const end = asShown(f).after;
    expect(has(end)).toHaveLength(1);
    expect([said, piles(end).hand.length]).toEqual([5 + 3, 5 + 3]);
  });

  // The coordinator, 2026-12-23: a run is never left without cards to play, and never without the fight's only answer.
  it("never takes the deck's last card that frightens, nor its last that puts up bars", () => {
    const ends = (hand: readonly ("surprise" | "put_up_bars" | "duck")[], pile: readonly ("surprise" | "put_up_bars" | "duck")[]) => asShown(foeFight(["scp_106"], [...hand], { pile: [...pile] })).signs.map((s) => s.kind);
    expect(ends(["surprise", "duck"], ["duck", "put_up_bars"])).toEqual([]);
    expect(ends(["surprise", "duck"], ["duck", "surprise"])).toEqual(["sinks"]);
    expect(ends(["put_up_bars", "duck"], ["surprise", "duck"])).toEqual([]);
    expect(ends(["put_up_bars", "duck"], ["put_up_bars", "duck"])).toEqual(["sinks"]);
    expect(ends(["duck"], ["surprise", "put_up_bars"])).toEqual(["sinks"]);
  });

  // The coordinator, 2026-12-23: the card he goes to next is certain before every play, cards drawn and played out of the
  // row too. So he goes by the row the page draws, and always to the card with the stain on it.
  it("goes to the card shown as next, the one that stands next on the page, whatever is played and drawn", () => {
    let [moved, drawn] = [0, 0];
    for (const order of [[2, 0, 1], [4, 3, 0], [1, 2, 4], [3, 4, 2]]) {
      let f = foeFight(["scp_106"], ["surprise", "duck", "encore", "duck", "surprise"], { pile: ["surprise", "duck", "surprise", "duck", "surprise", "duck"] });
      let row: ReadonlyMap<number, number> = new Map();
      const hand = (x: FoeFight): number[] => { const o = observe(x.game, x.s); return o.screen.view === "encounter" ? o.screen.hand.map((h) => h.uid as unknown as number) : []; };
      row = slotsOf(row, hand(f));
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
        row = slotsOf(row, hand(f));
        if (card !== at && next !== card) { expect(behind(f)[0]).toBe(next); moved++; }
      }
    }
    expect(moved).toBeGreaterThan(4);
    expect(drawn).toBeGreaterThan(1);
  });
});
