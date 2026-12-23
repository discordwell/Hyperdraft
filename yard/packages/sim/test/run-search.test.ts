// `--bot rs`, route only (player-agents PAPER 6, unit U4): the plan's two checks, a seed of a map game played to its end
// with its forks and its rest-or-study stops decided by the route chain on the deck's trials, and the same decisions
// with the trial cache on and off; and what the unit claims beyond them: every other decision is the wrapped bot's, and
// the way taken is the one whose fights the trials measure cheaper.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState, MapStop, Observation } from "@yard/core";
import { LAST_STOP, caseId, newRun, observe, seed } from "@yard/core";
import type { Bot, BotSpec, Decision, PublicModel } from "../src/index.ts";
import { RUN_DEFAULTS, makeBot, newStats, playMeasuredRun, publicModel } from "../src/index.ts";
import type { RunSearchTally } from "../src/run-search.ts";
import { RunSearchBot } from "../src/run-search.ts";
import { trialSet } from "../src/trials.ts";
import { SCAFFOLD_PREFIX, game as stub } from "../../../games/stub-map/content/index.ts";
import { game as plan } from "../../../games/stub-map/content/plan.ts";

/** The settled plan's map (hidden stops, a prize, a shop, hard fights' flags) with its rests made stops of rest or study. */
const either: Game = {
  ...plan,
  content: { ...plan.content, map: { ...plan.content.map!, kinds: { ...plan.content.map!.kinds, rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 2 } } } },
};

/** Fewer samples than the default's, so a run takes a second or two. */
const QUICK = { samples: 4, gainSamples: 2 } as const;

const rsOf = (game: Game, spec: Omit<BotSpec, "bot"> = {}): RunSearchBot => {
  const bot = makeBot(game, { bot: "rs", ...spec, runSearch: { ...QUICK, ...spec.runSearch } });
  if (!(bot instanceof RunSearchBot)) throw new Error("--bot rs made no run search bot");
  return bot;
};

type Seen = { readonly key: string; readonly route: RunSearchBot["last"] };

/** Plays a Hard run of `game` by `bot`; every decision with the route chain's reading of it, and the run's tally. */
function play(game: Game, bot: RunSearchBot, s: number): { readonly result: string; readonly seen: Seen[]; readonly tally: RunSearchTally } {
  const seen: Seen[] = [];
  const row = playMeasuredRun(game, s, bot, newStats(), { ...RUN_DEFAULTS, difficulty: "hard", onStep: ({ decision }) => void seen.push({ key: decision.key, route: bot.last }) });
  return { result: row.result, seen, tally: { ...bot.tally } };
}

