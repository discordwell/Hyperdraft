// Part P-mason's tests (A3 r1): the walls' ops on a fake fight (test/pool/kit.ts), and the mason road's cards written:
// what each op does at the edges of its words (a Fold standing, a Rampart), and each card's words. The cards of the round
// of 2026-12-22 (Buttress, Gatepost, Rebuild, Staggered Stones) are played whole in test/pool/walls-stones.test.ts.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { MASON_KINDS } from "../../content/pool/mason.ts";
import { course } from "../../mechanics/course/index.ts";
import { KEEP, KEEPSAKE_WORDS } from "../../mechanics/course/keepsakes.ts";
import { FOE_HP_AT_LEAF, WALLS_SCALE, WALL_OPS, frontWall, unbattered } from "../../mechanics/course/ops/walls.ts";
import { SCALES, courseScales } from "../../mechanics/course/scales.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { FOE_HP } from "../../mechanics/course/value.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { callsOf, eventsOf, hitsBy, stackKey } from "../helpers/fake-port.ts";
import { foldCounted, foldGives } from "../../mechanics/course/standing.ts";
import { M, built, inline, laid, move, rulesWith, size, stands, unwritten, workOnce } from "./kit.ts";

const wall = inline("wall", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } });
/** A Fold as the pack's: it reads the walls standing from the second, and is a wall itself. */
const fold = inline("fold", { kind: "spike", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: size(2), mend: size(1) }, spike: { grows: 0, ring: "ring" } });
const rampart = inline("rampart", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(3), mend: size(1), guards: true } });

describe("P-mason: the walls' ops (synthesis 12.2 S17 to S19)", () => {
  it("S17 mendWalls right: Gatepost gives each wall to its right health at every Work", () => {
    const post = stands("post", { op: "mendWalls", at: "right", size: size(1) });
    const { c } = workOnce([laid(1, post, 0)], { cards: [wall], course: { built: [built(2, wall, 1, { health: 10 })] } });
    const w = c.built.find((b) => b.uid === 2)!;
    // The wall's own fire mends its own mend (M) too, after the Gatepost's.
    expect(w.health).toBe(10 + M() + M());
  });

  it("S17 mendWalls all: Raise a Course gives every wall health now", () => {
    const raise = move("raise", { op: "mendWalls", at: "all", size: size(1) });
    const { c } = workOnce([laid(1, raise, 1)], { cards: [wall], course: { built: [built(2, wall, 0, { health: 10 })] } });
    expect(c.built.find((b) => b.uid === 2)!.health).toBe(10 + M() + M());
  });

  const rob = move("rob", { op: "robWall", who: "front", size: size(1) });

  it("S18 robWall: Rob the Wall hits the front foe for M and the health of the wall nearest the foes, which loses half of it", () => {
    const { c, f } = workOnce([laid(3, rob, 0)], { cards: [wall], course: { built: [built(1, wall, 1, { health: 7 }), built(2, wall, 2, { health: 12 })] } });
    // Walls fire after it in the Work, so it reads their health as the Work reaches it: the nearer, block 3's, 12.
    expect(hitsBy(f.calls, 3)).toEqual([M() + 12]);
    expect(eventsOf(f.calls, "robbed")).toEqual([6]);
    expect([c.built.find((b) => b.uid === 1)!.health, c.built.find((b) => b.uid === 2)!.health]).toEqual([7 + M(), 6 + M()]);
  });

  it("robWall: a wall of 1 is left standing with it, and an odd one keeps the larger half", () => {
    const left = (health: number) => {
      const { c } = workOnce([laid(3, rob, 1)], { cards: [wall], course: { built: [built(1, wall, 0, { health })] } });
      return c.built.find((b) => b.uid === 1)!.health - M();
    };
    // The wall mends its M before the card to its right reads it.
    expect([1, 2, 7].map((h) => left(h))).toEqual([1, 2, 7].map((h) => Math.ceil((h + M()) / 2) - M()));
    const lone = workOnce([laid(3, rob, 0)], { cards: [wall], course: { built: [built(1, wall, 1, { health: 1 })] } });
    expect([hitsBy(lone.f.calls, 3), eventsOf(lone.f.calls, "robbed"), lone.c.built.find((b) => b.uid === 1)!.health]).toEqual([[M() + 1], [], 1 + M()]);
  });

  it("S19 unbatter: a wall to the right of a Gatepost takes a batter hit as a plain one", () => {
    const gatepost = stands("gatepost", { op: "unbatter", at: "right" });
    const r = rulesWith("fell", [gatepost, wall]);
    const c = { built: [built(1, gatepost, 0), built(2, wall, 1, { health: 10 })] } as never;
    expect([unbattered(c, r.data, 1), unbattered(c, r.data, 0)]).toEqual([true, false]);
  });
});

