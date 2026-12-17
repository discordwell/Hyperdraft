// Part P-edge's tests (A3 r1): the smith's new ops S15 and Keld's Heirloom's worked edge, on a fake fight
// (test/pool/kit.ts), and the smith's cards written. The contract seat wrote the first six failing (2026-12-12); P-edge
// made each pass in mechanics/course/ops/edges.ts and content/pool/edge.ts, and wrote the rest (2026-12-12): what a
// worked edge is in every way there is, a kept tier over a whole fight, and the smith's cards as the pack deals them.
// Temper's rule (B1, LN167 R1) is P-roads's; its data here.

import { describe, expect, it } from "vitest";
// A3 r2: the Work's unit tests run on the unit fixture's tuning (an edge worked by its metal, Temper's step 1); the
// shipped bar "card" and step 2 are read as SHIPPED where a test says so.
import { COURSE_TUNING as SHIPPED } from "../../mechanics/course/tuning.ts";
import { COURSE_TUNING } from "../helpers/fake-port.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { EDGE_OPS, edgeFieldWords, workedCard, workedRuleWords } from "../../mechanics/course/ops/edges.ts";
import { SCALES } from "../../mechanics/course/scales.ts";
import { temperTiers } from "../../mechanics/course/standing.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { work } from "../../mechanics/course/work.ts";
import type { CourseState, CourseTuning, LaidCard } from "../../mechanics/types.ts";
import { callsOf, courseOf, eventsOf, fakeFight, lay } from "../helpers/fake-port.ts";
import type { FakeFight } from "../helpers/fake-port.ts";
import type { Inline } from "./kit.ts";
import { STONE, inline, laid, move, rulesWith, size, unwritten, workOnce } from "./kit.ts";

/** Several Works of one fight on the meadow against one foe that stands through them: each row laid in turn on the same course. */
function works(rows: readonly (readonly LaidCard[])[], t: Partial<CourseTuning> = {}, cards: readonly Inline[] = []): { readonly f: FakeFight; readonly c: CourseState } {
  const c = courseOf("fell");
  const f = fakeFight([{ hp: 9999 }]);
  for (const row of rows) work(c, row, f.port, rulesWith("fell", cards, t));
  return { f, c };
}

const edge: Inline = inline("edge", { kind: "edge", ops: [{ op: "hit", who: "front", size: size(1) }] });
const temper: Inline = inline("temper", { kind: "spike", ops: [{ op: "edgeTier", count: "worked" }], spike: { grows: 0, ring: "ring" } });
const firedAt = (calls: ReturnType<typeof workOnce>["f"]["calls"], uid: number) => callsOf(calls, "fired").filter((c) => c.card === uid);

describe("P-edge: the smith's ops (synthesis 12.2 S15)", () => {
  it("S15 worked: after Keld's Mark a stone edge is worked, so a Temper to its left lifts it", () => {
    const mark = move("mark", { op: "worked", at: "laid" });
    const { f } = workOnce([laid(1, temper, 0), laid(2, mark, 1), laid(3, edge, 2)], { foes: [{ hp: 999 }], t: { temperSet: "whole" } });
    expect(firedAt(f.calls, 3)[0]?.tier).toBe(STONE + 1);
  });

  it("S15 tierKeep: Hone gives the next card a tier it keeps for the rest of the fight; promise 4", () => {
    const hone = move("hone", { op: "tierKeep", at: "next", n: 1 });
    const { f, c } = workOnce([laid(1, hone, 0), laid(2, edge, 1)], { foes: [{ hp: 999 }] });
    expect([firedAt(f.calls, 2)[0]?.tier, c.kept?.["2"], eventsOf(f.calls, "kept")]).toEqual([STONE + 1, 1, [1]]);
  });

  it("S15 timesPer: Edge on Edge has the next edge fire once more for each worked edge laid this Work", () => {
    const onEdge = move("onedge", { op: "timesPer", at: "next", count: "worked" });
    const { f } = workOnce([laid(1, onEdge, 0), laid(2, edge, 1, 2), laid(3, edge, 2, 2)], { foes: [{ hp: 999 }] });
    expect(firedAt(f.calls, 2).length).toBe(3);
  });

  it("S15 twiceIf: Draw the Edge has the next card fire twice when it is a worked edge, once when not", () => {
    const draw = move("draw", { op: "twiceIf", at: "next", if: "worked" });
    const worked = workOnce([laid(1, draw, 0), laid(2, edge, 1, 2)], { foes: [{ hp: 999 }] });
    const plain = workOnce([laid(1, draw, 0), laid(2, edge, 1)], { foes: [{ hp: 999 }] });
    expect([firedAt(worked.f.calls, 2).length, firedAt(plain.f.calls, 2).length]).toEqual([2, 1]);
  });

  it("Keld's Heirloom (`worked`): an edge worked at any tier, so a Temper to its left lifts it at stone", () => {
    const heirloom = inline("heirloom", { kind: "edge", worked: true, digs: 1, ops: [{ op: "hit", who: "front", size: size(1) }] });
    const { f } = workOnce([laid(1, temper, 0), laid(2, heirloom, 1)], { foes: [{ hp: 999 }], t: { temperSet: "whole" } });
    expect(firedAt(f.calls, 2)[0]?.tier).toBe(STONE + 1);
  });
});

