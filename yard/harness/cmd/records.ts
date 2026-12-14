// `pnpm yard records --relative [--game <id>] [--runs <folder>]`: writes the run records already committed in their
// record form (run/record-path.ts; harness unit HY, gap 2). The repository is public, and on 2026-12-14 223 files of
// the four games' records named the account's home folder: seats' report paths, lane paths in the checks' faults, the
// session's scratch folders. Each path of this machine under a known root becomes its record form (from the
// repository's root, `lane:`, `scratch:`, `~`, a session's scratchpad) and nothing else in a file changes; a job's
// plan is written again in its own form (job-start.ts); a signed file is left as written. Run twice, the second run
// changes nothing. It prints each file it changed, then each line that still names a machine, which it cannot place,
// for the session to read. The next `pnpm yard advance` commits what changed, as it commits every record.
//
// Run it when no advance is in flight: an advance writing the same files meanwhile would be overwritten.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { writePlanForm } from "../run/job-start.ts";
import * as L from "../run/lanes.ts";
import { type RecordRoots, machineNames, recordRootsOf } from "../run/record-path.ts";
import { allowedFolders, forbiddenHosts, writeRecordForm } from "../run/run-folder.ts";

export const about = "--relative [--game <id>] [--runs <folder>]: the committed run records written with no folder of this machine";

/** What one rewrite did to a game's records. */
export type RecordsRewrite = { readonly game: string; readonly changed: readonly string[]; readonly left: readonly string[] };

/** Rewrites the committed records of each of `games` under `runs` (a folder of the checkout `top`), from `roots` (this
 * machine's, as `top` finds them, unless given). */
export async function rewriteRecords(top: string, runs: string, games: readonly string[], given: RecordRoots | null = null): Promise<readonly RecordsRewrite[]> {
  const roots = given ?? (await recordRootsOf(top));
  const hosts = forbiddenHosts(top);
  return games.map((game) => {
    const rel = relative(top, join(runs, game));
    const files = L.git(top, ["ls-files", "--", rel]).split("\n").filter(Boolean);
    const plans = files.filter((f) => f.endsWith(".job.json") && writePlanForm(join(top, f)));
    const changed = [...plans, ...writeRecordForm(top, files, roots)].sort();
    const left = files.flatMap((f) => {
      const p = join(top, f);
      if (!existsSync(p) || statSync(p).size > 1 << 24) return [];
      const b = readFileSync(p);
      if (b.includes(0)) return [];
      return machineNames(b.toString("utf8"), hosts, allowedFolders()).map((x) => `${f}:${x.line} (${x.what})`);
    });
    return { game, changed, left };
  });
}

export async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: pnpm yard records --relative [--game <id>] [--runs <folder>]";
  let values: { relative?: boolean; game?: string; runs?: string };
  try {
    ({ values } = parseArgs({ args: [...argv], options: { relative: { type: "boolean" }, game: { type: "string" }, runs: { type: "string" } } }));
  } catch (e) {
    console.error(`yard records: ${e instanceof Error ? e.message : String(e)}\n${usage}`);
    return 2;
  }
  if (values.relative !== true) {
    console.error(usage);
    return 2;
  }
  let top: string;
  try {
    top = L.topOf(process.cwd());
  } catch {
    console.error("yard records: run it inside the repository's checkout");
    return 2;
  }
  const runs = values.runs === undefined ? join(top, "yard", "runs") : values.runs;
  const games = values.game !== undefined ? [values.game] : existsSync(runs) ? readdirSync(runs).filter((g) => existsSync(join(runs, g, "run.json"))).sort() : [];
  if (games.length === 0 || games.some((g) => !existsSync(join(runs, g, "run.json")))) {
    console.error(`yard records: no run folder ${values.game ?? ""} under ${relative(top, runs) || "."}`);
    return 2;
  }
  for (const r of await rewriteRecords(top, runs, games)) {
    console.log(`${r.game}: ${r.changed.length} file${r.changed.length === 1 ? "" : "s"} written in the record form${r.changed.length > 0 ? ":" : ""}`);
    for (const f of r.changed) console.log(`  ${f}`);
    if (r.left.length > 0) {
      console.log(`${r.game}: ${r.left.length} line${r.left.length === 1 ? "" : "s"} still name a machine, which the record form cannot place (read each; the next commit refuses a new one):`);
      for (const l of r.left) console.log(`  ${l}`);
    }
  }
  console.log("The next `pnpm yard advance` commits what changed.");
  return 0;
}
