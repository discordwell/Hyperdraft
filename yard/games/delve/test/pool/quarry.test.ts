// Part P-quarry's tests (A3 r1): the status ops S1 to S8, each played once on a fake fight (test/pool/kit.ts), and the
// quarry road's cards written. The contract seat wrote them failing (2026-12-12); P-quarry makes each pass by building
// its op in mechanics/course/ops/status.ts, and adds its cards' and statuses' own tests here: each quarry card played as
// its words say, the statuses in the real engine (Cracks tick at a foe's turn start past Guard and never fall), the
// status table, the real port's verbs, and the leaf's price of what stands and what is on the foes.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { hitFactors } from "../../../../packages/core/src/index.ts";
import { BLUESILVER, STONE as STONE_TIER, callsOf, courseOf, hitsBy, lay, stackKey } from "../helpers/fake-port.ts";
import { M, built, laid, move, size, stands, unwritten, workOnce } from "./kit.ts";
import { game } from "../../content/index.ts";
import { POOL, STATUS_POOL } from "../../content/pool/skeleton.ts";
import { STATUSES, STATUS_ID, dealsLessWords, shareWords, takesMoreWords } from "../../content/statuses.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import type { CourseCardData } from "../../mechanics/types.ts";
import { poolPort, poolWorth } from "../../mechanics/course/ops/index.ts";
import { CRACK_TICKS, statusAtLeaf } from "../../mechanics/course/ops/status.ts";
import { tierAt, work as workFn } from "../../mechanics/course/work.ts";
import { courseText } from "../../mechanics/course/words.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { fakeFight } from "../helpers/fake-port.ts";
import { fightOf, fixture, flat, inHand, read, work } from "../helpers/course-fixture.ts";
import { rulesWith } from "./kit.ts";

const edge = { card: "pool_edge", data: { kind: "edge" as const, ops: [{ op: "hit" as const, who: "front" as const, size: size(1) }] } };
const wallThing = stands("wall");
const wallData = { ...wallThing, data: { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(2), mend: size(1) } } };

