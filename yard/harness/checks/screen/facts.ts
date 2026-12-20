// Frame facts as the standing screen checks read them (DESIGN 7.4; BUILD.md S2). A screen check reads fact files,
// never a live page: `loops/facts.ts` (S1) writes one for every frame of a game at every size of the grid into
// `<root>/loops/.cache/<game>/facts/`, with an index of which file holds which frame at which size. A file is version 1
// (the first game's own client, packages/client/src/shared/facts.ts) or version 2 (a page drawn on the shell,
// packages/shell/gfx/facts.ts); the checks read either through one adapter (screen.ts).
//
// A plant hands a check a root whose facts folder holds planted files (the check reads `ctx.root`, nothing else), so
// a fixture from a client that no longer exists can fail a check the same way (DESIGN 3.8, the third form).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { FrameFacts as FrameFactsV1 } from "../../../packages/client/src/shared/facts.ts";
import type { ClientPart } from "../../../packages/core/node/manifest.ts";
import { clientOf, readManifest } from "../../../packages/core/node/manifest.ts";
import type { FrameFacts as FrameFactsV2 } from "../../../packages/shell/gfx/facts.ts";
import type { PhoneIndex } from "../../../packages/shell/gfx/phone.ts";
import type { ExplainIndex } from "../../../packages/shell/gfx/marks.ts";
import { MOMENT_TAG } from "../../../packages/shell/src/page.ts";
import { SIZE_GRID } from "../../targets.ts";
import type { Ctx, Fault, RowId, Verdict } from "../types.ts";

export type { FrameFactsV1, FrameFactsV2 };

/** A fact file of either version. */
export type FrameFacts = FrameFactsV1 | FrameFactsV2;

