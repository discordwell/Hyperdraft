// `pnpm yard stage <what>`: a stage's life in its lane (DESIGN 2.3, 2.4).
//
//   pnpm yard stage lanes [--make <folder>] [--trunk <branch>] [--remote <name> | --no-remote] [--renew "<command>"] [--install]
//       the four lanes and what holds each; --make makes the standing worktrees, each detached at the trunk, with its
//       packages; --renew names the command run before a push that carries pictures (absent, the repository's own helper
//       when it has one); --install installs the packages of each lane whose installed packages are not its lockfile's
//       (a lane made before a workspace package was added; T1-lane-deps, 2026-12-10), and touches no file git tracks
//   pnpm yard stage start <stage> --game <id>
//       a branch from the trunk in the stage's lane; refuses a dirty lane and a lane another stage holds
//   pnpm yard stage where <stage> --game <id>
//       prints the folder of the lane the stage works in, while it holds it: its agents run this first, then work
//       only there (a brief names no absolute path)
//   pnpm yard stage checkpoint <stage> --game <id> --unit <name> --path <p>... [--shrinks <path>=<reason>]...
//       commits one unit's result: its paths and nothing else (the stage's integrator runs it at each result)
//   pnpm yard stage gate <stage> --game <id> [--workers N]
//       `yard check --stage` run by the lane's own tree
//   pnpm yard stage end <stage> --game <id> [--json]
//       refuse, merge, loop, fast-forward, push, reap; run twice it leaves the same state
//   pnpm yard stage drop <stage> --game <id>
//       a stage whose work does not merge (F4's dropped variant): frees its lanes, keeps its branch under dropped/
//   pnpm yard stage pin --game <id> --commit <rev> --yes "<the owner's words>"
//       F7 only, after the owner's yes: moves the game's release pin
//
// --repo <dir>   the repository (default: the one this harness is in)
// --runs <dir>   the runs folder (default yard/runs), for the late-notes file and the stage's results
//
// Exit: 0 done; 1 refused or failed; 2 a usage or setup error; 3 `end` merged the stage and its push is pending.

import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Fault } from "../run/guard.ts";
import { LANES, installIfStale, makeLanes, readConfig, setRenew, topOf } from "../run/lanes.ts";
import { checkpoint, dropStage, endStage, gateInLane, laneLines, movePin, startStage, whereStage } from "../run/stage.ts";

export const about = "start | where | checkpoint | gate | end | drop <stage> --game <id>; lanes; pin: a stage's branch, its commits, its merge";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

const USAGE = [
  "usage: pnpm yard stage lanes [--make <folder>] [--trunk <branch>] [--remote <name> | --no-remote] [--renew \"<command>\"] [--install]",
  "       pnpm yard stage start <stage> --game <id>",
  "       pnpm yard stage where <stage> --game <id>",
  "       pnpm yard stage checkpoint <stage> --game <id> --unit <name> --path <p>... [--shrinks <path>=<reason>]...",
  "       pnpm yard stage gate <stage> --game <id> [--workers N]",
  "       pnpm yard stage end <stage> --game <id> [--json]",
  "       pnpm yard stage drop <stage> --game <id>",
  "       pnpm yard stage pin --game <id> --commit <rev> --yes \"<the owner's words>\"",
  "       any of them: [--repo <dir>] [--runs <dir>]",
].join("\n");

