// The Mason (mechanics/course/foes/maren.ts; 2026-12-22, the foes' round): each turn played as it was shown, with the
// design's own rows and numbers.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const BREAK: FoePut = { key: "maren", move: "Break" };
const HARD = { hard: true } as const;
const stood = (...kinds: readonly ("cairn" | "wall" | "standing" | null)[]): Row => kinds.map((k) => (k === null ? null : { stands: k }));
/** Stones on these blocks as the turn begins, from 1. */
const stones = (...on: readonly number[]) => ({ ...HARD, before: (_es: unknown, c: CourseState) => void (c.stones = Object.fromEntries(on.map((b) => [b - 1, 1]))) });
/** The course from Wren's side: each block's thing by its place in the row, "step" for a stone, null for an empty one. */
function course(f: FoeFight, s: GameState): (number | "step" | null)[] {
  const c = courseIn(s, game);
  return Array.from({ length: c.len }, (_, b) => {
    const thing = c.built.find((x) => x.at <= b && b < x.at + x.width);
    return thing !== undefined ? f.uids.indexOf(thing.uid as never) : c.stones?.[b] !== undefined ? "step" : null;
  });
}
const says = (f: FoeFight, t: ReturnType<typeof asShown>) => t.signs.map((s) => [s.kind, "card" in s.on ? f.uids.indexOf(s.on.card as never) : "block" in s.on ? `block ${s.on.block + 1}` : null]);

describe("The Mason", () => {
  it("pushes what stands on block 1 and all it touches to the first empty block, then sets his step there", () => {
    const f = foeFight([BREAK], stood("cairn", "cairn", null, null, "cairn"), HARD);
    const t = asShown(f);
    expect(course(f, t.next)).toEqual(["step", 0, 1, null, 4]);
    expect(says(f, t)).toEqual([["pushes", 1], ["pushes", 0], ["stone", "block 1"]]);
  });

  it("with no empty block throws down the thing at the right end, and pushes a step still on block 1 like the rest", () => {
    const f = foeFight([BREAK], stood(null, "cairn", "cairn", "cairn", "cairn"), stones(1));
    const t = asShown(f);
    expect(course(f, t.next)).toEqual(["step", "step", 1, 2, 3]);
    expect(says(f, t)).toEqual([["throws", 4], ["pushes", 3], ["pushes", 2], ["pushes", 1], ["pushes", "block 1"], ["stone", "block 1"]]);
    expect(read(t.next, game).enc.piles.exhausted).not.toContain(f.uids[4]);
    const all = foeFight([BREAK], stood(null, null, null, null, null), stones(1, 2, 3, 4, 5));
    expect(asShown(all).said[0]).toBe("The Mason throws down the stone on block 5.");
  });

  it("a card that digs on block 1 breaks the step and stops the push; one that stands there is pushed", () => {
    const row: Row = ["pick", { stands: "cairn" }, { stands: "cairn" }];
    const f = foeFight([BREAK], row, stones(1));
    expect(course(f, asShown(f).next)).toEqual(["step", 1, 2, null, null]);
    const g = foeFight([BREAK], ["cairn", ...row.slice(1)], HARD);
    expect(course(g, asShown(g).next)).toEqual(["step", 0, 1, 2, null]);
  });

  it("a wall keeps its health as it moves, a flat thing moves, and what stands beside the course does not", () => {
    const f = foeFight([BREAK], [{ stands: { kind: "standing" } }, { stands: { kind: "wall", health: 90 } }], { ...HARD, before: (_es, c) => void ((c.built[0] as { flat: boolean }).flat = true) });
    const t = asShown(f);
    expect(course(f, t.next)).toEqual(["step", 0, 1, null, null]);
    // The wall mends 15 as it fires, and his Break counts double on it: 38 twice.
    expect(courseIn(t.next, game).built[1]!.health).toBe(90 + 15 - 76);
    const beside = foeFight([BREAK], ["temper"], HARD);
    expect(says(beside, asShown(beside))).toEqual([["stone", "block 1"]]);
  });

  it("when he has lost his move he pushes nothing and sets no step", () => {
    const f = foeFight([{ ...BREAK, stilled: true }], stood("cairn"), HARD);
    expect(asShown(f).signs).toEqual([]);
  });

  it("opens on First Step and calls a Stair Watch only when none stands", () => {
    const first = asShown(foeFight([{ key: "maren", move: "First Step" }], [], HARD));
    const him = read(first.next, game).enc.enemies[0]!;
    expect([first.lost, him.block, him.hp]).toEqual([12, 16, 431]);
    const call: FoePut = { key: "maren", move: "Call the Watch" };
    expect(read(asShown(foeFight([call], [], HARD)).next, game).enc.enemies.map((e) => e.enemy)).toEqual(["delve_maren", "delve_watch"]);
    expect(read(asShown(foeFight([call, { key: "watch" }], [], HARD)).next, game).enc.enemies).toHaveLength(2);
  });
});