describe("P-quarry: the status ops (synthesis 12.2 S1 to S8)", () => {
  it("S1 status: Wedge puts Cracks M on the front foe; Spit on Your Hands puts Rise M on Wren", () => {
    const { f } = workOnce([laid(1, move("wedge", { op: "status", who: "front", status: "cracks", stacks: size(1) }), 0), laid(2, move("spit", { op: "status", who: "self", status: "rise", stacks: size(1) }), 1)]);
    expect([f.stacks.get(stackKey(100, "cracks")), f.stacks.get(stackKey("wren", "rise"))]).toEqual([M(), M()]);
  });

  it("S2 statusPer: Pen Them In puts Blinded 1 on every foe for each wall standing", () => {
    const { f } = workOnce([laid(3, move("pen", { op: "statusPer", who: "every", status: "blinded", count: "wall", per: size(0, 1) }), 2)], {
      foes: [{}, {}],
      cards: [wallData],
      course: { built: [built(1, wallData, 0, { health: 10 }), built(2, wallData, 1, { health: 10 })] },
    });
    expect([f.stacks.get(stackKey(100, "blinded")), f.stacks.get(stackKey(101, "blinded"))]).toEqual([2, 2]);
  });

  it("S3 tick: Split the Stone makes every foe's Cracks deal their damage now, with the card as the source", () => {
    const { f } = workOnce([laid(1, move("split", { op: "tick", who: "every", status: "cracks" }), 0)], { foes: [{ hp: 50 }], fight: (x) => void x.stacks.set(stackKey(100, "cracks"), 7) });
    expect(callsOf(f.calls, "pool").filter((c) => c.verb === "lose").map((c) => c.args)).toEqual([[100, 7, 1]]);
  });

  it("S4 double: Feather and Plug doubles the Cracks on every foe", () => {
    const { f } = workOnce([laid(1, move("plug", { op: "double", who: "every", status: "cracks" }), 0)], { foes: [{}, {}], fight: (x) => (x.stacks.set(stackKey(100, "cracks"), 6), x.stacks.set(stackKey(101, "cracks"), 1)) });
    expect([f.stacks.get(stackKey(100, "cracks")), f.stacks.get(stackKey(101, "cracks"))]).toEqual([12, 2]);
  });

  it("S5 copyStatus: Run the Crack gives the foes behind the front foe the front foe's Cracks", () => {
    const { f } = workOnce([laid(1, move("run", { op: "copyStatus", from: "front", to: "every", status: "cracks" }), 0)], { foes: [{}, {}], fight: (x) => void x.stacks.set(stackKey(100, "cracks"), 4) });
    expect(f.stacks.get(stackKey(101, "cracks"))).toBe(4);
  });

  it("S6 hitStatus: Shatter hits the front foe once for 3 times its Cracks, and its Cracks go", () => {
    const { f } = workOnce([laid(1, move("shatter", { op: "hitStatus", who: "front", status: "cracks", per: 2, clear: true }), 0)], { foes: [{ hp: 99 }], fight: (x) => void x.stacks.set(stackKey(100, "cracks"), 5) });
    expect([callsOf(f.calls, "hit").map((h) => h.amount), f.stacks.get(stackKey(100, "cracks")) ?? 0]).toEqual([[10], 0]);
  });

  it("S7 hitPerStatuses: Every Weak Spot hits the front foe once for each different status it holds", () => {
    const { f } = workOnce([laid(1, move("weak", { op: "hitPerStatuses", who: "front", size: size(1) }), 0)], { foes: [{ hp: 99 }], fight: (x) => (x.stacks.set(stackKey(100, "cracks"), 3), x.stacks.set(stackKey(100, "undermined"), 1)) });
    expect(callsOf(f.calls, "hit").map((h) => h.amount)).toEqual([M(), M()]);
  });

  it("S8 strip: Take Down a Peg takes all of the front foe's Rise", () => {
    const { f } = workOnce([laid(1, move("peg", { op: "strip", who: "front", what: "rise" }), 0)], { fight: (x) => void x.stacks.set(stackKey(100, "rise"), 3) });
    expect(f.stacks.get(stackKey(100, "rise")) ?? 0).toBe(0);
  });

  it("S8 strip guard and hitGuard: Break Guard leaves the front foe no Guard and hits it; Counterweight hits for Wren's Guard and spends it", () => {
    const breakGuard = move("breakguard", { op: "strip", who: "front", what: "guard" }, { op: "hit", who: "front", size: size(1) });
    const broke = workOnce([laid(1, breakGuard, 0)], { foes: [{ hp: 999 }] });
    expect([callsOf(broke.f.calls, "pool").filter((c) => c.verb === "strip").map((c) => c.args[1]), hitsBy(broke.f.calls, 1)]).toEqual([["guard"], [M()]]);
    const counter = move("counterweight", { op: "hitGuard", who: "front" });
    const spent = workOnce([laid(1, counter, 0)], { foes: [{ hp: 999 }], fight: (x) => void (x.guard = 9) });
    expect(hitsBy(spent.f.calls, 1)).toEqual([9]);
  });

  it("S8 statusOnHits: each hit a card to the rider's right lands gives its foe Cracks M, and a hit to its left none", () => {
    const rider = stands("rider", { op: "statusOnHits", at: "right", status: "cracks", stacks: size(1) });
    const { f } = workOnce([laid(1, edge, 0), laid(2, rider, 1), laid(3, edge, 2)], { foes: [{ hp: 99 }] });
    expect(f.stacks.get(stackKey(100, "cracks"))).toBe(M());
  });

  it("S8 carryStatus: with Fault Line standing, a foe with Cracks that falls gives the new front foe its Cracks", () => {
    const fault = stands("fault", { op: "carryStatus", status: "cracks", to: "front" });
    const { f } = workOnce([laid(1, fault, 0), laid(2, edge, 1)], { foes: [{ hp: 3 }, { hp: 99 }], fight: (x) => void x.stacks.set(stackKey(100, "cracks"), 4) });
    expect(f.stacks.get(stackKey(101, "cracks"))).toBe(4);
  });
});

describe("P-quarry: the quarry road's cards", () => {
  it("every card the skeleton gives P-quarry is written (content/pool/quarry.ts)", () => {
    expect(unwritten("P-quarry")).toEqual([]);
  });
});

// ---- the quarry's cards, as the pack holds them ---------------------------------------------------------------------

/** One Work of pack cards on `place` against `foes`, with stacks set first: what the fake fight recorded. */
function packWork(row: Parameters<typeof workFn>[1], o: { readonly place?: "fell" | "salt" | "hall"; readonly foes?: Parameters<typeof fakeFight>[0]; readonly stacks?: Readonly<Record<string, number>> } = {}) {
  const place = o.place ?? "hall";
  const f = fakeFight(o.foes ?? [{}]);
  for (const [k, n] of Object.entries(o.stacks ?? {})) f.stacks.set(k, n);
  const c = courseOf(place);
  workFn(c, row, f.port, rulesWith(place, []));
  return { f, c };
}
const cracksOn = (f: ReturnType<typeof fakeFight>, foe: number): number => f.stacks.get(stackKey(foe, "cracks")) ?? 0;

