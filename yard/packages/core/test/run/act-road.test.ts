// An act with no page of paths: one road of named stops and then its boss (`ActDef.road`), as Only Skating's fourth act
// is a rest and the last fight. Held on the map's fixture given such an act after its own: the map it makes, the run
// that comes to it from the act before, and a save taken in it.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState } from "../../src/index.ts";
import { LAST_STOP, SCHEMA, actRulesOf, contentHash, createLog, endDay, initialRun, legalActions, makeMap, mapFaults, mapRulesOf, observe, rowOf, seed, step } from "../../src/index.ts";
import { MAP, game as stubMap } from "../../../../games/stub-map/content/index.ts";

/** The road's stop: a rest or a study, one or the other, so the run waits on it. */
const FIRE = "fire";
const bossOf = Object.values(stubMap.content.cases).find((c) => c.tier === "boss")! as CaseDef;
const LAST = { ...bossOf, id: "scaffold_last" as CaseId, name: "Scaffold Last", act: 2 as const };

const act1 = stubMap.content.acts[0];
const game: Game = {
  ...stubMap,
  content: {
    ...stubMap.content,
    cases: { ...stubMap.content.cases, [LAST.id]: LAST },
    map: { ...MAP, kinds: { ...MAP.kinds, [FIRE]: { does: { does: "either", of: ["rest", "study"] }, word: "Fire", weight: 0 } } },
    acts: [act1, { ...act1, act: 2, name: "Scaffold Road", road: [FIRE], coldOpens: [LAST.id], boss: { variants: [], fallback: LAST.id } }] as unknown as Game["content"]["acts"],
  },
};

/** The run as its first act's boss's last reward is answered: standing on the act's last stop, the day about to end. */
function afterBoss(n: number): GameState {
  const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
  const map = makeMap(game, run, 1);
  const last = map.stops.find((s) => s.kind === LAST_STOP)!;
  run.map = { ...map, at: last.id, taken: [last.id] };
  run.day = MAP.rows + 1;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  endDay({ game, state, log: createLog(false) });
  return state;
}

const go = (s: GameState, t: string): GameState => {
  const way = legalActions(game, s).map((l) => l.action).find((a) => a.t === t);
  if (way === undefined) throw new Error(`no ${t} among ${legalActions(game, s).map((l) => l.action.t).join(", ")}`);
  const r = step(game, s, way, { events: false });
  if (!r.ok) throw new Error(`${t} refused`);
  return r.state;
};

/** Travels the only way on while there is one and nothing else to do. */
const onward = (s: GameState): GameState => (s.screen.screen === "board" && legalActions(game, s).some((l) => l.action.t === "travel") ? onward(go(s, "travel")) : s);

describe("an act of one road", () => {
  it("holds a stop of each kind of its road in order, then its boss, and breaks no promise of a map", () => {
    for (let n = 1; n <= 20; n++) {
      const map = makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act: 2 }, 2);
      expect(mapFaults(game, map), `seed ${n}`).toEqual([]);
      expect(map.stops.map((s) => s.kind), `seed ${n}`).toEqual([FIRE, LAST_STOP]);
      expect(rowOf(map, 0)[0]!.to, `seed ${n}`).toEqual([map.stops[1]!.id]);
    }
  });

  it("leaves every other act on the map's own rules", () => {
    expect(actRulesOf(game, 1)).toBe(mapRulesOf(game));
  });

  it("is come to from the act before, rested in, and fought to its boss, and a save made in it loads where it was", () => {
    const at = onward(afterBoss(3));
    expect(at.run.act).toBe(2);
    expect(at.screen.screen).toBe("board");
    const loaded = JSON.parse(JSON.stringify(at)) as GameState;
    expect(observe(game, loaded)).toEqual(observe(game, at));
    const fight = onward(go(loaded, "offDuty"));
    expect(fight.screen.screen).toBe("encounter");
    if (fight.screen.screen === "encounter") expect(fight.screen.enc.caseId).toBe(LAST.id);
  });

  it("break: a road's map with its rest taken out, caught by the map's faults", () => {
    const map = makeMap(game, { ...initialRun(game, { seed: seed(1), difficulty: "regular" }), act: 2 }, 2);
    expect(mapFaults(game, { ...map, stops: map.stops.filter((s) => s.kind === LAST_STOP) }).length).toBeGreaterThan(0);
  });
});
