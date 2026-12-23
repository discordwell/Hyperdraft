// `pnpm art:finals [--game <id>] [<style>] [--from DIR] [--out DIR] [-j N]`: turns a style's raw images into the finals
// the client loads by file name, and writes manifest.json beside them. It generates nothing, and names no game: what a
// game shows, and how each picture of it is finished, is the game's own art table (`FinalsTable`), read through its
// manifest (ask T6-finals):
//
//   pnpm art:finals --game <id> <style>     <art run>/raw/<style> -> <art run>/final/<style> (or YARD_ART_OUT)
//   pnpm art:finals --game <id>             the manifest's art.style
//   pnpm art:finals ... --from DIR --out DIR
//
// The table is `yard/games/<id>/art/finals.ts`'s export `finals` where the game has one (the first game's: its client
// catalog and the rows the art paints ahead of it). A game whose art tables are data (`art/tables.ts` exporting `art`,
// or none: the content alone) gets its table from them (`tableFromArt`): every picture the catalog plans, each figure
// at its `height` share of the hero's idle, each place's weather from its scene.
//
// Every row with a raw image of its own (`<from>/<file>.png`) becomes `<out>/<file>.webp`, or `.png` for a sprite
// whose alpha WebP would change. A cut-out is matted first (PROBE.md recipe 3), from the matte beside raw/
// (matte/<style>/) when it is no older than the raw image. Then, by how the table finishes it:
//
// - A character's poses (PROBE.md recipe 7): each cropped to its alpha box, all scaled by one constant taken from the
//   idle pose so the idle stands at its height (a pose the generator drew at another scale is divided by its
//   `drawnScale` ratio), and padded to one canvas per character with the feet on one baseline and the middle of the
//   feet on one anchor in every pose, so swapping poses does not move the figure. No image is mirrored: every pose is
//   painted facing the way it is shown.
// - A bystander: its one figure cropped to its alpha box, scaled to its height, and padded to its own canvas with the
//   feet on a baseline and the middle of the feet on an anchor, as a character's idle is.
// - A square (a bust, a relic, a tile): cropped to its alpha box and centred on a square.
// - A cut-out (an overlay): cropped to its alpha box at its own size, kept no taller than its most.
// - A flat picture (a card, a plate, a panel): the catalog's width at the picture's own aspect, with no crop, so
//   nothing it shows is lost; or cut from its middle to a shape (`fit`); or kept whole.
//
// manifest.json gives each character's and each bystander's height in stage units (a unit is the background's
// height), its canvas, baseline, anchor and facing, and each background key's `raining` (a `raining.override.json` in
// the out folder, a map of background key to boolean, overrides it for test stand-ins) and its stage cuts, `occluders`
// and `ways` (cuts.ts), where the raw picture is the one they were measured on; and what the game's table adds
// (`casts`, `hub`). The out folder converges on the raw folder: a listed final whose raw image was set aside is
// removed; one that never had a raw image here (another hand painted it and delivered it as a final) is kept. The pixel
// work is finals.py (Pillow); every number is decided here. To look at the result:
// `python3 tools/art/finals.py sheet <out> --to x.png` stands each character's poses on one background.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Manifest as GameManifest } from "../../packages/core/node/manifest.ts";
import { ManifestError, gameArg, readManifest, withoutGame } from "../../packages/core/node/manifest.ts";
import type { GameArt, Loaded } from "./catalog.ts";
import { COUNTING_RECIPE, artFolder, artPaths, contextFor, loadGame } from "./catalog.ts";
import type { Polygon, StageCut } from "./cuts.ts";
import type { Picture, Skip } from "./jobs.ts";
import { SIZE, isSkip } from "./jobs.ts";
import type { Facing } from "./people.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";

export type Box = readonly [left: number, top: number, right: number, bottom: number];
export type Size = readonly [width: number, height: number];
type Point = readonly [x: number, y: number];

/** Where the stage stands its figures, as shares of the background's height and width; `detectiveX` is the hero's. */
export type StageGeometry = { readonly head: number; readonly feet: number; readonly detectiveX: number; readonly enemyX: readonly number[] };

/**
 * The whole-picture stage the first game's ruling set, and every game's until its table gives its own. The
 * maintainer's ruling, 2026-12-03: "a background is shown whole, behind the whole encounter screen, with the
 * characters' heads at about 40% of its height and their feet at about 82%"; review.py stands the hero at x 0.17 and
 * the enemies at 0.62, 0.77 and 0.92.
 */
export const STAGE = { head: 0.4, feet: 0.82, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92] } as const;

/** The hero's idle height in stage units (a unit is the background's height), on the default stage. */
export const DETECTIVE_HEIGHT = STAGE.feet - STAGE.head;

/**
 * A sprite's pixels per stage unit: twice a plate's 941 rows, so a figure stays sharp on a 2x screen when its
 * background fills the screen's height. The hero's idle comes out 790 px tall on the default stage.
 */
export const SPRITE_PX_PER_UNIT = 2 * SIZE.plate[1];

/** Clear pixels round every sprite canvas, so a texture's edge never touches the figure. */
export const PAD = 4;

/** Clear share of a bust's or relic's square on each side. */
export const SQUARE_MARGIN = 0.03;

/** The square a bust (the catalog's square), an off-duty tile (shown as a bust is) and a relic (shown at 64 px at most) are centred on. */
export const SQUARE_SIDE: Readonly<Record<"bust" | "duty" | "relic", number>> = { bust: SIZE.square[0], duty: SIZE.square[0], relic: 512 };

/** An overlay is cropped to its alpha box and kept no taller than this. */
export const OVERLAY_MAX_HEIGHT = 1536;

export const MANIFEST = "manifest.json";
/** Test stand-ins only: background key to raining, over the scenes' own field. */
export const RAINING_OVERRIDE = "raining.override.json";

