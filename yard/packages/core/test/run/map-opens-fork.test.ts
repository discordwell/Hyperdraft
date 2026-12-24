// An act after the first opens on its page where the game forks its opens (`MapRules.opens`; only-skating T2 round 5,
// 2026-12-20; B5.14-seams). Until then a first row every path runs through was one stop in every act, and a page with
// one way on goes straight on (run/days.ts `startDay`), so the first fight of a later act started straight after the
// act's opening cutscene, with no page between the boss and it. Held on the map's fixture given a second act, cold opens
// of its own for each act and a kind that deals them.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState, MapRules } from "../../src/index.ts";
import { LAST_STOP, SCHEMA, contentHash, createLog, endDay, initialRun, legalActions, makeMap, mapFaults, rowOf, seed, step, stopsThrough } from "../../src/index.ts";
import { MAP, game as stubMap } from "../../../../games/stub-map/content/index.ts";

const cases = Object.values(stubMap.content.cases) as CaseDef[];
const like = (tier: CaseDef["tier"]): CaseDef => cases.find((c) => c.tier === tier)!;
const mk = (from: CaseDef, key: string, act: 1 | 2): CaseDef => ({ ...from, id: `scaffold_${key}` as CaseId, name: `Scaffold ${key}`, act });

const OPENS_1 = ["open_1a", "open_1b", "open_1c"].map((k) => mk(like("normal"), k, 1));
const ACT_2 = [mk(like("normal"), "plain_2a", 2), mk(like("normal"), "plain_2b", 2), mk(like("elite"), "elite_2", 2), mk(like("boss"), "boss_2", 2)];
const opens2 = (n: number): CaseDef[] => Array.from({ length: n }, (_, i) => mk(like("normal"), `open_2${String.fromCharCode(97 + i)}`, 2));

/** The fixture with two acts: `n` cold opens in the second, and the game's rules for the map's first row. */
function twoActs(n: number, rules: Partial<MapRules>): Game {
  const second = opens2(n);
  const act1 = stubMap.content.acts[0];
  const ids = (xs: readonly CaseDef[]) => xs.map((c) => c.id) as unknown as typeof act1.coldOpens;
  const map: MapRules = {
    ...MAP,
    kinds: { ...MAP.kinds, open: { does: { does: "fight", tier: "normal", cases: [...OPENS_1, ...second].map((c) => c.id) }, word: "Cold open", weight: 0 } },
    spacing: { first: ["open"], through: { 0: "open" } },
    ...rules,
  };
  return {
    ...stubMap,
    content: {
      ...stubMap.content,
      cases: { ...stubMap.content.cases, ...Object.fromEntries([...OPENS_1, ...second, ...ACT_2].map((c) => [c.id, c])) },
      acts: [{ ...act1, coldOpens: ids(OPENS_1) }, { ...act1, act: 2, name: "Scaffold Two", coldOpens: ids(second), boss: { variants: [], fallback: ACT_2[3]!.id } }] as unknown as Game["content"]["acts"],
      map,
    },
  };
}

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 1);
const firstRow = (game: Game, n: number, act: 1 | 2) => rowOf(makeMap(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), act }, act), 0);

/** The run as its first act's boss's last reward is answered: standing on the act's last stop, the day about to end. */
function afterBoss(game: Game, n: number): GameState {
  const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
  const map = makeMap(game, run, 1);
  const last = map.stops.find((s) => s.kind === LAST_STOP)!;
  run.map = { ...map, at: last.id, taken: [last.id] };
  run.day = MAP.rows + 1;
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}

