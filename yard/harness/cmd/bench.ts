// `pnpm yard bench`: how much load from outside the harness would slow a loop now, and the budget scale it earns
// (DESIGN 2.5, L86; harness/run/bench.ts says how it is read). Prints what it measured.
//
//   pnpm yard bench [--threads N] [--root <folder>]... [--repo <dir>] [--json]
//
// The harness's own folders are this machine's lanes (lanes.json) and any --root given: a process that works in one
// is the harness's, and its load earns nothing. `stage end` reads the same scale before a lane's loop.
//
// Exit: 0; 2 a usage error.

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { bench } from "../run/bench.ts";
import { everyWorktree, readConfig, topOf } from "../run/lanes.ts";

export const about = "how much outside load would slow a loop now, and the budget scale it earns (at most 2)";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

/** Every game's lanes' worktrees on this machine, and the spares, or none when no lanes are made. */
export function laneRoots(repo: string): readonly string[] {
  try {
    readConfig(repo);
    return everyWorktree(repo);
  } catch {
    return [];
  }
}

export async function main(argv: readonly string[]): Promise<number> {
  let values: { threads?: string; root?: string[]; repo?: string; json?: boolean };
  try {
    ({ values } = parseArgs({ args: [...argv], options: { threads: { type: "string" }, root: { type: "string", multiple: true }, repo: { type: "string" }, json: { type: "boolean" } } }));
  } catch (e) {
    console.error(`yard bench: ${e instanceof Error ? e.message : String(e)}\nusage: pnpm yard bench [--threads N] [--root <folder>]... [--repo <dir>] [--json]`);
    return 2;
  }
  const threads = values.threads === undefined ? undefined : Number(values.threads);
  if (threads !== undefined && (!Number.isInteger(threads) || threads < 1)) {
    console.error("yard bench: --threads takes a whole number of 1 or more");
    return 2;
  }
  const repo = topOf(resolve(values.repo ?? YARD));
  const roots = [...laneRoots(repo), ...(values.root ?? []).map((r) => resolve(r))];
  const r = await bench({ roots, ...(threads === undefined ? {} : { threads }) });
  if (values.json) console.log(JSON.stringify({ ...r, lines: undefined }, null, 2));
  else for (const l of r.lines) console.log(l);
  if (!values.json && roots.length === 0) console.log("no lanes on this machine and no --root: every busy core counts as outside load");
  return 0;
}
