// The Hod-carrier (mechanics/course/foes/hod.ts; 2026-12-22, the foes' round): each turn played as it was shown, with
// the design's own numbers. The stones themselves are test/foes-stone.test.ts.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const TIP: FoePut = { key: "hod", move: "Tip the Hod" };
/** The blocks with a stone on them, from 1, before the row is laid. */
const stones = (on: readonly number[]) => ({ before: (_es: unknown, c: { stones?: { [b: string]: number } }) => void (c.stones = Object.fromEntries(on.map((b) => [b - 1, 1]))) });
const left = (s: Parameters<typeof courseIn>[0]): number[] => Object.keys(courseIn(s, game).stones ?? {}).map((b) => Number(b) + 1);

describe("Hod-carrier", () => {
  it("drops a stone on each block no card was laid on and nothing stands on, on both his moves, and tips the hod: 9, and 18 on Hard", () => {
    const row: Row = ["pick", null, { stands: "cairn" }, null, null];
    const turn = asShown(foeFight([TIP], row));
    expect(turn.signs).toEqual([1, 3, 4].map((block) => ({ foe: turn.signs[0]!.foe, kind: "stone", on: { block } })));
    expect(turn.said[0]).toBe("Hod-carrier leaves a stone on block 2.");
    expect([left(turn.next), turn.lost]).toEqual([[2, 4, 5], 9]);
    expect(asShown(foeFight([TIP], row, { hard: true })).lost).toBe(18);
    const shore = asShown(foeFight([{ key: "watch" }, { key: "hod", move: "Shore Up" }], ["mattock", null, null, null]));
    expect([left(shore.next), read(shore.next, game).enc.enemies[0]!.block]).toEqual([[3, 4, 5], 10]);
  });

  it("a full row leaves him none to drop, and one that has lost his move drops none", () => {
    expect(asShown(foeFight([TIP], ["pick", "brace", "brace", "brace", "pick"])).signs).toEqual([]);
    expect(asShown(foeFight([{ ...TIP, stilled: true }], ["pick"])).signs).toEqual([]);
  });
});
