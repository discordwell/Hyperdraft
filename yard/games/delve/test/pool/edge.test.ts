// Part P-edge's tests (A3 r1): the smith's ops S15 on a fake fight (test/pool/kit.ts), and the smith's cards written.
// Temper's rule (B1, LN167 R1) is P-roads's; its data here.
//
// A4 r2 (2026-12-18; LN445, LN449, LN450, LN451, LN456): no card marks an edge "worked" any more. Temper, Edge on Edge
// and Two-Headed Hammer count the edges on the row (`temperBar`: every edge, or the edges raised past the starter's metal),
// and the smith's other cards lift what the row shows, so the forecast, which is the Work (forecast.ts), shows it. The
// words tests at the end fail on any player's word "worked", and on "work" said for anything but the Work.

import { describe, expect, it } from "vitest";
import { modulesOf } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
// The Work's unit tests run on the unit fixture's tuning (Temper counts the edges raised past stone, its step 1); the
// shipped bar and step are read as SHIPPED where a test says so.
import { COURSE_TUNING as SHIPPED } from "../../mechanics/course/tuning.ts";
import { COURSE_TUNING } from "../helpers/fake-port.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { KEEPSAKE_WORDS } from "../../mechanics/course/keepsakes.ts";
import { EDGE_OPS, edgeBarWords } from "../../mechanics/course/ops/edges.ts";
import { SCALES } from "../../mechanics/course/scales.ts";
import { temperStep, temperTiers } from "../../mechanics/course/standing.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import { cardText, courseText } from "../../mechanics/course/words.ts";
import { work } from "../../mechanics/course/work.ts";
import type { CourseState, CourseTuning, LaidCard } from "../../mechanics/types.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { BLUESILVER, callsOf, courseOf, eventsOf, fakeFight, lay } from "../helpers/fake-port.ts";
import type { FakeFight } from "../helpers/fake-port.ts";
import { STONE, laid, move, rulesWith, unwritten, workOnce } from "./kit.ts";

/** Several Works of one fight on the meadow against one foe that stands through them: each row laid in turn on the same course. */
function works(rows: readonly (readonly LaidCard[])[], t: Partial<CourseTuning> = {}): { readonly f: FakeFight; readonly c: CourseState } {
  const c = courseOf("fell");
  const f = fakeFight([{ hp: 9999 }]);
  for (const row of rows) work(c, row, f.port, rulesWith("fell", [], t));
  return { f, c };
}

const firedAt = (calls: FakeFight["calls"], uid: number) => callsOf(calls, "fired").filter((c) => c.card === uid);
const tiersOf = (f: FakeFight, uid: number) => firedAt(f.calls, uid).map((x) => x.tier);
const whole: Partial<CourseTuning> = { temperSet: "whole" };
const every: Partial<CourseTuning> = { ...whole, temperBar: "every" };
const raised: Partial<CourseTuning> = { ...whole, temperBar: "raised" };
/** Temper's lift for `k` edges counted, in the Work it is set, at the unit fixture's step. */
const lift = (k: number) => temperTiers({ ...COURSE_TUNING, ...whole }, k, true, 0, STONE);

describe("A4 r2: what Temper counts (LN456), with no mark on any edge", () => {
  it("under the bar 'every', Temper counts every edge to its right whatever its metal: two stone Picks lift each other", () => {
    const { f } = works([[lay(1, "temper", 0), lay(2, "pick", 1), lay(3, "pick", 2)]], every);
    expect([tiersOf(f, 2), tiersOf(f, 3)]).toEqual([[STONE + lift(2)], [STONE + lift(2)]]);
  });

  it("under the bar 'raised', a stone Pick is not counted and a bluesilver one is: the edge raised at the forge, which its card shows", () => {
    const { f } = works([[lay(1, "temper", 0), lay(2, "pick", 1), lay(3, "pick", 2, STONE + 1)]], raised);
    expect([tiersOf(f, 2), tiersOf(f, 3)]).toEqual([[STONE + lift(1)], [STONE + 1 + lift(1)]]);
  });

  it("a tier Hone keeps is no mark: under 'raised' the stone Pick it lifts is not counted, under 'every' it is", () => {
    const rows = [[lay(1, "temper", 0), lay(2, "hone", 1), lay(3, "pick", 2)], [lay(3, "pick", 2)]];
    expect([tiersOf(works(rows, raised).f, 3), tiersOf(works(rows, every).f, 3)]).toEqual([[STONE, STONE + 1], [STONE + lift(1), STONE + 1 + lift(1)]]);
  });

});

