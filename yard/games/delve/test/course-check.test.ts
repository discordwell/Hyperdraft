// `course.check` (T4 unit course; synthesis 6.1 and 16.3): the course's data on content holds the rules, and each
// way to break them, planted as JSON on the fixture, is a fault. The same breaks written in TypeScript do not compile.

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
    expect(found(withCard("temper", { ...temper, spike: { grows: 1, ring: "ring", top: 3 } }), "card", "has a top")).toBeDefined();
    expect(found(withCard("temper", { ...temper, ops: [{ op: "edgeTier", at: "right", per: 1, top: 3 }] }), "card", "has a top")).toBeDefined();
  });

  it("break: a spike marked used up, caught by course.check", () => {
    expect(found(withCard("temper", { ...json(KINDS.temper.course), usedUp: true }), "card", "a spike is never used up")).toBeDefined();
  });

  it("break: a spike with no ring, or a condition, or that does not grow, caught by course.check", () => {
    const { spike: _, ...noSpike } = json(KINDS.lightroom.course);
    expect(found(withCard("lightroom", noSpike), "card", "a spike with no ring")).toBeDefined();
    expect(found(withCard("lightroom", { ...noSpike, spike: { grows: 1 } }), "card", "a spike with no ring")).toBeDefined();
    expect(found(withCard("lightroom", { ...noSpike, spike: { grows: 1, ring: "ring", when: "lit" } }), "card", "has a condition")).toBeDefined();
    expect(found(withCard("lightroom", { ...noSpike, spike: { grows: 0, ring: "ring" } }), "card", "adds to its number at every Work")).toBeDefined();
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

  it("the tuning: a course past the cap, and the caves' Ravenous with no status to give", () => {
    expect(found(withTuning({ lengths: [4, 5, 9] }), "tuning", "from 1 block to the cap")).toBeDefined();
    expect(found({ ...fixture, statuses: fixture.statuses!.filter((d) => d.id !== "ravenous") }, "tuning", "no status ravenous")).toBeDefined();
  });

  it("the same breaks written in TypeScript do not compile", () => {
    // @ts-expect-error: a word that points left is not a `Where`.
    const left: CourseCardData = { kind: "edge", ops: [{ op: "tier", at: "prev", n: 1 }] };
    // @ts-expect-error: a spike has no top.
    const top: CourseCardData = { kind: "spike", ops: [], spike: { grows: 1, ring: "ring", top: 3 } };
    expect([left, top]).toHaveLength(2);
  });
});
