// Readiness and the rule it is tested by. The runs and scores here are made up, so that the answer is known; one test
// plays the trials on the map's fixture.

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { COMMITTED } from "./committed.ts";
import type { Game, GameState } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { BOT_DEFAULTS } from "../src/index.ts";
import { scoreDeck } from "../src/deck-score.ts";
import type { Ended, Stood, Tested } from "../src/readiness.ts";
import { pairReads, readinessOf, rule, sayRuling, within } from "../src/readiness.ts";
import { t2Pilot } from "../src/trials.ts";
import { tempDir } from "../../tmp/src/index.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";

const SEEDS = Array.from({ length: 60 }, (_, i) => i);

/** Ways that win on the first `wins` of their seeds in an order of their own way, and lose `loss` of their health in every readiness trial. */
const way = (name: string, wins: number, loss: (seed: number, won: boolean) => number, act = 2): { runs: Ended[]; starts: Stood[] } => {
  const runs = SEEDS.map((s) => ({ way: name, seed: s, won: (s * 7) % 60 < wins, unscored: [] }));
  return { runs, starts: runs.map((r) => ({ way: name, seed: r.seed, act, loss: loss(r.seed, r.won) })) };
};
const game = (name: string, ...ways: { runs: Ended[]; starts: Stood[] }[]): Tested => ({ game: name, runs: ways.flatMap((w) => w.runs), starts: ways.flatMap((w) => w.starts) });
/** The run's own luck in its trials, the same size for every way. */
const luck = (s: number): number => ((s * 13) % 11) / 100;

/** Five ways, told apart by their wins, and scores that know which is which and, within the drafter, which run wins. */
const good = (name: string): Tested =>
  game(name, way("own", 40, (s, won) => (won ? 0.3 : 0.4) + luck(s)), way("a", 28, (s) => 0.5 + luck(s)), way("b", 14, (s) => 0.6 + luck(s)), way("random", 5, (s) => 0.7 + luck(s)), way("none", 0, (s) => 0.8 + luck(s)));

