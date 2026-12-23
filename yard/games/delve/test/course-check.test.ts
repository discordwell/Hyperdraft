// `course.check` (T4 unit course; synthesis 6.1 and 16.3): the course's data on content holds the rules, and each
// way to break them, planted as JSON on the fixture, is a fault. The same breaks written in TypeScript do not compile.
// T4 round 4 adds round 5's and round 6's: a spike grows or counts, a road's kind (`feeds`), `beside`, the three
// scalers' ops in their new shapes, and the roads' tuning keys (16.0 item 5).

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, Game, Json, MechFault } from "../../../packages/core/src/index.ts";
import { course } from "../mechanics/course/index.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import type { CourseCardData } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { fixture, foeId, withCard, withTuning } from "./helpers/course-fixture.ts";

const faults = (game: Game): readonly MechFault[] => course.check(game);
const json = (d: CourseCardData): { [key: string]: Json } => JSON.parse(JSON.stringify(d)) as { [key: string]: Json };
/** The fault of a code whose words hold `words`, or undefined. */
const found = (game: Game, code: string, words: string | RegExp) => faults(game).find((f) => f.code === code && (typeof words === "string" ? f.message.includes(words) : words.test(f.message)));

/** The fixture with one case's course data replaced. */
function withCase(key: string, mech: Json | undefined): Game {
  const id = `fx_${key}` as keyof Game["content"]["cases"];
  const def = fixture.content.cases[id] as CaseDef;
  const planted: CaseDef = { ...def, mech: mech === undefined ? {} : { [COURSE]: mech } };
  return { ...fixture, content: { ...fixture.content, cases: { ...fixture.content.cases, [id]: planted } } };
}

/** The fixture with one foe changed. */
function withFoe(key: string, change: (def: EnemyDef) => EnemyDef): Game {
  const id = foeId(key);
  return { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [id]: change(fixture.content.enemies[id] as EnemyDef) } } };
}

describe("course.check on the fixture", () => {
  it("the fixture's twenty kinds, foes, fights and tuning hold the rules", () => {
    expect(faults(fixture)).toEqual([]);
  });
});

