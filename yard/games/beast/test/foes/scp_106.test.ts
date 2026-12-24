// SCP-106 (mechanics/cage/foes/scp_106.ts): he is behind one card of the hand, playing moves him on along the row, and the
// card he is behind frightens him three times over. The one he is behind as the turn ends goes with him.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { createLog, encSim, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { MOST } from "../../mechanics/cage/foes/scp_106.ts";
import { asksText } from "../../mechanics/cage/foes/words.ts";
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

  it("is said to be behind and to have a card made better by its name and its +", () => {
    const f = foeFight(["scp_106"], [["duck", 1], "surprise"]);
    expect(lineOf(f, 0).foe?.behind).toMatchObject({ name: "Duck+", next: { name: "Surprise!" } });
    expect(lineOf(asShown(f).after, 0).marks.find((m) => m.id === "net")).toMatchObject({ tip: "He has Duck+ with him." });
  });

  // Regression (2026-12-24): Wait For It put the hand by before he took it, so he took nothing.
  it("takes the card he is behind out of a hand Wait For It keeps, and the next hand is counted without it", () => {
    const f = playIn(foeFight(["scp_106"], ["surprise", "wait_for_it", "duck", "surprise", "duck"]), 1);
    const said = (cageObserve(encSim({ game: f.game, state: f.s, log: createLog(false) }), cageIn(f.s)) as { nextHand?: number }).nextHand;
    const end = asShown(f).after;
    expect(has(end)).toHaveLength(1);
    expect([said, piles(end).hand.length]).toEqual([5 + 3, 5 + 3]);
  });

  it("runs in on what comes again, with no panic from it", () => {
    const once = lineOf(playIn(foeFight(["scp_106"], ["duck", "surprise"]), 1, 0), 0).fright;
    const f = foeFight([{ key: "scp_106", fright: lineOf(foeFight(["scp_106"]), 0).nerve - once - 1 }], ["surprise", "duck"]);
    const x = lineOf(playIn(f, 0, 0), 0);
    expect([x.inCage, x.panic, x.foe?.behind]).toEqual([true, 0, undefined]);
  });

  it("takes the card he is behind as the turn ends, as shown before the press, and it is in no pile until he runs in", () => {
    const f = foeFight(["scp_106"], [...FIVE]);
    const end = asShown(playIn(f, 2, null));
    expect(end.signs).toEqual([{ foe: f.things[0], kind: "sinks", on: { card: f.hand[1] } }]);
    expect([has(end.after), piles(end.after).all.includes(f.hand[1]!)]).toEqual([uids(f, 1), false]);
    expect(lineOf(end.after, 0).marks.find((m) => m.id === "net")).toMatchObject({ n: 1, tip: "He has Surprise! with him." });
  });

  it("takes none where his card was played, and has three at most", () => {
    const f = foeFight(["scp_106"], [...FIVE]);
    const caught = asShown(playIn(f, 0, null));
    expect([caught.signs, has(caught.after)]).toEqual([[], []]);
    let g = foeFight(["scp_106"], [...FIVE], { hp: 500, pile: ["surprise", "put_up_bars", "surprise", "duck", "put_up_bars", "duck", "duck", "duck", "duck", "duck"] });
    const counts = Array.from({ length: MOST + 2 }, () => { g = asShown(g).after; return has(g).length; });
    expect(counts).toEqual([1, 2, 3, 3, 3]);
  });

  it("gives them all back as he runs in, past a full hand to the discard pile", () => {
    const nerve = lineOf(foeFight(["scp_106"]), 0).nerve;
    for (const cards of [2, game.content.economy.handCap]) {
      const f = foeFight([{ key: "scp_106", fright: nerve - 1 }], ["surprise", ...Array.from({ length: cards - 1 }, () => "duck" as const)], {
        before: (es, c) => {
          const two = es.enc.piles.unseen.splice(0, 2);
          es.enc.piles.exhausted.push(...two);
          c.foes = { [String(es.enc.enemies[0]!.uid)]: { ask: "scp_106", holds: two.map(Number) } };
        },
      });
      const taken = has(f);
      expect(taken).toHaveLength(2);
      const after = playIn(f, 0, 0);
      expect([lineOf(after, 0).inCage, has(after)]).toEqual([true, []]);
      const back = piles(after);
      expect(taken.map((c) => (back.hand.includes(c) ? "hand" : back.discard.includes(c) ? "discard" : "gone"))).toEqual(cards === 2 ? ["hand", "hand"] : ["hand", "discard"]);
      expect(after.signs).toContainEqual({ foe: f.things[0], kind: "givesBack", on: { thing: f.things[0] }, n: 2 });
    }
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
