// The real pages the screen plants are made from, and the planted roots they hand a check (DESIGN 3.3: screen plants
// cost seconds and are required), one base a facts version, so every check is planted on both kinds of page:
//
// - `base.json.gz` (version 1): six frames of the first game's trunk at every size of the grid, copied out of its facts
//   by `node harness/plants/screen/make-base.ts`: a turn's start with END TURN and waiting figures, an exhaust choice, a
//   scry choice, Study's scrolled grid, the case file with a lead's FOLLOW disabled, and a wave that stands a figure
//   mostly past the edge.
// - `base-v2.json.gz` (version 2): pages drawn on the shell's page contract (packages/shell/src/page.ts) and read by the
//   shell's walker, `make-base.ts --version 2`: a fight at rest, a fight with a pending choice, a page between
//   fights, and a run page drawing a map of branching paths.
//
// A plant writes its pages into `<root>/loops/.cache/plants/<plant>/loops/.cache/<game>/facts/` with an index, and
// returns the context with that folder as its root. The check reads facts from `ctx.root`, so it reads the planted
// pages, as it would read the game's.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";
import type { Ctx } from "../../checks/types.ts";
import type { FactsIndex, FrameFacts, FrameFactsV1, FrameFactsV2 } from "../../checks/screen/facts.ts";
import { GRID_NAMES, factsSubdir } from "../../checks/screen/facts.ts";
import type { SweepRecord } from "../../checks/screen/sweep.ts";
import { recordSubpath } from "../../checks/screen/sweep.ts";

export type BaseFrame<F extends FrameFacts = FrameFactsV1> = { readonly id: string; readonly tags: readonly string[]; readonly hash: string; readonly pages: Readonly<Record<string, F>> };
export type Base<F extends FrameFacts = FrameFactsV1> = { readonly taken: { readonly build: string; readonly walker: string; readonly at: string }; readonly frames: readonly BaseFrame<F>[] };

export const BASE_FILE = new URL("base.json.gz", import.meta.url);
export const BASE_V2_FILE = new URL("base-v2.json.gz", import.meta.url);

/**
 * The frames of the first game's base, by a short name. The base is a record of 2026-12-07: the players two of its ids
 * name are gone since (2026-12-22), so a rerun of make-base.ts needs a frame of today's players in place of each.
 */
export const BASE_IDS = {
  turnStart: "run/careless/hard/1056024/148",
  exhaust: "run/newcomer/regular/1056129/477",
  scry: "run/greedy/regular/1057018/268",
  study: "run/expert/regular/1056003/58",
  caseFile: "run/expert/regular/1056045/346#file",
  wave: "run/greedy/regular/1056185/248",
} as const;

/** The frames of the shell page's base, by a short name: the frames of the contract page (packages/shell/gfx/test/page). */
export const BASE_V2_IDS = {
  fight: "contract/fight",
  choice: "contract/choice",
  between: "contract/between",
  map: "contract/map",
} as const;

export type BaseName = keyof typeof BASE_IDS;
export type BaseV2Name = keyof typeof BASE_V2_IDS;

const bases = new Map<string, Base<FrameFacts>>();

function readFrom<F extends FrameFacts>(file: URL): Base<F> {
  let b = bases.get(file.href);
  if (b === undefined) {
    b = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8")) as Base<FrameFacts>;
    bases.set(file.href, b);
  }
  return b as Base<F>;
}

export const readBase = (): Base => readFrom<FrameFactsV1>(BASE_FILE);
export const readBaseV2 = (): Base<FrameFactsV2> => readFrom<FrameFactsV2>(BASE_V2_FILE);

/** A deep copy of one frame of the first game's base, to plant on. */
export function baseFrame(name: BaseName): BaseFrame {
  const f = readBase().frames.find((x) => x.id === BASE_IDS[name]);
  if (f === undefined) throw new Error(`the screen plants' base has no frame ${BASE_IDS[name]}; rerun make-base.ts`);
  return structuredClone(f);
}

