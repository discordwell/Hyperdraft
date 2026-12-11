// What a route left behind, on the map fixture's settled plan (games/stub-map/content/plan.ts: a hard fight walked past
// sets a flag, and the last fight holds one more enemy by it), as the client template reads it from what the core shows
// (harness/scaffold/client/behind.ts): the stop walked past is marked, the last fight says how many more wait there and
// who, and the run bar's count is the number of stops that left one.

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { behindCount, behindOf, mapWithBehind } from "../../../harness/scaffold/client/behind.ts";
import { HARD, game } from "../../stub-map/content/plan.ts";

/** The first board of a run that has walked past a hard fight, by a fixed policy, or null. */
function boardPastHard(runSeed: number): Observation | null {
  let s: GameState = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    const o = observe(game, s);
    if (o.screen.view === "board" && o.run.map?.stops.some((x) => x.been === "passed" && x.kind === "hard")) return o;
    const legal = legalActions(game, s);
    const a = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal.find((l) => l.action.t === "takeCard") ?? legal[0]!;
    const r = step(game, s, a.action);
    if (!r.ok) throw new Error(`seed ${runSeed}: ${a.key} refused`);
    s = r.state;
  }
  return null;
}

describe("what a route left behind on the settled plan", () => {
  it("marks each hard fight walked past, and counts who waits at the last fight", () => {
    let seen = 0;
    for (let n = 1; n <= 12; n++) {
      const o = boardPastHard(n);
      if (o === null) continue;
      seen++;
      const map = o.run.map!;
      const hard = map.stops.filter((x) => x.been === "passed" && x.kind === "hard");
      const b = behindOf(game, o);
      expect(new Set(b.left), `seed ${n}`).toEqual(new Set(hard.map((x) => x.id)));
      expect(behindCount(game, o)).toBe(hard.length);
      const last = map.stops.find((x) => x.kind === LAST_STOP)!;
      expect(b.waits?.stop).toBe(last.id);
      expect(b.waits?.enemies).toHaveLength(hard.length);
      // Said on the stops as the map draws them.
      const said = mapWithBehind(game, map, o);
      for (const x of said.stops) expect(x.left !== undefined, `${x.id}`).toBe(hard.some((h) => h.id === x.id));
      expect(said.stops.find((x) => x.id === last.id)?.waits?.n).toBe(hard.length);
      expect(said.stops.find((x) => x.id === last.id)?.waits?.says).toMatch(/^Waiting here too: /);
    }
    expect(seen).toBeGreaterThan(3);
    expect(HARD.length).toBe(3);
  });

  it("marks nothing before a hard fight is walked past, and nothing on a map whose content leaves nothing", () => {
    const o = observe(game, newRun(game, { seed: seed(1), difficulty: "regular" }));
    expect(behindOf(game, o)).toEqual({ left: [], waits: null });
    expect(behindCount(game, o)).toBeNull();
    expect(mapWithBehind(game, o.run.map!, o)).toBe(o.run.map);
  });
});