const printFaults = (faults: readonly Fault[]): void => {
  for (const f of faults) console.error(`  ${f.code.padEnd(18)} ${f.path}: ${f.message}`);
};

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
        make: { type: "string" },
        trunk: { type: "string" },
        remote: { type: "string" },
        "no-remote": { type: "boolean" },
        install: { type: "boolean" },
        renew: { type: "string" },
        unit: { type: "string" },
        path: { type: "string", multiple: true },
        shrinks: { type: "string", multiple: true },
        commit: { type: "string" },
        yes: { type: "string" },
        workers: { type: "string", default: "2" },
        json: { type: "boolean" },
      },
    }));
  } catch (e) {
    console.error(`yard stage: ${e instanceof Error ? e.message : String(e)}\n${USAGE}`);
    return 2;
  }
  const [what, stage] = positionals;
  const str = (k: string): string | undefined => (typeof values[k] === "string" ? (values[k] as string) : undefined);
  try {
    const repo = topOf(resolve(str("repo") ?? YARD));
    const runs = resolve(str("runs") ?? join(YARD, "runs"));
    const game = str("game");
    if (what === "lanes") {
      if (str("make") !== undefined) makeLanes(repo, resolve(str("make")!), { ...(str("trunk") !== undefined ? { trunk: str("trunk")! } : {}), ...(values["no-remote"] ? { remote: null } : str("remote") !== undefined ? { remote: str("remote")! } : {}) });
      if (str("renew") !== undefined) setRenew(repo, str("renew")!.trim().split(/\s+/).filter(Boolean));
      let failed = false;
      if (values["install"]) {
        const c = readConfig(repo);
        for (const lane of LANES) {
          const r = installIfStale(c, c.worktrees[lane], lane);
          if (r.fault !== null) failed = true;
          console.log(r.fault !== null ? `${lane}: ${r.fault.message}` : (r.line ?? `${lane}: kept, its packages are its lockfile's`));
        }
      }
      for (const l of laneLines(repo)) console.log(l);
      return failed ? 1 : 0;
    }
    if (what === "pin") {
      if (game === undefined || str("commit") === undefined || str("yes") === undefined) {
        console.error(USAGE);
        return 2;
      }
      const r = movePin({ repo, game, stage: "F7", commit: str("commit")!, said: str("yes")! });
      for (const l of r.lines) console.log(l);
      printFaults(r.faults);
      return r.ok ? 0 : 1;
    }
    if (stage === undefined || game === undefined || !["start", "where", "checkpoint", "gate", "end", "drop"].includes(what ?? "")) {
      console.error(USAGE);
      return 2;
    }
    const a = { repo, game, stage };
    if (what === "where") {
      console.log(whereStage(a));
      return 0;
    }
    if (what === "start") {
      const r = startStage(a);
      for (const l of r.lines) console.log(l);
      printFaults(r.faults);
      return r.ok ? 0 : 1;
    }
    if (what === "drop") {
      const r = dropStage(a);
      for (const l of r.lines) console.log(l);
      printFaults(r.faults);
      return r.ok ? 0 : 1;
    }
    if (what === "checkpoint") {
      const shrinks = ((values["shrinks"] as string[] | undefined) ?? []).map((s) => {
        const i = s.indexOf("=");
        if (i <= 0 || s.slice(i + 1).trim() === "") throw new Error(`--shrinks ${s}: write <path>=<reason>`);
        return [s.slice(0, i), s.slice(i + 1).trim()] as const;
      });
      if (str("unit") === undefined) {
        console.error(USAGE);
        return 2;
      }
      const r = checkpoint({ ...a, unit: str("unit")!, paths: (values["path"] as string[] | undefined) ?? [], shrinks });
      for (const l of r.lines) console.log(l);
      printFaults(r.faults);
      return r.ok ? 0 : 1;
    }
    if (what === "gate") {
      const workers = Number(str("workers"));
      if (!Number.isInteger(workers) || workers < 1) {
        console.error(USAGE);
        return 2;
      }
      const r = await gateInLane({ ...a, runs, workers });
      process.stdout.write(r.out);
      return r.code;
    }
    const r = await endStage({ ...a, runs });
    if (values["json"]) console.log(JSON.stringify(r));
    else {
      for (const l of r.lines) console.log(l);
      printFaults(r.faults);
      console.log(`stage end: ${r.state}${r.merged ? ` at ${r.merged.slice(0, 12)}` : ""}${r.state === "merged" && r.pushed === false ? ", push pending" : ""}`);
    }
    return r.state !== "merged" ? 1 : r.pushed === false ? 3 : 0;
  } catch (e) {
    console.error(`yard stage ${what ?? ""}: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}
