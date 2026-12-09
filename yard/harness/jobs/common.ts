// What the stages' jobs share (harness/jobs/<stage>.job.ts; DESIGN 2.1 "Jobs"): the game read from its own manifest and
// pack, a step at one head (step.ts), seeds cut into chunks, the budget a start of a job runs under, and the two
// intervals a result prints. Nothing here names a game.

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Game } from "../../packages/core/src/index.ts";
import { variantsOf } from "../../packages/core/src/variant.ts";
import { DEFAULT_GAME, type Manifest, clientOf, packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import { LIMITS } from "../targets.ts";
import type { JobChunk } from "../cmd/job.ts";

/** The game a job measures, read once: its manifest, its pack, its client and its variants. */
export type JobGame = {
  readonly m: Manifest;
  readonly client: boolean;
  /** The pack's variants, the base first; empty for a game with none. */
  readonly variants: readonly string[];
};

/** Reads a game for a job from its manifest: the pack is loaded, so a pack that does not load fails the job at once. */
export async function jobGame(id: string): Promise<JobGame> {
  const m = readManifest(id);
  const mod = (await import(packUrl(m))) as Record<string, unknown>;
  const game = mod[m.pack.export] as Game | undefined;
  if (typeof game !== "object" || game === null) throw new Error(`${m.pack.module} has no game export '${m.pack.export}'`);
  return { m, client: clientOf(m) !== null, variants: variantsOf(game).map((v) => v.name) };
}

/** The workers a job's chunk asks the machine's lock for: half the machine's, so two jobs share it. */
export const jobWorkers = (): number => Math.max(1, Math.floor(LIMITS["slots.sim-workers"].value / 2));

/** The wall budget of one start of a job, in seconds: a job past it stops and continues from its chunks when started
 * again (exit 3), so this bounds a start, not the measurement. */
export const startBudget = (): number => LIMITS["job.start-hours"].value * 3600;

/** A chunk that runs one command as a step at one head (step.ts): it records how the command ended. */
export function stepChunk(id: string, cmd: readonly string[]): JobChunk {
  return { id, cmd: [process.execPath, "harness/jobs/step.ts", "--out", "{out}", "--", ...cmd] };
}

/** `n` seeds from `from`, cut into chunks of `size`, each `[from, to)`. */
export function seedBlocks(n: number, size: number, from = 0): readonly { readonly from: number; readonly to: number }[] {
  const out: { from: number; to: number }[] = [];
  for (let a = from; a < from + n; a += size) out.push({ from: a, to: Math.min(from + n, a + size) });
  return out;
}

/** The 95% Wilson interval of `k` of `n`, as [low, high] in points; [0, 100] with no trials. */
export function wilson(k: number, n: number): readonly [number, number] {
  if (n === 0) return [0, 100];
  const z = 1.96;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.round(Math.max(0, c - h) * 1000) / 10, Math.round(Math.min(1, c + h) * 1000) / 10];
}

/** The mean of paired differences (a - b) and its 95% interval, in points; null with fewer than two pairs. */
export function pairedDiff(pairs: readonly (readonly [number, number])[]): { readonly diff: number; readonly interval: readonly [number, number]; readonly pairs: number } | null {
  const n = pairs.length;
  if (n < 2) return null;
  const d = pairs.map(([a, b]) => a - b);
  const mean = d.reduce((s, x) => s + x, 0) / n;
  const sd = Math.sqrt(d.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
  const h = (1.96 * sd) / Math.sqrt(n);
  const pts = (x: number) => Math.round(x * 1000) / 10;
  return { diff: pts(mean), interval: [pts(mean - h), pts(mean + h)], pairs: n };
}

/**
 * The run policy table a game's drafter plays by: the one the pilot stage fitted for it, `players/run-policy.json` in
 * its folder; for the sim's own first game, the sim's default table (null: no flag); otherwise none yet.
 */
export function fittedPolicy(m: Manifest): { readonly flag: readonly string[] } | { readonly lacks: string } {
  const own = join("games", m.id, "players", "run-policy.json");
  if (existsSync(join(m.root, "yard", own))) return { flag: ["--policy", own] };
  if (m.id === DEFAULT_GAME) return { flag: [] };
  return { lacks: `yard/${own}, the run policy the pilot stage fits for this game (\`pnpm sim:fit --game ${m.id} --write yard/${own}\`)` };
}