describe("P-quarry: each quarry card does what its words say (the pack's cards on a fake fight)", () => {
  it("Wedge puts M Cracks on the front foe at the tier it fires: 5 at stone, 8 at bluesilver; the foe behind gains none", () => {
    expect([STONE_TIER, BLUESILVER].map((tier) => cracksOn(packWork([lay(1, "wedge", 0, tier)], { foes: [{}, {}] }).f, 100))).toEqual([M(STONE_TIER), M(BLUESILVER)]);
    expect(cracksOn(packWork([lay(1, "wedge", 0)], { foes: [{}, {}] }).f, 101)).toBe(0);
  });

  it("Feather and Plug gives every foe M Cracks, then the Cracks on every foe double: a foe with none holds 2M", () => {
    const { f } = packWork([lay(1, "wedge", 0), lay(2, "wedge", 1), lay(3, "featherplug", 2)], { foes: [{}, {}, {}], stacks: { [stackKey(101, "cracks")]: 3 } });
    // The first Wedge's next card is the second, which hits nothing.
    expect([cracksOn(f, 100), cracksOn(f, 101), cracksOn(f, 102)]).toEqual([2 * (2 * M() + M()), 2 * (3 + M()), 2 * M()]);
  });

  it("Plug Drill off the seam's face hits the front foe for M and cracks nothing", () => {
    const { f } = packWork([lay(1, "drill", 0)], { foes: [{ hp: 99 }, {}] });
    expect([hitsBy(f.calls, 1), cracksOn(f, 100), cracksOn(f, 101)]).toEqual([[M()], 0, 0]);
  });

  it("Quarryman's Bar gives the front foe 2 Cracks, and an edge to its right hits for 1 more for each on its foe: from the first Work, with nothing before it; a move and an edge to its left gain nothing", () => {
    const { f } = packWork([lay(1, "pick", 0), lay(2, "bar", 1), lay(3, "pick", 2), lay(4, "breakguard", 3)], { foes: [{ hp: 999 }], stacks: { [stackKey(100, "cracks")]: 9 } });
    expect([hitsBy(f.calls, 1), hitsBy(f.calls, 3), hitsBy(f.calls, 4), cracksOn(f, 100)]).toEqual([[M()], [M() + 11], [M()], 11]);
    const clean = packWork([lay(2, "bar", 1), lay(3, "pick", 2)], { foes: [{ hp: 999 }] });
    expect([hitsBy(clean.f.calls, 3), cracksOn(clean.f, 100)]).toEqual([[M() + 2], 2]);
  });

  it("Quarryman's Bar reads each foe's own Cracks as each hit lands: a Sledge's three hits, and Brittle Ground's Cracks from the hit before", () => {
    const wide = packWork([lay(1, "bar", 0), lay(2, "sledge", 1)], { foes: [{ hp: 999 }, { hp: 999 }, { hp: 999 }], stacks: { [stackKey(100, "cracks")]: 2, [stackKey(102, "cracks")]: 30 } });
    expect(hitsBy(wide.f.calls, 2)).toEqual([3 * M() + 4, 3 * M(), 3 * M() + 30]);
    const loop = packWork([lay(1, "brittle", 0), lay(2, "bar", 1), lay(3, "hammer", 2)], { foes: [{ hp: 999 }], stacks: { [stackKey(100, "cracks")]: 1 } });
    // The Hammer's first hit cracks the foe 2M more, so its second hits for 2M more.
    expect(hitsBy(loop.f.calls, 3)).toEqual([M() + 3, M() + 3 + 2 * M()]);
  });

  it("Brittle Ground gives 2M Cracks for every hit a card to its right lands on a cracked foe, a move's too, and a card fired twice gives twice", () => {
    // The Pick fires twice (Swing Through) on a foe with 1 Crack: 4M more. Shatter, a move, spends them in one hit of
    // 3 times that, and its own hit gives none, since the foe has no Cracks left as it lands.
    const { f } = packWork([lay(1, "brittle", 0), lay(2, "swing", 1), lay(3, "pick", 2), lay(4, "shatter", 3)], { foes: [{ hp: 999 }], stacks: { [stackKey(100, "cracks")]: 1 } });
    expect([hitsBy(f.calls, 3), hitsBy(f.calls, 4), cracksOn(f, 100)]).toEqual([[M(), M()], [3 * (1 + 4 * M())], 0]);
  });

  it("a standing rider gives Cracks at the tier its own block fires at this Work: Read the Grain to its left lifts Brittle Ground", () => {
    const { f } = packWork([lay(1, "grain", 0), lay(4, "brace", 1), lay(2, "brittle", 2), lay(3, "pick", 3)], { foes: [{ hp: 999 }], stacks: { [stackKey(100, "cracks")]: 1 } });
    expect(cracksOn(f, 100)).toBe(1 + 2 * M(STONE_TIER + 1));
  });

  it("a hit that fells its foe gives the fallen foe no Cracks", () => {
    const { f } = packWork([lay(1, "brittle", 0), lay(2, "pick", 1)], { foes: [{ hp: 2 }, { hp: 99 }], stacks: { [stackKey(100, "cracks")]: 1 } });
    expect(callsOf(f.calls, "pool").filter((c) => c.verb === "status")).toEqual([]);
  });

  // A4 r2 (2026-12-18; the owner's LN452: "how do I give a foe cracks? not seeing a lot of cards that do it"; LN453,
  // LN460): three more starters of Cracks, one at each rarity, each on a foe that has none and on more than the front foe.
  // 2026-12-22: the round's faces. Each is laid at every tier in the pack's own fight in test/pool/round-edges.test.ts.
  it("Scoring Iron hits the front foe, and the next card's first hit gives its foe as many Cracks as it deals past Guard", () => {
    const { f } = packWork([lay(1, "scoring", 0), lay(2, "hammer", 1)], { foes: [{ hp: 99 }, { hp: 99 }] });
    expect([hitsBy(f.calls, 1), cracksOn(f, 100), cracksOn(f, 101)]).toEqual([[M()], M(), 0]);
    // The first hit alone, on the first foe it strikes.
    const wide = packWork([lay(1, "scoring", 0), lay(2, "sledge", 1)], { foes: [{ hp: 99 }, { hp: 99 }] });
    expect([cracksOn(wide.f, 100), cracksOn(wide.f, 101)]).toEqual([3 * M(), 0]);
  });

  it("Drill the Line gives every foe D Cracks for each edge laid this Work, foes with none among them (LN452)", () => {
    const D = COURSE_TUNING.dig[STONE_TIER]!;
    const { f } = packWork([lay(1, "drillline", 0), lay(2, "pick", 1, BLUESILVER), lay(3, "brace", 2), lay(4, "pick", 3, BLUESILVER)], { foes: [{ hp: 99 }, {}, {}] });
    expect([cracksOn(f, 100), cracksOn(f, 101), cracksOn(f, 102)]).toEqual([2 * D, 2 * D, 2 * D]);
    expect(cracksOn(packWork([lay(1, "drillline", 0)]).f, 100)).toBe(0);
  });

  it("Wedge: each hit of the next card gives the foe it lands on M Cracks more, wherever it lands", () => {
    const twice = packWork([lay(1, "wedge", 0), lay(2, "hammer", 1)], { foes: [{ hp: 99 }, { hp: 99 }] });
    expect([cracksOn(twice.f, 100), cracksOn(twice.f, 101)]).toEqual([3 * M(), 0]);
    const wide = packWork([lay(1, "wedge", 0), lay(2, "sledge", 1)], { foes: [{ hp: 99 }, { hp: 99 }] });
    expect([cracksOn(wide.f, 100), cracksOn(wide.f, 101)]).toEqual([2 * M(), M()]);
    // The card after the next gives none.
    expect(cracksOn(packWork([lay(1, "wedge", 0), lay(2, "brace", 1), lay(3, "pick", 2)], { foes: [{ hp: 99 }] }).f, 100)).toBe(M());
  });

  it("Freeze and Thaw stays on its block and gives every foe M Cracks at every Work, the one it is set in and each after (LN452)", () => {
    const f = fakeFight([{}, {}]);
    const c = courseOf("hall");
    workFn(c, [lay(1, "freezethaw", 0)], f.port, rulesWith("hall", []));
    expect([c.built.map((b) => [b.uid, b.at]), cracksOn(f, 100), cracksOn(f, 101)]).toEqual([[[1, 0]], M(), M()]);
    workFn(c, [], f.port, rulesWith("hall", []));
    expect([cracksOn(f, 100), cracksOn(f, 101)]).toEqual([2 * M(), 2 * M()]);
  });

  // A4 r3 (2026-12-19; the owner's LN465: "we need a common that does damage and cracks"; LN478).
  it("Spalling Hammer hits the front foe for M and gives it M Cracks, a foe with none; the foe behind gains none (LN465)", () => {
    const { f } = packWork([lay(1, "spalling", 0)], { foes: [{ hp: 99 }, { hp: 99 }] });
    expect([hitsBy(f.calls, 1), cracksOn(f, 100), cracksOn(f, 101)]).toEqual([[M()], M(), 0]);
    const up = packWork([lay(1, "spalling", 0, BLUESILVER)], { foes: [{ hp: 99 }] });
    expect([hitsBy(up.f.calls, 1), cracksOn(up.f, 100)]).toEqual([[M(BLUESILVER)], M(BLUESILVER)]);
  });

  it("Spalling Hammer hits for every Crack the front foe holds, its own with them, and takes none away", () => {
    const { f } = packWork([lay(1, "spalling", 0), lay(2, "spalling", 1)], { foes: [{ hp: 99 }, { hp: 99 }], stacks: { [stackKey(100, "cracks")]: 7 } });
    expect([hitsBy(f.calls, 1), hitsBy(f.calls, 2), cracksOn(f, 100)]).toEqual([[7 + M()], [7 + 2 * M()], 7 + 2 * M()]);
  });

  it("Spalling Hammer cracks the foe for Quarryman's Bar to its right: the Bar's edge hits for that many more in the same Work (LN465)", () => {
    const { f } = packWork([lay(1, "spalling", 0), lay(2, "bar", 1), lay(3, "pick", 2)], { foes: [{ hp: 999 }] });
    expect(hitsBy(f.calls, 3)).toEqual([2 * M() + 2]);
    // The other way round the Hammer is the Bar's edge, and strikes for the Cracks twice.
    const after = packWork([lay(1, "bar", 0), lay(2, "spalling", 1)], { foes: [{ hp: 999 }] });
    expect(hitsBy(after.f.calls, 2)).toEqual([2 * (M() + 2)]);
  });

  // A6 r1 (2026-12-21; LN749): the front foe gains Cracks M (5) first, so it loses 14 where it held 9.
  it("Split the Stone: the front foe gains Cracks M, then every foe loses its Cracks in health now, past Guard, with the card as the source; the Cracks stay", () => {
    const { f } = packWork([lay(7, "split", 0)], { foes: [{ hp: 50 }, { hp: 50 }], stacks: { [stackKey(100, "cracks")]: 9, [stackKey(101, "cracks")]: 4 } });
    expect(callsOf(f.calls, "pool").filter((c) => c.verb === "lose").map((c) => c.args)).toEqual([[100, 14, 7], [101, 4, 7]]);
    expect([f.foes[0]!.hp, f.foes[1]!.hp, cracksOn(f, 100)]).toEqual([36, 46, 14]);
  });

  it("Shatter hits the front foe once for twice its Cracks and spends them, so Fault Line carries none of them on", () => {
    const { f } = packWork([lay(1, "faultline", 0), lay(2, "shatter", 1)], { foes: [{ hp: 10 }, { hp: 99 }], stacks: { [stackKey(100, "cracks")]: 6 } });
    // A6 r1 (2026-12-21; LN749): Fault Line gives every foe Cracks M (5) as it is built, so the front foe holds 11.
    expect([hitsBy(f.calls, 2), cracksOn(f, 100), cracksOn(f, 101)]).toEqual([[33], 0, 5]);
  });

  it("Run the Crack gives the front foe D Cracks, then every other foe as many as it holds, and leaves the front foe's as they were", () => {
    const { f } = packWork([lay(1, "runcrack", 0)], { foes: [{}, {}, {}], stacks: { [stackKey(100, "cracks")]: 7, [stackKey(102, "cracks")]: 1 } });
    expect([cracksOn(f, 100), cracksOn(f, 101), cracksOn(f, 102)]).toEqual([9, 9, 10]);
  });

  it("Fault Line: a foe holding Cracks that a card's hit fells gives the new front foe its Cracks", () => {
    const { f } = packWork([lay(1, "faultline", 0), lay(2, "pick", 1)], { foes: [{ hp: 3 }, { hp: 99 }], stacks: { [stackKey(100, "cracks")]: 5 } });
    // A6 r1 (2026-12-21; LN749): its own 5 as it is built, then the fallen foe's 5 and the 5 Fault Line gave it.
    expect(cracksOn(f, 101)).toBe(15);
  });

  // A regression held for the class: a fall to no hit passes no rider of the Work's strike (work.ts `ride`), so a foe
  // felled by Split the Stone's tick carried nothing until the tick called the carriers itself.
  it("Fault Line: a foe that Split the Stone's tick fells gives the new front foe its Cracks too", () => {
    const { f } = packWork([lay(1, "faultline", 0), lay(2, "split", 1)], { foes: [{ hp: 4 }, { hp: 99 }], stacks: { [stackKey(100, "cracks")]: 6 } });
    // The first foe falls to its 16 (6, Fault Line's 5 as it is built and Split the Stone's own 5 on the front foe, A6 r1);
    // the second held Fault Line's 5 as the tick read it, gains the 16 and is not ticked again.
    expect([f.foes[0]!.hp <= 0, cracksOn(f, 101)]).toEqual([true, 21]);
  });

  it("Hold the Split gives Guard 1 for each Crack on the front foe, and M more", () => {
    const { f } = packWork([lay(1, "holdsplit", 0)], { foes: [{}, {}], stacks: { [stackKey(100, "cracks")]: 13, [stackKey(101, "cracks")]: 40 } });
    expect(f.guard).toBe(13 + M());
  });
});