/**
 * A pose the generator drew at another scale than its character's idle: `ratio` is the pose's drawn scale over the
 * idle's, for the raw image whose sha256 starts with `raw`. PROBE.md recipe 7's one constant from the idle holds only
 * while every pose is drawn at the idle's scale; for these the finals divide the pose's scale by `ratio`, so the figure
 * keeps its size when the pose changes. Measured with `finals.py drawn` on finals made without the entry. An entry
 * whose raw image has changed is not applied, and the run warns to measure again.
 */
export type DrawnScale = { readonly ratio: number; readonly raw: string; readonly why: string };

/** A figure's idle height as a share of the hero's idle, with why; `anchor: "body"` stands it on its body's middle. */
export type Height = { readonly share: number; readonly why: string; readonly anchor?: "body" };

// ---------------------------------------------------------------------------
// A game's art table: what the finals tool reads of a game.

/** One picture the game shows, by key and file. A row with a parent shows another's picture (the parent's key). */
export type FinalsRow = {
  readonly key: string;
  readonly kind: string;
  /** The content id it shows: a character's or person's id, a card's, a place's. */
  readonly contentId: string;
  readonly pose: string | null;
  /** The file name without extension, as the client loads it. */
  readonly file: string;
  readonly parent: string | null;
  readonly facing: Facing;
};

/** How a raw image is laid out on its final. */
export type Layout =
  | { readonly kind: "figure" }
  | { readonly kind: "person" }
  | { readonly kind: "square"; readonly side: number }
  | { readonly kind: "crop"; readonly max: number }
  | { readonly kind: "whole" }
  | { readonly kind: "flat"; readonly size: Size; readonly shape: boolean }
  | { readonly kind: "fit"; readonly size: Size };

/** How one row is finished: matted before it is measured (a cut-out), written with its alpha, and laid out. */
export type Finish = { readonly matte: boolean; readonly alpha: boolean; readonly as: Layout };

export type FinalsTable = {
  /** The styles the table knows, for the usage line; null when any style the art run holds will do. */
  readonly styles: readonly string[] | null;
  /** Every row the game shows. `own` says whether a raw image exists for a row (a background staged on another's may have its own). */
  readonly rows: (own: (row: FinalsRow) => boolean) => readonly FinalsRow[];
  /** How a row is finished, or null when nothing is made for it (a row drawn from another's picture by kind, a scene). */
  readonly finish: (row: FinalsRow, style: string) => Finish | null;
  /** The rows whose finals the tool owns: a stale one is removed, a missing one listed. Default: every row it finishes. */
  readonly listed?: (row: FinalsRow) => boolean;
  /** Whether a row is a background: the manifest gives each one's weather and stage cuts. */
  readonly background: (row: FinalsRow) => boolean;
  /** A character's height, by content id. */
  readonly height: (id: string) => Height | undefined;
  /** A character's poses painted off the ground, each its height above the floor in stage units, by content id. */
  readonly lifts?: (id: string) => Readonly<Record<string, number>> | undefined;
  /** A bystander's height, by content id. */
  readonly person: (id: string) => { readonly share: number } | undefined;
  /** Each background's weather, by key. */
  readonly scenes: Readonly<Record<string, { readonly raining?: boolean }>>;
  readonly drawnScale?: (style: string) => Readonly<Record<string, DrawnScale>>;
  readonly cuts?: (style: string) => Readonly<Record<string, StageCut>>;
  /** An enemy painted under another figure's id gets that figure's files under its own name: enemy id to figure id. */
  readonly aliases?: Readonly<Record<string, string>>;
  readonly stage?: StageGeometry;
  /** The manifest's `casts` from the characters written. */
  readonly casts?: (characters: Readonly<Record<string, CharacterEntry>>) => Manifest["casts"];
  /** The manifest's `hub`, from the raw folder. */
  readonly hub?: (from: string, style: string, warnings: string[]) => Record<string, unknown>;
  /** Which rows the report lists as Act 1's when they have no final. */
  readonly act1?: (row: FinalsRow) => boolean;
};

// ---------------------------------------------------------------------------
// Geometry, in pixels. finals.py crops a source to `box`, resizes it to `size`
// and pastes it at `at` on a clear canvas of `canvas`.

/**
 * Where a figure sits in its matted source: the alpha box and the middle of its feet (for a character anchored at
 * its body, `Height.anchor`, the middle of all its alpha), and for a pose drawn at another scale than the idle,
 * that scale over the idle's (DrawnScale; 1 when absent).
 */
export type Figure = { readonly box: Box; readonly feetX: number; readonly drawn?: number; readonly lift?: number };

export type Placement = { readonly box: Box | null; readonly size: Size; readonly canvas: Size; readonly at: Point };

export type CharacterLayout = {
  /** Source pixels to canvas pixels: the idle's, and every pose's but one drawn at another scale (Figure.drawn). */
  readonly scale: number;
  readonly canvas: Size;
  /**
   * The canvas row the feet stand on: every pose's lowest figure row ends here, but a pose in several pieces whose
   * largest piece stops above its lowest row (`Figure.lift`, words-art 2, 2026-12-09: a fall with the prop he dropped
   * lying in front of him) stands that piece's lowest row here, as the art check reads it, the lower piece below.
   */
  readonly baseline: number;
  /** The canvas column under the middle of the feet in every pose. */
  readonly anchor: number;
  readonly poses: ReadonlyMap<string, Placement>;
};

/** The least room a character's canvas has: left of the feet's middle and right of it, above their baseline and below it. */
export type Room = { readonly left: number; readonly right: number; readonly above: number; readonly below: number };

