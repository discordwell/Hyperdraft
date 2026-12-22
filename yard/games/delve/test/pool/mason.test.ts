// Part P-mason's tests (A3 r1): the walls' new ops S17 to S21 on a fake fight (test/pool/kit.ts), and the mason road's
// cards written. The contract seat wrote the first seven failing (2026-12-12); P-mason made each pass in
// mechanics/course/ops/walls.ts and content/pool/mason.ts and added the rest: what each op does at the edges of its
// words (a Fold standing, a Rampart, a block taken, junk in the discard pile), the real port's verb, and each card's
// words.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { MASON_KINDS } from "../../content/pool/mason.ts";
import { course } from "../../mechanics/course/index.ts";
import { KEEP, KEEPSAKE_WORDS } from "../../mechanics/course/keepsakes.ts";
import { FOE_HP_AT_LEAF, WALLS_SCALE, WALL_OPS, frontWall, unbattered, wallPort } from "../../mechanics/course/ops/walls.ts";
import { SCALES, courseScales } from "../../mechanics/course/scales.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { FOE_HP } from "../../mechanics/course/value.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { callsOf, eventsOf, hitsBy, stackKey } from "../helpers/fake-port.ts";
import { foldCounted, foldSteps } from "../../mechanics/course/standing.ts";
import { M, built, inline, laid, move, rulesWith, size, stands, unwritten, workOnce } from "./kit.ts";

const wall = inline("wall", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } });
/** A Fold as the pack's: it reads the walls standing from the second, and is a wall itself. */
const fold = inline("fold", { kind: "spike", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: size(2), mend: size(1) }, spike: { grows: 0, ring: "ring" } });
const rampart = inline("rampart", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(3), mend: size(1), guards: true } });

describe("P-mason: the walls' ops (synthesis 12.2 S17 to S21)", () => {
  it("S17 mendWalls right: Buttress mends each wall to its right M at every Work", () => {
    const buttress = stands("buttress", { op: "mendWalls", at: "right", size: size(1) });
    const { c } = workOnce([laid(1, buttress, 0)], { cards: [wall], course: { built: [built(2, wall, 1, { health: 10 })] } });
    const w = c.built.find((b) => b.uid === 2)!;
    // The wall's own fire mends its own mend (M) too, after Buttress's M.
    expect(w.health).toBe(10 + M() + M());
  });

  it("S17 mendWalls all own: Raise a Course has every wall mend its own mend now, once more", () => {
    const raise = move("raise", { op: "mendWalls", at: "all", size: "own" });
    const { c } = workOnce([laid(1, raise, 1)], { cards: [wall], course: { built: [built(2, wall, 0, { health: 10 })] } });
    expect(c.built.find((b) => b.uid === 2)!.health).toBe(10 + M() + M());
  });

  it("S18 guardFrom: Behind the Wall gives Guard equal to the health of the wall nearest the foes", () => {
    const behind = move("behind", { op: "guardFrom", what: "frontWall" });
    const { f } = workOnce([laid(3, behind, 0)], { cards: [wall], course: { built: [built(1, wall, 1, { health: 7 }), built(2, wall, 2, { health: 12 })] } });
    // Walls fire after it in the Work, so it reads their health as the Work reaches it: the nearer, block 3's, 12.
    expect(f.guard).toBe(12);
  });

  it("S19 unbatter: a wall to the right of a Gatepost takes a batter hit as a plain one", () => {
    const gatepost = stands("gatepost", { op: "unbatter", at: "right" });
    const r = rulesWith("fell", [gatepost, wall]);
    const c = { built: [built(1, gatepost, 0), built(2, wall, 1, { health: 10 })] } as never;
    expect([unbattered(c, r.data, 1), unbattered(c, r.data, 0)]).toEqual([true, false]);
  });

  it("S20 rebuild: Rebuild stands a wall from the discard pile on the next block", () => {
    const rebuild = move("rebuild", { op: "rebuild", kind: "wall", at: "next" });
    const { f, c } = workOnce([laid(1, rebuild, 0)], { cards: [wall], fight: (x) => void x.discard.push({ uid: 9, card: wall.card, tier: 1 }) });
    expect(c.built.map((b) => [b.uid, b.at])).toEqual([[9, 1]]);
    expect(eventsOf(f.calls, "rebuilt")).toEqual([1]);
  });

  it("S21 refire: Staggered Stones has every wall to its right fire once more this Work", () => {
    const staggered = move("staggered", { op: "refire", at: "right", kind: "wall" });
    const { f } = workOnce([laid(1, staggered, 0)], { cards: [wall], course: { built: [built(2, wall, 1, { health: 10 }), built(3, wall, 2, { health: 10 })] } });
    expect(callsOf(f.calls, "fired").filter((x) => x.card === 2 || x.card === 3).length).toBe(4);
  });
});

