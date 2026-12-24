// The Mason (mechanics/course/foes/maren.ts; 2026-12-22, the foes' round): each turn played as it was shown, with the
// design's own rows and numbers.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { fightId } from "../content/fights.ts";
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
/** What he does to her things, his ore and his steps apart. */
const says = (f: FoeFight, t: ReturnType<typeof asShown>) => t.signs.filter((s) => s.kind !== "loosens" && s.kind !== "stone").map((s) => [s.kind, "card" in s.on ? f.uids.indexOf(s.on.card as never) : null]);

describe("The Mason", () => {
  it("moves everything standing one block right, whether or not it touches, and what is on the last block falls off", () => {
    const f = foeFight([BREAK], stood("cairn", "cairn", null, null, "cairn"), HARD);
    const t = asShown(f);
    expect(course(f, t.next)).toEqual([null, 0, 1, null, null]);
    expect(says(f, t)).toEqual([["throws", 4], ["pushes", 1], ["pushes", 0]]);
    expect(Object.keys(courseIn(t.next, game).stones ?? {}), "his steps, on the free blocks nearest her once he has pushed").toEqual(["0", "3"]);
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
    // What was dug before this Break is spent: the next one is whole again, and he treads the two steps this one left.
    expect(asShown(nextTurn(f, edit(t.next, (es) => { es.run.hp = 70; es.enc.enemies[0]!.intent = f.s.screen.screen === "encounter" ? f.s.screen.enc.enemies[0]!.intent : null; }, game), [])).lost).toBe(38 + 2 * 10);
  });

  it("shakes no ore loose with another move, or when he has lost the Break", () => {
    for (const put of [{ key: "maren", move: "Call the Watch" }, { ...BREAK, stilled: true as const }]) expect(asShown(foeFight([put], [], HARD)).signs).toEqual([]);
  });

  // 2026-12-23: strong decks felled him in three or four turns and lost nothing to him in 52 fights of 285.
  describe("his steps", () => {
    const stonesOf = (s: GameState) => Object.keys(courseIn(s, game).stones ?? {}).map(Number);
    // In his own room: in Act 2's other fights on Hard a part of each blow comes from behind her, and none does in a boss's.
    const step = (move: string, row: Row = []) => foeFight([{ key: "maren", move }], row, { ...HARD, room: fightId(14) });
    const next = (f: FoeFight, s: GameState, row: Parameters<typeof nextTurn>[2] = []) => asShown(nextTurn(f, s, row));

    it("lays two after First Step, after his Break and after Stand and Jab, on the free blocks nearest her, and none after another move", () => {
      for (const move of ["First Step", "Break", "Stand and Jab"]) expect(stonesOf(asShown(step(move)).next), move).toEqual([0, 1]);
      for (const move of ["Spear", "Call the Watch"]) expect(stonesOf(asShown(step(move)).next), move).toEqual([]);
      // What stands has been pushed to blocks 2 and 4 by then.
      expect(stonesOf(asShown(step("First Step", stood("cairn", null, "cairn"))).next)).toEqual([0, 2]);
      // Four things fill all but the block his push bares.
      expect(stonesOf(asShown(step("First Step", stood("cairn", "cairn", "cairn", "cairn"))).next)).toEqual([0]);
    });

    it("treads each one left on his next move, a blow past her walls and into her Guard, and it is gone, with his next two there after a Break", () => {
      // The wall takes the whole of his Break, and none of his steps.
      const f = step("First Step", [{ stands: { kind: "wall", health: 90 } }]), s = asShown(f).next;
      const t = next(f, s);
      // His Rise of 3 is in each.
      expect(t.signs.flatMap((x) => (x.kind === "treads" ? [[x.on, x.n]] : []))).toEqual([[{ block: 0 }, 13], [{ block: 2 }, 13]]);
      expect([t.lost, stonesOf(t.next)]).toEqual([26, [0, 1]]);
      expect(next(f, s, [null, null, null, "brace"]).lost).toBeLessThan(26);
    });

    it("treads none that a card lies on: one that digs breaks it and fires, any other is spent", () => {
      const f = step("First Step"), s = asShown(f).next;
      const t = next(f, s, ["cairn", "pick"]);
      expect([t.signs.some((x) => x.kind === "treads"), t.lost]).toEqual([false, 41]);
      // Each says what he would have trodden it for, his Rise in it, as `treads` does.
      expect(t.signs.flatMap((x) => (x.kind === "breaks" && "block" in x.on ? [[x.on.block, x.n]] : []))).toEqual([[0, 13], [1, 13]]);
      expect(courseIn(t.next, game).built).toEqual([]);
      expect(t.hits.map(([foe]) => foe)).toEqual([f.foes[0]]);
    });

    it("leaves them where they lie when he loses his move", () => {
      const f = step("First Step"), s = asShown(f).next;
      const held = edit(s, (es) => void (es.enc.enemies[0]!.intent = { ...es.enc.enemies[0]!.intent!, hesitate: true }), game);
      const t = next(f, held);
      expect([t.lost, stonesOf(t.next)]).toEqual([0, [0, 1]]);
    });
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