/** One character's poses on one canvas, scaled so the idle figure is `idlePx` tall; `least` is room the canvas has whatever the poses need. */
export function layoutCharacter(idlePx: number, poses: ReadonlyMap<string, Figure>, least: Room = { left: 0, right: 0, above: 0, below: 0 }): CharacterLayout {
  const idle = poses.get("idle");
  if (idle === undefined) throw new Error("no idle pose to take the scale from");
  if ((idle.drawn ?? 1) !== 1) throw new Error("the idle sets the scale; it cannot be drawn at another");
  const scale = idlePx / (idle.box[3] - idle.box[1]);
  const placed = [...poses].map(([pose, f]) => {
    const s = scale / (f.drawn ?? 1);
    const w = Math.max(1, Math.round((f.box[2] - f.box[0]) * s));
    const h = Math.max(1, Math.round((f.box[3] - f.box[1]) * s));
    const feet = Math.min(w, Math.max(0, Math.round((f.feetX - f.box[0]) * s)));
    const stand = Math.max(1, Math.round((f.box[3] - (f.lift ?? 0) - f.box[1]) * s));
    return { pose, box: f.box, w, h, feet, stand };
  });
  const anchor = Math.max(least.left, PAD + Math.max(...placed.map((p) => p.feet)));
  const baseline = Math.max(least.above, PAD + Math.max(...placed.map((p) => p.stand)));
  const right = Math.max(least.right, Math.max(...placed.map((p) => p.w - p.feet)) + PAD);
  const below = Math.max(least.below, Math.max(...placed.map((p) => p.h - p.stand)) + PAD);
  const canvas: Size = [anchor + right, baseline + below];
  return {
    scale,
    canvas,
    baseline,
    anchor,
    poses: new Map(placed.map((p) => [p.pose, { box: p.box, size: [p.w, p.h], canvas, at: [anchor - p.feet, baseline - p.stand] }])),
  };
}

/** A figure cropped to its box and centred on a square of `side`, filling it but for the margin. */
export function layoutSquare(box: Box, side: number, margin = SQUARE_MARGIN): Placement {
  const room = side - 2 * Math.round(side * margin);
  const bw = box[2] - box[0];
  const bh = box[3] - box[1];
  const s = Math.min(room / bw, room / bh);
  const w = Math.max(1, Math.round(bw * s));
  const h = Math.max(1, Math.round(bh * s));
  return { box, size: [w, h], canvas: [side, side], at: [Math.floor((side - w) / 2), Math.floor((side - h) / 2)] };
}

/** A cut-out cropped to its alpha box at its own size, scaled down only to fit `maxHeight`. */
export function layoutCrop(box: Box, maxHeight: number): Placement {
  const bw = box[2] - box[0];
  const bh = box[3] - box[1];
  const s = Math.min(1, maxHeight / bh);
  const size: Size = [Math.max(1, Math.round(bw * s)), Math.max(1, Math.round(bh * s))];
  return { box, size, canvas: size, at: [0, 0] };
}

/** A picture cut from its middle to the shape of `size`, then resized to it (a window view to its pane box). */
export function layoutFit(raw: Size, size: Size): Placement {
  const want = size[0] / size[1];
  const [w, h] = raw[0] / raw[1] > want ? [Math.round(raw[1] * want), raw[1]] : [raw[0], Math.round(raw[0] / want)];
  const x = Math.floor((raw[0] - w) / 2);
  const y = Math.floor((raw[1] - h) / 2);
  return { box: [x, y, x + w, y + h], size, canvas: size, at: [0, 0] };
}

/** A whole picture at the catalog's width (never wider than its own) and its own aspect: no crop. */
export function layoutFlat(raw: Size, catalog: Size): Placement {
  const w = Math.min(raw[0], catalog[0]);
  const size: Size = [w, Math.round((w * raw[1]) / raw[0])];
  return { box: null, size, canvas: size, at: [0, 0] };
}

// ---------------------------------------------------------------------------
// The manifest.

export type CharacterEntry = {
  /** The idle figure's height in stage units (a unit is the background's height). */
  readonly height: number;
  /** Every pose file's size in pixels. */
  readonly canvas: Size;
  readonly baseline: number;
  readonly anchor: number;
  /** The way every pose faces on screen; no pose is mirrored. */
  readonly facing: Facing;
  /** The poses that have a final. */
  readonly poses: readonly string[];
  /** For a character that wears another's art (the first game's Debtor), whose. */
  readonly shows?: string;
  /** Each pose painted off the ground, its height above the floor in stage units (the stage raises it; `FigureData.lifts`). */
  readonly lifts?: Readonly<Record<string, number>>;
};

/** A bystander's entry: one figure, so one file (`person.<id>`), on its own canvas. */
export type PersonEntry = {
  /** The figure's height in stage units at the hero's scale; the client shows a bystander at about 85% of it. */
  readonly height: number;
  readonly canvas: Size;
  readonly baseline: number;
  readonly anchor: number;
  readonly facing: Facing;
};

/** A background's entry: its weather, and the stage cuts measured on its picture (cuts.ts), where there are any. */
export type BackgroundEntry = {
  readonly raining: boolean;
  /** The plate's foreground pieces, each a polygon of [x, y] shares of the unmirrored plate, drawn over every upstage figure. */
  readonly occluders?: readonly Polygon[];
  /** Each way's opening by content's way id, a polygon the way's figures are drawn inside and clipped to. */
  readonly ways?: Readonly<Record<string, Polygon>>;
};

export type Manifest = {
  readonly style: string;
  readonly stage: {
    readonly unit: "the background's height";
    readonly head: number;
    readonly feet: number;
    readonly detectiveX: number;
    readonly enemyX: readonly number[];
    /** A sprite's pixels per stage unit: draw a canvas at (background height on screen / this). */
    readonly spritePxPerUnit: number;
  };
  readonly characters: Readonly<Record<string, CharacterEntry>>;
  /** The bystanders that have a final. */
  readonly people: Readonly<Record<string, PersonEntry>>;
  readonly backgrounds: Readonly<Record<string, BackgroundEntry>>;
  /**
   * For an enemy content casts as several figures (the first game's Debtor), each cast name to the `characters`
   * painted for it, in the order the screen takes them. Only figures with an idle final are listed.
   */
  readonly casts: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
  /** What the game's table adds for its screens between fights (the first game's hub), absent while it adds none. */
  readonly hub?: Readonly<Record<string, unknown>>;
};

/** The first game's background kinds, and a data table's places: a row of one of these is a background by default. */
const BACKGROUND_KINDS: ReadonlySet<string> = new Set(["bgCase", "bgDistrict", "bgAct", "place"]);
const isBackgroundKind = (r: FinalsRow): boolean => BACKGROUND_KINDS.has(r.kind);

