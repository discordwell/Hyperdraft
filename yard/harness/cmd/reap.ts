// `pnpm yard reap <what>`: what a stage, a killed advance or the tests left behind (DESIGN 2.3 step 4, 2.5; L83, L90).
//
//   pnpm yard reap stage <stage> --game <id> [--dry-run] [--any-age]
//       stops every process of the stage's tree: what its stage end and jobs recorded, and what works in or names its
//       lanes, started after the stage did (a stage that no longer holds its lanes: what it recorded, or with --any-age
//       every process in its lanes). Never a process of another session, the owner's play copies or the
//       standing daemons (harness/run/reap.ts). Exit 0 when nothing of the stage's is left running.
//   pnpm yard reap left [--dry-run]
//       stops whatever a killed advance or job recorded and left running, for every stage
//   pnpm yard reap tmp [--older-than 2d] [--dry-run]
//       removes this suite's leaked folders from the OS temp folder: only the prefixes the repository's code gives
//       mkdtemp, only older than the age; prints each prefix with its count and the files that make it
//   pnpm yard reap output --game <id> [--keep 2] [--builds <folder>] [--cache <folder>]... [--cache-age 14d] [--dry-run]
//       sim output by rule: a job's chunks keep the last two rounds of each stage; the play copy keeps three kinds of
//       build; a cache keeps what is younger than its age
//   pnpm yard reap disk --game <id> [--pictures N] [--art-run <folder>]
//       the disk plan for a game and whether this volume holds it with the floor (exit 1 when it does not)
//
// --repo <dir>   the repository (default: the one this harness is in)
// --runs <dir>   the runs folder (default yard/runs)
//
// Exit: 0 done; 1 something is still running, or the plan does not fit; 2 a usage error.

import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { measuredInputs, parseAge, planFits, planFor, planLines, pruneBuilds, pruneByAge, pruneRounds, sweepTemp, volumeAt } from "../run/disk.ts";
import { laneWorktree, readConfig, readRecord, topOf, yardDir } from "../run/lanes.ts";
import { lanesOf } from "../run/lanes.ts";
import { reapLeft, reapStage, startedDir } from "../run/reap.ts";

export const about = "stage | left | tmp | output | disk: processes a stage left, leaked temp folders, sim output and builds by rule, the disk plan";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

const USAGE = [
  "usage: pnpm yard reap stage <stage> --game <id> [--dry-run] [--any-age]",
  "       pnpm yard reap left [--dry-run]",
  "       pnpm yard reap tmp [--older-than 2d] [--dry-run]",
  "       pnpm yard reap output --game <id> [--keep 2] [--builds <folder>] [--cache <folder>]... [--cache-age 14d] [--dry-run]",
  "       pnpm yard reap disk --game <id> [--pictures N] [--art-run <folder>]",
  "       any of them: [--repo <dir>] [--runs <dir>]",
].join("\n");

const GAME = /^[a-z0-9][a-z0-9-]*$/;

