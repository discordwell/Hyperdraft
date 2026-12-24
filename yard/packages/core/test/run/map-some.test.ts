// A kind some of whose stops hold a room from a list of their own (content `MapRules.some`; the Beast, 2026-12-22: about
// half its Unknown rooms are one hand long): the share, each room once a run before any comes again, no two of the rest in
// a row under `apart`, and nothing moved for a game without one.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, MapRules, MapState } from "../../src/index.ts";
import { dealOnEntry, makeMap } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { caseId, seed } from "../../src/index.ts";
import { PLAN, game as planned } from "../../../../games/stub-map/content/plan.ts";

/** Two rooms beside the fixture's own Unknown pieces, one of them with two cases as if each stood in an act of its own. */
const like = (key: string): CaseDef => ({ ...planned.content.cases[(PLAN.kinds["odd"]!.does as { readonly cases: readonly CaseId[] }).cases[0]!]!, id: caseId(key) });
const MORE = ["scaffold_a1", "scaffold_a2", "scaffold_b"].map(like);
const ODD = MORE.map((c) => c.id);
const ROOMS = [[ODD[0]!, ODD[1]!], [ODD[2]!]];
const kinds = { ...PLAN.kinds, odd: { ...PLAN.kinds["odd"]!, does: { does: "fight", tier: "normal", cases: [...(PLAN.kinds["odd"]!.does as { readonly cases: readonly CaseId[] }).cases, ...ODD] } } } as MapRules["kinds"];
const withMap = (map: MapRules): Game => ({ ...planned, content: { ...planned.content, cases: { ...planned.content.cases, ...Object.fromEntries(MORE.map((c) => [c.id, c])) }, map } });
const plain = withMap({ ...PLAN, kinds, caseRows: {} });
const listed = (bps: number, apart = false): Game => withMap({ ...PLAN, kinds, caseRows: {}, some: { odd: { bps, rooms: ROOMS, ...(apart ? { apart: true as const } : {}) } } });

/** Each Unknown stop of the seeds' plans and the case it holds, entered with nothing met before. */
function dealt(g: Game, seeds: number): readonly (string | null)[] {
  return Array.from({ length: seeds }, (_, n) => {
    const run = initialRun(g, { seed: seed(n + 1), difficulty: "regular" });
    const map = makeMap(g, run);
    return map.stops.filter((s) => s.kind === "odd").map((s) => dealOnEntry(g, run, map, s) as string | null);
  }).flat();
}

describe("a kind some of whose stops hold a room of their own list", () => {
  it("makes the same plan with the list and without it, and deals every other kind the same", () => {
    for (let n = 1; n <= 20; n++) {
      const [a, b] = [plain, listed(5000)].map((g) => {
        const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
        const map = makeMap(g, run);
        return { map, fights: map.stops.filter((s) => s.kind === "fight").map((s) => dealOnEntry(g, run, map, s)) };
      });
      expect(b).toEqual(a);
    }
  });

  it("holds a listed room at about its share of the stops, all of them or none at the ends", () => {
    const rooms = new Set<string>(ROOMS.flat());
    const share = (bps: number): number => {
      const all = dealt(listed(bps), 150);
      return all.filter((c) => c !== null && rooms.has(c)).length / all.length;
    };
    expect(share(0)).toBe(0);
    expect(share(10000)).toBe(1);
    expect(share(5000)).toBeGreaterThan(0.42);
    expect(share(5000)).toBeLessThan(0.58);
  });

  it("holds a room the run has not met before one it met in another act, no case twice, and with every case met the rest of the pool", () => {
    const g = listed(10000);
    const run = { ...initialRun(g, { seed: seed(3), difficulty: "regular" }) };
    const map = makeMap(g, run);
    const odd = map.stops.filter((s) => s.kind === "odd");
    const after = (closed: readonly CaseId[]) => new Set(odd.map((s) => dealOnEntry(g, { ...run, closed: [...closed] }, map, s)!));
    expect(after([ODD[1]!])).toEqual(new Set([ODD[2]]));
    expect(after([ODD[1]!, ODD[2]!])).toEqual(new Set([ODD[0]]));
    expect([...after(ODD)].filter((c) => ODD.includes(c))).toEqual([]);
  });

  it("under `apart` holds a listed room first and after each case of the rest, across the acts, whatever its roll", () => {
    const g = listed(0, true);
    const REST = (kinds["odd"]!.does as { readonly cases: readonly CaseId[] }).cases.filter((c) => !ODD.includes(c));
    const isListed = (c: CaseId | null): boolean => c !== null && ODD.includes(c);
    let plans = 0;
    for (let n = 1; n <= 20; n++) {
      const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
      const map = makeMap(g, run);
      const [a, b] = map.stops.filter((s) => s.kind === "odd");
      if (a === undefined || b === undefined) continue;
      plans += 1;
      const deal = (closed: readonly CaseId[], took: MapState = map) => isListed(dealOnEntry(g, { ...run, closed: [...closed] }, took, b));
      expect(deal([])).toBe(true);
      expect(deal([REST[0]!])).toBe(true);
      expect(deal([REST[0]!, ODD[0]!])).toBe(false);
      // The act's own last stop of the kind, by its deal: a fight the run had closed before says nothing of when it was.
      const took = (c: CaseId): MapState => ({ ...map, taken: [a.id], dealt: { [a.id]: c } });
      expect(deal([REST[0]!, ODD[0]!], took(REST[0]!))).toBe(true);
      expect(deal([ODD[0]!, REST[0]!], took(ODD[0]!))).toBe(false);
      // With no listed room left, the rest.
      expect(deal([REST[0]!, ...ODD])).toBe(false);
    }
    expect(plans).toBeGreaterThan(10);
  });
});