describe("Temper lifts by its own metal, and more in every later Work (2026-12-23)", () => {
  const shipped: Partial<CourseTuning> = { temperBar: SHIPPED.temperBar, temperPer: SHIPPED.temperPer, temperShape: SHIPPED.temperShape, temperGrows: SHIPPED.temperGrows };
  const picks = (n: number) => Array.from({ length: n }, (_, i) => lay(2 + i, "pick", 1 + i));

  it("at stone a tier in the Work it is laid and one more in each after, however many edges are there", () => {
    const { f } = works([[lay(1, "temper", 0), ...picks(3)], picks(1), picks(2), picks(3)], shipped);
    expect(tiersOf(f, 2)).toEqual([1, 2, 3, 4].map((n) => STONE + n));
  });

  // Regression (a stranger, 2026-12-23): "A Pick says 8 in my hand and 156 on the block", on turn two of an Act 1 fight.
  it("beside a stone Temper a stone Pick hits for no more than twice what it hit for the Work before", () => {
    const hits = [1, 2, 3, 4].map((n) => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, STONE + n));
    expect(hits).toEqual([8, 12, 24, 36]);
    for (const [i, n] of hits.slice(1).entries()) expect(n).toBeLessThanOrEqual(2 * hits[i]!);
  });

  it("a higher metal starts higher, 1, 1, 2, 4 and 8 tiers, and gains 1, 1, 3, 6 and 12 with each Work it stands", () => {
    const first = TIER_NAMES.map((_, own) => tiersOf(works([[lay(1, "temper", 0, own), lay(2, "pick", 1)], [lay(2, "pick", 1)]], shipped).f, 2).map((n) => n - STONE));
    expect(first).toEqual([[1, 2], [1, 2], [2, 5], [4, 10], [8, 20]]);
  });

  it("beside a level 2 Temper a stone Pick hits for 12, 48, 84 and 120, a level 2 Pick for 24, 60, 96 and 132", () => {
    const hits = (own: number) => tiersOf(works([[lay(1, "temper", 0, BLUESILVER), lay(2, "pick", 1, own)], ...[1, 2, 3].map(() => [lay(2, "pick", 1, own)])], shipped).f, 2).map((n) => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, n));
    expect([hits(STONE), hits(BLUESILVER)]).toEqual([[12, 48, 84, 120], [24, 60, 96, 132]]);
  });

  it("the Works it stood with no edge to lift count too, and a second Temper counts its own", () => {
    const { f } = works([[lay(1, "temper", 0)], [], [lay(9, "temper", 1), lay(2, "pick", 2)], [lay(2, "pick", 2)]], shipped);
    expect(tiersOf(f, 2)).toEqual([STONE + 3 + 1, STONE + 4 + 2]);
  });

  it("its words say its step at its own metal, in a card's 20 words", () => {
    const said = (own: number) => courseText(KINDS.temper.course, own, { ...COURSE_TUNING, ...shipped });
    expect(said(STONE)).toBe("Tools to its right gain a level, and 1 more each turn. Noise 1 when it lifts.");
    expect(said(BLUESILVER)).toBe("Tools to its right gain 2 levels, and 3 more each turn. Noise 1 when it lifts.");
    expect(said(4)).toContain("Tools to its right gain 8 levels, and 12 more each turn.");
    for (const own of TIER_NAMES.keys()) expect(said(own).split(" ").length).toBeLessThanOrEqual(20);
  });
});

