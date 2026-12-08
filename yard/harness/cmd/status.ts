// `pnpm yard status [--game <id>] [--harness <dir>] [--runs <dir>]`: each check's last verdict, and whether it is
// stale: taken at another commit than HEAD. A registered check with no verdict is "never run"; a verdict whose check
// is no longer registered is listed as such.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { CheckClass, Verdict } from "../checks/types.ts";
import { openHarness } from "../checks/registry.ts";
import { commitOf, readVerdictFiles } from "../run/verdict.ts";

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
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, harness: { type: "string" }, runs: { type: "string" } } });
  const runs = resolve(values.runs ?? join(YARD, "runs"));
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
  }
  return 0;
}
