// The real pages the screen plants are made from, and the planted roots they hand a check (DESIGN 3.3: screen plants
// cost seconds and are required). `base.json.gz` holds six frames of the trunk at every size of the grid, copied out
// of `loops/.cache/facts` by `node harness/plants/screen/make-base.ts`, so a plant needs no browser, no client build
// and no facts cache: a turn's start with END TURN and waiting figures, an exhaust choice, a scry choice, Study's
// scrolled grid, the case file with a lead's FOLLOW disabled, and a wave that stands a figure mostly past the edge.
//
// A plant writes its pages into `<root>/loops/.cache/plants/<plant>/loops/.cache/facts/` with an index, and returns
// the context with that folder as its root. The check reads facts from `ctx.root`, so it reads the planted pages.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";
import type { Ctx } from "../../checks/types.ts";
import type { FactsIndex, FrameFacts } from "../../checks/screen/facts.ts";
import { FACTS_SUBDIR, GRID_NAMES } from "../../checks/screen/facts.ts";
import type { SweepRecord } from "../../checks/screen/sweep.ts";
import { RECORD_SUBPATH } from "../../checks/screen/sweep.ts";

export type BaseFrame = { readonly id: string; readonly tags: readonly string[]; readonly hash: string; readonly pages: Readonly<Record<string, FrameFacts>> };
export type Base = { readonly taken: { readonly build: string; readonly walker: string; readonly at: string }; readonly frames: readonly BaseFrame[] };

export const BASE_FILE = new URL("base.json.gz", import.meta.url);

/** The frames of the base, by a short name. */
export const BASE_IDS = {
  turnStart: "run/careless/hard/1056024/148",
  exhaust: "run/newcomer/regular/1056129/477",
  scry: "run/greedy/regular/1057018/268",
  study: "run/expert/regular/1056003/58",
  caseFile: "run/expert/regular/1056045/346#file",
  wave: "run/greedy/regular/1056185/248",
} as const;

export type BaseName = keyof typeof BASE_IDS;

let cached: Base | null = null;

export function readBase(): Base {
  cached ??= JSON.parse(gunzipSync(readFileSync(BASE_FILE)).toString("utf8")) as Base;
  return cached;
}

/** A deep copy of one frame of the base, to plant on. */
export function baseFrame(name: BaseName): BaseFrame {
  const f = readBase().frames.find((x) => x.id === BASE_IDS[name]);
  if (f === undefined) throw new Error(`the screen plants' base has no frame ${BASE_IDS[name]}; rerun make-base.ts`);
  return structuredClone(f);
}

/** A copy of a page you may change. */
export type Mutable<T> = { -readonly [K in keyof T]: T[K] extends object ? Mutable<T[K]> : T[K] };

/**
 * Writes frames as a facts folder under a planted root and returns the context with that root. Every frame keeps all
 * five sizes, so a check fails a plant for the planted fault alone.
 */
export function plantRoot(ctx: Ctx, plant: string, frames: readonly BaseFrame[]): Ctx {
  const root = join(ctx.root, "loops", ".cache", "plants", plant);
  const dir = join(root, FACTS_SUBDIR);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const base = readBase();
  const index: FactsIndex = {
    version: 1,
    build: `${base.taken.build}+plant:${plant}`,
    walker: base.taken.walker,
    sizes: GRID_NAMES,
    filtered: false,
    frames: frames.map((f, i) => {
      const files: Record<string, string> = {};
      for (const size of GRID_NAMES) {
        const page = f.pages[size];
        if (page === undefined) throw new Error(`frame ${f.id} has no page at ${size}`);
        const name = `${i}-${size}.json`;
        writeFileSync(join(dir, name), JSON.stringify(page));
        files[size] = name;
      }
      return { id: f.id, tags: f.tags, hash: f.hash, files };
    }),
  };
  writeFileSync(join(dir, "index.json"), `${JSON.stringify(index, null, 1)}\n`);
  return { ...ctx, root, plant };
}

// ---------------------------------------------------------------------------
// The resize sweep's record, for the plants of `screen.resize-sweep`.

/**
 * `sweep-base.json.gz`: a real sweep record of the fight screen (`node loops/resize.ts --screen fight`), with the live
 * plants' sweeps cut to the frames that show each one (make-sweep-base.ts). It passes the check as it is.
 */
export const SWEEP_BASE_FILE = new URL("sweep-base.json.gz", import.meta.url);

export function sweepBase(): SweepRecord {
  return JSON.parse(gunzipSync(readFileSync(SWEEP_BASE_FILE)).toString("utf8")) as SweepRecord;
}

/** Writes a record as the sweep's under a planted root and returns the context with that root. */
export function plantRecord(ctx: Ctx, plant: string, record: SweepRecord): Ctx {
  const root = join(ctx.root, "loops", ".cache", "plants", plant);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(dirname(join(root, RECORD_SUBPATH)), { recursive: true });
  writeFileSync(join(root, RECORD_SUBPATH), JSON.stringify(record));
  return { ...ctx, root, plant };
}