describe("A4 r2: the smith's cards act on what the row shows (LN456)", () => {
  it("the Anvil, while it stands, lifts every edge to its right two tiers, in its Work and the next, and no move", () => {
    const { f } = works([[lay(1, "anvil", 0), lay(2, "pick", 1), lay(3, "brace", 2)], [lay(2, "pick", 1)]]);
    expect([tiersOf(f, 2), tiersOf(f, 3)]).toEqual([
      [STONE + 2, STONE + 2],
      [STONE],
    ]);
  });

  it("Keld's Mark leaves its block, and after each Work with a later edge every edge fires a tier higher and no move does (2026-12-23)", () => {
    const { f, c } = works([[lay(1, "pick", 0), lay(2, "mark", 1), lay(3, "pick", 2), lay(4, "brace", 3)], [lay(1, "pick", 0), lay(3, "pick", 2), lay(4, "brace", 3)], [lay(1, "pick", 0)], [lay(3, "pick", 2)]]);
    // Beside the course every block is to its right, so the third Work's one edge on block 1 earns a tier too.
    expect([tiersOf(f, 1), tiersOf(f, 3), tiersOf(f, 4)]).toEqual([[STONE, STONE + 1, STONE + 2], [STONE, STONE + 1, STONE + 3], [STONE, STONE]]);
    expect([c.edgeUp, c.built.find((b) => b.uid === 2), c.kept]).toEqual([4, expect.objectContaining({ at: -1, n: 4 }), undefined]);
    // Loud once, as it is laid.
    expect(eventsOf(f.calls, "rang")).toEqual([1, 1]);
    // In the Work it is laid an edge before it earns nothing, and a Work with no edge none either.
    expect(works([[lay(1, "pick", 0), lay(2, "mark", 1)], [lay(4, "brace", 0)]]).c.edgeUp).toBeUndefined();
  });

  it("Keld's Heirloom fires a tier higher each time it has fired, for the rest of the fight: its reason to be a rare", () => {
    const { f, c } = works([[lay(1, "heirloom", 0)], [lay(1, "heirloom", 0)], [lay(2, "swing", 0), lay(1, "heirloom", 1)]]);
    expect([tiersOf(f, 1), c.kept?.["1"], eventsOf(f.calls, "kept")]).toEqual([[STONE, STONE + 1, STONE + 2, STONE + 3], 4, [1, 1, 1, 1]]);
  });

  // Regression (2026-12-22, a fresh player on Hard): laid on the ore it dug, came back to the hand and read the same.
  it("Keld's Heirloom climbs when it digs as when it hits, and digs more for it", () => {
    const face = courseOf("fell").len - 1;
    const row = [lay(1, "heirloom", face)];
    const { f, c } = works([row, row, [lay(1, "heirloom", 0)]]);
    expect([tiersOf(f, 1), eventsOf(f.calls, "dug").length, callsOf(f.calls, "hit").length]).toEqual([[STONE, STONE + 1, STONE + 2], 2, 1]);
    expect(c.kept?.["1"]).toBe(3);
  });

  it("Draw the Edge: the next card is an edge this Work alone, whatever it is, and counts as one more", () => {
    // Temper fires first and counts it as drawn: a Brace is two edges, a Pick two, beside the plain Pick's one.
    const brace = works([[lay(1, "temper", 0), lay(2, "drawedge", 1), lay(3, "brace", 2)], [lay(3, "brace", 1)]], every);
    expect(tiersOf(brace.f, 3)).toEqual([STONE + 1 + lift(2), STONE]);
    const picks = works([[lay(1, "temper", 0), lay(2, "drawedge", 1), lay(3, "pick", 2), lay(4, "pick", 3)]], every);
    expect([tiersOf(picks.f, 3), tiersOf(picks.f, 4)]).toEqual([[STONE + 1 + lift(3)], [STONE + lift(3)]]);
  });

  it("Draw the Edge that fires twice gives its tiers twice and counts once", () => {
    const { f } = works([[lay(1, "temper", 0), lay(2, "swing", 1), lay(3, "drawedge", 2), lay(4, "pick", 3)]], every);
    expect(tiersOf(f, 4)).toEqual([STONE + 2 + lift(2)]);
  });

  it("Hone: the next card gains a tier each time it fires, for the rest of the fight; promise 4", () => {
    const { f, c } = works([[lay(1, "hone", 0), lay(2, "pick", 1)], [lay(2, "pick", 1)], [lay(2, "pick", 1)]]);
    expect([tiersOf(f, 2), c.kept?.["2"], eventsOf(f.calls, "honed"), eventsOf(f.calls, "kept")]).toEqual([[STONE, STONE + 1, STONE + 2], 3, [1], [1, 1, 1]]);
  });

  it("a honed card's second firing in one Work is already a tier higher", () => {
    const { f } = works([[lay(1, "hone", 0), lay(2, "swing", 1), lay(3, "pick", 2)], [lay(2, "swing", 0), lay(3, "pick", 1)]]);
    expect([tiersOf(f, 2), tiersOf(f, 3)]).toEqual([[STONE, STONE + 1], [STONE, STONE, STONE, STONE]]);
    const pick = works([[lay(1, "swing", 0), lay(2, "pick", 1)], [lay(3, "hone", 0), lay(2, "pick", 1)], [lay(1, "swing", 0), lay(2, "pick", 1)]]);
    expect(tiersOf(pick.f, 2)).toEqual([STONE, STONE, STONE, STONE + 1, STONE + 2]);
  });

  it("two Hones on one card (or one fired twice) add: two tiers each time it fires", () => {
    const { f, c } = works([[lay(1, "swing", 0), lay(2, "hone", 1), lay(3, "pick", 2)], [lay(3, "pick", 0)]]);
    expect([tiersOf(f, 3), c.honed?.["3"], eventsOf(f.calls, "honed")]).toEqual([[STONE, STONE + 2], 2, [1, 1]]);
  });

  it("a honed thing that stands climbs by itself: a drystone wall built after a Hone mends a tier up at the next Work, and two at the one after", () => {
    const { c } = works([[lay(1, "hone", 0), lay(2, "wall", 1)], [], []]);
    const wall = KINDS.wall.course.wall!;
    const mend = (tier: number): number => sizeAt(COURSE_TUNING, wall.mend, tier);
    expect(c.built.find((b) => b.uid === 2)?.health).toBe(sizeAt(COURSE_TUNING, wall.health, STONE) + mend(STONE + 1) + mend(STONE + 2));
  });
});