describe("P-mason: the walls' ops at the edges of their words", () => {
  const buttress = stands("buttress", { op: "mendWalls", at: "right", size: size(1) });
  const raise = move("raise", { op: "mendWalls", at: "all", size: size(1) });

  it("a mend while a Fold stands strikes the Fold's foe for the health gained (the Fold's words: every wall hits for the health it gains)", () => {
    // Buttress on block 1, a Fold on 2 (one wall: no step yet), a wall on 3. Buttress mends the Fold and the wall M each.
    const { f } = workOnce([laid(1, buttress, 0)], { cards: [wall, fold], course: { built: [built(2, fold, 1, { health: 10 }), built(3, wall, 2, { health: 10 })] } });
    expect(hitsBy(f.calls, 2)[0]).toBe(M());
    expect(hitsBy(f.calls, 3)[0]).toBe(M());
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

  it("a mend reaches only walls standing: a flat wall and a thing that is not a wall gain nothing", () => {
    const post = stands("post", { op: "guard", size: size(1) });
    const { c } = workOnce([laid(1, raise, 2)], { cards: [wall, post], course: { built: [built(2, wall, 0, { health: 0, flat: true }), built(3, post, 1)] } });
    // The flat wall stands again by its own fire, with its own mend only; Raise a Course on block 3 mends it after that.
    expect(c.built.find((b) => b.uid === 3)!.health).toBe(0);
    expect(c.built.find((b) => b.uid === 2)!.health).toBe(M() + M());
  });

  it("Buttress mends only the walls to its right", () => {
    const { c } = workOnce([], { cards: [wall, buttress], course: { built: [built(1, wall, 0, { health: 10 }), built(2, buttress, 1), built(3, wall, 2, { health: 10 })] } });
    expect([c.built.find((b) => b.uid === 1)!.health, c.built.find((b) => b.uid === 3)!.health]).toEqual([10 + M(), 10 + M() + M()]);
  });

  // Fails until work.ts `nextEmpty` (P-roads's) leaves Rebuild out: it says "nothing is in the next block for it to
  // change" whenever that block is empty, which for Rebuild is the case it works in (L52: the line says what happened).
  it("a Rebuild that stands a wall is not said to have done nothing (work.ts nextEmpty must skip rebuild)", () => {
    const rebuild = move("rebuild", { op: "rebuild", kind: "wall", at: "next" });
    const { f } = workOnce([laid(1, rebuild, 0)], { cards: [wall], fight: (x) => void x.discard.push({ uid: 9, card: wall.card, tier: 1 }) });
    expect([eventsOf(f.calls, "rebuilt"), eventsOf(f.calls, "nothing")]).toEqual([[1], []]);
  });

  it("Rebuild stands nothing on a block a card is laid on, and the wall stays in the discard pile", () => {
    const rebuild = move("rebuild", { op: "rebuild", kind: "wall", at: "next" });
    const pick = inline("pick", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });
    const { f, c } = workOnce([laid(1, rebuild, 0), laid(2, pick, 1)], { cards: [wall], fight: (x) => void x.discard.push({ uid: 9, card: wall.card, tier: 1 }) });
    expect(c.built).toEqual([]);
    expect(f.discard.map((d) => d.uid)).toEqual([9]);
  });

  it("Rebuild does not stand a wall on a frozen block", () => {
    const rebuild = move("rebuild", { op: "rebuild", kind: "wall", at: "next" });
    // A course of four on the meadow, the last three blocks frozen: block 2 is under the rime.
    const { c, f } = workOnce([laid(1, rebuild, 0)], { cards: [wall], course: { rime: { n: 3, until: 99 } }, fight: (x) => void x.discard.push({ uid: 9, card: wall.card, tier: 1 }) });
    expect(c.built).toEqual([]);
    expect(f.discard).toHaveLength(1);
  });

  it("Rebuild takes the first wall in the discard pile past a card that is not one, and junk the course never lays", () => {
    const rebuild = move("rebuild", { op: "rebuild", kind: "wall", at: "next" });
    const brace = inline("brace", { kind: "move", ops: [{ op: "guard", size: size(1) }] });
    const { c } = workOnce([laid(1, rebuild, 0)], {
      cards: [wall, brace],
      fight: (x) => void x.discard.push({ uid: 7, card: "delve_rubble", tier: 1 }, { uid: 8, card: brace.card, tier: 1 }, { uid: 9, card: wall.card, tier: 2 }),
    });
    expect(c.built.map((b) => [b.uid, b.at, b.tier])).toEqual([[9, 1, 2]]);
  });

  it("a wall Rebuild stands is built as one laid there: it stands with its health and, under a Fold, strikes at once", () => {
    const rebuild = move("rebuild", { op: "rebuild", kind: "wall", at: "next" });
    // The Fold on block 3 with one other wall (block 4) standing; Rebuild on block 1 stands a wall on block 2.
    const { f, c } = workOnce([laid(1, rebuild, 0)], {
      cards: [wall, fold],
      course: { built: [built(5, fold, 2, { health: 10 }), built(6, wall, 3, { health: 10 })] },
      fight: (x) => void x.discard.push({ uid: 9, card: wall.card, tier: 1 }),
    });
    expect(c.built.find((b) => b.uid === 9)!.health).toBe(2 * M());
    expect(callsOf(f.calls, "built").map((b) => b.card)).toEqual([9]);
    // It struck as it was built (the tuning's foldFresh "whole": its own mend and the Fold's step).
    expect(hitsBy(f.calls, 9).length).toBe(1);
  });

  it("Staggered Stones fires a wall laid to its right this Work twice: built, then mended", () => {
    const staggered = move("staggered", { op: "refire", at: "right", kind: "wall" });
    const { c } = workOnce([laid(1, staggered, 0), laid(2, wall, 1)], { cards: [wall] });
    expect(c.built.find((b) => b.uid === 2)!.health).toBe(2 * M() + M());
  });

  it("Staggered Stones under a Fold: each wall to its right strikes twice", () => {
    const staggered = move("staggered", { op: "refire", at: "right", kind: "wall" });
    const { f } = workOnce([laid(1, staggered, 0)], { cards: [wall, fold], course: { built: [built(2, fold, 1, { health: 10 }), built(3, wall, 2, { health: 10 })] } });
    expect(hitsBy(f.calls, 3)).toHaveLength(2);
  });

  it("Staggered Stones leaves a card that is not a wall to fire once", () => {
    const staggered = move("staggered", { op: "refire", at: "right", kind: "wall" });
    const buttress2 = stands("buttress", { op: "mendWalls", at: "right", size: size(1) });
    const { f } = workOnce([laid(1, staggered, 0)], { cards: [wall, buttress2], course: { built: [built(2, buttress2, 1)] } });
    expect(callsOf(f.calls, "fired").filter((x) => x.card === 2)).toHaveLength(1);
  });

  it("Behind the Wall with no wall standing gives no Guard", () => {
    const behind = move("behind", { op: "guardFrom", what: "frontWall" });
    const { f } = workOnce([laid(3, behind, 0)], { cards: [wall], course: { built: [built(1, wall, 1, { health: 0, flat: true })] } });
    expect(f.guard).toBe(0);
  });

  it("the front wall is the one on the last block, a Fold among them; a flat one is not", () => {
    const r = rulesWith("fell", [wall, fold]);
    const c = { built: [built(1, wall, 0, { health: 9 }), built(2, fold, 1, { health: 4 }), built(3, wall, 2, { health: 0, flat: true })] } as never;
    expect(frontWall(c, r.data)?.uid).toBe(2);
  });
});

describe("P-mason: the real port's wall verb", () => {
  /** An encounter with just its piles and the deck, enough for core's zone moves. */
  function enc(discard: readonly number[], deck: Readonly<Record<number, { readonly card: string; readonly tier: number }>>): EncSim {
    const run = { deck: Object.fromEntries(Object.entries(deck).map(([u, d]) => [u, { uid: Number(u), ...d }])) };
    const piles = { window: [], unseen: [], hand: [], discard: [...discard], exhausted: [], habits: [], resolving: null };
    return { run, enc: { piles, pending: null }, log: { emit: () => undefined } } as unknown as EncSim;
  }

  it("fromDiscard takes the first card the pick names, oldest first, out of the discard pile to stand", () => {
    const es = enc([4, 5, 6], { 4: { card: "delve_brace", tier: 1 }, 5: { card: "delve_wall", tier: 2 }, 6: { card: "delve_turf", tier: 1 } });
    const got = wallPort(es).fromDiscard((card) => card === "delve_wall" || card === "delve_turf");
    expect(got).toEqual({ uid: 5, card: "delve_wall", tier: 2 });
    expect([es.enc.piles.discard, es.enc.piles.exhausted]).toEqual([[4, 6] as CardUid[], [5] as CardUid[]]);
  });

  it("fromDiscard answers null and moves nothing when no card fits", () => {
    const es = enc([4], { 4: { card: "delve_brace", tier: 1 } });
    expect(wallPort(es).fromDiscard(() => false)).toBeNull();
    expect(es.enc.piles.discard).toEqual([4]);
  });
});

describe("P-mason: the mason road's cards", () => {
  it("every card the skeleton gives P-mason is written (content/pool/mason.ts)", () => {
    expect(unwritten("P-mason")).toEqual([]);
  });

  /** A mason card's words at stone, as the pack says them. */
  const words = (key: keyof typeof MASON_KINDS): string => courseText(MASON_KINDS[key].course, 1, courseTuning(game));

  it("each mason op's card says what it does, at its numbers", () => {
    expect(words("buttress")).toContain(`Each wall standing to its right gains ${2 * M()} health`);
    expect(words("raisecourse")).toContain(`Every wall standing gains ${2 * M()} health`);
    expect(words("behindwall")).toContain("Guard equal to the health of the wall nearest the foes");
    expect(words("gatepost")).toContain("A wall to its right takes a battering hit as a plain one");
    expect(words("rebuild")).toContain("A wall from your discard pile stands on the next block, if it is empty and not frozen");
    // Staggered Stones also rings (family noise's op, P-noise's words), so its own op's words are read alone.
    const say = { spike: false, grows: 0, beside: false, edges: "", starter: 1, tier: 1, own: 1, t: courseTuning(game), n: () => 0 };
    expect(WALL_OPS.refire.words(MASON_KINDS.staggered.course.ops[0], say)).toBe("every wall to its right fires once more");
  });

  it("the ops that grow with the walls standing say so to the routes measure, and the others name no count", () => {
    const scales = (key: string) => courseScales(game, game.content.cards[`delve_${key}` as keyof typeof game.content.cards]!);
    expect([scales("buttress"), scales("raisecourse"), WALL_OPS.refire.scales(MASON_KINDS.staggered.course.ops[0])]).toEqual([["course:drystone walls standing on the course"], ["course:drystone walls standing on the course"], ["course:drystone walls standing on the course"]]);
    expect([scales("behindwall"), scales("gatepost"), scales("rebuild")]).toEqual([[], [], []]);
  });

  it("the family's written-out words and prices are their sources' (scales.ts SCALES.wall, value.ts FOE_HP)", () => {
    expect([WALLS_SCALE, FOE_HP_AT_LEAF]).toEqual([SCALES.wall, FOE_HP]);
  });

  it("Buttress standing is worth its walls' mends at the leaf, and a Fold standing adds the strike", () => {
    const op = MASON_KINDS.buttress.course.ops[0];
    const r = (foldUp: boolean) => ({
      c: { built: [built(1, stands("buttress", op), 0), built(2, wall, 1, { health: 10 }), built(3, wall, 2, { health: 10 })] },
      t: courseTuning(game),
      b: { foes: 1, night: 0, threat: 100, m: M(), step: 3, ore: 1 },
      data: rulesWith("fell", [wall, stands("buttress", op)]).data,
      fold: foldUp ? built(9, fold, 3) : null,
    });
    const thing = built(1, stands("buttress", op), 0);
    const bare = WALL_OPS.mendWalls.worth(op, 0, thing, r(false) as never);
    expect(bare).toBe(2 * 2 * M());
    expect(WALL_OPS.mendWalls.worth(op, 0, thing, r(true) as never)).toBeGreaterThan(bare);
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

  it("the Fold still counts the other walls, as its face says: two other walls give its first step, and a second Fold changes nothing", () => {
    const op = MASON_KINDS.fold.course.ops[0] as Parameters<typeof foldCounted>[0];
    const data = rulesWith("fell", [wall, theFold]).data;
    const read = (folds: number) => {
      const c = { built: walls(folds) } as never;
      return [foldCounted(op, c, data), foldSteps(op, c, data, courseTuning(game))];
    };
    expect([read(0), read(1), read(2)]).toEqual([[2, 1], [2, 1], [2, 1]]);
  });

  // Regression (2026-12-21): the rules' page said "the walls standing, counted from the second", straight after "each
  // wall, the Fold among them", so a player with the Fold and one wall waited for a step the Work never gives.
  it("the rules' page says the count as the Work reads it: the other walls and no Fold, with the size once, 3 and 6 times for two, three and four", () => {
    const op = MASON_KINDS.fold.course.ops[0] as Parameters<typeof foldSteps>[0];
    const data = rulesWith("fell", [wall, theFold]).data;
    const steps = (others: number, from = op.from) => {
      const c = { built: [built(10, theFold, 0, { health: 10 }), ...Array.from({ length: others }, (_, i) => built(20 + i, wall, 1 + i, { health: 10 }))] } as never;
      return foldSteps({ ...op, from }, c, data, courseTuning(game));
    };
    const times = (n: number) => (n === 1 ? "once" : `${n} times`);
    const text = (id: string) => course.rules.find((r) => r.id === id)!.text;
    expect(steps(1)).toBe(0);
    expect(text("course.fold-strike")).toContain(`The Fold counts the other walls standing, never itself or a second Fold. With two of them each wall gains the Fold's own size ${times(steps(2))}, with three ${times(steps(3))}, with four ${times(steps(4))}, and more after; with one, nothing more.`);
    expect(text("course.count")).toContain("Raise the Fold the other walls standing from the second,");
    // Under Mason's Plumb it pays from the first of them, and a Fold alone still gives nothing.
    expect([steps(0, KEEP.masonplumb.from), steps(1, KEEP.masonplumb.from)]).toEqual([0, 1]);
    expect(KEEPSAKE_WORDS.masonplumb).toContain("Raise the Fold counts from the first other wall.");
  });
});