describe("P-mason: the walls' ops at the edges of their words", () => {
  const post = stands("post", { op: "mendWalls", at: "right", size: size(1) });
  const raise = move("raise", { op: "mendWalls", at: "all", size: size(1) });

  it("a mend while a Fold stands strikes the Fold's foe for the health given (the Fold's words: walls hit for what cards give), and a wall's own gain strikes nothing", () => {
    // A Gatepost on block 1, a Fold on 2, a wall on 3. The post gives each M; laid now, next to the Fold, it gives the Fold
    // the Fold's M besides, and once it stands it gives only its own.
    const course = { built: [built(2, fold, 1, { health: 10 }), built(3, wall, 2, { health: 10 })] };
    const { f } = workOnce([laid(1, post, 0)], { cards: [wall, fold], course });
    expect([hitsBy(f.calls, 2), hitsBy(f.calls, 3)]).toEqual([[M(), M()], [M()]]);
    const later = workOnce([], { cards: [wall, fold, post], course: { built: [built(1, post, 0), ...course.built] } });
    expect([hitsBy(later.f.calls, 2), hitsBy(later.f.calls, 3)]).toEqual([[M()], [M()]]);
  });

  it("a mend with no Fold standing strikes nothing", () => {
    const { f } = workOnce([laid(1, raise, 1)], { cards: [wall], course: { built: [built(2, wall, 0, { health: 10 })] } });
    expect(callsOf(f.calls, "hit")).toEqual([]);
  });

  it("a Rampart gains Guard for the health a mend gives it, as for its own (S16 guards: each of its mends)", () => {
    const { f } = workOnce([laid(1, raise, 1)], { cards: [rampart], course: { built: [built(2, rampart, 0, { health: 20 })] } });
    // Raise a Course's M is a mend of the Rampart's, so Wren gains M Guard from it (the Rampart's own fire is P-roads's).
    expect(callsOf(f.calls, "guard").map((g) => g.amount)).toContain(M());
  });

  // Regression (2026-12-22, a fresh player on Hard): laid beside Raise the Fold it hit for 13 and for 53, and gave no Guard
  // until its second turn.
  it("a Rampart just laid gives Guard for what a card next to it gives it, as much as it hits for; with no Fold it gains nothing yet", () => {
    const first = (standing: ReturnType<typeof built>[]) => workOnce([laid(1, rampart, 3), laid(9, stands("post", { op: "unbatter", at: "right" }), 4)], { cards: [rampart, wall, fold], course: { len: 5, built: standing } }).f;
    const under = first([built(2, fold, 0, { health: 10 }), built(3, wall, 1, { health: 10 }), built(4, wall, 2, { health: 10 })]);
    const hit = hitsBy(under.calls, 1)[0]!;
    expect(hit).toBeGreaterThan(M());
    expect(callsOf(under.calls, "guard").map((g) => g.amount)).toEqual([hit]);
    expect(callsOf(first([]).calls, "guard")).toEqual([]);
  });

  it("a mend reaches only walls standing: a flat wall and a thing that is not a wall gain nothing", () => {
    const post = stands("post", { op: "guard", size: size(1) });
    const { c } = workOnce([laid(1, raise, 2)], { cards: [wall, post], course: { built: [built(2, wall, 0, { health: 0, flat: true }), built(3, post, 1)] } });
    // The flat wall stands again by its own fire, with its own mend only; Raise a Course on block 3 mends it after that.
    expect(c.built.find((b) => b.uid === 3)!.health).toBe(0);
    expect(c.built.find((b) => b.uid === 2)!.health).toBe(M() + M());
  });

  it("a mend to the right reaches only the walls to its right", () => {
    const { c } = workOnce([], { cards: [wall, post], course: { built: [built(1, wall, 0, { health: 10 }), built(2, post, 1), built(3, wall, 2, { health: 10 })] } });
    expect([c.built.find((b) => b.uid === 1)!.health, c.built.find((b) => b.uid === 3)!.health]).toEqual([10 + M(), 10 + M() + M()]);
  });

  it("Rob the Wall with no wall standing hits for its own M, and a flat wall is none", () => {
    const { f } = workOnce([laid(3, move("rob", { op: "robWall", who: "front", size: size(1) }), 0)], { cards: [wall], course: { built: [built(1, wall, 1, { health: 0, flat: true })] } });
    expect([hitsBy(f.calls, 3), eventsOf(f.calls, "robbed")]).toEqual([[M()], []]);
  });

  it("the front wall is the one on the last block, a Fold among them; a flat one is not", () => {
    const r = rulesWith("fell", [wall, fold]);
    const c = { built: [built(1, wall, 0, { health: 9 }), built(2, fold, 1, { health: 4 }), built(3, wall, 2, { health: 0, flat: true })] } as never;
    expect(frontWall(c, r.data)?.uid).toBe(2);
  });
});

