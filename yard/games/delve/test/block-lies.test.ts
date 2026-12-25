// What lies on a block (mechanics/course/lies.ts, 2026-12-24): as asked, "when a foe takes a block, what is on it goes too;
// when he pushes the row, it stays with the block". Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { closeOver } from "../mechanics/course/foes/gaps.ts";
import type { CourseState } from "../mechanics/types.ts";
import { asShown, foeFight, stateOfFoe } from "./helpers/foe-fight.ts";
import { read } from "./helpers/course-fixture.ts";

/** One of each on the block left of the taken one, on it, and right of it, told apart by their numbers. */
const lies = (_es: unknown, c: CourseState): void =>
  void Object.assign(c, { marks: { "1": 1, "2": 2, "4": 4 }, holes: { "1": 3, "2": 6, "4": 12 }, stones: { "4": 99 }, shines: [2, 4] } satisfies Partial<CourseState>);
const blocksOf = (s: Parameters<typeof read>[0]) => (read(s, game).enc.mech!["course"] as unknown as CourseState);

describe("what lies on a block", () => {
  it("goes with the block the King takes, and what lies right of it moves along with its own", () => {
    // He takes the Pick that hurt most, on block 3 of five (from 1).
    const f = foeFight([{ key: "stowe" }], ["brace", null, { kind: "pick", tier: 3 }], { len: 6, hard: true, before: lies });
    const c = blocksOf(asShown(f).next);
    expect([c.len, stateOfFoe(asShown(f).next, f.foes[0]!)?.n]).toEqual([5, 1]);
    expect({ marks: c.marks, holes: c.holes, stones: c.stones }).toEqual({ marks: { "1": 1, "3": 4 }, holes: { "1": 3, "3": 12 }, stones: { "3": 99 } });
  });

  it("the light too, for as long as it lies there: until her next turn", () => {
    const c = { rime: { n: 0, until: 0 }, shines: [2, 4] } as unknown as CourseState;
    closeOver(c, 2);
    expect(c.shines).toEqual([3]);
  });

  // Until 2026-12-24 the ice stayed where it had been counted from, so it lay on the block beside the frozen one.
  it("ice too: a frozen block right of the one taken is the frozen one still", () => {
    const f = foeFight([{ key: "stowe" }], ["brace", null, { kind: "pick", tier: 3 }], { len: 6, hard: true, before: (es, c) => void (c.rime = { n: 2, until: es.enc.turn + 1, at: [1, 4] }) });
    const s = asShown(f).next;
    expect(blocksOf(s).rime).toMatchObject({ n: 2, at: [1, 3] });
  });

  it("stays on its block when the Mason pushes the row", () => {
    const f = foeFight([{ key: "maren", move: "Break" }], [null, { stands: "cairn" }, { stands: "cairn" }], { len: 5, hard: true, before: lies });
    const s = asShown(f).next;
    expect(blocksOf(s).built.map((b) => b.at)).toEqual([2, 3]);
    expect(blocksOf(s)).toMatchObject({ marks: { "1": 1, "2": 2, "4": 4 }, holes: { "1": 3, "2": 6, "4": 12 } });
  });
});
