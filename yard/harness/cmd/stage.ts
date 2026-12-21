// `pnpm yard stage <what>`: a stage's life in its lane (DESIGN 2.3, 2.4).
//
//   pnpm yard stage lanes [--make <folder>] [--trunk <branch>] [--remote <name> | --no-remote] [--renew "<command>"] [--install] [--adopt [--dry]]
//       every game's lanes and what holds each, and the spares; --make names the folder each game's lanes are made in
//       (`<folder>/<game>/<lane>`, each made when the game's first stage that needs it starts) and writes the config;
//       --renew names the command run before a push that carries pictures (absent, the repository's own helper when it
//       has one); --install installs the packages of each lane whose installed packages are not its lockfile's (a lane
//       made before a workspace package was added; T1-lane-deps, 2026-12-10), and touches no file git tracks; --adopt
//       turns the four lanes every game shared before HM into each game's own where they stand (a held lane its
//       holder's, a free one a spare), with --dry the plan alone; run once on the trunk, safe twice and while a lane
//       is held
//   pnpm yard stage start <stage> --game <id>
//       a branch from the trunk in the stage's lane; refuses a dirty lane and a lane another stage holds
//   pnpm yard stage where <stage> --game <id>
//       prints the folder of the lane the stage works in, while it holds it: its agents run this first, then work
//       only there (a brief names no absolute path)
//   pnpm yard stage scratch <stage> --game <id> --round r<n> --part p<n> --seat <name>
//       prints the seat's own scratch folder, outside every checkout, and makes it: every scratch file the seat writes
//       goes there (run/scratch.ts)
//   pnpm yard stage checkpoint <stage> --game <id> --unit <name> --path <p>... [--shrinks <path>=<reason>]...
//        [--kept <path>=<the finding that made a part the owner said stands false>]...
//        [--amends <path>=<the finding a later stage's amendment to the game's documents follows>]...
//       commits one unit's result: its paths and nothing else (the stage's integrator runs it at each result)
//   pnpm yard stage gate <stage> --game <id> [--workers N]
//       `yard check --stage` run by the lane's own tree: what the stage's reading will say, before it lands
//   pnpm yard stage end <stage> --game <id> [--json]
//       merges the trunk, tries the game (`pnpm yard playable`), and lands: fast-forward, push, reap; run twice it leaves
//       the same state. It starts no reading: `pnpm yard read` does
//   pnpm yard stage copy <stage> --game <id>
//       a stage a stop's page needs, after its end: its stop's play copy built again in its lane at the commit the end
//       merged (run/play-copy.ts); its end builds it, and this remakes one that did not build or was removed
//   pnpm yard stage drop <stage> --game <id>
//       a stage whose work does not merge (F4's dropped variant): frees its lanes, keeps its branch under dropped/
//   pnpm yard stage pin --game <id> --commit <rev> --yes "<the owner's words>"
//       F7 only, after the owner's yes: moves the game's release pin
//
// --repo <dir>   the repository (default: the one this harness is in)
// --runs <dir>   the runs folder (default yard/runs), for the late-notes file and the stage's results
//
// Exit: 0 done; 1 refused or failed; 2 a usage or setup error; 3 `end` landed the stage and its push is pending.

import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Fault } from "../run/guard.ts";
import { adoptLanes, everyLane, installIfStale, makeLanes, readConfig, setRenew, spares, topOf } from "../run/lanes.ts";
import { makeSeatScratch } from "../run/scratch.ts";
import { checkpoint, copyStage, dropStage, endStage, gateInLane, laneLines, movePin, startStage, whereStage } from "../run/stage.ts";

export const about = "start | where | scratch | checkpoint | gate | end | copy | drop <stage> --game <id>; lanes; pin: a stage's branch, its commits, its merge";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

