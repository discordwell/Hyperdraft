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
/** The course from Wren's side: each block's thing by its place in the row, null for an empty one. */
function course(f: FoeFight, s: GameState): (number | null)[] {
  const c = courseIn(s, game);
  return Array.from({ length: c.len }, (_, b) => {
    const thing = c.built.find((x) => x.at <= b && b < x.at + x.width);
    return thing === undefined ? null : f.uids.indexOf(thing.uid as never);
  });
}
const says = (f: FoeFight, t: ReturnType<typeof asShown>) => t.signs.map((s) => [s.kind, "card" in s.on ? f.uids.indexOf(s.on.card as never) : null]);

describe("The Mason", () => {
  it("moves everything standing one block right, whether or not it touches, and what is on the last block falls off", () => {
    const f = foeFight([BREAK], stood("cairn", "cairn", null, null, "cairn"), HARD);
    const t = asShown(f);
    expect(course(f, t.next)).toEqual([null, 0, 1, null, null]);
    expect(says(f, t)).toEqual([["throws", 4], ["pushes", 1], ["pushes", 0]]);
    expect(courseIn(t.next, game).stones ?? {}).toEqual({});
  });

  it("with the course full, throws down the last thing alone, and what is laid this Work moves with the rest", () => {
    const f = foeFight([BREAK], ["cairn", ...stood("cairn", "cairn", "cairn", "cairn")], HARD);
    const t = asShown(f);
    expect(course(f, t.next)).toEqual([null, 0, 1, 2, 3]);
    expect(says(f, t)).toEqual([["throws", 4], ["pushes", 3], ["pushes", 2], ["pushes", 1], ["pushes", 0]]);
  });

  it("a wide thing moves whole, and falls off once its last block is the course's", () => {
    const wide = (at: number) => foeFight([BREAK], [...Array.from({ length: at }, () => null), { stands: "cairn" }], { ...HARD, before: (_es, c) => void ((c.built[0] as { width: number }).width = 2) });
    const mid = wide(2);
    const t = asShown(mid);
    expect(course(mid, t.next)).toEqual([null, null, null, 2, 2]);
    expect(says(mid, t)).toEqual([["pushes", 2]]);
    const end = wide(3);
    expect(says(end, asShown(end))).toEqual([["throws", 3]]);
  });

  it("a wall keeps its health as it moves, a flat thing moves, and what stands beside the course does not", () => {
    const f = foeFight([BREAK], [{ stands: { kind: "standing" } }, { stands: { kind: "wall", health: 90 } }], { ...HARD, before: (_es, c) => void ((c.built[0] as { flat: boolean }).flat = true) });
    const t = asShown(f);
    expect(course(f, t.next)).toEqual([null, 0, 1, null, null]);
    // The wall mends 15 as it fires, and his Break counts double on it: 38 twice.
    expect(courseIn(t.next, game).built[1]!.health).toBe(90 + 15 - 76);
    expect(asShown(foeFight([BREAK], ["lamp"], HARD)).signs).toEqual([]);
  });

  it("when he has lost his move nothing moves", () => {
    expect(asShown(foeFight([{ ...BREAK, stilled: true }], stood("cairn"), HARD)).signs).toEqual([]);
  });

  it("opens on First Step and calls a Stair Watch only when none stands", () => {
    const first = asShown(foeFight([{ key: "maren", move: "First Step" }], [], HARD));
    const him = read(first.next, game).enc.enemies[0]!;
    expect([first.lost, him.block, him.hp]).toEqual([12, 16, 689]);
    const call: FoePut = { key: "maren", move: "Call the Watch" };
    expect(read(asShown(foeFight([call], [], HARD)).next, game).enc.enemies.map((e) => e.enemy)).toEqual(["delve_watch", "delve_maren"]);
    expect(read(asShown(foeFight([call, { key: "watch" }], [], HARD)).next, game).enc.enemies).toHaveLength(2);
  });
});
