// `pnpm yard read <stage> --game <id> --round <n> --commit <sha>`: reads a landed commit whole: the stage's loops, its
// checks and its long measures, in checkouts of that commit of its own (harness/run/reading.ts). `advance` starts one in
// the background for each landing and files what it finds; run by hand it does the same and prints where it wrote.
//
// --changed <file>  what the stage changed, one a line from the repository's root: a failing test of shared code is the
//                   game's only where the stage changed that code
// --full            make every measure again (the stage's first full measure)
// --out <file>      the reading's own file, named so that its process is known by it; it is always written there
// --repo, --runs, --harness, --workers as `yard advance`

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { STAGES } from "../graph.ts";
import { sha, topOf } from "../run/lanes.ts";
import { readingFile } from "../run/job-start.ts";
import { type Part, readCommit } from "../run/reading.ts";
import { PARTS } from "../run/seen.ts";
import { YARD } from "../../loops/steps.ts";

export const about = "<stage> --game <id> --round <n> --commit <sha>: reads a landed commit's loops, checks and measures";

const said = (p: Part | null): string => (p === null ? "not reached" : p.state === "not read" ? `not read: ${p.why}` : `${p.seen.length} found, ${p.passed.length} well, in ${p.seconds} s`);

export async function main(argv: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: [...argv],
    allowPositionals: true,
    options: { game: { type: "string" }, round: { type: "string" }, commit: { type: "string" }, changed: { type: "string" }, full: { type: "boolean" }, out: { type: "string" }, repo: { type: "string" }, runs: { type: "string" }, harness: { type: "string" }, workers: { type: "string", default: "2" } },
  });
  const [stage] = positionals;
  const round = Number(values.round);
  const workers = Number(values.workers);
  const repo = topOf(resolve(values.repo ?? YARD));
  const commit = values.commit === undefined ? null : sha(repo, `${values.commit}^{commit}`);
  if (values.game === undefined || !STAGES.some((g) => g.id === stage && g.lanes.length > 0) || !Number.isInteger(round) || round < 1 || !Number.isInteger(workers) || workers < 1 || commit === null) {
    console.error("usage: pnpm yard read <stage> --game <id> --round <n> --commit <sha> [--changed <file>] [--full] [--repo <dir>] [--runs <dir>] [--harness <dir>] [--workers N]");
    return 2;
  }
  const runs = resolve(values.runs ?? join(YARD, "runs"));
  const changed = values.changed !== undefined && existsSync(values.changed) ? readFileSync(values.changed, "utf8").split("\n").filter(Boolean) : [];
  const say = (l: string): void => console.log(`${new Date().toISOString()} ${l}`);
  say(`reads ${values.game}'s ${stage} round ${round} at ${commit.slice(0, 12)} (process ${process.pid})`);
  const r = await readCommit({ repo, runs, game: values.game, stage: stage!, round, commit, changed, harness: values.harness === undefined ? null : resolve(values.harness), full: values.full === true, workers, say });
  for (const p of PARTS) say(`${p}: ${said(r[p])}`);
  say(`wrote ${readingFile(join(runs, values.game), stage!, round)}`);
  return 0;
}
