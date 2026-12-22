// T5's measuring job (DESIGN 2.2's T5 row: "a job, then play"): each fork the mechanic left open, measured by its own
// named measure. The forks and their measures are the game's: T4 builds the module behind the slot and writes, before
// anything is measured, `yard/games/<id>/bible/forks.json`:
//
//   { "forks": [ { "id": "slots-start", "measure": "<what is counted, on whom>", "direction": "<which way is better>" } ],
//     "job": { <a job spec, harness/cmd/job.ts: what, arms, seeds and interval, chunks, cmd, ...> } }
//
// The gate's words are "each fork has a named measure and direction": a fork without both is refused here, before the
// bill is printed. The harness names no game and no fork.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { JobCtx } from "../cmd/job.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { causeArgv } from "../checks/content/lab-result.ts";
import { endsArgv, endsScript } from "../checks/fights/every-fight-ends.check.ts";
import { measuringRung } from "./ladder.ts";

const YARD = resolve(import.meta.dirname, "..", "..");

/** A chunk the harness makes for a measuring tool: its pools take their own slots of the worker lock (job.ts `slots`),
 * and it plays games and reads no picture, so a machines file may run it on another machine (job.ts `measure`). */
export type ToolChunk = {
  readonly id: string;
  readonly cmd: readonly string[];
  readonly slots: "tool";
  readonly measure: true;
  /** Its result's base name in the game's lab folder: its job is priced by its last finished run there (cmd/job.ts `lab`). */
  readonly lab: string;
  /** Its tool takes `--full` (a stage's first full measure, LN377; jobs/gate.ts): every measure's tool does today; a tool that refuses an unknown flag is not given it. */
  readonly full?: true;
};

export type Fork = { readonly id: string; readonly measure: string; readonly direction: string };

const ID = /^[a-z0-9][a-z0-9-]*$/;

/** The forks file read at the boundary: each fork named, with its measure and direction; and the job that measures them. */
export function forksJob(raw: unknown, shown: string): { readonly forks: readonly Fork[]; readonly job: Record<string, unknown> } {
  const bad = (why: string): never => {
    throw new Error(`${shown}: ${why}`);
  };
  const o = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : bad("is not an object");
  const list = Array.isArray(o["forks"]) && o["forks"].length > 0 ? (o["forks"] as unknown[]) : bad("'forks' lists the forks T3 left open, at least one");
  const forks = list.map((f, i): Fork => {
    const x = (typeof f === "object" && f !== null ? f : {}) as Record<string, unknown>;
    const id = typeof x["id"] === "string" && ID.test(x["id"]) ? x["id"] : bad(`fork ${i + 1}: 'id' is lower-case words and dashes`);
    const text = (k: string) => (typeof x[k] === "string" && (x[k] as string).trim() !== "" ? (x[k] as string) : bad(`fork ${id}: '${k}' is written before anything is measured (the gate: each fork has a named measure and direction)`));
    return { id, measure: text("measure"), direction: text("direction") };
  });
  const job = typeof o["job"] === "object" && o["job"] !== null ? (o["job"] as Record<string, unknown>) : bad("'job' is the spec that measures the forks (harness/cmd/job.ts JobSpec)");
  return { forks, job: { ...job, what: `${typeof job["what"] === "string" ? job["what"] : "the forks"}: ${forks.map((f) => f.id).join(", ")}` } };
}

export function job(ctx: JobCtx): Record<string, unknown> {
  const m = readManifest(ctx.game);
  const shown = `yard/games/${m.id}/bible/forks.json`;
  const f = join(m.root, shown);
  if (!existsSync(f)) throw new Error(`${shown} does not exist: T4 writes each open fork with its named measure and direction, and the job that measures them, before T5 runs`);
  const spec = forksJob(JSON.parse(readFileSync(f, "utf8")), shown).job;
  return { ...spec, chunks: t5Chunks(m.id, ctx.runs ?? null, (spec["chunks"] as readonly unknown[] | undefined) ?? [], measuringRung(m)?.flags ?? null) };
}

/**
 * T5's chunks in the order they run: the census first, since it writes the selective drafter's table
 * (`<runs>/<game>/lab/lift.json`) that a game's fork chunks draft whole runs by, so no fork arm drafts by the reference
 * player's run policy on the job's first start (asks T4-forks-lift, last-train and only-skating); then the game's own
 * chunks, each a measure (it plays whole runs and reads no picture); then the harness's other measures.
 */
