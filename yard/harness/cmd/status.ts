// `pnpm yard status [--game <id>] [--harness <dir>] [--runs <dir>]`: each check's last verdict, and whether it is
// stale: taken at another commit than HEAD. A registered check with no verdict is "never run"; a verdict whose check
// is no longer registered is listed as such. Then, for each game, where each running measure stands: a stage's job, a
// gate's measures, a lab tool writing in the run's lab folder (run/progress.ts), a stuck chunk with the command that
// plays it alone.
//
// `pnpm yard status --for final --game <id> [--runs <dir>] [--json <file>]`: the grade, then the frozen-seed scorecard
// (DESIGN 2.8; run/scorecard.ts): every band of the tuning stage's one reading of the frozen seeds, with its value,
// interval, seeds, player and difficulty, near an edge marked; it draws no seed. Exit 1 when there is no such reading
// to print, or the last one was not on the frozen seeds; `--json` writes the scorecard too.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { CheckClass, Verdict } from "../checks/types.ts";
import { openHarness } from "../checks/registry.ts";
import type { VerdictFile } from "../run/verdict.ts";
import { commitOf, readVerdictFiles, verdictDir } from "../run/verdict.ts";
import { FROZEN_STAGE, scorecard, scorecardLines } from "../run/scorecard.ts";
import { MEASURES_HOLD, readState } from "../run/state.ts";
import { measuresNow, watchedOf } from "../run/progress.ts";

export const about = "each check's last verdict, stale by commit";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

/** How a verdict's commit stands against HEAD. */
export function staleness(taken: string, head: string, behind: (commit: string) => number | null): string {
  const at = taken.replace(/\+dirty$/, "");
  const now = head.replace(/\+dirty$/, "");
  if (at === now) return taken.endsWith("+dirty") || head.endsWith("+dirty") ? "current commit, on a changed tree" : "current";
  const n = behind(at);
  return n === null ? `stale: taken at ${taken}, which HEAD does not contain` : `stale: taken at ${taken}, ${n} commits behind`;
}

function commitsBehind(commit: string): number | null {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", commit, "HEAD"], { cwd: YARD, stdio: "ignore" });
    return Number(execFileSync("git", ["rev-list", "--count", `${commit}..HEAD`], { cwd: YARD, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim());
  } catch {
    return null;
  }
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, harness: { type: "string" }, runs: { type: "string" }, for: { type: "string" }, json: { type: "string" } } });
  const runs = resolve(values.runs ?? join(YARD, "runs"));
  if (values.for !== undefined) {
    if (values.for !== "final" || values.game === undefined) {
      console.error("usage: pnpm yard status --for final --game <id> [--runs <dir>] [--harness <dir>] [--json <file>]");
      return 2;
    }
    return final(values.game, runs, resolve(values.harness ?? HARNESS), values.json);
  }
  const { registry } = await openHarness(resolve(values.harness ?? HARNESS));
  const head = commitOf(YARD);
  const games = values.game !== undefined ? [values.game] : existsSync(runs) ? readdirSync(runs).filter((g) => existsSync(join(runs, g, "verdicts"))).sort() : [];
  console.log(`yard status: ${registry.checks.size} checks registered${registry.refused.length ? `, ${registry.refused.length} refusals` : ""}; HEAD ${head}`);
  for (const r of registry.refused) console.log(`  refused ${r.id}: ${r.reason}`);
  if (games.length === 0) {
    console.log(`no verdicts under ${runs}`);
    for (const id of registry.checks.keys()) console.log(`  never run  ${id}`);
    return 0;
  }
  for (const game of games) {
    const { files, unreadable } = readVerdictFiles(runs, game);
    const last = new Map<string, { readonly v: Verdict; readonly at: string; readonly cls: CheckClass | undefined }>();
    for (const f of files) for (const v of f.verdicts) last.set(v.check, { v, at: f.at, cls: f.classes?.[v.check] });
    console.log(`\n${game}`);
    const ids = [...new Set([...registry.checks.keys(), ...last.keys()])].sort();
    if (ids.length === 0) console.log(`  no check registered or run (${files.length} verdict files)`);
    for (const id of ids) {
      const seen = last.get(id);
      const cls = registry.checks.get(id)?.cls ?? seen?.cls ?? "";
      if (seen === undefined) {
        console.log(`  ${"never run".padEnd(9)} ${cls.padEnd(8)} ${id}`);
        continue;
      }
      const gone = registry.checks.has(id) ? "" : " (no longer registered)";
      console.log(`  ${seen.v.state.padEnd(9)} ${cls.padEnd(8)} ${id}  ${seen.at.slice(0, 16).replace("T", " ")}, ${staleness(seen.v.stamp.commit, head, commitsBehind)}${gone}`);
    }
    for (const u of unreadable) console.log(`  unreadable: ${u}`);
    for (const l of measuresOf(join(runs, game))) console.log(l);
  }
  return 0;
}

/** Where each running measure of a game stands (run/progress.ts), under a heading; nothing when none runs. */
export function measuresOf(dir: string, now = new Date().toISOString()): readonly string[] {
  if (!existsSync(join(dir, "state.json"))) return [];
  const lines = measuresNow(dir, watchedOf(dir, readState(dir).stages, MEASURES_HOLD), now);
  return lines.length === 0 ? [] : ["  measures running:", ...lines.map((l) => `  ${l}`)];
}

/** `--for final`: the grade and the frozen-seed scorecard, from the run's state and the tuning stage's last reading. */
async function final(game: string, runs: string, harness: string, json: string | undefined): Promise<number> {
  const h = await openHarness(harness);
  const dir = join(runs, game);
  const state = existsSync(join(dir, "state.json")) ? readState(dir) : null;
  const file = join(verdictDir(runs, game), `${FROZEN_STAGE}.json`);
  const frozen = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as VerdictFile) : null;
  const frozenSeeds = h.limits["seeds.frozen"]?.value;
  const card = scorecard({ game, state, frozen, checks: h.registry.checks, targets: h.targets, frozenSeeds: typeof frozenSeeds === "number" ? frozenSeeds : Number.NaN });
  console.log(`yard status --for final: ${game}`);
  for (const l of scorecardLines(card)) console.log(l);
  if (json !== undefined) writeFileSync(resolve(json), `${JSON.stringify(card, null, 1)}\n`);
  return card.lacks.length === 0 ? 0 : 1;
}