/**
 * Every background key's `raining`: the override's, then for a key that shows another's picture (a case staged on
 * its district) the picture's, then its scene's field, else false; and the stage cuts (cuts.ts) of the picture it shows.
 */
export function backgroundsOf(
  rows: readonly FinalsRow[],
  scenes: Readonly<Record<string, { readonly raining?: boolean }>>,
  override: Readonly<Record<string, boolean>> = {},
  cuts: Readonly<Record<string, StageCut>> = {},
  isBackground: (r: FinalsRow) => boolean = isBackgroundKind,
): Record<string, BackgroundEntry> {
  const bg = rows.filter(isBackground);
  const keys = new Set(bg.map((r) => r.key));
  for (const k of Object.keys(override)) if (!keys.has(k)) throw new Error(`${RAINING_OVERRIDE} names ${k}, which is no background key in the catalog`);
  const byKey = new Map(bg.map((r) => [r.key, r]));
  /** The key whose picture a key shows: its own, or for a case staged on its district the district's. */
  const picture = (key: string): string => {
    const parent = byKey.get(key)?.parent ?? null;
    return parent !== null ? picture(parent) : key;
  };
  const raining = (key: string): boolean => override[key] ?? (picture(key) === key ? (scenes[key]?.raining ?? false) : raining(byKey.get(key)!.parent!));
  return Object.fromEntries(
    bg.map((r) => {
      const c = cuts[picture(r.key)];
      const occluders = c?.occluders === undefined ? [] : Object.values(c.occluders);
      const ways = c?.ways ?? {};
      return [r.key, { raining: raining(r.key), ...(occluders.length > 0 ? { occluders } : {}), ...(Object.keys(ways).length > 0 ? { ways } : {}) }];
    }),
  );
}

/** Why a polygon cannot be drawn: fewer than three points, or a point outside the plate; null when it can. */
export function polygonFault(p: Polygon): string | null {
  if (p.length < 3) return `${p.length} points, not 3 or more`;
  const out = p.find(([x, y]) => !(x >= 0 && x <= 1 && y >= 0 && y <= 1));
  return out === undefined ? null : `point [${out.join(", ")}] is outside the plate`;
}

function readOverride(path: string): Record<string, boolean> {
  if (!existsSync(path)) return {};
  const data: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error(`${path} is not a JSON object of background key to boolean`);
  const out: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== "boolean") throw new Error(`${path}: ${k} is not true or false`);
    out[k] = v;
  }
  return out;
}

// ---------------------------------------------------------------------------
// The command.

type MeasureJob = { readonly raw: string; readonly alpha: boolean; readonly matte?: string; readonly work?: string };
type Measured = { readonly src: string; readonly size: Size; readonly box?: Box | null; readonly feet_x?: number; readonly body_x?: number; readonly lift?: number; readonly stand_x?: number; readonly matte?: "existing" | "made"; readonly cut?: readonly string[] };
type RenderOp = Placement & { readonly src: string; readonly out: string; readonly alpha: boolean };
type Rendered = { readonly file: string; readonly bytes: number; readonly size: Size };

const PY = join(dirname(fileURLToPath(import.meta.url)), "finals.py");

function python<T>(cmd: "measure" | "render", jobs: readonly unknown[], work: string, j: number): T[] {
  if (jobs.length === 0) return [];
  const file = join(work, `${cmd}.json`);
  writeFileSync(file, JSON.stringify(jobs));
  const r = spawnSync("python3", [PY, cmd, file, "-j", String(j)], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`finals.py ${cmd} failed (exit ${r.status ?? r.signal})`);
  const lines = r.stdout.split("\n").filter((l) => l.trim() !== "");
  if (lines.length !== jobs.length) throw new Error(`finals.py ${cmd}: ${lines.length} results for ${jobs.length} jobs`);
  return lines.map((l) => JSON.parse(l) as T);
}

/** A folder beside a raw folder: .../raw/<style> -> .../<kind>/<style> (the mattes, the raw images set aside), or none. */
function siblingOf(rawDir: string, kind: "matte" | "rejected"): string | null {
  const parts = resolve(rawDir).split("/");
  const i = parts.lastIndexOf("raw");
  if (i < 0) return null;
  parts[i] = kind;
  return parts.join("/");
}

export type Report = {
  readonly written: readonly (Rendered & { readonly kind: string })[];
  /** Finals whose raw image was set aside since they were made. */
  readonly removed: readonly string[];
  /** Finals with no raw image here and none set aside: painted and delivered as finals by another hand, kept. */
  readonly kept: readonly string[];
  readonly warnings: readonly string[];
  /** Where the cut-outs' mattes came from: matte/<style>/, or made now. */
  readonly mattes: { readonly existing: number; readonly made: number };
  readonly manifest: Manifest;
  readonly missing: readonly FinalsRow[];
};