describe("P-quarry: the quarry cards' words, from their effects (L52)", () => {
  const text = (key: keyof typeof KINDS, tier = STONE_TIER): string => courseText(KINDS[key].course, tier, COURSE_TUNING);
  it("each says its numbers at its tier and its one rule, the status by its name in the game's table", () => {
    expect(text("wedge")).toBe(`The front foe gains ${M()} Cracks. Each hit of the next card gives the foe it lands on ${M()} more.`);
    expect(text("wedge", BLUESILVER)).toBe(`The front foe gains ${M(BLUESILVER)} Cracks. Each hit of the next card gives the foe it lands on ${M(BLUESILVER)} more.`);
    expect(text("bar")).toBe("Stays on its block. The front foe gains 2 Cracks. Edges to its right hit for 1 more for each Cracks on the foe.");
    expect(text("bar", BLUESILVER)).toBe("Stays on its block. The front foe gains 3 Cracks. Edges to its right hit for 2 more for each Cracks on the foe. The next card gains a tier.");
    expect(text("featherplug")).toBe(`Every foe gains ${M()} Cracks, then the Cracks on every foe double. It makes 3 noise as it fires.`);
    expect(text("brittle")).toContain(`Each hit a card to its right lands on a foe with Cracks gives it ${2 * M()} more`);
    // A6 r1 (2026-12-21; LN749): the front foe's Cracks first.
    expect(text("split")).toBe(`The front foe gains ${M()} Cracks. Every foe loses health equal to its Cracks now, as it does when its turn starts.`);
    expect(text("shatter")).toBe("Hit the front foe once for 3 times its Cracks. It loses them all.");
    expect(text("runcrack")).toBe("The front foe gains 2 Cracks, then every other foe gains as many as it holds.");
    expect(text("faultline")).toContain("When a foe that holds Cracks falls, the front foe gains them, or the next to come if none stands");
    // A4 r2 (LN452): the starters of Cracks.
    expect(text("scoring")).toBe(`Edge. Hit the front foe for ${M()}. The next card's first hit gives the foe as many Cracks as it deals.`);
    expect(text("drillline")).toBe("Every foe gains 2 Cracks for each edge you lay this Work.");
    expect(text("freezethaw")).toBe(`Stays on its block. Every foe gains ${M()} Cracks.`);
    // A4 r3 (LN465): the common that hits and cracks.
    expect(text("spalling")).toBe(`Edge. The front foe gains ${M()} Cracks. Hit it for as many as it holds.`);
  });
});

