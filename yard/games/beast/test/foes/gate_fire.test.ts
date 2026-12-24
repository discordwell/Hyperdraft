// The Doorman and the fire (mechanics/cage/foes/gate_fire.ts): one card is lit from the turn's start on, the last played or
// else the one of the hand with the biggest number, and what is lit as the turn ends is burned and lands with his next hit.

import { describe, expect, it } from "vitest";
import { legalActions, observe } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/text.ts";
import { ACT_THREE_THINGS, DOOR_SWINGS } from "../../content/act3/things.ts";
import { risenBlowOf } from "../../content/hard.ts";
import { heatOf, litIn } from "../../mechanics/cage/foes/gate_fire.ts";
import type { FoeSign } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const [STOKES, HITS] = ACT_THREE_THINGS.gate_fire.moves as unknown as readonly { readonly name: string; readonly hit: number }[];
const SIZE = HITS!.hit;

/** Him on the move named, with this hand; a pile with no number on it but a Loud, so what is dealt next adds little. */
const facing = (hand: readonly Entry[], opts: FoeFightOpts & { readonly move?: string; readonly in?: true; readonly fright?: number } = {}): FoeFight =>
  foeFight([{ key: "gate_fire", move: opts.move ?? STOKES!.name, ...(opts.in === undefined ? {} : { in: opts.in }), ...(opts.fright === undefined ? {} : { fright: opts.fright }) }], hand, { hp: 300, ...opts });
const fireOf = (f: FoeFight) => lineOf(f, 0).foe!.fire!;
/** The card that is lit, by its place in the hand as it was given, and its number. */
const lit = (f: FoeFight): readonly [number, number] | null => ((x) => (x === null ? null : [f.hand.indexOf(x.card as never), x.n] as const))(litIn(fireOf(f)));
/** The number on his sign: what his hit comes to, this turn's or the next. */
const sign = (f: FoeFight): number => Number(/\d+/.exec(moveOf(f, 0))![0]);
const fed = (signs: readonly FoeSign[]): readonly FoeSign[] => signs.filter((s) => s.kind === "feeds");
const gone = (f: FoeFight): readonly number[] => read(f.s, f.game).enc.piles.exhausted.map((c) => f.hand.indexOf(c));

describe("the Doorman and the fire", () => {
  it("lights the card of the hand with the biggest number, and each card played takes the fire over; his sign says what it comes to", () => {
    const f = facing(["hello", "put_up_bars", "surprise", "jump_scare"]);
    expect([lit(f), sign(f)]).toEqual([[3, 15], SIZE + 15]);
    const bars = playIn(f, 1);
    expect([lit(bars), sign(bars)]).toEqual([[1, 6], SIZE + 6]);
    const loud = playIn(bars, 3, 0);
    expect([lit(loud), sign(loud)]).toEqual([[3, 15], SIZE + 15]);
    const small = playIn(loud, 0);
    expect([lit(small), sign(small)]).toEqual([[0, 4], SIZE + 4]);
  });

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

  it("lands harder on Hard by what his second form's hits grow by there, on his sign and in his hit", () => {
    const { blow = 0 } = risenBlowOf("fire");
    expect(blow).toBeGreaterThan(0);
    const hit = (hard: boolean): readonly number[] => {
      const next = asShown(playIn(facing(["surprise", "hello"], { room: "a3_gate_fire", hard }), 1)).after;
      return [sign(next) - heatOf(fireOf(next)), asShown(next).lost - heatOf(fireOf(next))];
    };
    expect([hit(false), hit(true)]).toEqual([[SIZE, SIZE], [SIZE + blow, SIZE + blow]]);
  });

  it("takes its pick of the hand where nothing was played, so a turn of nothing feeds it most", () => {
    const end = asShown(facing(["hello", "jump_scare", "duck"]));
    expect([fed(end.signs).map((s) => s.n), gone(end.after)]).toEqual([[15], [1]]);
  });

  it("leaves the card before it lit where a card is used up or stays at work", () => {
    const f = playIn(facing(["duck", "scaffolding", "prize", "jump_scare"]), 0);
    const after = playIn(playIn(f, 1), 2, 0);
    expect(lit(after)).toEqual([0, 5]);
    // With none before it, the fire still has its pick.
    expect(lit(playIn(facing(["duck", "scaffolding", "jump_scare"]), 1))).toEqual([2, 15]);
  });

  it("takes what a card's count makes as he plays it, not what is printed on it", () => {
    const f = facing(["unboxing", "hello"], { before: (_es, c) => void (c.hype = 4) });
    expect(fireOf(f).hand.map((x) => x.n)).toEqual([19, 4]);
    expect(lit(playIn(f, 0, 0))).toEqual([0, 19]);
    // A card that spends what it counts is worth nothing once it is played: the fire takes what it gave.
    const spent = facing(["premiere", "hello"], { before: (_es, c) => void (c.hype = 4) });
    expect(lit(playIn(spent, 0, 0))).toEqual([0, 27]);
  });

  it("burns nothing on a turn he makes no move: a prize took it, or the door shut on him", () => {
    const paid = asShown(playIn(facing(["duck", "prize"], { move: HITS!.name }), 1, 0));
    expect([paid.lost, paid.signs, gone(paid.after)]).toEqual([0, [], [1]]);
    const f = facing(["duck"], { in: true, bars: 60 });
    const { signs, does } = asShown({ ...f });
    expect([signs, does]).toEqual([[], "shut"]);
  });

  it("swings his door back on him where his whole hit is blocked", () => {
    const f = facing(["duck", "duck", "duck", "duck"], { move: HITS!.name });
    const all = [0, 1, 2].reduce((g, i) => playIn(g, i), f);
    expect(sign(all)).toBe(SIZE + 5);
    const end = asShown(all);
    expect([end.lost, lineOf(end.after, 0).fright]).toEqual([0, DOOR_SWINGS]);
  });

  it("says in the text game which card burns now and what the fire takes from each card of the hand", () => {
    const f = playIn(facing(["duck", "hello", "jump_scare"]), 1);
    const text = renderObservation(observe(f.game, f.s));
    expect(text).toContain("Hello, Everybody! burns as the turn ends, for 4.");
    expect(text).toContain("From your hand it would take 5 from Duck and 15 from Jump Scare.");
    expect(legalActions(f.game, f.s).length).toBeGreaterThan(1);
    expect(viewOf(f).things).toHaveLength(1);
  });
});