export async function main(argv: readonly string[]): Promise<number> {
  let values: Record<string, string | boolean | string[] | undefined>;
  let positionals: string[];
  try {
    ({ values, positionals } = parseArgs({
      args: [...argv],
      allowPositionals: true,
      options: {
        game: { type: "string" },
        repo: { type: "string" },
        runs: { type: "string" },
        "dry-run": { type: "boolean" },
        "any-age": { type: "boolean" },
        "older-than": { type: "string", default: "2d" },
        keep: { type: "string", default: "2" },
        builds: { type: "string" },
        cache: { type: "string", multiple: true },
        "cache-age": { type: "string", default: "14d" },
        pictures: { type: "string" },
        "art-run": { type: "string" },
      },
    }) as { values: Record<string, string | boolean | string[] | undefined>; positionals: string[] });
  } catch (e) {
    console.error(`yard reap: ${e instanceof Error ? e.message : String(e)}\n${USAGE}`);
    return 2;
  }
  const str = (k: string): string | undefined => (typeof values[k] === "string" ? (values[k] as string) : undefined);
  const dryRun = values["dry-run"] === true;
  const [what, stage] = positionals;
  try {
    const repo = topOf(resolve(str("repo") ?? YARD));
    const runs = resolve(str("runs") ?? join(YARD, "runs"));
    const game = str("game");
    const needGame = (): string => {
      if (game === undefined || !GAME.test(game)) throw new Usage("--game <id> is needed");
      return game;
    };

    if (what === "stage") {
      if (stage === undefined) throw new Usage("which stage?");
      const g = needGame();
      const c = readConfig(repo);
      const lanes = lanesOf(stage);
      const rec = readRecord(repo, g, lanes[0]!);
      const held = rec !== null && rec.state === "held" && rec.stage === stage ? rec : null;
      const out = await reapStage({
        // A stage that no longer holds its lanes has no start time to read: only what it recorded is its own, unless
        // --any-age says every process in the game's lanes is a leftover.
        roots: held !== null || values["any-age"] === true ? lanes.flatMap((l) => laneWorktree(repo, g, l) ?? []) : [],
        ...(held?.since !== undefined ? { since: held.since } : {}),
        // Its stage end's and jobs' records, and the gate's and the loop's (stage.ts writes one file each).
        recorded: [startedDir(yardDir(repo), g, stage), ...["ending", "gating"].map((w) => join(yardDir(repo), w, g, `${stage.replace(":", "-")}.pid`))],
        protect: [...(c.standing ?? ["wip_autobackup"]), "tools/play-server/serve.ts", "play-build"],
        dryRun,
      });
      if (held === null) console.log(values["any-age"] === true ? `${g} ${stage} does not hold its lanes; counting what works in them at any age (--any-age)` : `${g} ${stage} does not hold its lanes; counting only what it recorded (--any-age counts every process in its lanes)`);
      for (const l of out.lines) console.log(l);
      return out.left.length === 0 || dryRun ? 0 : 1;
    }
    if (what === "left") {
      const out = await reapLeft(yardDir(repo), { dryRun });
      for (const l of out.lines) console.log(l);
      return out.left.length === 0 || dryRun ? 0 : 1;
    }
    if (what === "tmp") {
      const s = sweepTemp({ root: YARD, olderThanMs: parseAge(str("older-than")!), dryRun });
      for (const l of s.lines) console.log(l);
      return 0;
    }
    if (what === "output") {
      const g = needGame();
      const keep = Number(str("keep"));
      if (!Number.isInteger(keep) || keep < 1) throw new Usage("--keep takes a whole number of 1 or more");
      for (const l of pruneRounds(join(runs, g, "jobs"), { keep, dryRun }).lines) console.log(l);
      if (str("builds") !== undefined) for (const l of pruneBuilds(resolve(str("builds")!), { dryRun }).lines) console.log(l);
      for (const c of (values["cache"] as string[] | undefined) ?? []) for (const l of pruneByAge(resolve(c), parseAge(str("cache-age")!), { dryRun }).lines) console.log(l);
      return 0;
    }
    if (what === "disk") {
      const g = needGame();
      const pictures = str("pictures") === undefined ? undefined : Number(str("pictures"));
      if (pictures !== undefined && (!Number.isInteger(pictures) || pictures < 0)) throw new Usage("--pictures takes a whole number");
      const plan = planFor(g, measuredInputs(repo, g, { ...(pictures === undefined ? {} : { pictures }), artRun: str("art-run") ?? null, runs }));
      for (const l of planLines(plan)) console.log(l);
      const fit = planFits(plan, volumeAt(repo));
      for (const l of fit.lines) console.log(l);
      return fit.ok ? 0 : 1;
    }
    throw new Usage(what === undefined ? "what to reap?" : `no '${what}' to reap`);
  } catch (e) {
    if (e instanceof Usage) {
      console.error(`yard reap: ${e.message}\n${USAGE}`);
      return 2;
    }
    console.error(`yard reap ${what ?? ""}: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}

class Usage extends Error {}
