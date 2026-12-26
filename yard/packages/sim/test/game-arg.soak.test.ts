// 2026-12-07: `--game probe` ran the fire census on the first game, with every test green, for one line of it read the default
// game's manifest. So each command that tells a number is run on the probe at its smallest size, under a loader that fails when
// another game's pack is loaded, on any thread (fixtures/game-trap.ts): it plays the probe, or says what the probe lacks.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { ownLock } from "./own-lock.ts";

ownLock();

const SIM = join(import.meta.dirname, "..");
const dir = testDir("yard-game-arg-soak-");
const o = (f: string): string => join(dir, f);

/** Each command, and the refusal it must give where the probe has not what it plays. */
const COMMANDS: readonly (readonly [string, readonly string[], RegExp?])[] = [
  ["sim-runs", ["--bot", "greedy", "--runs", "2", "--out", o("runs.json"), "--runlog", o("logs")]],
  ["runlog", [o("logs"), "--out", o("report"), "--bot", "none"]],
  ["sim-ab", ["--a", "--bot greedy", "--b", "--bot random", "--runs", "2", "--out", o("ab.json")]],
  ["coverage", ["4", "2", "1", "--out", o("coverage.json")]],
  ["fights", ["--bot", "greedy", "--runs", "2", "--out", o("fights.json")]],
  ["card-arms", ["--cards", "b_hit", "--bot", "greedy", "--runs", "2", "--out", o("arms.json")]],
  ["sim-spread", ["--bot", "greedy", "--runs", "2", "--samples", "1", "--out", o("spread.json")]],
  ["sim-cases", ["--bot", "greedy", "--runs", "2", "--harvest", o("boards.json")]],
  ["sim-cases", ["--bot", "greedy", "--boards", o("boards.json"), "--shuffles", "1", "--max", "1"]],
  ["fit", ["--census-runs", "1", "--census-only", "--dir", o("fit")]],
  ["loops", ["--seconds", "1"]],
  ["forks-search", ["--runs", "1", "--out", o("forks.json")]],
  ["tune-eval", ["harvest", "--runs", "2", "--file", o("states.json")]],
  ["tune-eval", ["score", "--file", o("states.json")]],
  ["build-value", ["--relics", o("relics.json"), "--runs", "1", "--skills", "greedy", "--out", o("build-value.json")], /probe has no STAND-IN bench/],
];

it("every command that tells a number plays the game it is given or says what that game lacks, and loads no other", { timeout: 180_000 }, () => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(o("relics.json"), JSON.stringify({ table: [] }));
  const wrong = COMMANDS.flatMap(([bin, args, refusal]) => {
    const r = spawnSync(process.execPath, ["--import", join(import.meta.dirname, "fixtures/game-trap.ts"), join(SIM, "bin", `${bin}.ts`), ...args, ...(bin === "runlog" ? [] : ["--workers", "1"]), "--game", "probe"], { cwd: join(SIM, "../.."), encoding: "utf8", env: { ...process.env, YARD_GAME_TRAP: "/packages/content-noir/" } });
    const out = `${r.stdout}${r.stderr}`;
    const trapped = /game trap \((main thread|a worker)\): loaded/.test(out);
    return !trapped && (refusal === undefined ? r.status === 0 : refusal.test(out)) ? [] : [`${bin}, exit ${r.status}: ${out.trim().split("\n").slice(-3).join(" | ")}`];
  });
  expect(wrong).toEqual([]);
});