// ---- the statuses ---------------------------------------------------------------------------------------------------

// A4 r2 (2026-12-18; the owner's LN452, LN453, LN460): a player offered a card that reads Cracks can expect to find a
// starter. Before the mend the starters were Wedge (front) and Plug Drill (on the face), both common.
describe("LN452: the pool's starters of Cracks", () => {
  /** Who a card starts Cracks on, a foe that has none: a status op of Cracks on a foe, in its ops or on the face. */
  const startsOn = (d: CourseCardData): string[] =>
    [...d.ops, ...(d.onFace ?? [])].flatMap((o) => (o.op === "status" && o.status === "cracks" && o.who !== "self" ? [o.who] : o.op === "statusOnHits" && o.status === "cracks" && (o.from ?? 0) === 0 ? ["hit"] : []));
  const starters = Object.entries(POOL).filter(([k]) => k in KINDS && startsOn(KINDS[k as keyof typeof KINDS].course).length > 0);

  it("starters of Cracks come at more than one rarity, and some start them on more than the front foe", () => {
    const rarities = new Set(starters.map(([, c]) => c.rarity));
    const who = new Set(starters.flatMap(([k]) => startsOn(KINDS[k as keyof typeof KINDS].course)));
    expect([rarities.has("common"), rarities.has("uncommon"), rarities.has("rare")]).toEqual([true, true, true]);
    expect([...who].some((w) => w !== "front")).toBe(true);
  });

  // A4 r3 (2026-12-19; the owner's LN465: "Crack needs more common cards that add some crack ... so we need a common that
  // does damage and cracks"; LN478): several commons start Cracks wherever they are laid, round 2's counted, and one of
  // them hits the foe it cracks in one card. Before the mend two did (Wedge, Scoring Iron) and Plug Drill only on the face.
  it("several commons start Cracks wherever they are laid, and a common hits the front foe and cracks it in one card (LN465)", () => {
    const anywhere = (d: CourseCardData): string[] => d.ops.flatMap((o) => (o.op === "status" && o.status === "cracks" && o.who !== "self" ? [o.who] : []));
    const commons = starters.filter(([k, c]) => c.rarity === "common" && anywhere(KINDS[k as keyof typeof KINDS].course).length > 0).map(([k]) => k);
    expect(commons.length).toBeGreaterThanOrEqual(3);
    const hitsWhatItCracks = commons.filter((k) => {
      const ops = KINDS[k as keyof typeof KINDS].course.ops;
      return anywhere(KINDS[k as keyof typeof KINDS].course).some((who) => ops.some((o) => (o.op === "hit" || o.op === "hitStatus") && o.who === who));
    });
    expect(hitsWhatItCracks).toContain("spalling");
    expect(hitsWhatItCracks.length).toBeGreaterThanOrEqual(1);
  });

  it("the status table's appliers of Cracks name every starter", () => {
    for (const [k] of starters) expect([k, (STATUS_POOL.cracks.appliedBy.cards as readonly string[]).includes(k)]).toEqual([k, true]);
  });

  // A3 r2 (bold R5) kept: Brittle Ground adds only to a foe already cracked, so the starter's own hits feed it nothing.
  // Quarryman's Bar starts its own since 2026-12-22, a few a Work and none on a hit.
  it("Brittle Ground still gives Cracks only to a foe already cracked (A3 r2's rule, kept)", () => {
    expect(startsOn(KINDS.brittle.course)).toEqual([]);
  });
});