const USAGE = [
  "usage: pnpm yard stage lanes [--make <folder>] [--trunk <branch>] [--remote <name> | --no-remote] [--renew \"<command>\"] [--install] [--adopt [--dry]]",
  "       pnpm yard stage start <stage> --game <id>",
  "       pnpm yard stage where <stage> --game <id>",
  "       pnpm yard stage scratch <stage> --game <id> --round r<n> --part p<n> --seat <name>",
  "       pnpm yard stage checkpoint <stage> --game <id> --unit <name> --path <p>... [--shrinks <path>=<reason>]... [--kept <path>=<finding>]... [--amends <path>=<finding>]...",
  "       pnpm yard stage gate <stage> --game <id> [--workers N]",
  "       pnpm yard stage end <stage> --game <id> [--json]",
  "       pnpm yard stage copy <stage> --game <id>",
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
        adopt: { type: "boolean" },
        dry: { type: "boolean" },
        renew: { type: "string" },
        unit: { type: "string" },
        round: { type: "string" },
        part: { type: "string" },
        seat: { type: "string" },
        path: { type: "string", multiple: true },
        shrinks: { type: "string", multiple: true },
        kept: { type: "string", multiple: true },
        amends: { type: "string", multiple: true },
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
      if (values["dry"] && !values["adopt"]) {
        console.error(`yard stage lanes: --dry goes with --adopt\n${USAGE}`);
        return 2;
      }
      if (values["adopt"]) {
        const r = adoptLanes(repo, { dry: values["dry"] === true });
        for (const l of r.lines) console.log(`${values["dry"] ? "would: " : ""}${l}`);
        if (values["dry"]) return 0;
      }
      if (str("make") !== undefined) makeLanes(repo, resolve(str("make")!), { ...(str("trunk") !== undefined ? { trunk: str("trunk")! } : {}), ...(values["no-remote"] ? { remote: null } : str("remote") !== undefined ? { remote: str("remote")! } : {}) });
      if (str("renew") !== undefined) setRenew(repo, str("renew")!.trim().split(/\s+/).filter(Boolean));
      let failed = false;
      if (values["install"]) {
        const c = readConfig(repo);
        for (const lane of [...everyLane(repo).map((r) => ({ what: `${r.game} ${r.lane}`, worktree: r.worktree })), ...spares(repo).map((x) => ({ what: `spare ${x.lane}`, worktree: x.worktree }))]) {
          const r = installIfStale(c, lane.worktree, lane.what);
          if (r.fault !== null) failed = true;
          console.log(r.fault !== null ? `${lane.what}: ${r.fault.message}` : (r.line ?? `${lane.what}: kept, its packages are its lockfile's`));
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
    if (what === "scratch") {
      const round = Number(str("round")?.replace(/^r/, ""));
      const part = Number((str("part") ?? "p0").replace(/^p/, ""));
      if (stage === undefined || game === undefined || str("seat") === undefined || !Number.isInteger(round) || !Number.isInteger(part)) {
        console.error(USAGE);
        return 2;
      }
      console.log(makeSeatScratch(repo, { game, stage, round, part, seat: str("seat")! }));
      return 0;
    }
    if (stage === undefined || game === undefined || !["start", "where", "checkpoint", "gate", "end", "copy", "drop"].includes(what ?? "")) {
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
    if (what === "copy") {
      const r = await copyStage({ ...a, runs });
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
      const kept = ((values["kept"] as string[] | undefined) ?? []).map((s) => {
        const i = s.indexOf("=");
        if (i <= 0 || s.slice(i + 1).trim() === "") throw new Error(`--kept ${s}: write <path>=<the finding that made it false>`);
        return [s.slice(0, i), s.slice(i + 1).trim()] as const;
      });
      const amends = ((values["amends"] as string[] | undefined) ?? []).map((s) => {
        const i = s.indexOf("=");
        if (i <= 0 || s.slice(i + 1).trim() === "") throw new Error(`--amends ${s}: write <path>=<the finding that made it false>`);
        return [s.slice(0, i), s.slice(i + 1).trim()] as const;
      });
      const r = checkpoint({ ...a, unit: str("unit")!, paths: (values["path"] as string[] | undefined) ?? [], shrinks, kept, amends });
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
      if (r.state === "unplayable") for (const f of r.playable.findings) console.error(`  ${f.kind} ${f.where}: ${f.what}\n    see it: ${f.again}`);
      else printFaults(r.state === "landed" ? r.advice : r.state === "conflict" ? [r.fault] : r.faults);
      console.log(`stage end: ${r.state}${r.state === "landed" ? ` at ${r.merged.slice(0, 12)}${r.pushed === false ? ", push pending" : ""}` : ""}`);
    }
    return r.state !== "landed" ? 1 : r.pushed === false ? 3 : 0;
  } catch (e) {
    console.error(`yard stage ${what ?? ""}: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
}