describe("the score", () => {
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

describe("the rule's numbers", () => {
  /** A way that wins on the seeds below `wins`: two such ways differ on the seeds between them. */
  const first = (name: string, wins: number, loss: (seed: number, won: boolean) => number): { runs: Ended[]; starts: Stood[] } => {
    const w = way(name, 0, () => 0);
    return { runs: w.runs.map((r) => ({ ...r, won: r.seed < wins })), starts: w.starts.map((s) => ({ ...s, loss: loss(s.seed, s.seed < wins) })) };
  };
  /** A game whose one clear pair is ordered as its wins are, with a drafter whose runs its score tells apart. */
  const one = (name: string): Tested => game(name, first("own", 40, (s, won) => (won ? 0.3 : 0.5) + luck(s)), first("none", 10, (s) => 0.8 + luck(s)));
  const names = (n: number): string[] => Array.from({ length: n }, (_, i) => `g${i}`);

  it("needs eight clear readings: seven are too few", () => {
    expect(rule(names(7).map(one), "own")).toMatchObject({ yes: false, clear: 7, ordered: 7, fails: ["7 clear readings, and it needs 8"] });
    expect(rule(names(8).map(one), "own")).toMatchObject({ yes: true, clear: 8 });
  });

  it("takes a pair as clear below 0.05: five seeds to none are not, six are", () => {
    const pair = (more: number): Tested => game("g", first("own", 10 + more, () => 0.3), first("none", 10, () => 0.8));
    expect(pairReads(pair(5))[0]!.p).toBeCloseTo(0.0625, 10);
    expect(rule([pair(5)], "own").clear).toBe(0);
    expect(rule([pair(6)], "own").clear).toBe(1);
  });

  /** The drafter wins on 30 seeds. Its lost runs all stand at 0.5, the first `lower` of the won below that, the other won above: it is right in `lower` of 30 pairs. */
  const told = (name: string, lower: number): Tested => game(name, first("own", 30, (s, won) => (!won ? 0.5 : s < lower ? 0.4 : 0.6)), first("none", 0, () => 0.9));

  it("needs the drafter's won runs to have lost less in 60 of 100 pairs, however sure 57 is", () => {
    const r = rule(names(30).map((n) => told(n, 17)), "own");
    expect(r.within!.share).toBeCloseTo(17 / 30, 10);
    expect(r.within!.lo).toBeGreaterThan(0.5);
    expect(r).toMatchObject({ yes: false, fails: ["within own it is right in 57 of 100 pairs, fewer than 60"] });
  });

  it("needs that share's interval above 50, however high the share", () => {
    // Nine clear pairs, all ordered; the drafter's won and lost runs meet in one game only: four right, one wrong, three lost.
    const starts = (t: Tested, keep: (seed: number) => boolean): Tested => ({ ...t, starts: t.starts.filter((s) => s.way !== "own" || keep(s.seed)) });
    const r = rule([...names(8).map((n) => starts(told(n, 18), (s) => s < 30)), starts(told("few", 18), (s) => (s >= 14 && s <= 18) || (s >= 30 && s <= 32))], "own");
    expect(r.within).toMatchObject({ share: 0.8, pairs: 15 });
    expect(r).toMatchObject({ yes: false, clear: 9, ordered: 9, fails: [expect.stringMatching(/its interval reaches \d+, not above 50$/)] });
  });
});

describe("rows that are missing", () => {
  const whole = [good("g"), good("h")];
  const without = (gone: (r: Ended) => boolean, change: (r: Ended) => Ended[]): Tested[] => whole.map((t, i) => (i > 0 ? t : { ...t, runs: t.runs.flatMap((r) => (gone(r) ? change(r) : [r])) }));

  it("leave the rule without a verdict: a start with no score, or a seed only some ways have played", () => {
    expect(rule(whole, "own")).toMatchObject({ yes: true, gaps: [] });
    const bare = rule(without((r) => r.way === "a" && r.seed === 3, (r) => [{ ...r, unscored: [2] }]), "own");
    expect(bare).toMatchObject({ yes: null, gaps: ["g, a: kept starts with no score: 1"] });
    const short = rule(without((r) => r.way === "b" && r.seed > 57, () => []), "own");
    expect(short).toMatchObject({ yes: null, gaps: ["g, b: 58 of 60 seeds played"] });
  });

  it("are no gap in an act that is not read at all, which is said beside the verdict", () => {
    const ts = without((r) => r.way === "a" && r.seed === 3, (r) => [{ ...r, unscored: [3] }]);
    expect(rule(ts, "own")).toMatchObject({ yes: true, gaps: [] });
    expect(sayRuling(ts, "own")).toMatch(/g act 3: not read, no start of it has a score[^]*YES by the rule/);
  });
});

describe("the command", () => {
  const bin = resolve(import.meta.dirname, "../bin/readiness.ts");
  const command = (...a: string[]): string => execFileSync(process.execPath, ["--disable-warning=ExperimentalWarning", bin, ...a], { encoding: "utf8", stdio: "pipe", timeout: 60_000 });

  it("reads each game's folder, takes a row there twice once, and refuses a folder with no runs or with rows of two makings", () => {
    const dir = tempDir("readiness-");
    const t = good("g");
    for (const name of ["g", "h"]) {
      mkdirSync(join(dir, name));
      for (const w of new Set(t.runs.map((r) => r.way))) {
        const runs = t.runs.filter((r) => r.way === w).map((r) => JSON.stringify({ way: w, commit: "abc", plays: `--draft ${w}`, seed: r.seed, result: r.won ? "won" : "lost", starts: [{ act: 2 }] }));
        const starts = t.starts.filter((s) => s.way === w).map((s) => JSON.stringify({ way: w, commit: "abc", plays: "--draft own", samples: 1, seed: s.seed, act: s.act, maxHp: 100, fights: [{ role: "ready", case: "c", lost: [100 * s.loss], foes: [0], turns: [3] }] }));
        writeFileSync(join(dir, name, `${w}.runs.jsonl`), [...runs, ...runs.slice(0, 5), '{"way":"own","se'].join("\n"));
        writeFileSync(join(dir, name, `${w}.ready.jsonl`), [...starts, ...starts.slice(0, 5), ""].join("\n"));
      }
    }
    const run = (...a: string[]): string => command("judge", ...a);
    const out = run("--drafter", "own", `g=${join(dir, "g")}`, `h=${join(dir, "h")}`);
    expect(out).toContain("own: 40 of 60");
    expect(out).toContain("YES by the rule");
    const file = join(dir, "g", "a.ready.jsonl");
    const rows = readFileSync(file, "utf8");
    writeFileSync(file, rows.split("\n").slice(6, 60).join("\n"));
    const cut = run("--drafter", "own", `g=${join(dir, "g")}`, `h=${join(dir, "h")}`);
    expect(cut).toContain("No verdict, rows are missing: g, a: kept starts with no score: 6");
    expect(cut).not.toContain("by the rule");
    writeFileSync(file, rows);
    expect(() => run("--drafter", "own", `g=${dir}`)).toThrow(/no runs there/);
    mkdirSync(join(dir, "empty"));
    writeFileSync(join(dir, "empty", "own.runs.jsonl"), "");
    expect(() => run("--drafter", "own", `e=${join(dir, "empty")}`)).toThrow(/no runs there; give GAME=DIR/);
    writeFileSync(join(dir, "g", "late.runs.jsonl"), "");
    expect(() => run("--drafter", "own", `g=${join(dir, "g")}`)).toThrow(/no runs of late there/);
    appendFileSync(join(dir, "h", "none.ready.jsonl"), `${JSON.stringify({ way: "none", commit: "abc", plays: "--draft own", samples: 8, seed: 70, act: 2, maxHp: 100, fights: [] })}\n`);
    expect(() => run("--drafter", "own", `h=${join(dir, "h")}`)).toThrow(/samples is "8", not "1"/);
  });

  it.skipIf(!COMMITTED)("scores no runs of another build, whose cards and fights are not this one's", () => {
    const dir = tempDir("readiness-");
    writeFileSync(join(dir, "own.runs.jsonl"), `${JSON.stringify({ way: "own", commit: "abc", plays: "", seed: 1, result: "lost", starts: [{ act: 2, state: "" }] })}\n`);
    expect(() => command("score", "--dir", dir, "--k", "1", "--workers", "1", "--game", "stub-map")).toThrow(/commit is "abc", not "/);
    expect(existsSync(join(dir, "own.ready.jsonl"))).toBe(false);
  });
});
