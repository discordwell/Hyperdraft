// Office Security (mechanics/cage/foes/security.ts): four cards in his hand, the rest in the net.

import { describe, expect, it } from "vitest";
import { cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const handOf = (f: FoeFight): number[] => read(f.s, f.game).enc.piles.hand.map((h) => h.uid as number);
const netOf = (f: FoeFight, i = 0): readonly number[] => lineOf(f, i).foe?.holds ?? [];
const signs = (f: { readonly signs: readonly { readonly kind: string; readonly n?: number }[] }) => f.signs.map((s) => [s.kind, s.n]);
const near: ThingPut = { key: "security", fright: 20 };

describe("Office Security", () => {
  it("of five dealt the last hangs in his net, named on his line, and never the first hand's quiet Block card", () => {
    const five = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    expect([handOf(five), netOf(five)]).toEqual([five.hand.slice(0, 4), [five.hand[4]]]);
    expect(lineOf(five, 0).marks.find((m) => m.id === "net")).toMatchObject({ n: 1, tip: "It holds Put Up Bars." });
    const quiet = foeFight(["security"], ["surprise", "surprise", "bump", "put_up_bars", "duck"]);
    expect(netOf(quiet)).toEqual([quiet.hand[3]]);
  });

  it("a card drawn fills the empty place, and one past four goes in the net, as the held card shows", () => {
    const f = foeFight(["security"], ["encore", "duck", "duck", "duck"]);
    const one = playIn(f, 0);
    expect([handOf(one).length, netOf(one).length, signs(one)]).toEqual([4, 0, []]);
    const more = playIn(foeFight(["security"], [["encore", 1], "duck", "duck", "duck"]), 0);
    expect([handOf(more).length, netOf(more).length]).toEqual([4, signs(more).reduce((n, [, k]) => n + Number(k), 0)]);
  });

  it("run in, his net opens at once", () => {
    const f = foeFight([near, "kennel_dog"], ["found_you", "duck", "surprise", "bump", "put_up_bars"]);
    const after = playIn(f, 0, 0);
    expect([[...handOf(after)].sort(), netOf(after)]).toEqual([f.hand.slice(1), []]);
    expect(signs(after)).toEqual([["givesBack", 1]]);
    expect(after.said).toEqual(["You get 1 card back from Office Security."]);
  });

  it("with another one loose his hand fills to four, and the rest go in that one's net", () => {
    const f = foeFight([near, "security"], ["found_you", "duck", "surprise", "bump", "put_up_bars", "duck", "duck"]);
    expect([netOf(f, 0).length, netOf(f, 1).length]).toEqual([3, 0]);
    const after = playIn(f, 0, 0);
    expect([handOf(after).length, netOf(after, 0).length, netOf(after, 1).length]).toEqual([4, 0, 2]);
    expect(signs(after)).toEqual([["givesBack", 3], ["takes", 2]]);
  });

  it("a netted card stays there overnight, and the next deal's fifth joins it", () => {
    const f = foeFight(["security"], ["duck", "surprise", "surprise", "bump", "put_up_bars"]);
    const next = asShown(f).after;
    expect([handOf(next).length, netOf(next).length, netOf(next)[0]]).toEqual([4, 2, f.hand[4]]);
  });

  it("his bolt cutters hit and cut nothing", () => {
    const turn = asShown(foeFight([{ key: "security", move: "Bolt Cutters" }], [], { bars: 9 }));
    expect([turn.lost, cageIn(turn.after.s, turn.after.game).bars]).toEqual([10, 9]);
  });
});
