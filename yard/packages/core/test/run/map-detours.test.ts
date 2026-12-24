// The acts' side roads (content `MapRules.detours`; only-skating's undercity, 2026-12-22): a line of stops beside a page
// that is the same page with it or without it, entered from the last stop of the row before it, or from every one, and left on the last stop
// of the row after it; and a fight that pays its tier's gold more than once (`CaseDef.goldTimes`), said and paid from
// one range.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, MapRules, MapState } from "../../src/index.ts";
import { caseGold, encounterKey, initialRun, makeMap, mapFaults, rewardOf, rowOf, seed } from "../../src/index.ts";
import { MAP, game as stubMap } from "../../../../games/stub-map/content/index.ts";

const like = Object.values(stubMap.content.cases).find((c) => c!.tier === "normal")!;
const BELOW = ["below_a", "below_b"].map((id): CaseDef => ({ ...like, id: `scaffold_${id}` as CaseId, name: id, goldTimes: 2 }));
const rules: MapRules = {
  ...MAP,
  kinds: { ...MAP.kinds, below: { does: { does: "fight", tier: "normal", cases: BELOW.map((c) => c.id) }, word: "Below", weight: 0 } },
  detours: [{ act: 1, from: 2, road: ["below", "below"] }],
};
const game: Game = { ...stubMap, content: { ...stubMap.content, cases: { ...stubMap.content.cases, ...Object.fromEntries(BELOW.map((c) => [c.id, c])) }, map: rules } };
const mapOf = (g: Game, n: number): MapState => makeMap(g, initialRun(g, { seed: seed(n), difficulty: "regular" }), 1);
const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 1);

describe("a side road beside an act's page", () => {
  it("leaves the page as it was, and has no fault of its own", () => {
    for (const n of SEEDS) {
      const map = mapOf(game, n);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      const aside = new Set(map.stops.filter((s) => s.detour).map((s) => s.id));
      const page = map.stops.filter((s) => !aside.has(s.id)).map((s) => ({ ...s, to: s.to.filter((t) => !aside.has(t)) }));
      expect(page, `seed ${n}`).toEqual(mapOf(stubMap, n).stops);
    }
  });

  it("is one way from the last stop of the row before it to the last stop of the row after it, each of its fights once", () => {
    for (const n of SEEDS) {
      const map = mapOf(game, n);
      const [first, second] = map.stops.filter((s) => s.detour);
      expect([first!.row, second!.row], `seed ${n}`).toEqual([2, 3]);
      expect(rowOf(map, 1).filter((s) => s.to.includes(first!.id)), `seed ${n}`).toEqual([rowOf(map, 1).at(-1)]);
      expect(first!.to, `seed ${n}`).toEqual([second!.id]);
      expect(second!.to, `seed ${n}`).toEqual([rowOf(map, 4).at(-1)!.id]);
      expect(rowOf(map, 4).at(-1)!.kind === second!.kind, `seed ${n}`).toBe(false);
      expect([first!.case, second!.case].sort(), `seed ${n}`).toEqual(BELOW.map((c) => c.id).sort());
    }
  });
});

describe("a side road with a way out before its end", () => {
  const early: Game = { ...game, content: { ...game.content, map: { ...rules, detours: [{ act: 1, from: 2, road: ["below", "below"], ways: [0] }] } } };
  it("goes on along the road or up to the page's next row, and has no fault of its own", () => {
    for (const n of SEEDS) {
      const map = mapOf(early, n);
      const [first, second] = map.stops.filter((s) => s.detour);
      expect(mapFaults(early, map), `seed ${n}`).toEqual([]);
      expect(first!.to, `seed ${n}`).toEqual([rowOf(map, 3).filter((s) => s.detour !== true).at(-1)!.id, second!.id]);
    }
  });
});

describe("a side road with a mouth at every stop of the row before it", () => {
  const wide: Game = { ...game, content: { ...game.content, map: { ...rules, detours: [{ act: 1, from: 2, road: ["below", "below"], mouths: "row" }] } } };
  it("is a choice on every route, and has no fault of its own", () => {
    for (const n of SEEDS) {
      const map = mapOf(wide, n);
      const first = map.stops.find((s) => s.detour)!;
      expect(mapFaults(wide, map), `seed ${n}`).toEqual([]);
      for (const s of rowOf(map, 1)) {
        expect(s.to.at(-1), `seed ${n}`).toBe(first.id);
        expect(s.to.length, `seed ${n}`).toBeGreaterThan(1);
      }
    }
  });
});

describe("a fight that pays its tier's gold twice", () => {
  it("says the doubled range before the fight and pays inside it", () => {
    const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
    const once = rewardOf(game, run, like, false);
    expect(rewardOf(game, run, BELOW[0]!, false).gold).toBe(once.gold * 2);
    const paid = caseGold(game, run, "normal", encounterKey(BELOW[0]!.id, null), 2);
    const said = rewardOf(game, run, BELOW[0]!, false);
    expect(paid).toBeGreaterThanOrEqual(said.goldRange?.min ?? said.gold);
    expect(paid).toBeLessThanOrEqual(said.goldRange?.max ?? said.gold);
  });
});