describe("P-quarry: the five statuses' table (synthesis 5)", () => {
  it("holds each status of the skeleton under its id, with its behaviour, its ticks and whether it spares a fresh stack", () => {
    for (const s of Object.values(STATUS_POOL)) {
      const d = STATUSES.find((x) => x.id === s.id);
      expect([s.id, d?.name, d?.behaviour, d?.ticks, d?.sparesFresh === true]).toEqual([s.id, s.name, s.behaviour, s.ticks, "sparesFresh" in s]);
    }
    expect(game.statuses).toBe(STATUSES);
    expect(Object.fromEntries(Object.entries(STATUS_ID))).toEqual({ rise: "rise", cracks: "cracks", undermined: "exposed", blinded: "shaken" });
  });

  it("no status ends with the turn it is put on (L116): each that drops at its side's end spares the stack you put on", () => {
    for (const d of STATUSES.slice(0, 5)) if (d.ticks === "sideEnd") expect([d.name, d.sparesFresh]).toEqual([d.name, true]);
  });

  it("Undermined's and Blinded's notes say the game's own factors (T11), so they move with the tuning", () => {
    const f = hitFactors(game.content.tuning);
    expect(STATUSES.find((d) => d.id === STATUS_ID.undermined)?.note).toContain(`hits on this foe deal ${takesMoreWords(f.exposed)}`);
    expect(STATUSES.find((d) => d.id === STATUS_ID.blinded)?.note).toContain(`hits deal ${dealsLessWords(f.shaken)}`);
    expect([takesMoreWords(15000), dealsLessWords(6667), shareWords(0.25), shareWords(0.4)]).toEqual(["half again as much", "a third less", "a quarter", "40%"]);
  });

  it("every quarry card the skeleton names is the pack's, tagged quarry", () => {
    const quarry = Object.entries(POOL).filter(([, c]) => c.part === "P-quarry").map(([k]) => k);
    const course = (k: string): CourseCardData => KINDS[k as keyof typeof KINDS].course;
    expect(quarry.sort()).toEqual(Object.keys(KINDS).filter((k) => course(k).arch === "quarry").sort());
  });
});