describe("a game that forks its opens", () => {
  const forked = twoActs(2, { opens: "fork" });

  it("holds each of a later act's cold opens as a stop of its first row, none twice, and keeps every promise", () => {
    for (const n of SEEDS) {
      const run = { ...initialRun(forked, { seed: seed(n), difficulty: "regular" }), act: 2 as const };
      const map = makeMap(forked, run, 2);
      expect(mapFaults(forked, map), `seed ${n}`).toEqual([]);
      expect(rowOf(map, 0).map((s) => s.kind), `seed ${n}`).toEqual(["open", "open"]);
      expect(rowOf(map, 0).map((s) => s.case).sort(), `seed ${n}`).toEqual(opens2(2).map((c) => c.id).sort());
    }
    expect(stopsThrough(forked, forked.content.map!, 2, 0)).toBe(2);
  });

  it("keeps the first act's first row one stop, the run's own cold open", () => {
    for (const n of SEEDS) {
      const run = initialRun(forked, { seed: seed(n), difficulty: "regular" });
      expect(firstRow(forked, n, 1).map((s) => s.case), `seed ${n}`).toEqual([run.coldOpen]);
    }
    expect(stopsThrough(forked, forked.content.map!, 1, 0)).toBe(1);
  });

  it("shows the page as the next act starts: the board, with a way to each first fight, and the fight starts when one is taken", () => {
    for (const n of SEEDS.slice(0, 10)) {
      const state = afterBoss(forked, n);
      endDay({ game: forked, state, log: createLog(false) });
      expect(state.run, `seed ${n}`).toMatchObject({ act: 2, day: 1 });
      expect(state.screen.screen, `seed ${n}`).toBe("board");
      const ways = legalActions(forked, state).map((l) => l.action);
      expect(ways.map((a) => a.t), `seed ${n}`).toEqual(["travel", "travel"]);
      const r = step(forked, state, ways[1]!, { events: false });
      if (!r.ok) throw new Error(`seed ${n}: refused`);
      expect(r.state.screen.screen, `seed ${n}`).toBe("encounter");
      if (r.state.screen.screen !== "encounter") continue;
      expect(opens2(2).map((c) => c.id), `seed ${n}`).toContain(r.state.screen.enc.caseId);
    }
  });

  it("holds no more stops than the widest row, and one where the act has one cold open", () => {
    const many = twoActs(6, { opens: "fork" });
    expect(stopsThrough(many, many.content.map!, 2, 0)).toBe(MAP.width[1]);
    for (const n of SEEDS.slice(0, 20)) {
      const cases = firstRow(many, n, 2).map((s) => s.case);
      expect(cases, `seed ${n}`).toHaveLength(MAP.width[1]);
      expect(new Set(cases).size, `seed ${n}`).toBe(cases.length);
    }
    const one = twoActs(1, { opens: "fork" });
    for (const n of SEEDS.slice(0, 20)) expect(firstRow(one, n, 2), `seed ${n}`).toHaveLength(1);
  });

  it("forks only a first row whose kind deals the act's cold opens", () => {
    const base = twoActs(2, {});
    const mixed: Game = { ...base, content: { ...base.content, map: { ...base.content.map!, opens: "fork", kinds: { ...base.content.map!.kinds, open: { does: { does: "fight", tier: "normal", cases: [...OPENS_1, ...opens2(2), ACT_2[0]!].map((c) => c.id) }, word: "Cold open", weight: 0 } } } } };
    expect(stopsThrough(mixed, mixed.content.map!, 2, 0)).toBe(1);
  });
});

describe("a game that does not", () => {
  const plain = twoActs(2, {});

  it("starts a later act's first fight with no page, as before: one stop every path runs through, gone straight on to", () => {
    for (const n of SEEDS.slice(0, 10)) {
      expect(firstRow(plain, n, 2), `seed ${n}`).toHaveLength(1);
      const state = afterBoss(plain, n);
      endDay({ game: plain, state, log: createLog(false) });
      expect(state.run.act).toBe(2);
      expect(state.screen.screen, `seed ${n}`).toBe("encounter");
    }
  });

  it("makes the same maps whether or not another game forks: the first act's are the same with the rule on", () => {
    const forked = twoActs(2, { opens: "fork" });
    for (const n of SEEDS.slice(0, 20)) {
      const run = initialRun(plain, { seed: seed(n), difficulty: "regular" });
      expect(makeMap(forked, run, 1).stops, `seed ${n}`).toEqual(makeMap(plain, run, 1).stops);
    }
  });
});
