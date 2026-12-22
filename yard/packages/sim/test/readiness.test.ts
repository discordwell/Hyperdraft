// Readiness and the rule it is tested by. The runs and scores here are made up, so that the answer is known; one test
// plays the trials on the map's fixture.

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { BOT_DEFAULTS } from "../src/index.ts";
import { scoreDeck } from "../src/deck-score.ts";
import type { Ended, Stood, Tested } from "../src/readiness.ts";
import { coin, lossOf, pairReads, readinessOf, rule, within } from "../src/readiness.ts";
import { t2Pilot } from "../src/trials.ts";
import { tempDir } from "../../tmp/src/index.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";

const SEEDS = Array.from({ length: 60 }, (_, i) => i);

/** Ways that win on the first `wins` of their seeds in an order of their own way, and lose `loss` of their health in every readiness trial. */
const way = (name: string, wins: number, loss: (seed: number, won: boolean) => number, act = 2): { runs: Ended[]; starts: Stood[] } => {
  const runs = SEEDS.map((s) => ({ way: name, seed: s, won: (s * 7) % 60 < wins }));
  return { runs, starts: runs.map((r) => ({ way: name, seed: r.seed, act, loss: loss(r.seed, r.won) })) };
};
const game = (name: string, ...ways: { runs: Ended[]; starts: Stood[] }[]): Tested => ({ game: name, runs: ways.flatMap((w) => w.runs), starts: ways.flatMap((w) => w.starts) });
/** The run's own luck in its trials, the same size for every way. */
const luck = (s: number): number => ((s * 13) % 11) / 100;

/** Five ways, told apart by their wins, and scores that know which is which and, within the drafter, which run wins. */
const good = (name: string): Tested =>
  game(name, way("own", 40, (s, won) => (won ? 0.3 : 0.4) + luck(s)), way("a", 28, (s) => 0.5 + luck(s)), way("b", 14, (s) => 0.6 + luck(s)), way("random", 5, (s) => 0.7 + luck(s)), way("none", 0, (s) => 0.8 + luck(s)));

describe("the exact paired test", () => {
  it("is the chance of a fair coin as uneven as the seeds only one of the two won", () => {
    expect(coin(5, 0)).toBeCloseTo(0.0625, 6);
    expect(coin(0, 6)).toBeCloseTo(0.03125, 6);
    expect(coin(15, 6)).toBeCloseTo(0.0784, 4);
    expect(coin(9, 2)).toBeCloseTo(0.0654, 4);
    expect(coin(3, 3)).toBe(1);
    expect(coin(0, 0)).toBe(1);
  });
});

describe("the score", () => {
  it("is the mean share of full health lost, each case weighing the same, and none without readiness trials", () => {
    const f = (role: "ready" | "boss", lost: number[]) => ({ role, case: "c", lost, foes: lost.map(() => 0), turns: lost.map(() => 3) });
    expect(lossOf({ maxHp: 80, fights: [f("ready", [80, 40]), f("ready", [20, 20, 20]), f("boss", [80])] })).toBeCloseTo((0.75 + 0.25) / 2, 10);
    expect(lossOf({ maxHp: 80, fights: [] })).toBeNull();
  });

  it("comes from the same fights a whole score of the deck plays for its own", () => {
    const g: Game = { ...stub, content: { ...stub.content, enemies: Object.fromEntries(Object.entries(stub.content.enemies).map(([id, e]) => [id, { ...e, hp: 60 }])) as Game["content"]["enemies"] } };
    const s: GameState = newRun(g, { seed: seed(7), difficulty: "regular" });
    // The fixture has one act, so nothing comes after it: here a second does, its boss another of the fixture's fights.
    const first = g.content.acts[0]!;
    const other = Object.values(g.content.cases).find((c) => c.id !== first.boss.fallback)!;
    const two: Game = { ...g, content: { ...g.content, acts: [first, { ...first, act: 2, boss: { ...first.boss, fallback: other.id } }] } };
    const pilot = t2Pilot(two, BOT_DEFAULTS);
    const mine = readinessOf(two, s, pilot, 3, 11);
    expect(mine.fights.length).toBeGreaterThan(0);
    expect(mine.fights).toEqual(scoreDeck(two, s, pilot, 3, 11).fights.filter((f) => f.role === "ready"));
    expect(readinessOf(two, s, pilot, 3, 11)).toEqual(mine);
  });
});

describe("a pair of ways", () => {
  it("is compared by its wins on the seeds both played, and by its score where both came to the act", () => {
    const t = good("g");
    const some: Tested = { ...t, runs: t.runs.filter((r) => r.way !== "a" || r.seed < 50), starts: t.starts.filter((s) => s.way !== "b" || s.seed >= 10) };
    const p = pairReads(some).find((x) => x.a === "a" && x.b === "b")!;
    expect(p.seeds).toBe(50);
    expect(p.score!.n).toBe(40);
    expect(p.score!.mean).toBeCloseTo(0.1, 10);
  });

  it("puts first the way that won more, whatever their names", () => {
    const t = game("g", way("a", 5, () => 0.7), way("z", 40, () => 0.3));
    expect(pairReads(t).map((p) => [p.a, p.b, p.onlyA, p.onlyB])).toEqual([["z", "a", 35, 0]]);
  });
});