describe("P-mason: the mason road's cards", () => {
  it("every card the skeleton gives P-mason is written (content/pool/mason.ts)", () => {
    expect(unwritten("P-mason")).toEqual([]);
  });

  /** A mason card's words at stone, as the pack says them. */
  const words = (key: keyof typeof MASON_KINDS): string => courseText(MASON_KINDS[key].course, 1, courseTuning(game));

  it("each mason op's card says what it does, at its numbers", () => {
    expect(words("raisecourse")).toContain(`Every wall standing gains ${2 * M()} health`);
    expect(words("behindwall")).toBe(`Hit the front foe for ${M()} and the health of the wall nearest the foes. That wall loses half its health.`);
  });

  it("the ops that grow with the walls standing say so to the routes measure, and the others name no count", () => {
    const scales = (key: string) => courseScales(game, game.content.cards[`delve_${key}` as keyof typeof game.content.cards]!);
    expect(scales("raisecourse")).toEqual(["course:drystone walls standing on the course"]);
    expect([scales("behindwall"), scales("rebuild")]).toEqual([[], []]);
  });

  it("the family's written-out words and prices are their sources' (scales.ts SCALES.wall, value.ts FOE_HP)", () => {
    expect([WALLS_SCALE, FOE_HP_AT_LEAF]).toEqual([SCALES.wall, FOE_HP]);
  });

  it("a mend is worth its health at the leaf, and more while a Fold stands to strike for it; Buttress is worth its hits only beside a wall to its right", () => {
    const mend = { op: "mendWalls", at: "right", size: size(2) } as const;
    const back = MASON_KINDS.buttress.course.ops[0];
    const r = (foldUp: boolean, walls = 2) => ({
      c: { built: [built(1, stands("post", mend), 0), ...[2, 3].slice(0, walls).map((uid) => built(uid, wall, uid - 1, { health: 10 }))] },
      t: courseTuning(game),
      b: { foes: 1, night: 0, threat: 100, m: M(), step: 3, ore: 1 },
      data: rulesWith("fell", [wall, stands("post", mend)]).data,
      fold: foldUp ? built(9, fold, 3) : null,
    });
    const thing = built(1, stands("post", mend), 0);
    const bare = WALL_OPS.mendWalls.worth(mend, 0, thing, r(false) as never);
    expect(bare).toBe(2 * 2 * M());
    expect(WALL_OPS.mendWalls.worth(mend, 0, thing, r(true) as never)).toBeGreaterThan(bare);
    expect([WALL_OPS.hitBack.worth(back, 0, thing, r(false) as never), WALL_OPS.hitBack.worth(back, 0, thing, r(false, 0) as never)]).toEqual([FOE_HP * 2 * M(), 0]);
  });
});