describe("--bot rs: the route by the route chain on the deck's trials", () => {
  it("plays a seed of a map game to its end, its forks and its rest-or-study stops decided by the chain", () => {
    const bot = rsOf(either);
    const runs = [1, 4].map((s) => play(either, bot, s));
    for (const r of runs) expect(["won", "lost"]).toContain(r.result);
    const chained = runs.flatMap((r) => r.seen.filter((x) => x.route !== null));
    expect(chained.some((x) => x.key.startsWith("travel:"))).toBe(true);
    expect(chained.some((x) => x.key.startsWith("offDuty:"))).toBe(true);
    for (const x of chained) {
      const best = Math.max(...x.route!.ways.map((w) => w.w));
      expect(x.route!.ways.find((w) => w.key === x.key)!.w, x.key).toBe(best);
    }
    expect(runs.reduce((a, r) => a + r.tally.fights, 0)).toBeGreaterThan(0);
  });

  it("makes the same decisions with the cache on and off, the cache recalling what the other plays again", () => {
    const on = rsOf(either);
    const off = rsOf(either, { runSearch: { cache: false } });
    for (const s of [2, 4]) {
      const a = play(either, on, s);
      const b = play(either, off, s);
      expect(b.seen).toEqual(a.seen);
      expect(a.tally.recalled, `seed ${s}`).toBeGreaterThan(0);
      expect(b.tally.recalled).toBe(0);
      expect(b.tally.fights).toBe(a.tally.fights + a.tally.recalled);
    }
  });

  it("leaves every decision off the route to the bot it wraps", () => {
    // The wrapped bot's twin is shown every screen the run search is, and must choose alike wherever the chain did not.
    const rs = rsOf(either);
    const twin = makeBot(either, { bot: "t2" });
    let off = 0;
    const both: Bot = {
      name: "both",
      reset: () => (rs.reset(), twin.reset()),
      decide: (obs: Observation, model: PublicModel): Decision => {
        const d = rs.decide(obs, model);
        const t = twin.decide(obs, model);
        if (rs.last === null) {
          off++;
          expect(d.key).toBe(t.key);
        }
        return d;
      },
    };
    playMeasuredRun(either, 4, both, newStats(), { ...RUN_DEFAULTS, difficulty: "hard" });
    expect(off).toBeGreaterThan(50);
  });

  it("prices a fight whose tier the trials hold none of, by its kind's pool", () => {
    // Two hidden stops, each a fight dealt as it is entered, and the last fight: the set holds the boss alone.
    const stop = (sid: string, col: number, kind: string, to: string[], row = 0): MapStop => ({ id: sid, row, col, kind, case: null, to });
    const s = newRun(plan, { seed: seed(5), difficulty: "regular" });
    const stops = [stop("1a", 0, "odd", ["2a"]), stop("1b", 1, "odd", ["2a"]), stop("2a", 0, LAST_STOP, [], 1)];
    const fork: GameState = { ...s, screen: { screen: "board" }, run: { ...s.run, map: { act: 1, stops, at: null, taken: [], passed: [] } } };
    expect(trialSet(plan, fork).trials.filter((x) => x.role === "plain" || x.role === "hard")).toEqual([]);
    const bot = rsOf(plan);
    bot.reset();
    const d = bot.decide(observe(plan, fork), publicModel(plan, fork));
    expect(bot.last!.ways.map((w) => w.key)).toEqual(["travel:1a", "travel:1b"]);
    expect(d.key).toBe("travel:1a");
    expect(bot.last!.ways[0]!.w).toBeGreaterThan(0);
  });

  it("goes the way whose fights the trials measure cheaper", () => {
    // A fork of a named hard fight and a plain one, then the last fight. Hard fights pay no relic in this pack, so the
    // cheaper way is the better one whatever the HP: six dummies cost more than three, three more than one.
    const id = (key: string): CaseId => caseId(`${SCAFFOLD_PREFIX}${key}`);
    const first = stub.content.cases[id("first")]!;
    const pair = stub.content.cases[id("pair")]!;
    const fight = (from: CaseDef, key: string, foes: number): CaseDef => ({ ...from, id: id(key), name: key, enemies: Array.from({ length: foes }, () => from.enemies[0]!) });
    const [one, three, six] = [fight(pair, "one", 1), fight(first, "three", 3), fight(pair, "six", 6)];
    const game: Game = {
      ...stub,
      content: {
        ...stub.content,
        cases: { ...stub.content.cases, [one.id]: one, [three.id]: three, [six.id]: six },
        map: {
          kinds: {
            hard: { does: { does: "fight", tier: "elite", cases: [one.id, six.id] }, word: "Hard fight", weight: 1, named: true },
            plain: { does: { does: "fight", tier: "normal", cases: [three.id] }, word: "Fight", weight: 1, named: true },
          },
          last: { word: "Last fight" },
          rows: 1,
          width: [2, 2],
        },
      },
    };
    const stop = (sid: string, col: number, kind: string, kase: CaseId | null, to: string[], row = 0): MapStop => ({ id: sid, row, col, kind, case: kase, to });
    const forkWith = (hard: CaseDef): GameState => {
      const s = newRun(game, { seed: seed(7), difficulty: "regular" });
      const stops = [stop("1a", 0, "hard", hard.id, ["2a"]), stop("1b", 1, "plain", three.id, ["2a"]), stop("2a", 0, LAST_STOP, null, [], 1)];
      return { ...s, run: { ...s.run, map: { act: 1, stops, at: null, taken: [], passed: [] } } };
    };
    const decide = (s: GameState) => {
      const bot = rsOf(game);
      bot.reset();
      const key = bot.decide(observe(game, s), publicModel(game, s)).key;
      return { key, route: bot.last };
    };
    const away = decide(forkWith(six));
    const into = decide(forkWith(one));
    expect(away.route).not.toBeNull();
    expect(away.key).toBe("travel:1b");
    expect(into.key).toBe("travel:1a");
  });
});