describe("P-edge: the smith's cards", () => {
  it("every card the skeleton gives P-edge is written (content/pool/edge.ts)", () => {
    expect(unwritten("P-edge")).toEqual([]);
  });
});

describe("P-edge: what makes an edge worked, in every way there is", () => {
  const whole: Partial<CourseTuning> = { temperSet: "whole" };
  const lift = (k: number) => temperTiers({ ...COURSE_TUNING, ...whole }, k, true);

  it("Hone works the stone edge it lifts in its own Work, for a Temper to the Hone's left (the row is read as laid)", () => {
    const { f, c } = works([[lay(1, "temper", 0), lay(2, "hone", 1), lay(3, "pick", 2)]], whole);
    expect([firedAt(f.calls, 3)[0]?.tier, c.kept?.["3"]]).toEqual([STONE + 1 + lift(1), 1]);
  });

  it("Hone's tier stays for the fight: the edge fires a tier higher in a later Work, and a Temper standing counts it worked", () => {
    const { f } = works([[lay(1, "hone", 0), lay(2, "pick", 1)], [lay(3, "temper", 0), lay(2, "pick", 1)]], whole);
    expect(firedAt(f.calls, 2).map((x) => x.tier)).toEqual([STONE + 1, STONE + 1 + lift(1)]);
  });

  it("Hone's tier is kept by a thing that stands too: a drystone wall built after it stands and mends a tier up", () => {
    const { c } = works([[lay(1, "hone", 0), lay(2, "wall", 1)], []]);
    const wall = KINDS.wall.course.wall!;
    expect(c.built.find((b) => b.uid === 2)?.health).toBe(sizeAt(COURSE_TUNING, wall.health, STONE + 1) + sizeAt(COURSE_TUNING, wall.mend, STONE + 1));
  });

  it("Hone fired twice (Swing Through before it) keeps two tiers", () => {
    const { f, c } = works([[lay(1, "swing", 0), lay(2, "hone", 1), lay(3, "pick", 2)]]);
    expect([firedAt(f.calls, 3)[0]?.tier, c.kept?.["3"], eventsOf(f.calls, "kept")]).toEqual([STONE + 2, 2, [1, 1]]);
  });

  it("Keld's Mark works every edge laid in its Work, one to its left too, and only for that Work", () => {
    const mark = move("mark", { op: "worked", at: "laid" });
    const { f } = works([[lay(1, "temper", 0), lay(2, "pick", 1), laid(3, mark, 2)], [lay(2, "pick", 1)]], whole, [mark]);
    expect(firedAt(f.calls, 2).map((x) => x.tier)).toEqual([STONE + lift(1), STONE]);
  });

  it("Draw the Edge's own tier does not work a stone edge: a stone Pick fires once, a stone Keld's Heirloom twice", () => {
    const pick = works([[lay(1, "drawedge", 0), lay(2, "pick", 1)]]);
    const heirloom = works([[lay(1, "drawedge", 0), lay(2, "heirloom", 1)]]);
    expect([firedAt(pick.f.calls, 2).map((x) => x.tier), firedAt(heirloom.f.calls, 2).map((x) => x.tier)]).toEqual([[STONE + 1], [STONE + 1, STONE + 1]]);
  });

  it("Edge on Edge before a card that is no edge fires it once", () => {
    const { f } = works([[lay(1, "edgeonedge", 0), lay(2, "brace", 1)]]);
    expect(firedAt(f.calls, 2)).toHaveLength(1);
  });

  it("outside a Work (the first hand, the leaf): Keld's Heirloom is worked at stone, a Pick by its metal (the bar worked) or a kept tier, a move never", () => {
    const metal: CourseTuning = { ...COURSE_TUNING, temperBar: "worked" };
    const at = (key: keyof typeof KINDS, tier: number, kept = 0, t: CourseTuning = metal) => workedCard(KINDS[key].course, tier, t, STONE, 2, kept);
    expect([at("heirloom", STONE), at("pick", STONE), at("pick", STONE + 1), at("pick", STONE, 1), at("hone", STONE + 3)]).toEqual([true, false, true, true, false]);
    // A3 r2 (bold R1): the shipped bar "card": no metal works a Pick, a kept tier still does.
    expect([at("heirloom", STONE, 0, SHIPPED), at("pick", STONE + 1, 0, SHIPPED), at("pick", STONE, 1, SHIPPED)]).toEqual([true, false, true]);
  });
});

