// The Foreman (mechanics/course/foes/foreman.ts; 2026-12-22, the foes' round): each turn played as it was shown, with
// the design's own numbers.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { ruleOf } from "../mechanics/course/foes/index.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { COURSE } from "../mechanics/types.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, stateOfFoe } from "./helpers/foe-fight.ts";

const HARD = { hard: true } as const;
const DRIVE: FoePut = { key: "foreman", move: "Drive" };
const SWEEP: FoePut = { key: "foreman", move: "Sweep" };
const BELLOW: FoePut = { key: "foreman", move: "Bellow" };
const picks = (n: number): Row => Array.from({ length: n }, () => "pick" as const);
/** The number he calls, and what the turn costs her. */
const turn = (foe: FoePut, row: Row, opts: Parameters<typeof foeFight>[2] = HARD) => {
  const f = foeFight([foe], row, opts);
  return [stateOfFoe(f.s, f.foes[0]!)!.n, asShown(f).lost];
};

describe("Foreman", () => {
  it("on three he Drives for 22, once and once more for each card laid over or under it, three times at most", () => {
    expect([3, 2, 4, 1, 5].map((n) => turn(DRIVE, picks(n)))).toEqual([[3, 22], [3, 44], [3, 44], [3, 66], [3, 66]]);
    expect(turn(DRIVE, picks(0))).toEqual([3, 66]);
    expect(turn(DRIVE, picks(3), {})).toEqual([3, 14]);
  });

  it("on two he Sweeps past her walls for 14, and on four he Bellows for 14, rises, and a Stair Watch comes if none stands", () => {
    expect(turn(SWEEP, [{ stands: { kind: "wall", health: 60 } }, "pick", "pick"])).toEqual([2, 14]);
    expect(turn(SWEEP, picks(5))).toEqual([2, 42]);
    const t = asShown(foeFight([BELLOW], picks(4), HARD));
    const room = read(t.next, game).enc.enemies;
    expect([t.lost, room.map((e) => [e.enemy, e.statuses[RISE]])]).toEqual([14, [["delve_watch", 0], ["delve_foreman", 3]]]);
    expect(read(asShown(foeFight([{ key: "watch", stilled: true }, BELLOW], picks(4), HARD)).next, game).enc.enemies).toHaveLength(2);
  });

  it("off his number on Hard, all of it goes past her walls; on it, and on Regular, the walls meet him", () => {
    const wall = (n: number): Row => [{ stands: { kind: "wall", health: 200 } }, ...picks(n)];
    expect([3, 2, 4, 1].map((n) => turn(DRIVE, wall(n)))).toEqual([[3, 0], [3, 44], [3, 44], [3, 66]]);
    expect([4, 3].map((n) => turn(BELLOW, wall(n)))).toEqual([[4, 0], [4, 28]]);
    expect([3, 2, 1].map((n) => turn(DRIVE, wall(n), {}))).toEqual([[3, 0], [3, 0], [3, 0]]);
  });

  it("a wide card is one card, and he never calls more than the blocks that are free, nor less than one", () => {
    expect(turn(DRIVE, ["pick", "mattock", "pick"])).toEqual([3, 22]);
    const stood = (n: number): Row => Array.from({ length: n }, () => ({ stands: "cairn" as const }));
    expect(turn(BELLOW, [...stood(2), "brace", "brace", "brace"])[0]).toBe(3);
    // A full course: the one card laid over a Cairn is the one he calls.
    const full = foeFight([DRIVE], stood(5), HARD);
    expect(stateOfFoe(full.s, full.foes[0]!)!.n).toBe(1);
  });

  it("counts a card that digs last, up to his number and never past it", () => {
    const DIG = { kind: "pick", tier: 3 } as const;
    // On two: a dig makes up the number, a dig past it costs nothing, and two strikes over it still do.
    expect(turn(SWEEP, ["pick", null, null, null, DIG])).toEqual([2, 14]);
    expect(turn(SWEEP, ["pick", "pick", null, null, DIG])).toEqual([2, 14]);
    expect(turn(SWEEP, ["pick", "pick", "pick", null, DIG])).toEqual([2, 28]);
    // On three, one card and a dig are one short. A Pick too soft for the seam digs nothing and counts as any other.
    expect(turn(DRIVE, ["pick", null, null, null, DIG])).toEqual([3, 44]);
    expect(turn(SWEEP, ["pick", "pick", null, null, "pick"])).toEqual([2, 28]);
  });

  // A first player (2026-12-22) had 66 health at stake on a number that stood only on the board he holds up.
  it("his words on the page name the number he calls this turn, and on his wiki page none", () => {
    const says = (foe: FoePut) => {
      const v = observe(game, foeFight([foe], [], HARD).s).screen;
      return v.view === "encounter" ? (v.mech![COURSE] as unknown as CourseView).foes[0]!.says : null;
    };
    expect([DRIVE, SWEEP, BELLOW].map((foe) => says(foe)!.split(". ")[0])).toEqual([3, 2, 4].map((n) => `He calls ${n} cards this turn`));
    expect(says({ ...DRIVE, stilled: true })).toMatch(/^He calls a number\. /);
    expect(ruleOf("delve_foreman")[0]).toMatch(/^On Regular: He calls a number\. /);
  });

  it("calls three, then two, then four, and nothing on a turn he has lost his move", () => {
    const then = game.content.enemies["delve_foreman" as never]!.pattern.then;
    const names = then.kind === "cycle" ? then.order.map((id) => game.content.enemies["delve_foreman" as never]!.pattern.actions.find((a) => a.id === id)!.name) : [];
    expect(names).toEqual(["Drive", "Sweep", "Bellow"]);
    expect(turn({ ...DRIVE, stilled: true }, picks(5))).toEqual([undefined, 0]);
  });
});