/** Runs the whole step for one game's table: measure, lay out, render, write the manifest. */
export function makeFinals(o: {
  readonly table: FinalsTable;
  readonly style: string;
  readonly from: string;
  readonly out: string;
  readonly j?: number;
  /** Each background's weather; the table's when absent. */
  readonly scenes?: Readonly<Record<string, { readonly raining?: boolean }>>;
  /** Poses drawn at another scale than their idle; the table's for the style when absent. */
  readonly drawnScale?: Readonly<Record<string, DrawnScale>>;
  /** The plates' stage cuts; the table's for the style when absent. */
  readonly cuts?: Readonly<Record<string, StageCut>>;
  /**
   * Heights by content id, over the table's (a character's and a bystander's): the built route's, measured on its
   * renders, where the model is the truth of a figure's size (tools/art/built/build.ts).
   */
  readonly heights?: Readonly<Record<string, Height>>;
  /** The least room of a character's canvas by content id and its idle's height in pixels (arrivals: one that later poses fit into). */
  readonly room?: (id: string, idlePx: number) => Room;
  /** The middle of a figure's feet in its raw picture, by row key, over the one measured from its alpha: the built route's, from the model. */
  readonly feet?: Readonly<Record<string, number>>;
  /** How far under the lowest of a figure the floor lies, in its raw picture's pixels, by row key: one who hangs over it. */
  readonly hangs?: Readonly<Record<string, number>>;
}): Report {
  const t = o.table;
  const heightOf = (id: string): Height | undefined => o.heights?.[id] ?? t.height(id);
  const scenes = o.scenes ?? t.scenes;
  const rows = t.rows((r) => existsSync(join(o.from, `${r.file}.png`)));
  const finishOf = new Map(rows.map((r) => [r.key, t.finish(r, o.style)]));
  const finish = (r: FinalsRow): Finish | null => finishOf.get(r.key) ?? t.finish(r, o.style);
  const isFigure = (r: FinalsRow): boolean => finish(r)?.as.kind === "figure";
  const listed = t.listed ?? ((r: FinalsRow) => finish(r) !== null);
  const stage = t.stage ?? STAGE;
  const heroHeight = stage.feet - stage.head;
  const j = o.j ?? 4;
  const drawnScale = o.drawnScale ?? t.drawnScale?.(o.style) ?? {};
  for (const key of Object.keys(drawnScale)) {
    const r = rows.find((x) => x.key === key);
    if (r === undefined || !isFigure(r) || r.parent !== null || r.pose === "idle") throw new Error(`DRAWN_SCALE names ${key}: it must be a character's pose other than the idle, with an image of its own`);
  }
  const allCuts = o.cuts ?? t.cuts?.(o.style) ?? {};
  for (const [key, c] of Object.entries(allCuts)) {
    const r = rows.find((x) => x.key === key);
    if (r === undefined || !t.background(r) || r.parent !== null) throw new Error(`STAGE_CUTS names ${key}: it must be a background with a picture of its own`);
    for (const [name, p] of [...Object.entries(c.occluders ?? {}), ...Object.entries(c.ways ?? {})]) {
      const fault = polygonFault(p);
      if (fault !== null) throw new Error(`STAGE_CUTS ${key} ${name}: ${fault}`);
    }
  }
  const matteDir = siblingOf(o.from, "matte");
  const warnings: string[] = [];
  const work = tempDir("yard-finals-");
  try {
    const inputs = rows.filter((r) => r.parent === null && finish(r) !== null && existsSync(join(o.from, `${r.file}.png`)));
    const measured = python<Measured>(
      "measure",
      inputs.map((r): MeasureJob => {
        const raw = join(o.from, `${r.file}.png`);
        if (!finish(r)!.matte) return { raw, alpha: false };
        return { raw, alpha: true, work: join(work, "matte", `${r.file}.png`), ...(matteDir === null ? {} : { matte: join(matteDir, `${r.file}.png`) }) };
      }),
      work,
      j,
    );
    const m = new Map(inputs.map((r, i) => [r.key, measured[i]!]));
    const ops: RenderOp[] = [];
    const opKind: string[] = [];
    const push = (r: FinalsRow, p: Placement): void => {
      ops.push({ ...p, src: m.get(r.key)!.src, out: join(o.out, r.file), alpha: finish(r)!.alpha });
      opKind.push(r.kind);
    };
    const figure = (r: FinalsRow): Figure | null => {
      const x = m.get(r.key)!;
      if (x.box === undefined || x.box === null || x.feet_x === undefined) {
        warnings.push(`${r.key}: nothing left after the matte; skipped`);
        return null;
      }
      if (x.cut !== undefined && x.cut.length > 0) warnings.push(`${r.key}: the figure touches its raw canvas's ${x.cut.join(" and ")} edge (cut by the generator?)`);
      // A fall in several pieces stands on its largest piece (finals.py stand): its feet there, its lowest row on the baseline.
      // The built route's feet, from the model, stand over both measures from the alpha.
      const feetX = isFigure(r) && heightOf(r.contentId)?.anchor === "body" && x.body_x !== undefined ? x.body_x : (o.feet?.[r.key] ?? x.stand_x ?? x.feet_x);
      const hangs = o.hangs?.[r.key];
      const lift = hangs !== undefined ? { lift: -hangs } : x.lift === undefined ? {} : { lift: x.lift };
      const d = drawnScale[r.key];
      if (d === undefined) return { box: x.box, feetX, ...lift };
      const sha = createHash("sha256").update(readFileSync(join(o.from, `${r.file}.png`))).digest("hex");
      if (!sha.startsWith(d.raw)) {
        warnings.push(`${r.key}: DRAWN_SCALE's ratio ${d.ratio} was measured on raw ${d.raw}, not this ${sha.slice(0, 12)}; left at the idle's scale, measure it again (finals.py drawn)`);
        return { box: x.box, feetX, ...lift };
      }
      return { box: x.box, feetX, drawn: d.ratio, ...lift };
    };

    const characters: Record<string, CharacterEntry> = {};
    const byChar = new Map<string, FinalsRow[]>();
    for (const r of inputs) if (isFigure(r)) byChar.set(r.contentId, [...(byChar.get(r.contentId) ?? []), r]);
    const aliases = t.aliases ?? {};
    for (const [id, list] of byChar) {
      const h = heightOf(id);
      if (h === undefined) throw new Error(`no height for ${id} in the game's art table: write one from the story`);
      const figures = new Map<string, Figure>();
      for (const r of list) {
        const f = figure(r);
        if (f !== null) figures.set(r.pose ?? "idle", f);
      }
      if (!figures.has("idle")) {
        warnings.push(`${id}: no idle pose, so no scale; its ${list.length} poses are left out`);
        continue;
      }
      const idlePx = h.share * heroHeight * SPRITE_PX_PER_UNIT;
      const lay = layoutCharacter(idlePx, figures, o.room?.(id, idlePx));
      // An enemy painted under this figure's id (the table's aliases) gets the same files under its own name.
      const enemies = Object.keys(aliases).filter((e) => aliases[e] === id);
      for (const r of list) {
        const pose = r.pose ?? "idle";
        const p = lay.poses.get(pose);
        if (p === undefined) continue;
        push(r, p);
        for (const e of enemies) push({ ...r, file: `char.${e}.${pose}` }, p);
      }
      // One who hangs over the floor is as tall as his head stands over it: what is laid over his head goes by that.
      const height = (figures.get("idle")!.lift ?? 0) < 0 ? (lay.baseline - lay.poses.get("idle")!.at[1]) / SPRITE_PX_PER_UNIT : h.share * heroHeight;
      const lifted = Object.entries(t.lifts?.(id) ?? {}).filter(([pose]) => lay.poses.has(pose));
      characters[id] = { height: round4(height), canvas: lay.canvas, baseline: lay.baseline, anchor: lay.anchor, facing: list[0]!.facing, poses: [...lay.poses.keys()], ...(lifted.length === 0 ? {} : { lifts: Object.fromEntries(lifted) }) };
      for (const e of enemies) characters[e] = characters[id];
    }
    // A character that wears another's art (the first game's Debtor on the Mugger) gets that one's entry.
    for (const r of rows) {
      if (!isFigure(r) || r.parent === null || characters[r.contentId] !== undefined) continue;
      const from = rows.find((x) => x.key === r.parent)?.contentId;
      const entry = from === undefined ? undefined : characters[from];
      if (from !== undefined && entry !== undefined) characters[r.contentId] = { ...entry, shows: from };
    }

    const people: Record<string, PersonEntry> = {};
    for (const r of inputs) {
      if (finish(r)!.as.kind !== "person") continue;
      const p = o.heights?.[r.contentId] ?? t.person(r.contentId);
      if (p === undefined) throw new Error(`no bystander ${r.contentId} in the game's art table`);
      const f = figure(r);
      if (f === null) continue;
      const lay = layoutCharacter(p.share * heroHeight * SPRITE_PX_PER_UNIT, new Map([["idle", f]]));
      push(r, lay.poses.get("idle")!);
      people[r.contentId] = { height: round4(p.share * heroHeight), canvas: lay.canvas, baseline: lay.baseline, anchor: lay.anchor, facing: r.facing };
    }

    for (const r of inputs) {
      const as = finish(r)!.as;
      const x = m.get(r.key)!;
      switch (as.kind) {
        case "figure":
        case "person":
          break;
        case "square": {
          const f = figure(r);
          if (f !== null) push(r, layoutSquare(f.box, as.side));
          break;
        }
        case "crop": {
          const f = figure(r);
          if (f !== null) push(r, layoutCrop(f.box, as.max));
          break;
        }
        case "whole":
          push(r, { box: null, size: x.size, canvas: x.size, at: [0, 0] });
          break;
        case "fit":
          push(r, layoutFit(x.size, as.size));
          break;
        case "flat": {
          const cat = as.size;
          if (as.shape && Math.abs(x.size[0] / x.size[1] - cat[0] / cat[1]) > 0.01 * (cat[0] / cat[1])) warnings.push(`${r.key}: ${x.size[0]}x${x.size[1]}, not the catalog's ${cat[0]}x${cat[1]} shape; kept whole at ${cat[0]} wide`);
          push(r, layoutFlat(x.size, cat));
          break;
        }
      }
    }

    mkdirSync(o.out, { recursive: true });
    const rendered = python<Rendered>("render", ops, work, j);
    const written = rendered.map((x, i) => ({ ...x, kind: opKind[i]! }));
    const keep = new Set(written.map((w) => w.file));
    const finalName = new Set(rows.filter(listed).flatMap((r) => [`${r.file}.webp`, `${r.file}.png`]));
    // A final with no raw image now is removed when its raw was set aside (redo.py reject: rejected/<style>/<file>.a<N>.png);
    // one that never had a raw here was painted and delivered as a final by another hand, and is kept.
    const rejected = siblingOf(o.from, "rejected");
    const setAside = new Set(rejected !== null && existsSync(rejected) ? readdirSync(rejected).flatMap((f) => /^(.+)\.a\d+\.png$/.exec(f)?.[1] ?? []) : []);
    const stale = readdirSync(o.out).filter((f) => finalName.has(f) && !keep.has(f));
    const removed = stale.filter((f) => setAside.has(f.replace(/\.(webp|png)$/, "")));
    const kept = stale.filter((f) => !removed.includes(f));
    for (const f of removed) rmSync(join(o.out, f));

    // A plate's cuts stand only on the picture they were measured on.
    const cuts: Record<string, StageCut> = {};
    for (const [key, c] of Object.entries(allCuts)) {
      const r = rows.find((x) => x.key === key)!;
      const raw = join(o.from, `${r.file}.png`);
      if (!existsSync(raw)) continue;
      const sha = createHash("sha256").update(readFileSync(raw)).digest("hex");
      if (sha.startsWith(c.raw)) cuts[key] = c;
      else warnings.push(`${key}: STAGE_CUTS were measured on raw ${c.raw}, not this ${sha.slice(0, 12)}; left out of the manifest, measure them again`);
    }
    const hub = t.hub?.(o.from, o.style, warnings) ?? {};
    const manifest: Manifest = {
      style: o.style,
      stage: { unit: "the background's height", head: stage.head, feet: stage.feet, detectiveX: stage.detectiveX, enemyX: stage.enemyX, spritePxPerUnit: SPRITE_PX_PER_UNIT },
      characters: sortKeys(characters),
      people: sortKeys(people),
      backgrounds: backgroundsOf(rows, scenes, readOverride(join(o.out, RAINING_OVERRIDE)), cuts, t.background),
      casts: t.casts?.(characters) ?? {},
      ...(Object.keys(hub).length === 0 ? {} : { hub }),
    };
    writeFileSync(join(o.out, MANIFEST), `${JSON.stringify(manifest, null, 1)}\n`);
    const have = new Set(written.map((w) => w.file.replace(/\.(webp|png)$/, "")));
    const missing = rows.filter((r) => r.parent === null && listed(r) && !have.has(r.file));
    const mattes = { existing: measured.filter((x) => x.matte === "existing").length, made: measured.filter((x) => x.matte === "made").length };
    return { written, removed, kept, warnings, mattes, manifest, missing };
  } finally {
    removeDir(work);
  }
}