describe("P-edge: the smith's cards", () => {
  it("every card the skeleton gives P-edge is written (content/pool/edge.ts)", () => {
    expect(unwritten("P-edge")).toEqual([]);
  });

  it("Edge on Edge grows with the edges laid, in the measure's own word (scales.ts SCALES.edges); the rest grow with none", () => {
    expect(EDGE_OPS.edgesFromHand.scales({ op: "edgesFromHand" })).toEqual([SCALES.edges]);
    for (const op of ["liftEdges", "tierKeep", "edgesKeep", "asEdge"] as const) expect([op, EDGE_OPS[op].scales(undefined as never)]).toEqual([op, []]);
  });

  it("an inline smith op on a fake row: the Anvil's lift reaches only edges", () => {
    const anvil = move("anvil", { op: "liftEdges", at: "right", n: 1 });
    const { f } = workOnce([laid(1, anvil, 0), laid(2, { card: "delve_pick", data: KINDS.pick.course }, 1), laid(3, { card: "delve_brace", data: KINDS.brace.course }, 2)], { foes: [{ hp: 999 }] });
    expect([tiersOf(f, 2), tiersOf(f, 3)]).toEqual([[STONE + 1], [STONE]]);
  });
});

describe("A4 r2: the smith's words (LN445, LN449, LN450, LN451)", () => {
  const say = (data: Parameters<typeof courseText>[0]) => courseText(data, STONE, SHIPPED);

  it("each smith card says what it does to what the row shows", () => {
    expect(say(KINDS.hone.course)).toBe("The next card gains a level each time it activates, all fight.");
    expect(say(KINDS.anvil.course)).toBe("Tools to its right gain 2 levels.");
    expect(say(KINDS.mark.course)).toBe("Each turn you lay a tool to its right, all tools gain a level. Noise 2.");
    expect(say(KINDS.drawedge.course)).toBe("The next card gains a level and counts as one more tool.");
    expect(say(KINDS.edgeonedge.course)).toBe("Tools left in hand activate too: one for each tool laid right after it.");
    expect(say(KINDS.heirloom.course)).toMatch(/^Hit \d+ or dig \d+\. Returns next turn, a level higher\.$/);
  });

  it("what Temper counts is said only where it is fewer than every edge, by the metal a card shows", () => {
    expect(edgeBarWords({ ...SHIPPED, temperBar: "every" }, STONE)).toBeNull();
    expect(edgeBarWords({ ...SHIPPED, temperBar: "raised" }, STONE)).toBe(`Temper counts only the tools of level ${STONE + 1} or higher`);
  });

  // The regression for LN449 and LN451 (the owner: "We are overloading the word 'work' / I thought it was an upgraded
  // card"): before A4 r2, Keld's Mark, Hone, Keld's Stamp, Temper's rule and the "worked" keyword all said it.
  it("no card, rule or keepsake says 'worked', and 'work' is said only as the Work", () => {
    const tiers = Array.from({ length: TIER_NAMES.length + 1 }, (_, t) => t);
    const cards = Object.values(game.content.cards).flatMap((c) => tiers.map((t) => [`${c.name} at ${t}`, cardText(game, c, t) ?? ""] as const));
    const rules = modulesOf(game).flatMap((m) => (m.rules ?? []).map((r) => [r.id, r.text] as const));
    const keepsakes = Object.entries(KEEPSAKE_WORDS).map(([k, t]) => [k, t] as const);
    const relics = Object.values(game.content.relics).map((r) => [r.name, `${r.name} ${r.says ?? ""}`] as const);
    const said = [...cards, ...rules, ...keepsakes, ...relics, ...Object.values(game.content.cards).map((c) => [c.id, c.name] as const)];
    // "Work" and "Works" capitalised are the turn's act; any other form of the root is another meaning.
    const other = said.filter(([, text]) => /\bwork(ed|s|ing|er|ers)?\b/i.test(text.replace(/\bWorks?\b/g, "")));
    expect([said.length > 600, rules.length > 30, keepsakes.length > 30, relics.length > 30]).toEqual([true, true, true, true]);
    expect(other).toEqual([]);
  });
});
