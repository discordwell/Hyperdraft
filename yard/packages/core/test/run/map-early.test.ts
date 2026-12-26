// Rooms an act deals early (content `MapRules.early`; the Beast, 2026-12-24): while the road has met too few of them, always where no other stop of the
// kind is sure to come in time; the one the player met longest ago first; and nothing moved where there is no list (KEPT.md, bug 27).

import { describe, expect, it } from "vitest";
import type { CaseId, Game, MapRules, RunState } from "../../src/index.ts";
import { seed } from "../../src/index.ts";
import { dealOnEntry, kindPools, makeMap, nextStops } from "../../src/run/map.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { PLAN, game as planned } from "../../../../games/stub-map/content/plan.ts";

const withMap = (map: MapRules): Game => ({ ...planned, content: { ...planned.content, map } });
const base: MapRules = { ...PLAN, caseRows: {}, follows: {}, kinds: { ...PLAN.kinds, fight: { ...PLAN.kinds["fight"]!, dealt: "entered" } } };
const plain = withMap(base);
const POOL = kindPools(plain, 1, base).get("fight")!;
const ROOMS = POOL.slice(0, 2);
const listed = (bps: number, least = 1, most = 2): Game => withMap({ ...base, early: [{ act: 1, kind: "fight", rooms: ROOMS, before: 4, least, most, bps }] });

/** The plain fights of the first `rows` rows on a way through a seed's map, `pick` choosing each stop, or `past` the plain fights wherever another room stands beside them. */
function road(g: Game, n: number, pick: number, met?: Readonly<Record<string, number>>, rows = 4, past = false): readonly CaseId[] {
  const run = structuredClone(initialRun(g, { seed: seed(n), difficulty: "regular", ...(met === undefined ? {} : { profile: { runsPlayed: 5, coldOpensSeen: [], met } }) })) as RunState;
  let map = makeMap(g, run);
  const fights: CaseId[] = [];
  for (let row = 0; row < rows; row++) {
    const all = nextStops(map).filter((s) => s.row === row), other = all.filter((s) => s.kind !== "fight"), ways = past && row < 4 && other.length > 0 ? other : all, s = ways[pick % Math.max(1, ways.length)];
    if (s === undefined) break;
    const c = s.case ?? (s.kind === "fight" ? dealOnEntry(g, run, map, s) : null);
    map = { ...map, at: s.id, taken: [...map.taken, s.id], ...(s.case === null && c !== null ? { dealt: { ...map.dealt, [s.id]: c } } : {}) };
    if (s.kind === "fight" && c !== null) fights.push(c);
  }
  return fights;
}
const each = (f: (n: number, pick: number) => void): void => { for (let n = 1; n <= 60; n++) for (let pick = 0; pick < 3; pick++) f(n, pick); };

describe("rooms an act deals early", () => {
  it("a road that meets a fight before the row meets one of them, whatever the chance", () => {
    let roads = 0;
    each((n, pick) => {
      const fights = road(listed(0), n, pick);
      if (fights.length === 0) return;
      roads++;
      expect(fights.some((c) => ROOMS.includes(c)), `seed ${n}, way ${pick}`).toBe(true);
    });
    expect(roads).toBeGreaterThan(60);
  });

  it("no road deals more of them early than the most, and with none asked for and no chance the fights are as they were", () => {
    each((n, pick) => expect(road(listed(10000, 1, 1), n, pick).slice(0, 1).every((c) => ROOMS.includes(c))).toBe(true));
    each((n, pick) => expect(road(listed(0, 0), n, pick)).toEqual(road(plain, n, pick)));
  });

  // Two runs of two played by mouse took a '?' at every row they could and met none of the ten (2026-12-24).
  it("a road that came to the row by other rooms meets one at its next plain fight", () => {
    let roads = 0;
    each((n, pick) => {
      const g = listed(0), late = road(g, n, pick, undefined, 8, true);
      if (road(g, n, pick, undefined, 4, true).length > 0 || late.length === 0) return;
      roads++;
      expect(ROOMS, `seed ${n}, way ${pick}`).toContain(late[0]);
    });
    expect(roads).toBeGreaterThan(10);
  });

  it("the one he met longest ago comes first, one he has never met before any", () => {
    each((n, pick) => {
      const [a, b] = ROOMS as [CaseId, CaseId];
      const first = (met: Readonly<Record<string, number>>) => road(listed(10000), n, pick, met).filter((c) => ROOMS.includes(c))[0];
      if (first({}) === undefined) return;
      expect([first({ [a]: 3 }), first({ [a]: 3, [b]: 4 })]).toEqual([b, a]);
    });
  });
});