describe("runs of one way", () => {
  it("read 1 where every won run lost less, a half where the score is one number, and are never set against another way, act or game", () => {
    const one = game("g", way("own", 20, (_, won) => (won ? 0.2 : 0.6)));
    expect(within([one], "own")).toMatchObject({ share: 1, lo: 1, hi: 1, pairs: 20 * 40, won: 20, lost: 40 });
    expect(within([game("g", way("own", 20, () => 0.4))], "own")!.share).toBe(0.5);
    // In each game, act and way the score is one number: that it differs between them must not count.
    const act3 = way("own", 20, () => 0.1, 3);
    const mixed: Tested = { game: "g", runs: one.runs, starts: [...way("own", 20, () => 0.9).starts, ...act3.starts] };
    const other = game("h", way("own", 50, () => 0.2), way("none", 1, () => 0.99));
    expect(within([mixed, other], "own")).toMatchObject({ share: 0.5, pairs: 2 * 20 * 40 + 50 * 10 });
  });
});

describe("the rule", () => {
  it("says yes to a score that orders the ways and, within the drafter, the runs", () => {
    const r = rule([good("g"), good("h")], "own");
    expect(r).toMatchObject({ yes: true, fails: [], reversed: 0 });
    expect(r.clear).toBeGreaterThanOrEqual(8);
    expect(r.ordered).toBe(r.clear);
  });

  it("says no with too few clear pairs, and no where the score cannot tell two runs of one way", () => {
    expect(rule([game("g", way("own", 40, (_, won) => (won ? 0.3 : 0.5)), way("none", 0, () => 0.8))], "own")).toMatchObject({ yes: false, clear: 1, ordered: 1 });
    const blind = [good("g"), good("h")].map((t) => ({ ...t, starts: t.starts.map((s) => (s.way === "own" ? { ...s, loss: 0.3 + luck(s.seed) } : s)) }));
    const r = rule(blind, "own");
    expect(r.ordered).toBe(r.clear);
    expect(r.yes).toBe(false);
    expect(r.fails).toHaveLength(1);
  });

  it("says no to one clear pair reversed with an interval clear of 0, and counts level scores as not ordered", () => {
    const flip = (t: Tested): Tested => ({ ...t, starts: t.starts.map((s) => (s.way === "none" ? { ...s, loss: 0.45 + luck(s.seed) } : s)) });
    const r = rule([good("g"), good("h"), flip(good("i"))], "own");
    expect(r.reversedClear).toBeGreaterThan(0);
    expect(r.yes).toBe(false);
    const level = rule([good("g"), good("h")].map((t) => ({ ...t, starts: t.starts.map((s) => ({ ...s, loss: s.way === "own" ? s.loss : 1 })) })), "own");
    expect(level.reversed).toBe(0);
    expect(level.ordered).toBeLessThan(level.clear);
    expect(level.yes).toBe(false);
  });
});

describe("the command", () => {
  it("reads each game's folder, takes a row there twice once, and says so when a folder holds no runs", () => {
    const dir = tempDir("readiness-");
    const t = good("g");
    for (const name of ["g", "h"]) {
      mkdirSync(join(dir, name));
      for (const w of new Set(t.runs.map((r) => r.way))) {
        const runs = t.runs.filter((r) => r.way === w).map((r) => JSON.stringify({ way: w, seed: r.seed, result: r.won ? "won" : "lost", starts: [] }));
        const starts = t.starts.filter((s) => s.way === w).map((s) => JSON.stringify({ way: w, seed: s.seed, act: s.act, maxHp: 100, fights: [{ role: "ready", case: "c", lost: [100 * s.loss], foes: [0], turns: [3] }] }));
        writeFileSync(join(dir, name, `${w}.runs.jsonl`), [...runs, ...runs.slice(0, 5), '{"way":"own","se'].join("\n"));
        writeFileSync(join(dir, name, `${w}.ready.jsonl`), [...starts, ...starts.slice(0, 5), ""].join("\n"));
      }
    }
    const bin = resolve(import.meta.dirname, "../bin/readiness.ts");
    const run = (...a: string[]): string => execFileSync(process.execPath, ["--disable-warning=ExperimentalWarning", bin, "judge", ...a], { encoding: "utf8", stdio: "pipe" });
    const out = run("--drafter", "own", `g=${join(dir, "g")}`, `h=${join(dir, "h")}`);
    expect(out).toContain("own: 40 of 60");
    expect(out).toContain("YES by the rule");
    expect(() => run("--drafter", "own", `g=${dir}`)).toThrow(/no runs there/);
  });
});
