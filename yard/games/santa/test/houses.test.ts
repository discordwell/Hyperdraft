// Who sleeps where, over a whole night.

import { expect, it } from "vitest";
import { type MapState, LAST_STOP, aheadOf, createLog, ensureMap, newRun, seed } from "../../../packages/core/src/index.ts";
import { livesHere } from "../content/houses.ts";
import { RELICS } from "../content/relics.ts";
import { game } from "./fight.ts";

const HOUSES: readonly string[] = ["fight", "hard", LAST_STOP];

/** The road that leads through the most houses: on it he meets the most people. */
function longest(map: MapState): readonly string[] {
  const roads = new Map<string, readonly string[]>();
  for (const s of [...map.stops].sort((a, b) => b.row - a.row)) {
    const on = s.to.map((t) => roads.get(t)!).reduce((a, b) => (b.length > a.length ? b : a), []);
    roads.set(s.id, HOUSES.includes(s.kind) ? [s.id, ...on] : on);
  }
  return [...roads.values()].reduce((a, b) => (b.length > a.length ? b : a), []);
}

// Regression (the builder of the doors, 25 December 2026): by Act 3 he had met so many that nobody was left for the house behind its boss.
// Regression (the Mac, 25 December 2026): and in one ordinary house of seven in Act 3 there was nobody.
// Regression (a reader, 27 December 2026): a Madison lived in the village and another in the suburbs, a Wei in the village and another in the city.
it("somebody sleeps in every house of the night, he meets nobody twice on any road, and no two houses have the same name", () => {
  for (let n = 1; n <= 40; n++) {
    let met: readonly string[] = [];
    const names: string[] = [];
    for (const act of [1, 2, 3] as const) {
      const state = newRun(game, { seed: seed(n), difficulty: "regular" }), { run } = state;
      Object.assign(run, { act, map: undefined, mech: { ...run.mech, limit: { ...(run.mech!["limit"] as object), before: met, all34: true } } });
      const map = ensureMap({ game, state, log: createLog(false) }), lives = livesHere({ ...run, map }), houses = map.stops.filter((s) => HOUSES.includes(s.kind));
      expect(houses.filter((s) => !lives.has(s.id))).toEqual([]);
      for (const s of houses) for (const t of aheadOf(map, s.id)) expect(lives.get(t)?.id).not.toBe(lives.get(s.id)!.id);
      expect(met.filter((id) => [...lives.values()].some((d) => d.id === id))).toEqual([]);
      // Regression (a player on a phone, 27 December 2026): after Act 3 there is one fight more, and there was offered something for "each of your next 4 fights".
      if (act === 3) expect(RELICS.find((r) => `${r.id}` === lives.get(map.stops.find((s) => s.kind === LAST_STOP)!.id)!.id)?.fights ?? 1).toBe(1);
      names.push(...[...lives.values()].map((d) => d.name));
      met = [...met, ...longest(map).map((id) => lives.get(id as never)!.id)];
    }
    expect(names.filter((x, i) => names.indexOf(x) !== i)).toEqual([]);
  }
}, 30_000);
