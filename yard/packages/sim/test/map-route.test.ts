// The shipped players on a map of branching paths (core run/map.ts): every one travels a whole run; the run policy
// weighs the act ahead, not only the next stop (policy.ts routeFeatures), so it is no "first listed"; the
// random bot takes any path; and the measure of how much a planned route beats a random one (route-gain.ts).

import { describe, expect, it } from "vitest";
import type { GameState, MapState, MapStop } from "@yard/core";
import type { RunRow } from "../src/index.ts";
import { LAST_STOP, newRun, observe, seed, step } from "@yard/core";
import { SKILLS, RandomRoute, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, routeGain, splitFlags } from "../src/index.ts";
import { game } from "../../../games/stub-map/content/index.ts";

const bot = (flags: string) => makeBot(game, parseFlags(splitFlags(flags)).spec);

describe("every shipped player travels a whole run on a map", () => {
  for (const [name, skill] of [...Object.entries(SKILLS).map(([k, v]) => [k, v.flags] as const), ["random", "--bot random"] as const]) {
    it(name, () => {
      const b = bot(skill);
      for (const s of [1, 2, 3]) {
        const row = playMeasuredRun(game, s, b, newStats());
        expect(row.result, `${name} seed ${s}`).not.toBe("capped");
        expect(row.encounters).toBeGreaterThan(0);
      }
    });
  }
});

/** A two-row act on the fixture: the left stop of the first row leads to two harder fights, the right to rests. */
function forkState(hp: number, mirror: boolean): GameState {
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const caseOf = (kind: string) => base.run.map!.stops.find((s) => s.kind === kind)?.case ?? Object.keys(game.content.cases).find((c) => game.content.cases[c as keyof typeof game.content.cases]!.tier === (kind === "elite" ? "elite" : "normal"))!;
  const stop = (id: string, row: number, col: number, kind: string, to: string[]): MapStop => ({ id, row, col, kind, case: kind === "fight" || kind === "elite" ? (caseOf(kind) as MapStop["case"]) : null, to });
  const [hard, soft] = mirror ? (["1b", "1a"] as const) : (["1a", "1b"] as const);
  const [hardRow2, softRow2] = mirror ? (["2b", "2a"] as const) : (["2a", "2b"] as const);
  const stops: MapStop[] = [
    stop(hard, 0, mirror ? 1 : 0, "fight", [hardRow2]),
    stop(soft, 0, mirror ? 0 : 1, "fight", [softRow2]),
    stop(hardRow2, 1, mirror ? 1 : 0, "elite", ["3a"]),
    stop(softRow2, 1, mirror ? 0 : 1, "rest", ["3a"]),
    { id: "3a", row: 2, col: 0, kind: LAST_STOP, case: null, to: [] },
  ].sort((a, b) => a.row - b.row || a.col - b.col);
  const map: MapState = { act: 1, stops, at: null, taken: [], passed: [] };
  return { ...base, run: { ...base.run, hp, map } };
}

describe("the stronger players weigh what is ahead", () => {
  it("goes the way that leads to a rest when hurt, whichever side it is on", () => {
    for (const mirror of [false, true]) {
      const state = forkState(12, mirror);
      const obs = observe(game, state);
      const ways = obs.legal.filter((l) => l.action.t === "travel");
      expect(ways).toHaveLength(2);
      // The two ways on are both plain fights: only what lies past them tells them apart.
      expect(new Set(ways.map((l) => obs.run.map!.stops.find((s) => l.action.t === "travel" && s.id === l.action.stop)!.kind))).toEqual(new Set(["fight"]));
      const d = bot(SKILLS.expert.flags).decide(obs, publicModel(game, state));
      expect(d.key).toBe(mirror ? "travel:1a" : "travel:1b");
    }
  });
});

describe("route gain", () => {
  it("draws a random way on and leaves every other decision to the bot", () => {
    const state = forkState(12, false);
    const obs = observe(game, state);
    const keys = new Set<string>();
    for (let salt = 1; salt <= 20; salt++) keys.add(new RandomRoute(bot(SKILLS.expert.flags), salt).decide(obs, publicModel(game, state)).key);
    expect(keys).toEqual(new Set(["travel:1a", "travel:1b"]));
    // In a fight, the same decision as the bot's own.
    const start = newRun(game, { seed: seed(2), difficulty: "regular" });
    const r = step(game, start, { t: "travel", stop: start.run.map!.stops[0]!.id });
    if (!r.ok) throw new Error("refused");
    expect(r.state.screen.screen).toBe("encounter");
    const fightObs = observe(game, r.state);
    expect(new RandomRoute(bot(SKILLS.expert.flags), 3).decide(fightObs, publicModel(game, r.state)).key).toBe(bot(SKILLS.expert.flags).decide(fightObs, publicModel(game, r.state)).key);
  });

  it("pairs the arms by seed: the planned arm's share won and HP less the random arm's", () => {
    const row = (s: number, result: RunRow["result"], bossHp: number | null): RunRow => ({ seed: s, result, act: 1, day: 3, encounters: 2, hpCurve: [], fightHp: [], bossHp, botSeconds: 0, seconds: 0 });
    const g = routeGain([row(1, "won", 50), row(2, "won", 40), row(3, "lost", null)], [row(1, "lost", 20), row(2, "won", 40), row(4, "won", 60)]);
    expect(g.runs).toBe(2);
    expect(g.planned.won).toBe(1);
    expect(g.random.won).toBe(0.5);
    expect(g.gain.won.mean).toBe(0.5);
    expect(g.gain.lastFightHp.mean).toBe(15);
  });

  it("is not zero where the route matters: a planned route wins more on the fixture with fights that hurt", () => {
    const hurt = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([k, e]) => [k, { ...e, pattern: { ...e.pattern, actions: [{ ...e.pattern.actions[0], effect: [{ op: "attack" as const, amount: 15, times: 1 }] }, ...e.pattern.actions.slice(1)] as typeof e.pattern.actions } }])) } };
    // With cards taken it wins this small map by any route; with the starter alone the route decides.
    const player = { bot: "t2", draft: { kind: "none" } } as const;
    const planned = makeBot(hurt, player);
    const random = new RandomRoute(makeBot(hurt, player), 17);
    const seeds = Array.from({ length: 100 }, (_, i) => i + 1);
    const g = routeGain(
      seeds.map((s) => playMeasuredRun(hurt, s, planned, newStats(), { difficulty: "hard", cap: 20_000, tier0: "off" })),
      seeds.map((s) => playMeasuredRun(hurt, s, random, newStats(), { difficulty: "hard", cap: 20_000, tier0: "off" })),
    );
    expect(g.gain.won.lo).toBeGreaterThan(0);
  });
});