const round4 = (x: number): number => Math.round(x * 1e4) / 1e4;
const sortKeys = <T>(o: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

// ---------------------------------------------------------------------------
// A data table's game: its finals table from its content, its art data and its pose plan.

/** What a data table may add for its finals (`GameArt.finals`): its stage, and per style its drawn scales and cuts. */
export type FinalsData = {
  readonly stage?: StageGeometry;
  readonly drawnScale?: Readonly<Record<string, Readonly<Record<string, DrawnScale>>>>;
  readonly cuts?: Readonly<Record<string, Readonly<Record<string, StageCut>>>>;
};

const facingIn = (words: string | undefined): Facing | null => {
  const m = /facing screen-(left|right)/.exec(words ?? "");
  return m === null ? null : (m[1] as Facing);
};

/**
 * How a data table finishes a picture by its kind: a figure, a bystander, a bust and a relic are cut-outs; a card, a
 * place and a panel whole at the catalog's size; any other kind is not made. The built route finishes the pictures it
 * renders beyond the catalog's rows the same way (built/build.ts).
 */
export function finishOfKind(kind: string): Finish | null {
  const CUT_OUT = { matte: true, alpha: true } as const;
  const FLAT = { matte: false, alpha: false } as const;
  switch (kind) {
    case "char":
      return { ...CUT_OUT, as: { kind: "figure" } };
    case "person":
      return { ...CUT_OUT, as: { kind: "person" } };
    case "bust":
      return { ...CUT_OUT, as: { kind: "square", side: SQUARE_SIDE.bust } };
    case "relic":
      return { ...CUT_OUT, as: { kind: "square", side: SQUARE_SIDE.relic } };
    case "logo":
      return { ...CUT_OUT, as: { kind: "crop", max: OVERLAY_MAX_HEIGHT } };
    case "card":
      return { ...FLAT, as: { kind: "flat", size: SIZE.card, shape: true } };
    case "place":
    case "panel":
      return { ...FLAT, as: { kind: "flat", size: SIZE.plate, shape: true } };
    default:
      return null;
  }
}

/**
 * The finals table of a game whose art tables are data (catalog.ts `GameArt`), or the content alone: every picture its
 * catalog plans but the model sheets (they are painted from, never shown), finished by kind. A figure stands at its
 * `height` share of the hero's idle (1 when not given), facing as its data says (an enemy screen-left, the hero
 * screen-right); a person's figure at its `height`, facing as its pose's words say; a bust and a relic on squares; a
 * card, place and panel whole at the catalog's size; each place's weather from its scene.
 */
export function tableFromArt(l: Loaded, art: GameArt): FinalsTable {
  const ctx = contextFor(l, { style: "", recipe: COUNTING_RECIPE, paths: { jobsDir: "", rawDir: "", finalDir: "", lockedDir: "" } });
  const tables = l.tables(ctx);
  const cast = art.cast ?? {};
  const people = art.people ?? {};
  const places = art.places ?? {};
  const fin: FinalsData = art.finals ?? {};
  const rowOf = (p: Picture | Skip): FinalsRow | null => {
    const parts = p.key.split("/");
    const parent = isSkip(p) && p.parentFile != null ? p.parentFile.replaceAll(".", "/") : null;
    const base = { key: p.key, kind: p.kind, file: p.file, parent };
    switch (p.kind) {
      case "char": {
        const id = parts[1]!;
        const d = cast[id];
        return { ...base, contentId: id, pose: parts.slice(2).join("/") || "idle", facing: d?.facing ?? (d?.hero === true ? "right" : "left") };
      }
      case "person":
        return { ...base, contentId: parts[1]!, pose: null, facing: facingIn(people[parts[1]!]?.figure?.pose) ?? "right" };
      case "bust":
      case "card":
      case "relic":
      case "panel":
      case "logo":
        return { ...base, contentId: parts.slice(1).join("/"), pose: null, facing: "right" };
      case "place":
        return { ...base, contentId: parts.at(-1)!, pose: null, facing: "right" };
      default:
        return null;
    }
  };
  const rows = tables.pictures.flatMap((p) => {
    const r = rowOf(p);
    return r === null ? [] : [r];
  });
  return {
    styles: null,
    rows: () => rows,
    finish: (r) => finishOfKind(r.kind),
    background: (r) => r.kind === "place",
    height: (id) => {
      const d = cast[id];
      if (d === undefined) return undefined;
      return { share: d.height ?? 1, why: d.height === undefined ? "the art tables give no height: a standing figure, the hero's" : "the art tables' height", ...(d.anchor === undefined ? {} : { anchor: d.anchor }) };
    },
    lifts: (id) => cast[id]?.lifts,
    person: (id) => (people[id] === undefined ? undefined : { share: people[id]!.figure?.height ?? 1 }),
    scenes: Object.fromEntries(Object.entries(places).map(([k, p]) => [k, p.raining === undefined ? {} : { raining: p.raining }])),
    drawnScale: (style) => fin.drawnScale?.[style] ?? {},
    cuts: (style) => fin.cuts?.[style] ?? {},
    ...(fin.stage === undefined ? {} : { stage: fin.stage }),
  };
}

/**
 * A game's finals table, through its manifest: `yard/games/<id>/art/finals.ts`'s `finals` where it has one, else the
 * table of its data (`tableFromArt`) or of its content alone. A game whose tables are code (`artTables`) and that has
 * no finals table is refused, naming the file to write.
 */
export async function loadFinalsTable(m: GameManifest): Promise<{ readonly table: FinalsTable; readonly source: string }> {
  const shown = `yard/games/${m.id}/art/finals.ts`;
  const file = join(artFolder(m), "finals.ts");
  if (existsSync(file)) {
    const mod = (await import(pathToFileURL(file).href)) as { readonly finals?: FinalsTable };
    if (mod.finals === undefined) throw new ManifestError(`${shown} exports no \`finals\` (a FinalsTable, tools/art/finals.ts)`);
    return { table: mod.finals, source: shown };
  }
  const l = await loadGame(m);
  const tablesFile = join(artFolder(m), "tables.ts");
  if (existsSync(tablesFile)) {
    const t = (await import(pathToFileURL(tablesFile).href)) as { readonly art?: GameArt };
    if (t.art === undefined) throw new ManifestError(`${m.id}'s art tables are code (artTables), so its finals table is its own: write ${shown}, exporting \`finals\``);
    return { table: tableFromArt(l, t.art), source: `yard/games/${m.id}/art/tables.ts (art)` };
  }
  return { table: tableFromArt(l, { world: "", game: "" }), source: `the content alone (yard/games/${m.id}/art/tables.ts does not exist)` };
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const args = withoutGame(argv);
  const flag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args[i + 1];
  };
  const valued = new Set(["--from", "--out", "-j"]);
  const positional = args.filter((a, i) => !a.startsWith("-") && !valued.has(args[i - 1] ?? ""));
  const { table, source } = await loadFinalsTable(m);
  const style = positional[0] ?? m.art?.style;
  if (style === undefined || (table.styles !== null && !table.styles.includes(style))) {
    console.error(`usage: pnpm art:finals [--game <id>] <${table.styles?.join("|") ?? "style"}> [--from <raw dir>] [--out <dir>] [-j N]${style === undefined ? `; ${m.id}'s manifest names no art.style` : ""}`);
    return 2;
  }
  // The art run's folders, unless both are given (a game with no art run yet can still be run on folders).
  const given = { from: flag("--from"), out: flag("--out") };
  const paths = given.from !== undefined && given.out !== undefined ? null : artPaths(m, style);
  const from = resolve(given.from ?? paths!.rawDir);
  const out = resolve(given.out ?? paths!.finalDir);
  if (!existsSync(from) || !statSync(from).isDirectory()) {
    console.error(`no raw folder at ${from}`);
    return 2;
  }
  const t = Date.now();
  const rep = makeFinals({ table, style, from, out, j: Number(flag("-j") ?? 4) });
  const kb = (n: number): string => `${(n / 1024).toFixed(0)} KB`;
  const byKind = new Map<string, { n: number; bytes: number; webp: number }>();
  for (const w of rep.written) {
    const k = byKind.get(w.kind) ?? { n: 0, bytes: 0, webp: 0 };
    byKind.set(w.kind, { n: k.n + 1, bytes: k.bytes + w.bytes, webp: k.webp + (w.file.endsWith(".webp") ? 1 : 0) });
  }
  console.log(`${m.id}, style ${style}: ${rep.written.length} finals from ${from} to ${out} in ${((Date.now() - t) / 1000).toFixed(0)} s (table: ${source}; mattes: ${rep.mattes.existing} from the matte folder, ${rep.mattes.made} made now)`);
  for (const [kind, k] of byKind) console.log(`  ${kind.padEnd(11)} ${String(k.n).padStart(3)} files, ${kb(k.bytes).padStart(8)}, ${kb(k.bytes / k.n)} each, ${k.n - k.webp} PNG`);
  for (const [id, c] of Object.entries(rep.manifest.characters)) console.log(`  ${id.padEnd(15)} height ${c.height.toFixed(3)}  canvas ${c.canvas.join("x")}  baseline ${c.baseline}  anchor ${c.anchor}${c.shows === undefined ? "" : `  (shows ${c.shows})`}`);
  for (const [enemy, names] of Object.entries(rep.manifest.casts)) console.log(`  casts ${enemy}: ${Object.entries(names).map(([n, ids]) => `${n} -> ${ids.join(", ")}`).join("; ")}`);
  for (const [id, c] of Object.entries(rep.manifest.people)) console.log(`  person ${id.padEnd(8)} height ${c.height.toFixed(3)}  canvas ${c.canvas.join("x")}  baseline ${c.baseline}  anchor ${c.anchor}  faces ${c.facing}`);
  const rain = Object.entries(rep.manifest.backgrounds).filter(([, b]) => b.raining).map(([k]) => k);
  console.log(`  raining: ${rain.length === 0 ? "none" : rain.join(", ")}${existsSync(join(out, RAINING_OVERRIDE)) ? ` (with ${RAINING_OVERRIDE})` : ""}`);
  const cut = Object.entries(rep.manifest.backgrounds).filter(([, b]) => b.occluders !== undefined || b.ways !== undefined);
  console.log(`  stage cuts: ${cut.length === 0 ? "none" : cut.map(([k, b]) => `${k} (${b.occluders?.length ?? 0} occluders${b.ways === undefined ? "" : `, ways ${Object.keys(b.ways).join(" ")}`})`).join("; ")}`);
  if (rep.removed.length > 0) console.log(`  removed (its raw image set aside): ${rep.removed.join(", ")}`);
  if (rep.kept.length > 0) console.log(`  kept, delivered as finals with no raw image here: ${rep.kept.length} (${rep.kept.slice(0, 8).join(", ")}${rep.kept.length > 8 ? ", ..." : ""})`);
  for (const w of rep.warnings) console.log(`  warning: ${w}`);
  const act1 = rep.missing.filter(table.act1 ?? (() => true));
  const group = new Map<string, string[]>();
  for (const r of act1) group.set(r.kind, [...(group.get(r.kind) ?? []), r.file.slice(r.file.indexOf(".") + 1)]);
  console.log(`  ${table.act1 === undefined ? "no final yet" : "Act 1 has no final"} for ${act1.length} images:`);
  for (const [kind, files] of group) console.log(`    ${kind} (${files.length}): ${files.join(", ")}`);
  console.log(`wrote ${join(out, MANIFEST)}`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).then(
    (code) => (process.exitCode = code),
    (e: unknown) => {
      if (e instanceof ManifestError) {
        console.error(e.message);
        process.exitCode = 2;
      } else throw e;
    },
  );
