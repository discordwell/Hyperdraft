// The run on its map (A1, the unit run; mechanic synthesis 12.1, story 6 and 8; LN28, LN46, LN122): what content/map.ts,
// the acts' seams and the bosses' openings make of a run, through the core's own run layer.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, MapState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, caseDef, cloneState, createLog, endDay, initialRun, makeMap, mapView, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { MIDDLES } from "../content/fights.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

const ACTS = [1, 2, 3] as const;
const rules = game.content.map!;

/** Each act's map on run seed `n`, as a run of that seed makes it. */
const mapsOf = (n: number): MapState[] => {
  const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
  return ACTS.map((act) => makeMap(game, { ...run, act }, act));
};

/** A run's board on act `act`, standing on `at`, on its `day`, with no ore. */
function boardAt(n: number, act: 1 | 2 | 3, at: (map: MapState) => string | null, day: number): GameState {
  const s = cloneState(intoFirstFight(game, newRun(game, { seed: seed(n), difficulty: "regular" })));
  s.screen = { screen: "board" };
  s.run.act = act;
  s.run.day = day;
  const map = makeMap(game, s.run, act);
  map.at = at(map);
  s.run.map = map;
  return s;
}

const sim = (s: GameState) => ({ game, state: s, log: createLog(true) });

describe("the plan of every act (synthesis 12.1)", () => {

  // Regression (A1 r1 verifier finding 3): `beforeLast` filled the row before the boss with bunks, so 201 of 481 row-4
  // stops offered two Rests into the same boss, a choice of the same (WORDS.md rule 8). And finding 4 (LN46): the rows
  // were two or three wide, so 69 of 115 run pages offered two ways. On 300 seeds: every run page whose ways differ in
  // kind but a few, and most offer three ways.
  it("the run pages offer three ways on most pages and a choice of the same on almost none (LN46; WORDS rule 8)", () => {
    let pages = 0;
    let three = 0;
    let same = 0;
    for (let n = 1; n <= 300; n++)
      for (const map of mapsOf(n)) {
        const byId = new Map(map.stops.map((s) => [s.id, s]));
        for (const s of map.stops) {
          if (s.to.length < 2) continue;
          pages++;
          if (s.to.length === 3) three++;
          if (new Set(s.to.map((t) => byId.get(t)!.kind)).size === 1) same++;
        }
        // No stop leads to two Rests: the bunk before the boss is one stop.
        for (const s of map.stops) expect(s.to.filter((t) => byId.get(t)!.kind === "bunk").length).toBeLessThanOrEqual(1);
      }
    expect(three / pages).toBeGreaterThan(0.7);
    expect(same / pages).toBeLessThan(0.02);
  });

  // Regression (as reported on 2026-12-23): the same middle fight stood on day 4 of all of 104 runs, so who started again
  // after a lost Act 1 met the same fight on the same day.
  it("a run meets no middle fight the run before it met, in an act that has more than one", () => {
    for (const [i, ids] of MIDDLES.entries())
      for (const id of ids.length > 1 ? ids : [])
        for (let n = 1; n <= 20; n++) {
          const { run } = newRun(game, { seed: seed(n), difficulty: "hard", profile: { ...NEW_PROFILE, runsPlayed: 1, met: { [id]: 1 } } });
          const act = ACTS[i]!, { stops } = makeMap(game, { ...run, act }, act), at = (row: number) => stops.find((s) => s.row === row)!.case!;
          // Act 3 has two, and one of them opens with the lone Miner the cold open The Miners has. The map's own rule comes
          // first (`apart`: no fight right after one with the same foes), so there the other may stand twice running.
          const opens = (c: CaseId) => caseDef(game.content, c).enemies.map((e) => e.enemy).join();
          if (ids.some((x) => x !== id && opens(x) !== opens(at(0)))) expect(at(3), `seed ${n}, after ${id}`).not.toBe(id);
        }
  });
});

describe("what each stop shows and does (LN28, LN46)", () => {
  it("each way says what it pays before it is chosen: a harder fight its keepsake and no ore, a plain one its ore and no keepsake", () => {
    for (let n = 1; n <= 20; n++) {
      const s = boardAt(n, 1, () => null, 1);
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "vein")) {
        expect(v.says).toMatch(/\d+ gold, a keepsake/);
        expect(v.says).not.toMatch(/ ore/);
      }
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "hollow")) {
        expect(v.says).toMatch(/\d+ gold, a card and \d+ bluesilver ore/);
        expect(v.says).not.toMatch(/keepsake/);
        expect(v.modules).toMatchObject([{ what: "ore", n: 3 }]);
      }
      // The rows every path runs through are chosen by nobody, and pay no ore beyond what is dug.
      for (const v of mapView(game, s.run)!.stops.filter((x) => x.kind === "open" || x.kind === "middle")) expect(v.modules).toBeUndefined();
    }
    expect(rules.kinds["vein"]!.word).toBe("Hard fight");
  });
});

/** The board's ways on, as the pack lists them. */
const waysOn = (s: GameState) => observe(game, s).legal.flatMap((l) => (l.action.t === "travel" ? [l.action] : []));

// ADDENDUM 10 item 7 (2026-12-19), from the case played: leaving the Trader on the row before the bunk walked through a
// bunk at full health and into the boss, with no map shown. Leaving it ends its day (core run/fence.ts `leaveFence`).
describe("a stop with one way on (ADDENDUM 10 item 7)", () => {

  // Regression (played by finger on a phone, 2026-12-23): LEAVE at the stall opened a harder fight with no map between.
  it("waits on the map for the press, whichever stop it is: the middle fight, the bunk and the boss", () => {
    for (const act of ACTS)
      for (const row of [2, 4, 5]) {
        // An event's choices would stand on the board first.
        const s = boardAt(5, act, (map) => map.stops.find((x) => x.row === row && x.kind !== "bench")!.id, row + 1);
        endDay(sim(s));
        const at = `act ${act}, from row ${row}`;
        expect(s.screen.screen, at).toBe("board");
        expect(s.run.map!.stops.find((y) => y.id === s.run.map!.at)!.row, at).toBe(row);
        const ways = waysOn(s);
        expect(ways, at).toHaveLength(1);
        expect(s.run.map!.stops.find((y) => y.id === ways[0]!.stop)!.row, at).toBe(row + 1);
      }
  });
});