/** The fixture's game with delve's own status table: the course alone, the pack's kinds, the five statuses. */
const G: Game = { ...fixture, statuses: STATUSES };
const foeOf = (s: GameState, i = 0) => read(s, G).enc.enemies[i]!;

describe("P-quarry: the statuses in the real engine", () => {
  it("promise 35: a Wedge's Cracks take the foe's health as its turn starts, past its Guard, and stay for the next turn (they never fall)", () => {
    const s = fightOf("wolf", Array.from({ length: 10 }, () => "wedge" as const), { game: G });
    const [w] = inHand(s, "wedge", G);
    const after = work(s, `${w}@0`, G).state;
    const e = foeOf(after);
    expect([e.hp, (e.statuses as Record<string, number>)["cracks"]]).toEqual([30 - M(), M()]);
    const [w2] = inHand(after, "wedge", G);
    const twice = foeOf(work(after, `${w2}@0`, G).state);
    expect([twice.hp, (twice.statuses as Record<string, number>)["cracks"]]).toEqual([30 - M() - 2 * M(), 2 * M()]);
  });

  it("Split the Stone's tick names the card as the source of the health it takes (the hp event's `by`)", () => {
    const s0 = fightOf("wolf", Array.from({ length: 10 }, () => "split" as const), { game: G });
    const s = (() => {
      const c = structuredClone(s0);
      (read(c, G).enc.enemies[0]!.statuses as Record<string, number>)["cracks"] = 6;
      return c;
    })();
    const [sp] = inHand(s, "split", G);
    const ev = flat(work(s, `${sp}@0`, G).events).filter((e) => e.e === "hp" && e.unit.unit === "enemy");
    // A6 r1 (2026-12-21; LN749): its own Cracks M on the front foe first, so the tick takes 6 and M.
    expect(ev[0]).toMatchObject({ delta: -(6 + M()), cause: "bleeding", by: { src: "card", card: sp } });
  });

  it("the real port: a status by its word lands under its id, a fresh Undermined is spared its first drop, Rise is stripped whole, the different statuses are counted", () => {
    const s = structuredClone(fightOf("pack", ["wedge", "wedge", "wedge", "wedge", "wedge"], { game: G }));
    const es = read(s, G);
    const port = poolPort(es);
    const [a, b] = es.enc.enemies.map((e) => e.uid);
    port.status(a!, "undermined", 1, 1);
    port.status(a!, "cracks", 4, 1);
    port.status(a!, "rise", 3, 1);
    port.status("wren", "rise", 2, 1);
    const st = es.enc.enemies[0]!.statuses as Record<string, number>;
    expect([st["exposed"], st["cracks"], st["rise"], es.enc.enemies[0]!.exposedFresh, port.stacks("wren", "rise"), port.statuses(a!), port.statuses(b!)]).toEqual([1, 4, 3, true, 2, 3, 0]);
    expect([port.strip(a!, "rise"), port.stacks(a!, "rise")]).toEqual([3, 0]);
    expect(port.wrenGuard()).toBe(es.enc.player.block);
    // A3 r2 (ask A3-block-strip answered): core's loseBlock takes a unit's Guard, all of it.
    es.enc.player.block = 12;
    expect([port.strip("wren", "guard"), es.enc.player.block]).toEqual([12, 0]);
  });

  it("a fallen foe's stacks read 0 and a status put on it does nothing", () => {
    const s = structuredClone(fightOf("pack", ["wedge", "wedge", "wedge", "wedge", "wedge"], { game: G }));
    const es = read(s, G);
    const port = poolPort(es);
    const gone = es.enc.enemies[0]!.uid;
    port.lose(gone, 999, 1);
    expect([port.stacks(gone, "cracks"), port.statuses(gone)]).toEqual([0, 0]);
    expect(() => port.status(gone, "cracks", 3, 1)).not.toThrow();
  });
});

