// What the census and the growth bins share of a measure on a budget (harness unit IB; src/breadth.ts): the budget and
// the first pass from the limits (the bins may read the harness, the library may not), the key a measure's spend is
// kept under, the chunk keys' code and content, and the estimate a job asks for before it starts one.
//
// `--budget H` sets the budget in thread-hours for one run, `--no-budget` lifts it; `--first N` sets the first pass's
// runs. `--estimate` prints what the measure would spend now and exits: its budget less what earlier starts spent on the
// same content, engine and players, or less where its cache holds most of the full sample.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Game } from "@yard/core";
import type { GameRef } from "@yard/sim";
import type { ContentParts } from "../src/standing.ts";
import { MeasureBudget, armContent, censusCodeStamp } from "../src/index.ts";
import type { ChunkKind, Pool } from "../src/index.ts";
import type { CensusJob } from "../src/index.ts";
import { LIMITS } from "../../../harness/targets.ts";

export type Measure = "census" | "growth" | "cause";
const SLOT: Readonly<Record<Measure, number>> = { census: 0, growth: 1, cause: 2 };

/** The budget in thread-seconds the flags ask (`--budget H`, `--no-budget`), else the limits' for `measure`. */
export function budgetSeconds(argv: readonly string[], measure: Measure): number | null {
  if (argv.includes("--no-budget")) return null;
  const i = argv.indexOf("--budget");
  const hours = i >= 0 ? Number(argv[i + 1]) : (LIMITS["measure.budget"].value as readonly number[])[SLOT[measure]]!;
  if (!Number.isFinite(hours) || hours <= 0) throw new Error(`--budget takes thread-hours above zero (got ${argv[i + 1]})`);
  return hours * 3600;
}

/** The first pass's runs an arm the flags ask (`--first N`), else the limits'. */
export function firstRuns(argv: readonly string[]): number {
  const i = argv.indexOf("--first");
  return i >= 0 ? Number(argv[i + 1]) : (LIMITS["measure.first-pass"].value as number);
}

/** The game's pack module as a path: a game id's manifest names it; a module given as `<module>#<export>` is it. */
export function packPath(ref: GameRef): string {
  return ref.module.startsWith("file:") ? fileURLToPath(ref.module) : resolve(ref.module);
}

/**
 * The salt a measure's chunks are kept under: the tool, the code its runs load, read as a run reads it (code-stamp.ts),
 * and the game's status table. The statuses stand beside the content (core rules.ts `Game.statuses`: "stating it moves
 * no content hash") and are written in the pack's own folder, which the code stamp leaves to the content: the IB check
 * found a status retuned (delve's Rise, ticking each turn in place of never) moved no chunk's key, so every chunk played
 * on the old table was read as the new one's.
 */
export function chunkSalt(tool: string, yardRoot: string, ref: GameRef, parts: string | null, specs: readonly unknown[], game: Pick<Game, "statuses">): string {
  const statuses = game.statuses === undefined ? "" : `|statuses:${createHash("sha256").update(JSON.stringify(game.statuses)).digest("hex").slice(0, 16)}`;
  return `${tool}|${censusCodeStamp(yardRoot, { pack: packPath(ref), parts: parts !== null && existsSync(parts) ? parts : null, specs })}${statuses}`;
}

/** Keys each census job by the content its arm plays (arm-standing.ts armContent), as well as by the salt and the job. */
export function keyByArm(pool: Pool, parts: ContentParts): void {
  const of = armContent(parts);
  pool.jobContent = (kind, input) => (kind === "census" ? of((input as CensusJob).arm) : "");
}

/** The key a measure's spend is kept under: everything a chunk rests on, and what the measure asks. */
export function budgetKey(parts: { readonly tool: string; readonly salt: string; readonly contentHash: string; readonly asked: unknown }): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 16);
}

/**
 * What a measure would spend if started now, in thread-seconds: its budget less what earlier starts spent under `key`,
 * or, where less, the full sample's chunks its cache lacks at the mean cost of the chunks it holds. Null budget: the
 * chunks the cache lacks alone, or null where the cache holds none to price them by.
 */
export function estimate(x: { readonly budget: number | null; readonly file: string; readonly key: string; readonly cacheDir: string; readonly pool: Pool; readonly jobs: readonly unknown[]; readonly kind?: ChunkKind }): { readonly threadSeconds: number | null; readonly source: string } {
  const before = MeasureBudget.spentOf(x.file, x.key);
  const left = x.budget === null ? null : Math.max(0, x.budget - before);
  const lacks = x.jobs.filter((j) => !x.pool.isCached(x.kind ?? "census", j)).length;
  const rows = join(x.cacheDir, "cache.jsonl");
  const costs = existsSync(rows) ? readFileSync(rows, "utf8").split("\n").flatMap((l) => {
    try {
      const ms = (JSON.parse(l) as { ms?: number }).ms;
      return typeof ms === "number" && ms > 0 ? [ms / 1000] : [];
    } catch {
      return [];
    }
  }) : [];
  const per = costs.length === 0 ? null : costs.reduce((a, b) => a + b, 0) / costs.length;
  const whole = per === null ? null : lacks * per;
  const h = (s: number): string => `${(s / 3600).toFixed(2)} thread-hours`;
  if (left === null) return { threadSeconds: whole, source: whole === null ? "no budget, and no chunk kept to price the rest by" : `no budget: ${lacks} of ${x.jobs.length} chunks of the full sample not kept, at ${per!.toFixed(0)} s each` };
  if (whole !== null && whole < left) return { threadSeconds: whole, source: `its cache holds ${x.jobs.length - lacks} of the full sample's ${x.jobs.length} chunks; the other ${lacks} at ${per!.toFixed(0)} s each, under its budget's ${h(left)} left` };
  return { threadSeconds: left, source: `its budget, ${h(x.budget!)}${before > 0 ? `, less ${h(before)} its earlier starts spent on this content, engine and players` : ""}` };
}


/** Writes a file whole: to a file beside it, then moved over it, so a reader never meets one half written. */
export function writeWhole(file: string, text: string): void {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}
