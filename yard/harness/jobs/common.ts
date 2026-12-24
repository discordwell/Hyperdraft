// What the players' readings share: the run policy a game's drafter plays by, and the interval a share is printed with.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_GAME, type Manifest } from "../../packages/core/node/manifest.ts";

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
