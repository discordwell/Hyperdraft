// A measuring stage's job result, as its gate reads it (harness/cmd/job.ts writes it: `<runs>/<game>/results/<stage>/
// r<n>/p<k>.json`, with `job` and `measured`). The players' gates read the getting-good stages' ladder and the pilot
// stage's runs from here. A result that is missing, halted, unfinished or another game's is a fault by name: a gate
// that read nothing has not passed.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { verdictsHome } from "../../run/scratch.ts";
import type { Ctx, Fault, RowId } from "../types.ts";

/** What the job runner writes, as far as a gate reads it. */
export type JobResult = {
  readonly job?: {
    readonly stage?: string;
    readonly round?: number;
    readonly game?: string;
    readonly complete?: boolean;
    readonly done?: number;
    readonly of?: number;
    readonly bill?: { readonly seeds?: number; readonly fixed?: number };
    readonly lacks?: readonly { readonly part: string; readonly tool: string }[];
  };
  readonly halt?: { readonly reason?: string; readonly message?: string } | null;
  readonly measured?: unknown;
};

/** A check's context, whose runs folder a plant points at a folder of its own. */
export type JobCtx = Ctx;

/** The runs folder a check reads: the context's (`yard check --runs`), else `<yard>/runs`. */
export const runsOf = (ctx: Ctx): string => ctx.runs ?? join(ctx.root, "runs");

/**
 * Where a measure a gate makes when it is missing or stale is kept, and read: the run folder the check names (`yard
 * check --runs`), or, for a check run in a lane with no `--runs`, the game's scratch beside its lanes, never the lane's
 * own tree, which holds the stage's work only (the third game's ask T5-strength-out: a seat's `yard check --stage T5`
 * left `runs/beast/lab/strength.json` and its cache in the lane, which its end refuses as work in no checkpoint).
 */
export function madeRuns(ctx: Ctx): string {
  const runs = runsOf(ctx);
  const own = join(ctx.root, "runs");
  if (resolve(runs) !== resolve(own)) return runs;
  const home = verdictsHome(ctx.root);
  return home === own ? runs : join(dirname(home), "runs");
}

/**
 * A run record's path as a verdict names it: from the yard folder (`runs/<game>/...`), never the machine's absolute
 * folder (harness unit HY, gap 2: the repository is public, and 544 committed records named the account's home).
 */
export const recordShown = (runs: string, abs: string): string => {
  const rel = relative(runs, abs);
  return rel.startsWith("..") || isAbsolute(rel) ? abs.split(/[/\\]/).slice(-4).join("/") : join("runs", rel);
};

/** The latest result of `stage`'s job for the game: the highest round, then part, whose file holds a `job` record; `file` named from the yard folder. */
export function latestJobResult(runs: string, game: string, stage: string): { readonly file: string; readonly result: JobResult } | null {
  const dir = join(runs, game, "results", stage);
  if (!existsSync(dir)) return null;
  const rounds = readdirSync(dir).flatMap((r) => (/^r\d+$/.test(r) ? [Number(r.slice(1))] : [])).sort((a, b) => b - a);
  for (const r of rounds) {
    const parts = readdirSync(join(dir, `r${r}`)).flatMap((p) => (/^p\d+\.json$/.test(p) ? [Number(p.slice(1, -5))] : [])).sort((a, b) => b - a);
    for (const p of parts) {
      const file = join(dir, `r${r}`, `p${p}.json`);
      let raw: unknown;
      try {
        raw = JSON.parse(readFileSync(file, "utf8"));
      } catch {
        continue;
      }
      if (typeof raw === "object" && raw !== null && "job" in raw) return { file: recordShown(runs, file), result: raw as JobResult };
    }
  }
  return null;
}

/**
 * The faults of a job result before its numbers are read: none to read, a halt, an unfinished job, another game's or
 * another stage's. A part the job refused (`lacks`) fails the check, unless it is one of `listed`, the parts the check
 * names for its seat to make by hand (the pilot's count by mechanic action, which no tool makes yet).
 */
export function resultFaults(got: ReturnType<typeof latestJobResult>, at: { readonly runs: string; readonly game: string; readonly stage: string; readonly row: RowId; readonly listed: readonly string[] }): { readonly faults: Fault[]; readonly listed: string[] } {
  const faults: Fault[] = [];
  const listed: string[] = [];
  const fault = (code: string, path: string, message: string, fix: string | null): void => void faults.push({ code, path, message, row: at.row, fix });
  const line = `pnpm yard job ${at.stage} --game ${at.game} --round <n> --out <file> (advance prints it)`;
  if (got === null) {
    fault("players.no-result", join("runs", at.game, "results", at.stage), `no result of the ${at.stage} job for ${at.game}`, `run the job: ${line}`);
    return { faults, listed };
  }
  const { file, result: r } = got;
  const j = r.job ?? {};
  if (j.game !== undefined && j.game !== at.game) fault("players.other-result", file, `the result is ${j.game}'s, not ${at.game}'s`, `run the job: ${line}`);
  if (j.stage !== undefined && j.stage !== at.stage) fault("players.other-result", file, `the result is the ${j.stage} job's, not ${at.stage}'s`, `run the job: ${line}`);
  if (r.halt !== undefined && r.halt !== null) fault("players.halted", file, `the job halted: ${r.halt.message ?? r.halt.reason ?? "no reason given"}`, "free what halted it, then start the job again; it continues from its chunks");
  else if (j.complete !== true) fault("players.unfinished", file, `the job did not finish: ${j.done ?? "?"} of ${j.of ?? "?"} chunks`, "start the job again: it continues from its chunks");
  for (const l of j.lacks ?? []) {
    const said = `the job refused ${l.part}: it lacks ${l.tool}`;
    if (!at.listed.includes(l.part)) fault("players.refused", file, said, `make what it lacks, then run the job again`);
    else listed.push(said);
  }
  return { faults, listed };
}
