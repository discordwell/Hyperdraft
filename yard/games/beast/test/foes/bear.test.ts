// The Little Bear (mechanics/cage/foes/bear.ts): in the cage it makes the one that pushes hardest push half as hard.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import type { FoeFight, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inCage = (key: string, panic = 0): ThingPut => ({ key, in: true, panic });
const pushes = (f: FoeFight): readonly number[] => f.things.map((_, i) => lineOf(f, i).push);
const halved = (f: FoeFight, i: number): string | undefined => lineOf(f, i).marks.find((m) => m.id === "halved")?.tip;

describe("the Little Bear", () => {
  it("nerve 8, push 3: the one that pushes hardest pushes half, rounded down, its panic with it, and its line says who hugs it", () => {
    const f = foeFight([inCage("bear"), inCage("guard", 2), inCage("monitor", 6)], [], { bars: 19 });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 8, push: 3 });
    expect([pushes(f), viewOf(f).push]).toEqual([[3, 5 + 2, 9], 19]);
    expect(halved(f, 2)).toMatch(/^Little Bear.* is hugging it, so it pushes half as hard\.$/);
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 3 });
  });

  it("as it runs in the push falls, and a loose bear hugs nobody", () => {
    const f = foeFight([{ key: "bear", fright: 3 }, inCage("monitor")], ["surprise"]);
    expect(pushes(f)).toEqual([3, 13]);
    // Surprise! takes the bear 1 past its nerve, and its noise panics the monitor by 1.
    expect(pushes(playIn(f, 0, 0))).toEqual([3 + 1, 7]);
  });

  it("on a tie it hugs the one that ran in first, two bears hug one thing once, and with only bears in there nobody is hugged", () => {
    expect(pushes(foeFight([inCage("monitor"), inCage("monitor"), inCage("bear")]))).toEqual([6, 13, 3]);
    expect(pushes(foeFight([inCage("bear"), inCage("bear"), inCage("monitor")]))).toEqual([3, 3, 6]);
    expect(pushes(foeFight([inCage("bear"), inCage("bear")]))).toEqual([3, 3]);
  });

  it("There, There halves another thing's push beside the hug, and never the same one twice", () => {
    const three = [inCage("bear"), inCage("monitor"), inCage("guard")];
    // The hugged monitor's 6 is still the most, so the card's half finds it halved already.
    expect(pushes(playIn(foeFight(three, [["there_there", 0]]), 0))).toEqual([3, 6, 5]);
    // The better face halves everything calm in there, the monitor no more than the hug has.
    expect(pushes(playIn(foeFight(three, [["there_there", 1]]), 0))).toEqual([1, 6, 2]);
    const other = foeFight([inCage("bear"), inCage("monitor"), inCage("guard", 4)], [["there_there", 1]]);
    // The guard pushes hardest past the hug: calmed of its 4 panic, it is halved with the rest.
    expect(pushes(playIn(other, 0))).toEqual([1, 6, 2]);
  });

  it("a swarm's growth is halved with the rest", () => {
    const f = foeFight([inCage("bear"), inCage("rats")], ["duck", "duck"], { hard: true });
    expect(pushes(f)).toEqual([3 + HARD_PUSH[1], 1]);
    expect(pushes(playIn(playIn(f, 0), 1))).toEqual([3 + HARD_PUSH[1], 3]);
  });
});
