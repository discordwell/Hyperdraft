// BUILD.md X1's check as a test: every sim command run with `--game probe` plays the probe pack or refuses naming the
// part the probe lacks, and none loads another game's pack. Each command runs at its smallest size, one at a time on one
// worker, under a loader hook (fixtures/game-trap.ts) that fails an import of packages/content-noir or content-anchor on
// any thread. About 40 s.
//
// Found by the integrator's plant (2026-12-07): coverage.ts reading `manifestOf(DEFAULT_GAME)` in place of
// `manifestOf(gameArg(...))` ran the fire census on the first game under `--game probe`, and every test stayed green.
// game-arg.test.ts's lint catches a game constant or a content import; a fallback through the manifest needs a run.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const SIM = join(import.meta.dirname, "..");
const TRAP = join(import.meta.dirname, "fixtures", "game-trap.ts");
const tmp = mkdtempSync(join(tmpdir(), "yard-game-arg-soak-"));
// forks.ts --cached plays and writes nothing but makes its output folder; one this test made is removed while empty.
const FORKS_OUT = join(SIM, "out", "forks-probe");
const forksOutBefore = existsSync(FORKS_OUT);
afterAll(() => {
  rmSync(tmp, { recursive: true, force: true });
  if (!forksOutBefore && existsSync(FORKS_OUT) && readdirSync(FORKS_OUT).length === 0) rmdirSync(FORKS_OUT);
});
const o = (f: string): string => join(tmp, f);

const G = ["--game", "probe"];
const W = ["--workers", "1"];

/** Each command and what it must do on the probe: play it (exit 0), or refuse with a line naming what the probe lacks. */
const COMMANDS: readonly (readonly [string, readonly string[], RegExp | null])[] = [
  ["random-runs", ["4", "1", ...G], null],
  ["bench", ["4", ...G], null],
  ["sim-runs", ["--bot", "greedy", "--runs", "2", ...W, "--out", o("runs.json"), "--runlog", o("logs"), ...G], null],
  ["runlog", [o("logs"), "--out", o("report"), "--bot", "none", ...G], null],
  ["sim-ab", ["--a", "--bot greedy", "--b", "--bot random", "--runs", "2", ...W, "--out", o("ab.json"), ...G], null],
  ["coverage", ["4", "2", "1", ...W, "--out", o("coverage.json"), ...G], null],
  ["fights", ["--bot", "greedy", "--runs", "2", ...W, "--out", o("fights.json"), ...G], null],
  ["card-arms", ["--cards", "b_hit", "--bot", "greedy", "--runs", "2", ...W, "--out", o("arms.json"), ...G], null],
  ["dial", ["--eps", "0,1", "--runs", "2", ...W, "--out", o("dial.json"), ...G], null],
  ["forks-search", ["--runs", "1", ...W, "--out", o("forks-search.json"), ...G], null],
  ["forks", ["--cached", "--runs", "1", "--no-confirm", "--forks", "1", ...G], null],
  ["sim-spread", ["--bot", "greedy", "--runs", "2", "--samples", "1", ...W, "--out", o("spread.json"), ...G], null],
  ["sim-cases", ["--bot", "greedy", "--runs", "2", "--harvest", o("boards.json"), ...W, ...G], null],
  ["sim-cases", ["--bot", "greedy", "--boards", o("boards.json"), "--shuffles", "1", "--max", "1", ...W, ...G], null],
  ["tune-eval", ["harvest", "--runs", "2", ...W, "--file", o("states.json"), ...G], null],
  ["tune-eval", ["score", "--file", o("states.json"), ...W, ...G], null],
  ["record-hand-run", ["1", "1", o("hand.txt"), ...G], null],
  ["players-record", ["--root", join(SIM, "..", ".."), "--runs", o("no-runs"), "--out", o("players.json"), ...G], null],
  ["digest", ["--out", o("digest.txt"), ...W, ...G], null],
  ["fit", ["--runs", "1,1", "--rounds", "1", "--samples", "2", "--race", "off", "--census-runs", "1", ...W, "--dir", o("fit"), "--write", o("fit/table.json"), ...G], null],
  // The probe's energy card loops: loops.ts plays it and exits 1 on its own verdict, which is the probe's to have.
  ["loops", ["200", "1", ...G], /loops in 200 random decks/],
  ["sim-bench", ["--starter", ...W, ...G], /probe has no STAND-IN bench/],
  ["build-value", ["--relics", o("relics.json"), "--runs", "1", "--skills", "greedy", ...W, "--out", o("build-value.json"), ...G], /probe has no STAND-IN bench/],
  ["calibrate", ["--bot", "greedy", "--salts", "1", ...W, ...G], /give probe's with --record/],
  ["trace", [...W, ...G], /probe has no trace/],
];

describe("every sim command with --game probe", () => {
  writeFileSync(o("relics.json"), JSON.stringify({ table: [] }));
  mkdirSync(o("no-runs"));

  it("plays the probe or refuses naming what it lacks, and loads no other game's pack", { timeout: 600_000 }, () => {
    const wrong: string[] = [];
    for (const [bin, args, refusal] of COMMANDS) {
      const r = spawnSync(process.execPath, ["--import", TRAP, join(SIM, "bin", `${bin}.ts`), ...args], {
        cwd: join(SIM, "..", ".."),
        encoding: "utf8",
        env: { ...process.env, YARD_GAME_TRAP: "/packages/content-noir/,/packages/content-anchor/" },
        timeout: 300_000,
      });
      const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
      const trapped = out.split("\n").find((l) => /game trap \((main thread|a worker)\): loaded/.test(l));
      if (trapped !== undefined) wrong.push(`${bin}: ${trapped.trim()}`);
      else if (refusal === null && r.status !== 0) wrong.push(`${bin} ${args.slice(0, 2).join(" ")}: exit ${r.status}: ${out.trim().split("\n").slice(-3).join(" | ")}`);
      else if (refusal !== null && !refusal.test(out)) wrong.push(`${bin}: expected ${refusal}, got exit ${r.status}: ${out.trim().split("\n").slice(-3).join(" | ")}`);
    }
    expect(wrong).toEqual([]);
  });
});
