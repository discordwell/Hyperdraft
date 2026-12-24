// A stone a foe leaves on a block (mechanics/course/foes/stones.ts; 2026-12-22, the foes' rule 4): the course's own, so
// it is there whoever stands. Each turn is played as it was shown.

import { afterEach, describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { Foe } from "../mechanics/course/foes/foe.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoePut } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const table = FOES as Record<string, Foe>;
const was = table["hod"];
afterEach(() => void (was === undefined ? delete table["hod"] : (table["hod"] = was)));

const STILL: FoePut = { key: "hod", move: "Tip the Hod", stilled: true };
/** The blocks with a stone on them, from 1, before the row is laid. */
const stones = (on: readonly number[]) => ({ before: (_es: unknown, c: { stones?: { [b: string]: number } }) => void (c.stones = Object.fromEntries(on.map((b) => [b - 1, 1]))) });
const left = (s: Parameters<typeof courseIn>[0]): number[] => Object.keys(courseIn(s, game).stones ?? {}).map((b) => Number(b) + 1);

describe("a stone on a block", () => {
  it("x.stone leaves one where nothing stands, no stone lies and no foe holds the block, and says so; the page and the text game show it", () => {
    table["hod"] = { says: () => "It asks.", shuts: () => [3], acts: (x) => void [0, 1, 2, 3, 4].map((b) => x.stone(b)) };
    const f = foeFight([{ key: "hod" }], [null, { stands: "cairn" }], stones([3]));
    const v = observe(game, f.s).screen;
    const blocks = (v.view === "encounter" ? (v.mech!["course"] as unknown as CourseView) : null)!.blocks;
    expect(blocks.map((b) => [b.free, b.stone === true])).toEqual([[true, false], [false, false], [true, true], [false, false], [true, false]]);
    const turn = asShown(f);
    expect(turn.said).toEqual(["Hod-carrier leaves a stone on block 1.", "Hod-carrier leaves a stone on block 5."]);
    expect(turn.signs[0]).toEqual({ foe: f.foes[0], kind: "stone", on: { block: 0 } });
    expect(left(turn.next)).toEqual([1, 3, 5]);
  });

  it("a card that digs breaks it and fires; any other breaks it and is spent, and what it does for the next card is lost with it", () => {
    const f = foeFight([STILL], ["pick", "swing", "pick"], stones([1, 2]));
    const turn = asShown(f);
    expect(turn.hits, "the Swing Through would have activated the last Pick twice").toEqual([[f.foes[0], 5], [f.foes[0], 5]]);
    expect(turn.said).toEqual(["The stone on block 1 breaks.", "The stone on block 2 breaks.", "Swing Through is spent on the stone and does not activate."]);
    expect(left(turn.next)).toEqual([]);
  });

  it("a card that stands is not built on one, and goes to the discard pile", () => {
    const f = foeFight([STILL], ["cairn"], stones([1]));
    const { next } = asShown(f);
    expect(courseIn(next, game).built).toEqual([]);
    expect(read(next, game).enc.piles.exhausted, "it waits in no pile of what stands").not.toContain(f.uids[0]);
  });

  it("a wide card breaks every stone under it, and a wide card that digs fires", () => {
    const wide = foeFight([STILL], ["mattock", "crowbar"], stones([1, 2, 3, 4]));
    const turn = asShown(wide);
    expect(turn.hits.length, "the Mattock's alone").toBe(1);
    expect(left(turn.next)).toEqual([]);
  });

  it("it outlasts the foe that left it, and the next card laid there is spent", () => {
    const f = foeFight([{ ...STILL, hp: 1 }, { key: "watch", stilled: true }], ["pick", "brace"], stones([2]));
    const s = edit(f.s, (es, c) => void (c.stones = { 1: es.enc.enemies[0]!.uid as number }), game);
    const turn = asShown({ ...f, s });
    expect([read(turn.next, game).enc.enemies.length, turn.said]).toEqual([1, ["The stone on block 2 breaks.", "Brace is spent on the stone and does not activate."]]);
  });
});
