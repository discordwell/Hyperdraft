// The Doorman and the fire (mechanics/cage/foes/gate_fire.ts): one card is lit from the turn's start on, the last played or
// else the one of the hand with the biggest number, and what is lit as the turn ends is burned and lands with his next hit.

import { describe, expect, it } from "vitest";
import { ACT_THREE_THINGS } from "../../content/act3/things.ts";
import { heatOf } from "../../mechanics/cage/foes/gate_fire.ts";
import type { FoeSign } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

const [STOKES, HITS] = ACT_THREE_THINGS.gate_fire.moves as unknown as readonly { readonly name: string; readonly hit: number }[];
const SIZE = HITS!.hit;

/** Him on the move named, with this hand; a pile with no number on it but a Loud, so what is dealt next adds little. */
const facing = (hand: readonly Entry[], opts: FoeFightOpts & { readonly move?: string; readonly in?: true; readonly fright?: number } = {}): FoeFight =>
  foeFight([{ key: "gate_fire", move: opts.move ?? STOKES!.name, ...(opts.in === undefined ? {} : { in: opts.in }), ...(opts.fright === undefined ? {} : { fright: opts.fright }) }], hand, { hp: 300, ...opts });
const fireOf = (f: FoeFight) => lineOf(f, 0).foe!.fire!;
/** The number on his sign: what his hit comes to, this turn's or the next. */
const sign = (f: FoeFight): number => Number(/\d+/.exec(moveOf(f, 0))![0]);
const fed = (signs: readonly FoeSign[]): readonly FoeSign[] => signs.filter((s) => s.kind === "feeds");
const gone = (f: FoeFight): readonly number[] => read(f.s, f.game).enc.piles.exhausted.map((c) => f.hand.indexOf(c));

describe("the Doorman and the fire", () => {

  it("burns the lit card as he moves, as shown before the press: it is gone for this fight, and lands with every hit from then on", () => {
    const f = playIn(playIn(facing(["surprise", "hello"]), 0, 0), 1);
    const first = asShown(f);
    expect([first.lost, fed(first.signs)]).toEqual([0, [{ foe: f.things[0], kind: "feeds", on: { card: f.hand[1] }, n: 4 }]]);
    expect(first.said[0]).toBe("The fire burns Hello, Everybody!, which is gone for this fight, and he hits 4 harder from now on.");
    expect(gone(first.after)).toEqual([1]);
    // Five Ducks are dealt: with none played the first of them burns, and he hits for both.
    expect([lineOf(first.after, 0).foe!.fire!.fed, heatOf(fireOf(first.after)), sign(first.after)]).toEqual([4, 9, SIZE + 9]);
    const second = asShown(first.after);
    expect(second.lost).toBe(SIZE + 9);
    expect(fireOf(second.after).fed).toBe(9);
  });
});