// A4 r2 integrator (2026-12-19; LN443, LN448, the A3 r2 true-text C6): Raise the Fold wears "Wall 10", and Pen Them In,
// "Every foe gains 1 Blinded for each wall standing on the course", left it out of its count. The pack's own cards.
describe("A4 r2: a wall is a wall to every card that counts walls (LN443)", () => {
  const real = (key: "fold" | "penin") => inline(key, MASON_KINDS[key].course as never);
  const penin = real("penin");
  const theFold = real("fold");
  const walls = (folds: number) => [
    ...Array.from({ length: folds }, (_, i) => built(10 + i, theFold, i, { health: 10 })),
    built(20, wall, folds, { health: 10 }),
    built(21, wall, folds + 1, { health: 10 }),
  ];

  it("Pen Them In counts Raise the Fold standing: the Fold and two walls give every foe 3 Blinded", () => {
    const { f } = workOnce([laid(3, penin, 3)], { foes: [{}, {}], cards: [wall, theFold], course: { built: walls(1) } });
    expect([f.stacks.get(stackKey(100, "blinded")), f.stacks.get(stackKey(101, "blinded"))]).toEqual([3, 3]);
  });

  it("the Fold still counts the other walls, as its face says: with two of them it gives 3 times its size, and a second Fold changes nothing", () => {
    const op = MASON_KINDS.fold.course.ops[0] as Parameters<typeof foldCounted>[0];
    const data = rulesWith("fell", [wall, theFold]).data;
    const read = (folds: number) => {
      const c = { built: walls(folds) } as never;
      return [foldCounted(op, c, data), foldGives(op, c, data, courseTuning(game))];
    };
    expect([read(0), read(1), read(2)]).toEqual([[2, 3], [2, 3], [2, 3]]);
  });

  // Regression (2026-12-21): the rules' page said "the walls standing, counted from the second", straight after "each
  // wall, the Fold among them", so a player with the Fold and one wall waited for a step the Work never gives.
  it("the rules' page says the count as the Work reads it: the other walls and no Fold, with the size once for one, 3, 6 and 10 times for two, three and four", () => {
    const op = MASON_KINDS.fold.course.ops[0] as Parameters<typeof foldGives>[0];
    const data = rulesWith("fell", [wall, theFold]).data;
    const gives = (others: number, from = op.from) => {
      const c = { built: [built(10, theFold, 0, { health: 10 }), ...Array.from({ length: others }, (_, i) => built(20 + i, wall, 1 + i, { health: 10 }))] } as never;
      return foldGives({ ...op, from }, c, data, courseTuning(game));
    };
    const text = (id: string) => course.rules.find((r) => r.id === id)!.text;
    expect([gives(0), gives(1)]).toEqual([1, 1]);
    expect(text("course.fold-strike")).toContain(`It gives its own size, ${gives(2)} times that with two other walls standing, ${gives(3)} times with three, ${gives(4)} times with four, and more after. It never counts itself or a second Fold.`);
    expect(text("course.count")).toContain("Raise the Fold the other walls standing from the second,");
    // Under Mason's Plumb it pays from the first of them, and a Fold alone gives no more.
    expect([gives(0, KEEP.masonplumb.from), gives(1, KEEP.masonplumb.from)]).toEqual([1, 3]);
    expect(KEEPSAKE_WORDS.masonplumb).toContain("Raise the Fold counts from the first other wall.");
  });
});
