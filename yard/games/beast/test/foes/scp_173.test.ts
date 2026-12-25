// SCP-173 (mechanics/cage/foes/scp_173.ts), the owner's ruling of 2026-12-25 (BRIEF 5.162): it hits very hard, "but only if
// you don't play a card targeting him for 3 turns in a row. End turn also acts as a reset", read as three cards.

import { describe, expect, it } from "vitest";
import { KINDS, type Kind, type KindKey, kindId } from "../../mechanics/cage/cards.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";
import { read } from "../helpers/cage-fixture.ts";

const health = (f: FoeFight): number => f.s.run.hp;
/** What the page says of it: the cards it still lets pass, and what it hits for. */
const says = (f: FoeFight): readonly [number | undefined, number | undefined] => [lineOf(f, 0).foe?.lets, lineOf(f, 0).foe?.snaps];
/** Cards of the hand one after another, each its place in it and whom it is aimed at, with the health each cost him. */
function costs(f: FoeFight, ...plays: readonly (readonly [card: number, at?: number])[]): { readonly lost: readonly number[]; readonly f: FoeFight } {
  const lost: number[] = [];
  let now = f;
  for (const [card, at] of plays) {
    const then = playIn(now, card, at);
    lost.push(health(now) - health(then));
    now = then;
  }
  return { lost, f: now };
}
const BARS = ["put_up_bars", "put_up_bars", "put_up_bars", "put_up_bars", "put_up_bars"] as const;

describe("SCP-173", () => {
  it("hits him at once on the third card in a row that isn't aimed at it, for what it said, and counts again from there", () => {
    const f = foeFight(["scp_173"], BARS);
    const [lets, hit] = says(f), { lost, f: after } = costs(f, [0], [1], [2], [3], [4]);
    expect([lets, lost]).toEqual([2, [0, 0, hit, 0, 0]]);
    expect([says(after)[0], lineOf(after, 0).foe?.steps]).toEqual([0, 1]);
  });

  it("starts the count again at a card aimed at it, not at one aimed at another or at one that is only loud, and as the turn ends, when it does nothing", () => {
    const f = foeFight(["scp_173", "tapper"], ["put_up_bars", "put_up_bars", "surprise", "surprise", "hello"], { pile: BARS });
    expect(costs(f, [0], [1], [2, 0], [4], [3, 1]).lost).toEqual([0, 0, 0, 0, 0]);
    expect(says(costs(f, [0], [2, 1]).f)[0]).toBe(0);
    const { f: brink } = costs(f, [0], [4]);
    const turn = asShown({ ...brink, things: brink.things });
    expect([says(brink)[0], says(turn.after)[0], lineOf(turn.after, 0).foe?.steps]).toEqual([0, 2, undefined]);
  });

  it("is met by the Block of the very card that moves it, and doesn't move where that card sends it into the cage, or holds a prize", () => {
    const f = foeFight(["scp_173"], ["put_up_bars", "put_up_bars", "duck"]);
    const block = read(costs(f, [2]).f.s, f.game).enc.player.block;
    expect(costs(f, [0], [1], [2]).lost).toEqual([0, 0, says(f)[1]! - block]);
    const broken = foeFight([{ key: "scp_173", fright: lineOf(f, 0).nerve - 1 }], ["put_up_bars", "put_up_bars", "hello", "put_up_bars"]);
    const { lost, f: caught } = costs(broken, [0], [1], [2], [3]);
    expect([lost, lineOf(caught, 0).inCage]).toEqual([[0, 0, 0, 0], true]);
    const { lost: held, f: prized } = costs(foeFight(["scp_173"], ["prize", ...BARS]), [0, 0], [1], [2], [3], [4]);
    expect([held, says(prized)[1]]).toEqual([[0, 0, 0, 0, 0], undefined]);
  });

  // The Eye Pods never blink (SCP-131's own page; BRIEF 5.164, 2026-12-25: what is true of a thing in the lore is true of it in the rules).
  it("lets one card more pass while he carries The Eye Pods, and its eye and its sentence say so", () => {
    const f = foeFight(["scp_173"], BARS, { trophies: ["clipboard"] }), bare = foeFight(["scp_173"], BARS);
    const [lets, hit] = says(f);
    expect(lets).toBe(says(bare)[0]! + 1);
    expect(costs(f, [0], [1], [2], [3], [4]).lost).toEqual([0, 0, 0, hit, 0]);
    expect(lineOf(f, 0).foe!.says).not.toBe(lineOf(bare, 0).foe!.says);
    expect(says(asShown(costs(f, [0], [1]).f).after)[0]).toBe(lets);
  });

  // What isn't a card he plays himself is no card to it, and one he plays is one, whatever it does.
  it("counts every kind of card once, and one aimed at it as a look", () => {
    const off: string[] = [];
    for (const key of Object.keys(KINDS) as KindKey[]) {
      const kind = KINDS[key] as Kind, f = foeFight(["scp_173", { key: "tapper", in: true }], ["put_up_bars", key, "duck", "hello"], { bars: 60 });
      const one = playIn(f, 0), aimed = kind.aimed === true;
      let then: FoeFight;
      try {
        then = playIn(one, 1, aimed ? 0 : null);
      } catch {
        continue;
      }
      if (read(then.s, f.game).enc.pending !== null || lineOf(then, 0).inCage || says(then)[1] === undefined) continue;
      if (says(then)[0] !== (aimed ? 2 : 0)) off.push(`${kindId(key)} ${says(then)[0]}`);
    }
    expect(off).toEqual([]);
  });
});