describe("P-edge: the smith's words, lines and counts", () => {
  const say = (data: Parameters<typeof courseText>[0]) => courseText(data, STONE, SHIPPED);

  it("each smith op says what it does: Hone for the fight and worked, Keld's Mark worked, Draw the Edge and Edge on Edge by the worked edge", () => {
    // A3 r2 (bold R1): under the shipped bar "card" any edge Hone lifts is worked, whatever its metal.
    expect(say(KINDS.hone.course)).toBe("The next card fires a tier higher for the rest of the fight. An edge it lifts is worked.");
    expect(say({ kind: "move", ops: [{ op: "worked", at: "laid" }] })).toBe("Every edge you lay this Work is worked, whatever its metal.");
    expect(say(KINDS.drawedge.course)).toBe("The next card gains a tier. If the next card is a worked edge, it fires twice.");
    expect(say(KINDS.edgeonedge.course)).toBe("The next card, if it is an edge, fires once more for each worked edge you lay this Work, itself included.");
  });

  it("Edge on Edge grows with the count Temper reads, in the measure's own word (scales.ts SCALES.worked)", () => {
    expect(EDGE_OPS.timesPer.scales({ op: "timesPer", at: "next", count: "worked" })).toEqual([SCALES.worked]);
    for (const op of ["worked", "tierKeep", "twiceIf"] as const) expect([op, EDGE_OPS[op].scales(undefined as never)]).toEqual([op, []]);
  });

  it("Keld's Heirloom's own fields have their sentences (for words.ts to join): worked at any metal, raised two tiers a raise", () => {
    expect([edgeFieldWords(KINDS.heirloom.course), edgeFieldWords(KINDS.pick.course)]).toEqual([["Always a worked edge", "The forge raises it two tiers"], []]);
  });

  it("the rule's sentence of a worked edge names every way there is, by the pack's names", () => {
    // A3 r2 (bold R1, R2): the shipped bar "card", with the Anvil; and the bar "worked", by metal.
    expect(workedRuleWords(SHIPPED, STONE)).toBe(
      "A worked edge is Keld's Heirloom, every edge laid in a Work with Keld's Mark, every edge laid to the right of an Anvil, or an edge Hone has lifted for the fight; no metal works an edge",
    );
    expect(workedRuleWords({ ...SHIPPED, temperBar: "worked" }, STONE)).toBe(
      "A worked edge is an edge bluesilver or better, Keld's Heirloom at any metal, every edge laid in a Work with Keld's Mark, or an edge Hone has lifted past stone for the fight",
    );
  });
});