/** The index `loops/facts.ts` writes (its IndexFile), as far as a check reads it. */
export type FactsIndex = {
  /** The game whose pages these are; an index written before it named one has none. */
  readonly game?: string;
  readonly version: number;
  readonly build: string;
  readonly walker: string;
  readonly sizes: readonly string[];
  readonly filtered: boolean;
  readonly frames: readonly { readonly id: string; readonly tags: readonly string[]; readonly hash: string; readonly files: Readonly<Record<string, string>> }[];
  /**
   * A shell game's frames drawn with Names on, one of each kind of page (loops/facts.ts `namesFrames`): read by
   * `screen.text-size` alone, through `FactsSet.namesPages`. Absent on the first game's own client and on an index
   * written before they were recorded.
   */
  readonly names?: FactsIndex["frames"];
  /**
   * A shell game's phone pass (loops/phone-facts.ts): the form its page draws on a phone, and for a game drawn in the
   * phone form its pages at every phone size, read by the phone checks alone (phone.ts `openPhone`).
   */
  readonly phone?: PhoneIndex;
  /**
   * A shell game's explanation pass (loops/explain-facts.ts): every frame's marks and the walks of its frames at rest by
   * the mouse and by a finger, read by the explanation checks alone (explain.ts `openExplain`).
   */
  readonly explain?: ExplainIndex;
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

/**
 * Whether the page's frame is held at a step's moment (page.ts MOMENT_TAG): it draws the replay part way, and the state
 * its facts give beside it is the step's end, so a check that holds the drawing to that state does not read it, as the
 * frames pass does not (shell gfx/run.ts `atMoment`; asks beast T7-moment-truth-gate and T7-moment-installed). The
 * step's end is read only on a frame at rest there, where the game scripts one.
 */
export const atMoment = (page: Pick<Page, "frame">): boolean => page.frame.tags.some((t) => t.startsWith(`${MOMENT_TAG}:`));

export type FactsSet = {
  readonly dir: string;
  readonly index: FactsIndex;
  /** Every page the index lists, read from disk once each time it is walked. */
  pages(): Iterable<Page>;
  /** The pages drawn with Names on (FactsIndex.names), which no check but the text floor reads; none when not recorded. */
  namesPages(): Iterable<Page>;
  /** How many pages the index lists. */
  readonly count: number;
  /** What the set lacks: a size of the grid with no file, a file the index names that is not there. */
  readonly missing: readonly string[];
  /** Whether the set was read against the client build under the root, and the result. */
  readonly build: string;
};

/** A game's graphics records under `yard/`: `loops/.cache/<game>/`, one folder a game. */
export const gameCache = (gameId: string): string => join("loops", ".cache", gameId);

/** A game's frame facts under `yard/`. */
export const factsSubdir = (gameId: string): string => join(gameCache(gameId), "facts");

export const GRID_NAMES: readonly string[] = SIZE_GRID.map(([w, h]) => `${w}x${h}`);

/** What `ctx.root` (the yard/ folder) holds of a path the manifest gives from the repository's root. */
export function underYard(root: string, fromRepo: string): string {
  if (!fromRepo.startsWith("yard/")) throw new Error(`${fromRepo} is not under yard/`);
  return join(root, fromRepo.slice("yard/".length));
}

/** The game's client, or why the screen checks are blind to it: no such game, or no client. */
export function clientOfGame(gameId: string): { readonly client: ClientPart } | { readonly state: "blind"; readonly why: string } {
  let client: ClientPart | null;
  try {
    client = clientOf(readManifest(gameId));
  } catch (e) {
    return { state: "blind", why: e instanceof Error ? e.message : String(e) };
  }
  if (client === null) return { state: "blind", why: `${gameId} has no client: yard/games/${gameId}/game.json names none, so no page of it is drawn` };
  return { client };
}

/** Why a set of facts cannot be trusted for this run, or null: another build of the client, an older walker. */
async function staleness(root: string, client: ClientPart, index: FactsIndex): Promise<{ readonly why: string | null; readonly build: string }> {
  const dist = join(underYard(root, client.dist), "/");
  if (!existsSync(join(dist, "index.html"))) return { why: null, build: `the facts' build ${index.build}; no client build under the root to compare` };
  // loops/facts.ts imports the browser at its top: only here, inside a run.
  const { buildId, walkerOf } = await import("../../../loops/facts.ts");
  const now = buildId(dist);
  const walker = walkerOf(index.version);
  if (now !== index.build) return { why: `the facts are of client build ${index.build}, the client under the root is ${now}: run \`pnpm gfx\``, build: now };
  if (walker !== index.walker) return { why: `the facts were read by walker ${index.walker}, the facts module is now ${walker}: run \`pnpm gfx\``, build: now };
  return { why: null, build: `client build ${now}, walker ${walker}` };
}

/**
 * The facts of `ctx.gameId` under `ctx.root`, or why there are none (a verdict of `blind`: no client, no facts) or why
 * they cannot be trusted (`untrusted`). A set that skips a size of the grid or names a file that is not there is
 * returned with `missing` filled.
 */
export async function openFacts(ctx: Pick<Ctx, "root" | "gameId">): Promise<{ readonly set: FactsSet } | { readonly state: "blind" | "untrusted"; readonly why: string }> {
  const c = clientOfGame(ctx.gameId);
  if (!("client" in c)) return c;
  const dir = join(ctx.root, factsSubdir(ctx.gameId));
  const file = join(dir, "index.json");
  if (!existsSync(file)) return { state: "blind", why: `no frame facts for ${ctx.gameId}: run pnpm gfx --game ${ctx.gameId} (its facts step writes ${join(factsSubdir(ctx.gameId), "index.json")})` };
  const index = JSON.parse(readFileSync(file, "utf8")) as FactsIndex;
  // A folder holds the facts of the game it is named for, unless something copied another game's in: with no client
  // build under the root to compare, only the index's own word says whose pages they are (the X5 check, 2026-12-08:
  // the stub's facts in a second game's folder passed every check with the stub's 90 pages).
  if (index.game !== undefined && index.game !== ctx.gameId) return { state: "untrusted", why: `the facts are ${index.game}'s pages, not ${ctx.gameId}'s: run pnpm gfx --game ${ctx.gameId}` };
  if (index.filtered) return { state: "untrusted", why: "the facts index is of a pass that read only some frames (--tag, --id or --frames): run the facts step over every frame" };
  const stale = await staleness(ctx.root, c.client, index);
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
  for (const f of index.names ?? [])
    for (const size of GRID_NAMES) {
      const name = f.files[size];
      if (name === undefined) missing.push(`${f.id} (Names on) has no fact file at ${size}`);
      else if (!existsSync(join(dir, name))) missing.push(`${f.id} (Names on) at ${size}: ${name} is not there`);
    }
  const walk = function* (frames: FactsIndex["frames"]): Iterable<Page> {
    for (const f of frames)
      for (const size of GRID_NAMES) {
        const name = f.files[size];
        if (name === undefined || !existsSync(join(dir, name))) continue;
        yield { file: join(dir, name), at: `${f.id} @${size}`, frame: f, size, facts: JSON.parse(readFileSync(join(dir, name), "utf8")) as FrameFacts };
      }
  };
  const set: FactsSet = {
    dir,
    index,
    count,
    missing,
    build: stale.build,
    pages: () => walk(index.frames),
    namesPages: () => walk(index.names ?? []),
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
  const missing = set.missing.map((m): Fault => ({ code: "facts.missing", path: set.dir, message: m, row: null, fix: `run \`pnpm gfx --game ${ctx.gameId}\` (its facts step writes every frame at every size)` }));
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