/** A deep copy of one frame of the shell page's base, to plant on. */
export function baseFrameV2(name: BaseV2Name): BaseFrame<FrameFactsV2> {
  const f = readBaseV2().frames.find((x) => x.id === BASE_V2_IDS[name]);
  if (f === undefined) throw new Error(`the screen plants' v2 base has no frame ${BASE_V2_IDS[name]}; rerun make-base.ts --version 2`);
  return structuredClone(f);
}

/** A copy of a page you may change. */
export type Mutable<T> = { -readonly [K in keyof T]: T[K] extends object ? Mutable<T[K]> : T[K] };

/** Where a plant's records stand under the context's root. */
export const plantDir = (ctx: Ctx, plant: string): string => join(ctx.root, "loops", ".cache", "plants", plant);

/**
 * Writes frames as `ctx.gameId`'s facts folder under a planted root and returns the context with that root. Every
 * frame keeps all five sizes, so a check fails a plant for the planted fault alone. A shell page's set (version 2)
 * records its frames drawn with Names on as the facts step does (FactsIndex.names): `names`, none when not given.
 */
export function plantRoot(ctx: Ctx, plant: string, frames: readonly BaseFrame<FrameFacts>[], names: readonly BaseFrame<FrameFacts>[] = []): Ctx {
  const root = plantDir(ctx, plant);
  const dir = join(root, factsSubdir(ctx.gameId));
  rmSync(root, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const version = frames[0]?.pages[GRID_NAMES[0]!]?.version ?? 1;
  const base = version === 2 ? readBaseV2() : readBase();
  const entry = (f: BaseFrame<FrameFacts>, at: string): FactsIndex["frames"][number] => {
    const files: Record<string, string> = {};
    for (const size of GRID_NAMES) {
      const page = f.pages[size];
      if (page === undefined) throw new Error(`frame ${f.id} has no page at ${size}`);
      if (page.version !== version) throw new Error(`frame ${f.id} is facts version ${page.version}; the planted set is version ${version}`);
      const name = `${at}-${size}.json`;
      writeFileSync(join(dir, name), JSON.stringify(page));
      files[size] = name;
    }
    return { id: f.id, tags: f.tags, hash: f.hash, files };
  };
  const index: FactsIndex = {
    version,
    build: `${base.taken.build}+plant:${plant}`,
    walker: base.taken.walker,
    sizes: GRID_NAMES,
    filtered: false,
    frames: frames.map((f, i) => entry(f, `${i}`)),
    ...(version === 2 ? { names: names.map((f, i) => entry(f, `names-${i}`)) } : {}),
  };
  writeFileSync(join(dir, "index.json"), `${JSON.stringify(index, null, 1)}\n`);
  return { ...ctx, root, plant };
}

// ---------------------------------------------------------------------------
// The resize sweep's record, for the plants of `screen.resize-sweep`.

/**
 * `sweep-base.json.gz`: a real sweep record of the first game's fight screen (`node loops/resize.ts --screen fight`),
 * with the live plants' sweeps cut to the frames that show each one (make-sweep-base.ts). It passes the check as it is.
 * `sweep-base-v2.json.gz`: the same of the shell's contract page's fight (`make-sweep-base.ts --game` on its record).
 */
export const SWEEP_BASE_FILE = new URL("sweep-base.json.gz", import.meta.url);
export const SWEEP_BASE_V2_FILE = new URL("sweep-base-v2.json.gz", import.meta.url);

export function sweepBase(file: URL = SWEEP_BASE_FILE): SweepRecord {
  return JSON.parse(gunzipSync(readFileSync(file)).toString("utf8")) as SweepRecord;
}

/** Writes a record as `ctx.gameId`'s sweep under a planted root and returns the context with that root. */
export function plantRecord(ctx: Ctx, plant: string, record: SweepRecord): Ctx {
  const root = plantDir(ctx, plant);
  const file = join(root, recordSubpath(ctx.gameId));
  rmSync(root, { recursive: true, force: true });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(record));
  return { ...ctx, root, plant };
}
