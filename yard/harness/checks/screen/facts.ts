// Frame facts as the standing screen checks read them (DESIGN 7.4; BUILD.md S2). A screen check reads fact files,
// never a live page: `loops/facts.ts` (S1) writes one for every recorded frame at every size of the grid into
// `<root>/loops/.cache/facts/`, with an index of which file holds which frame at which size.
//
// A plant hands a check a root whose facts folder holds planted files (the check reads `ctx.root`, nothing else), so
// a fixture from a client that no longer exists can fail a check the same way (DESIGN 3.8, the third form).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { FrameFacts } from "../../../packages/client/src/shared/facts.ts";
import { SIZE_GRID } from "../../targets.ts";
import type { Ctx, Fault, RowId, Verdict } from "../types.ts";

export type { FrameFacts };

/** The index `loops/facts.ts` writes (its IndexFile), as far as a check reads it. */
export type FactsIndex = {
  readonly version: number;
  readonly build: string;
  readonly walker: string;
  readonly sizes: readonly string[];
  readonly filtered: boolean;
  readonly frames: readonly { readonly id: string; readonly tags: readonly string[]; readonly hash: string; readonly files: Readonly<Record<string, string>> }[];
};

/** One page: a frame at a size, with the file it came from. */
export type Page = {
  readonly file: string;
  /** "<frame id> @<size>", as a fault's path. */
  readonly at: string;
  readonly frame: FactsIndex["frames"][number];
  readonly size: string;
  readonly facts: FrameFacts;
};

export type FactsSet = {
  readonly dir: string;
  readonly index: FactsIndex;
  /** Every page the index lists, read from disk once each time it is walked. */
  pages(): Iterable<Page>;
  /** How many pages the index lists. */
  readonly count: number;
  /** What the set lacks: a size of the grid with no file, a file the index names that is not there. */
  readonly missing: readonly string[];
  /** Whether the set was read against the client build under the root, and the result. */
  readonly build: string;
};

export const FACTS_SUBDIR = join("loops", ".cache", "facts");

export const GRID_NAMES: readonly string[] = SIZE_GRID.map(([w, h]) => `${w}x${h}`);

/** The client the facts were drawn from belongs to one game until X5's shell: Four Dollars. */
export const CLIENT_GAME = "four-dollars";

/** Why a set of facts cannot be trusted for this run, or null: another build of the client, an older walker. */
async function staleness(root: string, index: FactsIndex): Promise<{ readonly why: string | null; readonly build: string }> {
  const dist = join(root, "packages", "client", "dist", "/");
  if (!existsSync(join(dist, "index.html"))) return { why: null, build: `the facts' build ${index.build}; no client build under the root to compare` };
  // loops/facts.ts imports the browser at its top: only here, inside a run.
  const { buildId, WALKER } = await import("../../../loops/facts.ts");
  const now = buildId(dist);
  if (now !== index.build) return { why: `the facts are of client build ${index.build}, the client under the root is ${now}: run \`pnpm gfx\``, build: now };
  if (WALKER !== index.walker) return { why: `the facts were read by walker ${index.walker}, the facts module is now ${WALKER}: run \`pnpm gfx\``, build: now };
  return { why: null, build: `client build ${now}, walker ${WALKER}` };
}

/**
 * The facts under `ctx.root`, or why there are none (a verdict of `blind`) or why they cannot be trusted (`untrusted`).
 * A set that skips a size of the grid or names a file that is not there is returned with `missing` filled.
 */
export async function openFacts(ctx: Pick<Ctx, "root" | "gameId">): Promise<{ readonly set: FactsSet } | { readonly state: "blind" | "untrusted"; readonly why: string }> {
  if (ctx.gameId !== CLIENT_GAME) return { state: "blind", why: `no client draws ${ctx.gameId}; the recorded frames are ${CLIENT_GAME}'s until a client shell serves other games (BUILD.md X5)` };
  const dir = join(ctx.root, FACTS_SUBDIR);
  const file = join(dir, "index.json");
  if (!existsSync(file)) return { state: "blind", why: `no ${join(FACTS_SUBDIR, "index.json")} under the root: run \`pnpm gfx\` (its facts step writes the frame facts)` };
  const index = JSON.parse(readFileSync(file, "utf8")) as FactsIndex;
  if (index.filtered) return { state: "untrusted", why: "the facts index is of a pass that read only some frames (--tag, --id or --frames): run the facts step over every frame" };
  const stale = await staleness(ctx.root, index);
  if (stale.why !== null) return { state: "untrusted", why: stale.why };
  const missing: string[] = [];
  for (const size of GRID_NAMES) if (!index.sizes.includes(size)) missing.push(`the index has no files at ${size}`);
  let count = 0;
  for (const f of index.frames)
    for (const size of GRID_NAMES) {
      const name = f.files[size];
      if (name === undefined) missing.push(`${f.id} has no fact file at ${size}`);
      else if (!existsSync(join(dir, name))) missing.push(`${f.id} at ${size}: ${name} is not there`);
      else count++;
    }
  const set: FactsSet = {
    dir,
    index,
    count,
    missing,
    build: stale.build,
    *pages() {
      for (const f of index.frames)
        for (const size of GRID_NAMES) {
          const name = f.files[size];
          if (name === undefined || !existsSync(join(dir, name))) continue;
          yield { file: join(dir, name), at: `${f.id} @${size}`, frame: f, size, facts: JSON.parse(readFileSync(join(dir, name), "utf8")) as FrameFacts };
        }
    },
  };
  return { set };
}

/** A fault on one page. */
export const pageFault = (code: string, page: Page, message: string, row: RowId | null, fix: string | null = null): Fault => ({ code, path: page.at, message, row, fix });

/** The most faults a verdict lists; the rest are counted in its evidence. */
export const MAX_FAULTS = 150;

/** A verdict for a check that could not read facts. */
export function noFacts(check: string, ctx: Ctx, why: { readonly state: "blind" | "untrusted"; readonly why: string }): Verdict {
  return { check, state: why.state, examined: 0, stamp: ctx.stamp, evidence: why.why };
}

/**
 * The verdict of a gate over pages: `fail` with its faults (the first MAX_FAULTS listed), or `pass`; `fail` too when
 * the set lacks a page it should have.
 */
export function gateVerdict(check: string, ctx: Ctx, set: FactsSet, faults: readonly Fault[], said: readonly string[]): Verdict {
  const missing = set.missing.map((m): Fault => ({ code: "facts.missing", path: set.dir, message: m, row: null, fix: "run `pnpm gfx` (its facts step writes every frame at every size)" }));
  const all = [...missing, ...faults];
  const pages = new Set(faults.map((f) => f.path)).size;
  const evidence = [
    `${set.count} pages (${set.index.frames.length} frames at ${GRID_NAMES.length} sizes), ${set.build}`,
    all.length === 0 ? "no fault" : `${all.length} faults on ${pages} pages${all.length > MAX_FAULTS ? `, the first ${MAX_FAULTS} listed` : ""}`,
    ...said,
  ].join("; ");
  return { check, state: all.length === 0 ? "pass" : "fail", examined: set.count, stamp: ctx.stamp, faults: all.slice(0, MAX_FAULTS), evidence };
}

/** Counts by key, printed "key (n)", largest first. */
export function tally(keys: Iterable<string>): string {
  const m = new Map<string, number>();
  for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => `${k} (${n})`).join(", ");
}