// ---- the leaf -----------------------------------------------------------------------------------------------------------

describe("P-quarry: the leaf's price of statuses (ops/status.ts `statusAtLeaf`, `worth`)", () => {
  it("each foe's Cracks are worth the health they will take over the turns priced, never more than its health", () => {
    const s = structuredClone(fightOf("pack", ["wedge", "wedge", "wedge", "wedge", "wedge"], { game: G }));
    const es = read(s, G);
    const none = statusAtLeaf(es);
    (es.enc.enemies[0]!.statuses as Record<string, number>)["cracks"] = 2;
    const two = statusAtLeaf(es);
    (es.enc.enemies[0]!.statuses as Record<string, number>)["cracks"] = 999;
    const most = statusAtLeaf(es);
    expect([none, two - none]).toEqual([0, 0.6 * 2 * CRACK_TICKS]);
    expect(most - none).toBeCloseTo(0.6 * es.enc.enemies[0]!.hp);
  });
});

describe("P-quarry: what stands of the quarry is priced at the leaf, and the dry run reads it", () => {
  const board = { foes: 2, night: 0, threat: 14, m: M(), step: M(STONE_TIER + 1) - M(), ore: 1 };
  const reading = (len: number) => ({ c: courseOf("hall", { len }), t: COURSE_TUNING, b: board, data: (card: string) => KINDS[card.replace(/^delve_/, "") as keyof typeof KINDS].course, fold: null });
  const bar = KINDS.bar.course.ops[1]!;
  const fault = KINDS.faultline.course.ops[0]!;
  it("Quarryman's Bar is worth the Cracks the blocks to its right will give, and nothing beside the course or on the last block", () => {
    const on = (at: number) => poolWorth(bar, 0, built(1, { card: "delve_bar", data: KINDS.bar.course }, at), reading(6));
    expect([on(0) > on(3), on(3) > 0, on(5), on(-1)]).toEqual([true, true, 0, 0]);
  });
  it("Fault Line is worth something only while a second foe stands to take what it carries", () => {
    const at = (foes: number) => poolWorth(fault, 0, built(1, { card: "delve_faultline", data: KINDS.faultline.course }, 0), { ...reading(6), b: { ...board, foes } });
    expect([at(1), at(2) > 0]).toEqual([0, true]);
  });
  it("the dry run (work.ts `tierAt`, the quiet port) fires every quarry card without a status on the board", () => {
    const c = courseOf("hall");
    for (const k of ["wedge", "bar", "brittle", "split", "shatter", "runcrack", "faultline", "holdsplit"] as const) expect([k, tierAt(c, lay(1, k, 0), rulesWith("hall", []))]).toEqual([k, STONE_TIER]);
  });
});
