// Reading people's runs of the games the shell draws, for `pnpm sim:runlog` and `pnpm yard owner-runs`: the run logs
// under some paths split by the game their header names (a game the shell draws, by its manifest id; anything else is
// the chassis reader's), each shell game's client loaded once, every run replayed through its engine (replay.ts), and
// what was read written as a reader writes it.

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { RunLog } from "@yard/protocol";
import { RunLogError, readRunLog, refusalText } from "@yard/protocol";
import { readManifest } from "../../core/node/manifest.ts";
import type { GameShape } from "../src/engine.ts";
import type { ShellClient } from "./load.ts";
import { loadShellClient, shellGameIds } from "./load.ts";
import type { ShellRun } from "./replay.ts";
import { decisionRows, replayShellRun, shellRunReport } from "./replay.ts";

/** Files under the paths as the chassis reader lists them: each file given, each .jsonl and .json in a folder given (not deeper). */
export function filesUnder(paths: readonly string[]): string[] {
  return paths.flatMap((p) => (existsSync(p) && statSync(p).isDirectory() ? readdirSync(p).sort().filter((f) => f.endsWith(".jsonl") || f.endsWith(".json")).map((f) => join(p, f)) : [p]));
}

export type ShellLog = { readonly file: string; readonly log: RunLog; readonly problems: readonly string[] };

/**
 * The files under the paths split: the run logs whose header names a game the shell draws, read as far as they go,
 * and every other file, for the chassis reader. `only`: the shell game asked for (`--game`); a run of another shell
 * game is then left out, named in `elsewhere`.
 */
export function splitRuns(paths: readonly string[], only: string | null = null): { readonly shell: ShellLog[]; readonly others: string[]; readonly elsewhere: { readonly file: string; readonly game: string }[] } {
  const games = new Set(shellGameIds());
  const shell: ShellLog[] = [];
  const others: string[] = [];
  const elsewhere: { file: string; game: string }[] = [];
  for (const file of filesUnder(paths)) {
    if (!file.endsWith(".jsonl") || !existsSync(file)) {
      others.push(file);
      continue;
    }
    let r: ReturnType<typeof readRunLog>;
    try {
      r = readRunLog(readFileSync(file, "utf8"));
    } catch (e) {
      if (!(e instanceof RunLogError)) throw e;
      others.push(file);
      continue;
    }
    const game = r.log.header.game;
    if (!games.has(game)) others.push(file);
    else if (only !== null && game !== only) elsewhere.push({ file, game });
    else shell.push({ file, log: r.log, problems: r.problems });
  }
  return { shell, others, elsewhere };
}

export type ShellRead = { readonly file: string; readonly run: ShellRun<GameShape>; readonly problems: readonly string[] };

/** Every shell run replayed through its game's engine (each client loaded once), or refused with why and the build that replays it. */
export async function readShellRuns(logs: readonly ShellLog[], commit: string | null): Promise<{ readonly read: ShellRead[]; readonly refused: { readonly file: string; readonly reason: string }[] }> {
  const read: ShellRead[] = [];
  const refused: { file: string; reason: string }[] = [];
  const clients = new Map<string, ShellClient>();
  for (const l of logs) {
    const id = l.log.header.game;
    let client = clients.get(id);
    if (client === undefined) clients.set(id, (client = await loadShellClient(readManifest(id))));
    const r = replayShellRun(client, l.log, commit);
    if (r.ok) read.push({ file: l.file, run: r.run, problems: l.problems });
    else refused.push({ file: l.file, reason: refusalText(r.refusal) });
  }
  return { read, refused };
}

/** Writes each run's account (`<run id>.turns.md`) into `dir`; the decision rows go back to the caller's table. */
export function writeShellReports(read: readonly ShellRead[], dir: string, shown: (file: string) => string = (f) => f): string[] {
  const rows: string[] = [];
  for (const r of read) {
    writeFileSync(join(dir, `${r.run.log.header.runId}.turns.md`), shellRunReport(r.run, shown(r.file)));
    for (const row of decisionRows(r.run)) rows.push(JSON.stringify(row));
  }
  return rows;
}

/** One line per run read: who, how it ended, how far, and the account to read. */
export function shellRunsText(read: readonly ShellRead[], refused: readonly { readonly file: string; readonly reason: string }[], shown: (file: string) => string = (f) => f): string {
  const out: string[] = [];
  const by = new Map<string, number>();
  for (const r of read) by.set(r.run.result, (by.get(r.run.result) ?? 0) + 1);
  out.push(`Runs of games the shell draws: ${read.length} read${by.size === 0 ? "" : ` (${[...by].map(([k, n]) => `${n} ${k === "unfinished" ? "in play" : k}`).join(", ")})`}${refused.length === 0 ? "" : `, ${refused.length} refused`}.`);
  for (const r of read) {
    const h = r.run.log.header;
    out.push(`  ${h.runId} · ${h.game} · ${r.run.result} · ${r.run.steps.length} actions · ${h.setup.difficulty}${h.setup.tuning === undefined ? "" : ` · ${h.setup.tuning}`} · ${shown(r.file)}${r.problems.length === 0 ? "" : ` (read short: ${r.problems.join("; ")})`}`);
    out.push(`    every action, and what each did: pnpm sim:runlog ${shown(r.file)}`);
  }
  for (const x of refused) out.push(`  refused ${shown(x.file)}: ${x.reason}`);
  return out.join("\n");
}
