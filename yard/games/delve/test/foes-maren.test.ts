// The Mason (mechanics/course/foes/maren.ts; 2026-12-22, the foes' round): each turn played as it was shown, with the
// design's own rows and numbers.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { hasOf } from "../mechanics/course/foes/index.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "./helpers/foe-fight.ts";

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
/** What he does to her things, his ore apart. */
const says = (f: FoeFight, t: ReturnType<typeof asShown>) => t.signs.filter((s) => s.kind !== "loosens").map((s) => [s.kind, "card" in s.on ? f.uids.indexOf(s.on.card as never) : null]);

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
    const lamp = foeFight([BREAK], ["lamp"], HARD);
    expect(says(lamp, asShown(lamp))).toEqual([]);
  });

  it("when he has lost his move nothing moves", () => {
    expect(asShown(foeFight([{ ...BREAK, stilled: true }], stood("cairn"), HARD)).signs).toEqual([]);
  });

  // 2026-12-22, as asked: "the Spear strikes twice, so let a standing wall take the first of the two and the second come
  // through", and "The jabs of Call the Watch and Stand and Jab meet walls like any blow."
  it("strikes a wall with the first hit of his Spear and passes it with the second, and his jabs meet walls whole", () => {
    const at = (move: string) => {
      const f = foeFight([{ key: "maren", move }], [{ stands: { kind: "wall", health: 60 } }], HARD);
      const t = asShown(f);
      return [t.lost, courseIn(t.next, game).built[0]!.health];
    };
    // The wall mends 5 as it fires.
    expect(at("Spear")).toEqual([15, 60 + 5 - 15]);
    expect(at("Stand and Jab")).toEqual([0, 60 + 5 - 8]);
    expect(at("Call the Watch")).toEqual([0, 60 + 5 - 8]);
  });

  // 2026-12-22: he ended 7 of the 16 Ore decks that met him and 11 of 25 Cracks, most by the Break of his sixth turn.
  it("breaks 3 less for each ore she has dug since his last Break, and shakes 4 ore loose for the next", () => {
    const f = foeFight([BREAK], [null, null, null, null, { kind: "pick", tier: 3 }], HARD);
    const t = asShown(f);
    const c = courseIn(t.next, game);
    const dug = c.dug;
    expect(dug).toBeGreaterThan(0);
    expect(t.lost).toBe(38 - 3 * dug);
    expect(t.signs).toContainEqual({ foe: f.foes[0], kind: "loosens", on: { block: 4 }, n: 4 });
    expect(c.seam.ore).toBe(c.seam.start - dug + 4);
    // His hover says what the ore dug so far takes off the Break to come, and nothing once it has.
    const spear = foeFight([{ key: "maren", move: "Spear" }], [null, null, null, null, { kind: "pick", tier: 3 }], HARD);
    const saves = (s: GameState, foe: number) => edit(s, (es, x) => void (heard = hasOf(es, x, foe)), game);
    let heard: string | null = "";
    saves(asShown(spear).next, spear.foes[0]!);
    expect(heard).toBe(`You have dug ${dug} ore since his last Break, so the next is ${3 * dug} less.`);
    saves(t.next, f.foes[0]!);
    expect(heard).toBeNull();
    // What was dug before this Break is spent: the next one is whole again.
    expect(asShown(nextTurn(f, edit(t.next, (es) => void (es.enc.enemies[0]!.intent = f.s.screen.screen === "encounter" ? f.s.screen.enc.enemies[0]!.intent : null), game), [])).lost).toBe(38);
  });

  it("shakes no ore loose with another move, or when he has lost the Break", () => {
    for (const put of [{ key: "maren", move: "Spear" }, { ...BREAK, stilled: true as const }]) expect(asShown(foeFight([put], [], HARD)).signs).toEqual([]);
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
