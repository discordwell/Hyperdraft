// Readiness (src/readiness.ts, bin/readiness.ts): whether a score of a deck tells which runs win, on made-up runs whose answer is known.

import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";
import type { Ended, Stood, Tested } from "../src/readiness.ts";
import { rule } from "../src/readiness.ts";
import { tempDir } from "../../tmp/src/index.ts";
import { COMMITTED } from "./committed.ts";

const command = (...args: string[]): string => execFileSync(process.execPath, ["--disable-warning=ExperimentalWarning", resolve(import.meta.dirname, "../bin/readiness.ts"), ...args], { encoding: "utf8", stdio: "pipe" });
/** The run's own luck in its trials, the same size for every way. */
const luck = (s: number): number => ((s * 13) % 11) / 100;
/** Sixty runs drafted one way: `wins` of them won, each with its loss of health in the trials. */
const way = (name: string, wins: number, loss: (seed: number, won: boolean) => number): { runs: Ended[]; starts: Stood[] } => {
  const runs = Array.from({ length: 60 }, (_, s) => ({ way: name, seed: s, won: (s * 7) % 60 < wins, unscored: [] }));
  return { runs, starts: runs.map((r) => ({ way: name, seed: r.seed, act: 2, loss: loss(r.seed, r.won) })) };
};
const game = (name: string, ...ways: { runs: Ended[]; starts: Stood[] }[]): Tested => ({ game: name, runs: ways.flatMap((w) => w.runs), starts: ways.flatMap((w) => w.starts) });
/** Ways told apart by their wins, and scores that know which is which and, within the drafter's own, which run wins. */
const good = (name: string): Tested =>
  game(name, way("own", 40, (s, won) => (won ? 0.3 : 0.4) + luck(s)), way("a", 28, (s) => 0.5 + luck(s)), way("b", 14, (s) => 0.6 + luck(s)), way("random", 5, (s) => 0.7 + luck(s)), way("none", 0, (s) => 0.8 + luck(s)));

// The promise of the rule: it says yes to a score that knows, and no to one that does not.
it("says yes to a score that orders the ways and the runs of one way, and no to one that cannot tell two runs or has too few pairs", () => {
  const all = [good("g"), good("h")];
  expect(rule(all, "own")).toMatchObject({ yes: true, fails: [], gaps: [] });
  expect(rule([game("g", way("own", 40, (_, won) => (won ? 0.3 : 0.5)), way("none", 0, () => 0.8))], "own").yes).toBe(false);
  expect(rule(all.map((t) => ({ ...t, starts: t.starts.map((s) => (s.way === "own" ? { ...s, loss: 0.3 + luck(s.seed) } : s)) })), "own").yes).toBe(false);
});

// 2026-12-22: a verdict was told from files in which rows were missing, and a row written twice counted twice.
it("gives no verdict where rows are missing, takes a row that is there twice once, and refuses rows of two makings", () => {
  const dir = tempDir("readiness-");
  const judge = (...games: string[]): string => command("judge", "--drafter", "own", ...games.map((g) => `${g}=${join(dir, g)}`));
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
  const whole = judge("g", "h");
  expect(whole).toContain("own: 40 of 60");
  expect(whole).toContain("YES by the rule");
  const file = join(dir, "g", "a.ready.jsonl");
  writeFileSync(file, readFileSync(file, "utf8").split("\n").slice(6, 60).join("\n"));
  expect(judge("g", "h")).toContain("No verdict, rows are missing: g, a: kept starts with no score: 6");
  appendFileSync(join(dir, "h", "none.ready.jsonl"), `${JSON.stringify({ way: "none", commit: "abc", plays: "--draft own", samples: 8, seed: 70, act: 2, maxHp: 100, fights: [] })}\n`);
  expect(() => judge("h")).toThrow(/samples is "8", not "1"/);
});

// 2026-12-22: runs of another build were scored with this one's cards and foes.
it.skipIf(!COMMITTED)("scores no run of another build", () => {
  const dir = tempDir("readiness-");
  writeFileSync(join(dir, "own.runs.jsonl"), `${JSON.stringify({ way: "own", commit: "abc", plays: "", seed: 1, result: "lost", starts: [{ act: 2, state: "" }] })}\n`);
  expect(() => command("score", "--dir", dir, "--k", "1", "--workers", "1", "--game", "stub-map")).toThrow(/commit is "abc", not "/);
});