export function t5Chunks(game: string, runs: string | null, own: readonly unknown[], flags: readonly string[] | null): readonly unknown[] {
  const [census, ...lab] = labChunks(game, runs);
  const forks = own.map((c) => (typeof c === "object" && c !== null ? { ...c, measure: true } : c));
  const cause = flags === null ? [] : [causeChunk(game, runs, flags)];
  const ends = flags === null ? null : endsChunk(game, runs, flags, YARD);
  return [census!, ...forks, strengthChunk(game, runs), tiersChunk(game, runs), ...cause, ...lab, ...(ends === null ? [] : [ends])];
}

/**
 * Whether every fight ends (fights.every-fight-ends, B5.29-fights-end): the strongest player's whole runs, each long fight
 * played again by a player five times as wide, written where the gate reads it. None while this tree has no `pnpm
 * sim:ends` (builder A's): the gate then makes it, or reads blind.
 */
export function endsChunk(game: string, runs: string | null, flags: readonly string[], root: string): ToolChunk | null {
  const bin = endsScript(root);
  if (bin === null) return null;
  const file = join(runs ?? "runs", game, "lab", "fight-ends.json");
  const argv = endsArgv(game, flags, "{workers}", file);
  return { id: "fight-ends", cmd: [process.execPath, "harness/jobs/ends-chunk.ts", file, "{out}", "--", ...argv.slice(0, argv.indexOf("--out"))], slots: "tool", measure: true, lab: "fight-ends", full: true };
}

/**
 * The strength measure (bold.far-stronger, ledger LN70) beside the forks, so the stage reads before its gate whether
 * one card carries the draft pack's decks. A job runs in the stage's lane and the gate reads the run folder (`yard check
 * --runs`), so it writes into the run folder: left in the lane's own runs folder, the gate never read it and measured
 * again (2026-12-10).
 */
export function strengthChunk(game: string, runs: string | null): ToolChunk {
  const out = runs === null ? [] : ["--out", join(runs, game, "lab", "strength.json")];
  return { id: "strength", cmd: [process.execPath, "packages/discover/bin/strength.ts", "--game", game, "--workers", "{workers}", ...out, "--summary", "{out}"], slots: "tool", measure: true, lab: "strength", full: true };
}

/**
 * The strength measure at the tiers a run reaches (bold.far-stronger, ask T5-strength-tier): every card read again in
 * the starter raised to each tier the run's growth gives by the second act, written where the gate reads it.
 */
export function tiersChunk(game: string, runs: string | null): ToolChunk {
  const out = runs === null ? [] : ["--out", join(runs, game, "lab", "strength-tiers.json")];
  return { id: "strength-tiers", cmd: [process.execPath, "packages/discover/bin/tiers.ts", "--game", game, "--workers", "{workers}", ...out, "--summary", "{out}"], slots: "tool", measure: true, lab: "strength-tiers", full: true };
}

/**
 * Whether the census's player is the cause (content.player-cause, LN90; the HS check, 2026-12-11), before the census,
 * so the round reads it beside the numbers it would act on: a number its player is the cause of moves no card. Written
 * where the gate reads it, as the census is.
 */
export function causeChunk(game: string, runs: string | null, flags: readonly string[]): ToolChunk {
  const out = runs === null ? join("runs", game, "lab", "player-cause.json") : join(runs, game, "lab", "player-cause.json");
  return { id: "player-cause", cmd: [process.execPath, "harness/jobs/cause-chunk.ts", "--", ...causeArgv(game, flags, "{workers}", out).slice(1), "--summary", "{out}"], slots: "tool", measure: true, lab: "player-cause", full: true };
}

/**
 * The dud census, the growth measure, the boss reading and what a run shows of its pool (harness unit HS-B; HX-b;
 * content.dud-census, balance.growth-pays, content.boss-threatens, content.pool-seen-census), written where the gate
 * reads them, as the strength measure is. The census goes first: the growth measure's table drafter reads it beside its
 * own result.
 */
export function labChunks(game: string, runs: string | null): readonly ToolChunk[] {
  return (["census", "growth", "boss", "pool-seen"] as const).map((tool) => ({
    id: tool,
    cmd: [process.execPath, `packages/discover/bin/${tool}.ts`, "--game", game, "--workers", "{workers}", ...(runs === null ? [] : ["--out", join(runs, game, "lab", `${tool}.json`)]), "--summary", "{out}"],
    slots: "tool",
    measure: true,
    lab: tool,
    full: true,
  }));
}