describe("16.3's breaks, each planted as JSON and caught by course.check", () => {
  it("break: a card that changes the card to its left, caught by course.check", () => {
    const left = { ...json(KINDS.chisel.course), ops: [{ op: "hit", who: "farthest", size: { m: 1, plus: 0 } }, { op: "tier", at: "prev", n: 1 }] };
    expect(found(withCard("chisel", left), "card", "no card changes a card to its left")).toBeDefined();
  });

  it("break: a spike with a top (Temper stops at three), on its spike data or on its op, caught by course.check", () => {
    const temper = json(KINDS.temper.course);
    expect(found(withCard("temper", { ...temper, spike: { grows: 0, ring: "ring", top: 3 } }), "card", "has a top")).toBeDefined();
    expect(found(withCard("temper", { ...temper, ops: [{ op: "edgeTier", count: "edges", top: 3 }] }), "card", "has a top")).toBeDefined();
  });

  it("break: a spike marked used up, caught by course.check", () => {
    expect(found(withCard("temper", { ...json(KINDS.temper.course), usedUp: true }), "card", "a spike is never used up")).toBeDefined();
  });

  // A3 r1: planted on Struck Lode, the growing spike the pool kept (its Light the Room reads a count, bold B3).
  it("break: a spike with no ring, or a condition, or that does not grow, caught by course.check", () => {
    const { spike: _, ...noSpike } = json(KINDS.lode.course);
    expect(found(withCard("lode", noSpike), "card", "a spike with no ring")).toBeDefined();
    expect(found(withCard("lode", { ...noSpike, spike: { grows: 1 } }), "card", "a spike with no ring")).toBeDefined();
    expect(found(withCard("lode", { ...noSpike, spike: { grows: 1, ring: "ring", when: "lit" } }), "card", "has a condition")).toBeDefined();
    expect(found(withCard("lode", { ...noSpike, spike: { grows: 0, ring: "ring" } }), "card", "adds to its number at every Work")).toBeDefined();
  });

  it("break: a block that takes only edges (LN3), on a card or on a fight, caught by course.check", () => {
    expect(found(withCard("pick", { ...json(KINDS.pick.course), blocks: ["edge"] }), "card", "no block asks for a kind of card")).toBeDefined();
    expect(found(withCase("wolf", { place: "fell", blocks: [null, null, null, "edge"] }), "case", "no block asks for a kind of card")).toBeDefined();
  });

  it("break: a card wider than any course, caught by course.check", () => {
    expect(found(withCard("sledge", json(KINDS.sledge.course), { base: 9, upgraded: 9 }), "width", "wider than any course")).toBeDefined();
  });

  it("a width that changes with the tier, and a card that takes no block", () => {
    expect(found(withCard("mattock", json(KINDS.mattock.course), { base: 2, upgraded: 1 }), "width", "does not change with its tier")).toBeDefined();
    expect(found(withCard("pick", json(KINDS.pick.course), { base: 0, upgraded: 0 }), "width", "every card takes a block")).toBeDefined();
  });

  it("break: a built thing that leaves its block by any way but Topple, caught by course.check", () => {
    expect(found(withCard("wall", { ...json(KINDS.wall.course), usedUp: true }), "card", "leaves its block only by Topple")).toBeDefined();
  });

  it("wall data on a card that does not stand, and spike data on a card that is not a spike", () => {
    expect(found(withCard("brace", { ...json(KINDS.brace.course), wall: { health: { m: 2, plus: 0 }, mend: { m: 1, plus: 0 } } }), "card", "does not stand")).toBeDefined();
    expect(found(withCard("pick", { ...json(KINDS.pick.course), spike: { grows: 1, ring: "ring" } }), "card", "not a spike")).toBeDefined();
  });

  it("an op the course does not know, and a card with no course data", () => {
    expect(found(withCard("pick", { ...json(KINDS.pick.course), ops: [{ op: "heal", n: 3 }] }), "card", "op the course does not know")).toBeDefined();
    expect(found(withCard("pick", null), "card", "is missing")).toBeDefined();
  });

  // T3 round 4 (promise 25): Drive Home's count is the things standing (`hitStanding`). Its old op, a size again for each
  // fire before it, is gone; a card that still names it would fire as nothing the rules say.
  it("break: a card with Drive Home's old op `follow` (the fires before it), caught by course.check as an op it does not know", () => {
    const old = { ...json(KINDS.drive.course), ops: [{ op: "follow", who: "front", size: { m: 1, plus: 0 } }] };
    expect(found(withCard("drive", old), "card", "op the course does not know: follow")).toBeDefined();
    expect(found(withCard("drive", json(KINDS.drive.course)), "card", "")).toBeUndefined();
  });

  it("a foe's hit word the course does not read, and a foe that does not say whether it is a night thing", () => {
    const burning = withFoe("wolf", (d) => ({ ...d, pattern: { ...d.pattern, actions: [{ ...d.pattern.actions[0], effect: [{ op: "attack", amount: 7, times: 1, flags: ["burn"] }] }] } }));
    expect(found(burning, "foe", "hit word burn")).toBeDefined();
    expect(found(withFoe("wolf", (d) => ({ ...d, mech: {} })), "foe", "night thing")).toBeDefined();
  });

  it("a fight with no place, and a fight lit by a flag the content does not state", () => {
    expect(found(withCase("wolf", undefined), "case", "names its place")).toBeDefined();
    expect(found(withCase("wolf", { place: "fell", litWhen: "fx_dew" }), "case", "not one the content states")).toBeDefined();
  });

  // A3 r1 cap 1 (bold B8): the cap is 0, no top, as decided; under a cap a course past it is still caught, and with no
  // top a course of no blocks, and a cap that is no whole number.
  it("the tuning: a course past a cap, a course of no blocks, a cap that is no count, and the caves' Ravenous with no status to give", () => {
    expect(found(withTuning({ cap: 8, lengths: [4, 5, 9] }), "tuning", "from 1 block to the cap")).toBeDefined();
    expect(found(withTuning({ lengths: [4, 0, 6] }), "tuning", "a course is 1 block or more")).toBeDefined();
    expect(found(withTuning({ cap: -1 }), "tuning", "cap is 0 (no top)")).toBeDefined();
    expect(found({ ...fixture, statuses: fixture.statuses!.filter((d) => d.id !== "ravenous") }, "tuning", "no status ravenous")).toBeDefined();
  });

  // Round 5 (16.0 item 5; 16.3): a spike grows (Light the Room, Struck Lode) or counts (Raise the Fold, Temper).
  it("break: a spike that neither grows nor counts, and one that does both, caught by course.check", () => {
    const temper = json(KINDS.temper.course);
    expect(found(withCard("temper", { ...temper, ops: [] }), "card", "a spike that neither grows nor counts")).toBeDefined();
    expect(found(withCard("fold", { ...json(KINDS.fold.course), spike: { grows: 1, ring: "ring" } }), "card", "a spike that grows and counts")).toBeDefined();
    expect(found(withCard("temper", { ...temper, spike: { grows: 1, ring: "ring" } }), "card", "a spike that grows and counts")).toBeDefined();
    expect(found(withCard("lightroom", { ...json(KINDS.lightroom.course), spike: { grows: -1, ring: "ring" } }), "card", "grows is not a whole number from 0")).toBeDefined();
  });

  it("break: a card whose `feeds` names no road's kind, or that feeds a road and does not stand, caught by course.check", () => {
    expect(found(withCard("wall", { ...json(KINDS.wall.course), feeds: "tower" }), "card", "feeds is not one of cairn, wall")).toBeDefined();
    expect(found(withCard("drive", { ...json(KINDS.drive.course), feeds: "cairn" }), "card", "feeds is on a card that does not stand (move)")).toBeDefined();
    expect(found(withCard("temper", { ...json(KINDS.temper.course), feeds: "wall" }), "card", "feeds is on a card that does not stand (spike)")).toBeDefined();
  });

  it("break: `beside` on a card that is not built, or not a yes or no, caught by course.check; `beside: false` is no fault", () => {
    expect(found(withCard("pick", { ...json(KINDS.pick.course), beside: true }), "card", "beside is on a card that is not built (edge)")).toBeDefined();
    expect(found(withCard("lamp", { ...json(KINDS.lamp.course), beside: "yes" }), "card", "beside is true, false or absent")).toBeDefined();
    expect(faults(withCard("temper", { ...json(KINDS.temper.course), beside: false }))).toEqual([]);
  });

  // The scalers' ops before round 5 (T4 round 3's data): each field the course no longer reads is refused by name, so a
  // card written to the old shape is a fault and never fires as nothing.
  it("break: Temper's round 4 op (`edgeTier` reaching to the right, `per` 1), caught by course.check as fields it does not know", () => {
    const old = { ...json(KINDS.temper.course), ops: [{ op: "edgeTier", at: "right", per: 1 }] };
    expect(found(withCard("temper", old), "card", "(edgeTier) has a field the course does not know: at")).toBeDefined();
    expect(found(withCard("temper", old), "card", "(edgeTier) has a field the course does not know: per")).toBeDefined();
    expect(found(withCard("temper", old), "card", "(edgeTier) has no proper count")).toBeDefined();
    expect(found(withCard("temper", { ...old, ops: [{ op: "edgeTier", count: "edges", at: "right", per: 1 }] }), "card", "has a field the course does not know: at")).toBeDefined();
  });

  it("break: the Fold's round 4 op (`foldMend` with `per`), and a count that pays from no wall, caught by course.check", () => {
    const fold = json(KINDS.fold.course);
    expect(found(withCard("fold", { ...fold, ops: [{ op: "foldMend", who: "front", count: "wall", from: 2, per: 4 }] }), "card", "(foldMend) has a field the course does not know: per")).toBeDefined();
    expect(found(withCard("fold", { ...fold, ops: [{ op: "foldMend", per: 4, who: "front" }] }), "card", "(foldMend) has no proper count")).toBeDefined();
    expect(found(withCard("fold", { ...fold, ops: [{ op: "foldMend", who: "front", count: "wall", from: 0 }] }), "card", "(foldMend) has no proper from")).toBeDefined();
    expect(found(withCard("fold", { ...fold, ops: [{ op: "foldMend", who: "front", count: "edge", from: 2 }] }), "card", "(foldMend) has no proper count")).toBeDefined();
  });

  it("break: Drive Home's round 4 op (`hitStanding` counting every thing, with no kind and no base), caught by course.check", () => {
    const old = { ...json(KINDS.drive.course), ops: [{ op: "hitStanding", who: "front", size: { m: 1, plus: 0 } }] };
    expect(found(withCard("drive", old), "card", "(hitStanding) has no proper count")).toBeDefined();
    expect(found(withCard("drive", old), "card", "(hitStanding) has no proper base")).toBeDefined();
    expect(found(withCard("drive", { ...old, ops: [{ op: "hitStanding", who: "front", size: { m: 1, plus: 0 }, count: "cairn", base: -1 }] }), "card", "(hitStanding) has no proper base")).toBeDefined();
  });

  it("each road's tuning key out of its set is a fault: the Fold's shape, Topple under a Fold, Temper's step, ring, bar and Work of setting", () => {
    const bad: readonly [string, Record<string, unknown>][] = [
      ["foldShape", { foldShape: "cube" }],
      ["toppleFold", { toppleFold: -1 }],
      ["temperPer", { temperPer: 0 }],
      ["temperPer", { temperPer: [1, 1, 2, 0, 4] }],
      ["temperRings", { temperRings: "yes" }],
      ["temperBar", { temperBar: "tier" }],
      // A4 r2 (LN456): the old bars "worked" and "card" are gone, and the steps' shape is its own switch.
      ["temperBar", { temperBar: "card" }],
      ["temperShape", { temperShape: "square" }],
      ["temperSet", { temperSet: "never" }],
      ["temperGrows", { temperGrows: "yes" }],
    ];
    for (const [key, change] of bad) expect([key, faults(withTuning(change as never)).map((f) => f.path)]).toEqual([key, [`content.tuning.mech.course.${key}`]]);
    // Every arm the forks name is in its set (bible/forks.json mason-blow, temper-step).
    for (const change of [{ foldShape: "square" }, { toppleFold: 1 }, { temperPer: 2 }, { temperShape: "same" }, { temperRings: false }, { temperBar: "place" }, { temperBar: "every" }, { temperBar: "raised" }, { temperShape: "flat" }, { temperSet: "waits" }, { temperSet: "whole" }, { temperGrows: false }])
      expect([change, faults(withTuning(change as never))]).toEqual([change, []]);
  });

  it("the same breaks written in TypeScript do not compile", () => {
    // @ts-expect-error: a word that points left is not a `Where`.
    const left: CourseCardData = { kind: "edge", ops: [{ op: "tier", at: "prev", n: 1 }] };
    // @ts-expect-error: a spike has no top.
    const top: CourseCardData = { kind: "spike", ops: [], spike: { grows: 1, ring: "ring", top: 3 } };
    // @ts-expect-error: Temper's op reaches no block of its own: where it stands is its reach (round 5).
    const reach: CourseCardData = { kind: "spike", ops: [{ op: "edgeTier", count: "edges", at: "right" }], spike: { grows: 0, ring: "ring" } };
    // @ts-expect-error: a road counts a kind it names, and no other.
    const kind: CourseCardData = { kind: "stands", feeds: "tower", ops: [] };
    expect([left, top, reach, kind]).toHaveLength(4);
  });
});
