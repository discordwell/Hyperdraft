// `pnpm art:finals <style> [--from DIR] [--out DIR] [-j N]`: turns a style's raw
// images into the finals the client loads by file name, and writes
// manifest.json beside them. It generates nothing.
//
//   pnpm art:finals B                     raw/B -> final/B (or YARD_ART_OUT)
//   pnpm art:finals B --from DIR --out DIR
//
// Every image named for an art row (rows.ts: the client's catalog,
// packages/client/src/shared/assets/catalog.ts, and what the art paints ahead
// of it) that is made rather than derived becomes `<out>/<file>.webp`, or
// `.png` for a sprite whose alpha WebP would change, under the flat name
// scripts/sync-art.ts copies. A sprite, bust or relic is matted first
// (PROBE.md recipe 3), from the matte beside raw/ (matte/<style>/) when it is
// no older than the raw image. Then, by kind:
//
// - A character's poses (PROBE.md recipe 7): each cropped to its alpha box,
//   all scaled by one constant taken from the idle pose so the idle stands at
//   its height in HEIGHTS (a pose the generator drew at another scale is
//   divided by its DRAWN_SCALE ratio), and padded to one canvas per character with the
//   feet on one baseline and the middle of the feet on one anchor in every
//   pose, so swapping poses does not move the figure. No image is mirrored:
//   every pose is painted facing the way it is shown.
// - A bystander (people.ts): its one figure cropped to its alpha box, scaled
//   to its height in PEOPLE, and padded to its own canvas with the feet on a
//   baseline and the middle of the feet on an anchor, as a character's idle is.
// - A bust, relic or off-duty tile (Study's, rows.ts DUTY_TILES): cropped to its alpha box and centred on a square.
// - A card, plate or panel: the catalog's width at the picture's own aspect,
//   with no crop, so nothing it shows is lost.
//
// manifest.json gives each character's and each bystander's height in stage
// units (a unit is the background's height), its canvas, baseline, anchor and
// facing, and each background
// key's `raining` (scenes.ts; a `raining.override.json` in the out folder, a
// map of background key to boolean, overrides it for test stand-ins) and its
// stage cuts, `occluders` and `ways` (cuts.ts), where the raw picture is the one
// they were measured on, and `casts`: for an enemy content casts as people (the Debtor, debtors.ts), each cast name
// to the figures painted for it, in the order the screen takes them. The out
// folder converges on the raw folder: a catalog-named final with no raw image
// is removed. The pixel work is finals.py (Pillow); every number is decided here.
// To look at the result: `python3 tools/art/finals.py sheet <out> --to x.png`
// stands each character's poses on one background from the manifest.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "../../packages/content-noir/src/index.ts";
import type { Facing } from "../../packages/client/src/shared/assets/catalog.ts";
import { buildCatalog } from "../../packages/client/src/shared/assets/catalog.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { artPaths } from "./catalog.ts";
import { SIZE } from "./jobs.ts";
// The finals are still the first game's (M2, 2026-12-07, moved its tables to its own folder and left this tool on them).
import type { StyleId } from "../../games/four-dollars/art/packets.ts";
import { STYLES } from "../../games/four-dollars/art/packets.ts";
import { ACT_FIGURES } from "../../games/four-dollars/art/acts.ts";
import { DEBTOR_FIGURES, debtorCasts } from "../../games/four-dollars/art/debtors.ts";
import { ENEMY_NAMES, OWN_SKINS } from "../../games/four-dollars/art/skins.ts";
import { PEOPLE } from "../../games/four-dollars/art/people.ts";
import type { ArtKind, ArtRow } from "../../games/four-dollars/art/rows.ts";
import { artRows } from "../../games/four-dollars/art/rows.ts";
import type { Scene } from "../../games/four-dollars/art/scenes.ts";
import { PLATE_SCENES } from "../../games/four-dollars/art/scenes.ts";
import type { Polygon, StageCut } from "./cuts.ts";
import { STAGE_CUTS } from "./cuts.ts";
import { HUB, OFFICE_SIZE } from "../../games/four-dollars/art/hub.ts";
import type { HubSpots } from "../../games/four-dollars/art/hubspots.ts";
import { HUB_SPOTS, readDesign } from "../../games/four-dollars/art/hubspots.ts";

export type Box = readonly [left: number, top: number, right: number, bottom: number];
export type Size = readonly [width: number, height: number];
type Point = readonly [x: number, y: number];

/**
 * The whole-picture stage, as shares of the background's height and width.
 * The maintainer's ruling, 2026-12-03: "a background is shown whole, behind the
 * whole encounter screen, with the characters' heads at about 40% of its height
 * and their feet at about 82%"; review.py stands the detective at x 0.17 and
 * the enemies at 0.62, 0.77 and 0.92.
 */
export const STAGE = { head: 0.4, feet: 0.82, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92] } as const;

/** The detective's idle height in stage units (a unit is the background's height). */
export const DETECTIVE_HEIGHT = STAGE.feet - STAGE.head;

/**
 * A sprite's pixels per stage unit: twice a plate's 941 rows, so a figure stays
 * sharp on a 2x screen when its background fills the screen's height. The
 * detective's idle comes out 790 px tall.
 */
export const SPRITE_PX_PER_UNIT = 2 * SIZE.plate[1];

/** Clear pixels round every sprite canvas, so a texture's edge never touches the figure. */
export const PAD = 4;

/** Clear share of a bust's or relic's square on each side. */
export const SQUARE_MARGIN = 0.03;

/** The square a bust (the catalog's square), an off-duty tile (shown as a bust is) and a relic (shown at 64 px at most) are centred on. */
export const SQUARE_SIDE: Readonly<Record<"bust" | "duty" | "relic", number>> = { bust: SIZE.square[0], duty: SIZE.square[0], relic: 512 };

/**
 * Each character's idle figure height (its alpha box, props included) as a
 * share of the detective's idle, from the story (02-story.md §2, §10). The
 * maintainer's ruling, 2026-12-03: "An enemy stands as tall as the detective
 * unless the story makes it small (a rat) or big." A box that is not a standing
 * body is said so, and its share keeps the head the size of a standing adult's
 * (checked by eye on the style B poses, notes/art-finals.notes.md).
 */
export const HEIGHTS: Readonly<Record<string, { readonly share: number; readonly why: string; readonly anchor?: "body" }>> = {
  augie: { share: 1, why: "§2: tall and badly stooped; the unit every other share is of" },
  // Top-up 2 (the screen's ask 3, 2026-12-04): at 0.4 the rat stood hip-high to the detective; the task after screen look 1: "a big rat is knee-high at most".
  sewer_rat: { share: 0.25, anchor: "body", why: "§10: a fat wet rat, low and wide: knee-high at most (screen look 1); anchored at its body's middle, not under its hind feet, so the plate and the aim's ring stand under the whole rat" },
  pickpocket: { share: 1, why: "§10: a wiry young man, an ordinary adult" },
  mugger: { share: 1, why: "§10: hunched, lead pipe raised high; the box includes the raised pipe, so the hunched head stands lower" },
  goon: { share: 1, why: "§10: upright wide stance, an ordinary adult" },
  nightbird: { share: 1, why: "§10: fox stole, cloche, cigarette held high; an ordinary adult" },
  mack: { share: 1, why: "§10: pinstripes, one shoulder forward; an ordinary adult" },
  jungle_buzzard: { share: 0.75, why: "§10: crouched; the box is a crouch, and at the detective's full height his head came out half again the detective's" },
  yard_bull: { share: 1, why: "§10: long slicker, lantern and club; an ordinary adult" },
  ragpicker: { share: 1, why: "§10: stooped under a bulging sack, hooked pole; the box includes the sack and the hook above his head" },
  butler: { share: 1.05, why: "§10: tall" },
  debtor: { share: 1, why: "§10: another Act 1 sprite, the Mugger's until a lead names him" },
  runner: { share: 1, why: "encounter v2 §4, §6.6: the Ragman's runner, a Pickpocket's build, drawn on the Pickpocket's sprite" },
  big_sal: { share: 1.2, why: "§10: huge" },
  peacoat: { share: 1.5, why: "§10: a laughing sailor half again Augie's height" },
  professor: { share: 1, why: "§10: frail, in a mortarboard; frail is not small" },
  ragman: { share: 1, why: "§10: a coat of fifty coats, wider than tall: wide, not tall; the box includes the hook above his head" },
  chorister: { share: 1, why: "§10: white surplice, hymnal high; an ordinary adult" },
  // Top-up 3 (2026-12-05): the Debtors as people, each at its own size (debtors.ts).
  ...Object.fromEntries(Object.entries(DEBTOR_FIGURES).map(([id, d]) => [id, { share: d.share, why: d.why }])),
  // Acts 2 and 3 (art-acts, 2026-12-05): each enemy at its own size (acts.ts).
  ...Object.fromEntries(Object.entries(ACT_FIGURES).map(([id, f]) => [id, { share: f.share, why: f.why, ...(f.anchor === undefined ? {} : { anchor: f.anchor }) }])),
  // Top-up 4 (2026-12-07): an enemy painted a figure of its own (skins.ts), at its own size, over the share of the sprite it wore.
  ...Object.fromEntries(Object.entries(OWN_SKINS).map(([id, f]) => [id, { share: f.share, why: f.why, ...(f.anchor === undefined ? {} : { anchor: f.anchor }) }])),
};

/**
 * A pose the generator drew at another scale than its character's idle, per style: `ratio` is the pose's drawn
 * scale over the idle's, for the raw image whose sha256 starts with `raw`. PROBE.md recipe 7's one constant from
 * the idle holds only while every pose is drawn at the idle's scale; for these the finals divide the pose's scale
 * by `ratio`, so the figure keeps its size when the pose changes. Measured with `finals.py drawn` on finals made
 * without the entry (a similarity fit of matched features, pose against idle) and checked by eye; listed only
 * where the jump is 15% or more, since smaller ones sit within a lunge's foreshortening. An entry whose raw image
 * has changed is not applied, and the run warns to measure again.
 */
export type DrawnScale = { readonly ratio: number; readonly raw: string; readonly why: string };

export const DRAWN_SCALE: Readonly<Record<string, Readonly<Record<string, DrawnScale>>>> = {
  B: {
    "char/augie/lens": { ratio: 1.34, raw: "cc11f6302054", why: "the crouch is drawn a third larger than the idle: hat brim 195 px against 145, hat to chin 175 against 130; fit 1.342 on 24 matches" },
    "char/ragpicker/attack": { ratio: 0.79, raw: "bafed40f88ad", why: "the lunge is drawn a fifth smaller: cap and face 90 px against 115, the sack narrower; fit 0.784 on 41 matches" },
    "char/jungle_buzzard/attack": { ratio: 0.78, raw: "e69c083dede9", why: "the lunge is drawn a fifth smaller: hair to beard 150 px against 190, bandaged feet 85 against 105; fit 0.779 on 34 matches" },
    // Top-up (2026-12-03): measured on finals made without this entry.
    "char/augie/force": { ratio: 0.8, raw: "30054efc5607", why: "the shoulder charge is drawn a fifth smaller: hat to chin 78 px against 95, hat brim 77 against 108; fit 0.800 on 18 matches, range 0.79 to 0.82" },
    // Art-acts (2026-12-05): measured on finals made without these entries; checked by eye on the pose rows (sheets/acts-art-B).
    "char/dunne/defeat": { ratio: 1.28, raw: "8eeb9e0cc777", why: "kneeling, he is drawn over a quarter larger than his idle: his head plainly bigger beside the standing poses; fit 1.282 on 42 matches, range 1.25 to 1.30" },
    "char/gus/hit": { ratio: 0.85, raw: "9050e1acec32", why: "the stagger is drawn smaller than the idle: his head and the hod plainly smaller beside the attack; fit 0.846 on 66 matches, range 0.82 to 0.85" },
    // Top-up 4's look redo (2026-12-07): measured on the finals made without this entry; head crops at canvas scale agree.
    "char/yard_bull/contact": { ratio: 0.81, raw: "94ce843ec3a0", why: "the club thrust out is drawn a fifth smaller than the idle: cap 85 px against 107, face 60 against 75; fit 0.814 on 29 matches, range 0.76 to 0.83" },
    // Top-up 5 (2026-12-07): measured on the finals made without this entry; head crops at canvas scale agree (looks/topup5/overlay/bouncer_heads.png).
    "char/bouncer/defeat": { ratio: 1.15, raw: "27b0e94e5f7c", why: "kneeling, he is drawn larger than his idle: bald head 145 px wide against 118, the bow tie plainly bigger; fit 1.150 on 22 matches, range 1.145 to 1.156" },
  },
};

/** The kinds that can have images of their own (an act's plate when the style painted one); scene rows have none. */
const MADE: ReadonlySet<ArtKind> = new Set(["char", "person", "bust", "duty", "relic", "card", "bgCase", "bgDistrict", "bgAct", "panel", "fx", "scene"]);
const ALPHA: ReadonlySet<ArtKind> = new Set(["char", "person", "bust", "duty", "relic", "fx", "scene"]);
/** An overlay (acts.ts OVERLAYS: `fx/mirror_door`, `scene/landlord`) is cropped to its alpha box and kept no taller than this. */
export const OVERLAY_MAX_HEIGHT = 1536;
const BACKGROUND: ReadonlySet<ArtKind> = new Set(["bgCase", "bgDistrict", "bgAct"]);
const FLAT_SIZE: Readonly<Partial<Record<ArtKind, Size>>> = { card: SIZE.card, bgCase: SIZE.plate, bgDistrict: SIZE.plate, bgAct: SIZE.plate, panel: SIZE.plate };

export const MANIFEST = "manifest.json";
/** Test stand-ins only: background key to raining, over the scenes' own field. */
export const RAINING_OVERRIDE = "raining.override.json";

// ---------------------------------------------------------------------------
// Geometry, in pixels. finals.py crops a source to `box`, resizes it to `size`
// and pastes it at `at` on a clear canvas of `canvas`.

/**
 * Where a figure sits in its matted source: the alpha box and the middle of its feet (for a character anchored at
 * its body, HEIGHTS `anchor`, the middle of all its alpha), and for a pose drawn at another scale than the idle,
 * that scale over the idle's (DRAWN_SCALE; 1 when absent).
 */
export type Figure = { readonly box: Box; readonly feetX: number; readonly drawn?: number };

export type Placement = { readonly box: Box | null; readonly size: Size; readonly canvas: Size; readonly at: Point };

export type CharacterLayout = {
  /** Source pixels to canvas pixels: the idle's, and every pose's but one drawn at another scale (Figure.drawn). */
  readonly scale: number;
  readonly canvas: Size;
  /** The canvas row the feet stand on: every pose's lowest figure row ends here. */
  readonly baseline: number;
  /** The canvas column under the middle of the feet in every pose. */
  readonly anchor: number;
  readonly poses: ReadonlyMap<string, Placement>;
};

/** One character's poses on one canvas, scaled so the idle figure is `idlePx` tall. */
export function layoutCharacter(idlePx: number, poses: ReadonlyMap<string, Figure>): CharacterLayout {
  const idle = poses.get("idle");
  if (idle === undefined) throw new Error("no idle pose to take the scale from");
  if ((idle.drawn ?? 1) !== 1) throw new Error("the idle sets the scale; it cannot be drawn at another");
  const scale = idlePx / (idle.box[3] - idle.box[1]);
  const placed = [...poses].map(([pose, f]) => {
    const s = scale / (f.drawn ?? 1);
    const w = Math.max(1, Math.round((f.box[2] - f.box[0]) * s));
    const h = Math.max(1, Math.round((f.box[3] - f.box[1]) * s));
    const feet = Math.min(w, Math.max(0, Math.round((f.feetX - f.box[0]) * s)));
    return { pose, box: f.box, w, h, feet };
  });
  const anchor = PAD + Math.max(...placed.map((p) => p.feet));
  const baseline = PAD + Math.max(...placed.map((p) => p.h));
  const canvas: Size = [anchor + Math.max(...placed.map((p) => p.w - p.feet)) + PAD, baseline + PAD];
  return {
    scale,
    canvas,
    baseline,
    anchor,
    poses: new Map(placed.map((p) => [p.pose, { box: p.box, size: [p.w, p.h], canvas, at: [anchor - p.feet, baseline - p.h] }])),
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
  /** For a character that wears another's art (the Debtor), whose. */
  readonly shows?: string;
};

/** A bystander's entry: one figure, so one file (`person.<id>`), on its own canvas. */
export type PersonEntry = {
  /** The figure's height in stage units at the detective's scale; the client shows a bystander at about 85% of it. */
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
  /** The bystanders (people.ts) that have a final. */
  readonly people: Readonly<Record<string, PersonEntry>>;
  readonly backgrounds: Readonly<Record<string, BackgroundEntry>>;
  /**
   * For an enemy content casts as people (the Debtor: content boss.ts DEBTOR_FACES), each cast name to the
   * `characters` painted for it, in the order the screen takes them: a Debtor showing a name is drawn as the first of
   * its figures no other standing Debtor is drawn as. Only figures with an idle final are listed.
   */
  readonly casts: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
  /**
   * The screens between cases (hub.ts, hubspots.ts): for each hub picture whose hotspots were measured on the raw
   * image in place, its hotspots as the hub design names them (polygons of [x, y] shares of the picture), and the
   * keys drawn with it. Absent while none is measured.
   */
  readonly hub?: Readonly<Record<string, unknown>>;
};

/**
 * Every background key's `raining`: the override's, then for a key that shows
 * another's picture (a case staged on its district) the picture's, then its
 * scene's field, else false; and the stage cuts (cuts.ts) of the picture it shows.
 */
export function backgroundsOf(
  rows: readonly ArtRow[],
  scenes: Readonly<Record<string, Scene>>,
  override: Readonly<Record<string, boolean>> = {},
  cuts: Readonly<Record<string, StageCut>> = {},
): Record<string, BackgroundEntry> {
  const bg = rows.filter((r) => BACKGROUND.has(r.kind));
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
type Measured = { readonly src: string; readonly size: Size; readonly box?: Box | null; readonly feet_x?: number; readonly body_x?: number; readonly matte?: "existing" | "made"; readonly cut?: readonly string[] };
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

/** The matte folder beside a raw folder: .../raw/<style> -> .../matte/<style>, or none. */
function matteDirOf(rawDir: string): string | null {
  const parts = resolve(rawDir).split("/");
  const i = parts.lastIndexOf("raw");
  if (i < 0) return null;
  parts[i] = "matte";
  return parts.join("/");
}

export type Report = {
  readonly written: readonly (Rendered & { readonly kind: ArtKind })[];
  readonly removed: readonly string[];
  readonly warnings: readonly string[];
  /** Where the sprites', busts' and relics' mattes came from: matte/<style>/, or made now. */
  readonly mattes: { readonly existing: number; readonly made: number };
  readonly manifest: Manifest;
  readonly missing: readonly ArtRow[];
};

/** Runs the whole step: measure, lay out, render, write the manifest. */
export function makeFinals(o: {
  readonly style: string;
  readonly from: string;
  readonly out: string;
  readonly j?: number;
  readonly scenes?: Readonly<Record<string, Scene>>;
  /** Poses drawn at another scale than their idle; the style's DRAWN_SCALE when absent. */
  readonly drawnScale?: Readonly<Record<string, DrawnScale>>;
  /** The plates' stage cuts; the style's STAGE_CUTS when absent. */
  readonly cuts?: Readonly<Record<string, StageCut>>;
}): Report {
  const scenes = o.scenes ?? PLATE_SCENES;
  const rows = artRows(buildCatalog(noir.content), (r) => existsSync(join(o.from, `${r.file}.png`)));
  const j = o.j ?? 4;
  const drawnScale = o.drawnScale ?? DRAWN_SCALE[o.style] ?? {};
  for (const key of Object.keys(drawnScale)) {
    const r = rows.find((x) => x.key === key);
    if (r === undefined || r.kind !== "char" || r.parent !== null || r.pose === "idle") throw new Error(`DRAWN_SCALE names ${key}: it must be a character's pose other than the idle, with an image of its own`);
  }
  const allCuts = o.cuts ?? STAGE_CUTS[o.style] ?? {};
  for (const [key, c] of Object.entries(allCuts)) {
    const r = rows.find((x) => x.key === key);
    if (r === undefined || !BACKGROUND.has(r.kind) || r.parent !== null) throw new Error(`STAGE_CUTS names ${key}: it must be a background with a picture of its own`);
    for (const [name, p] of [...Object.entries(c.occluders ?? {}), ...Object.entries(c.ways ?? {})]) {
      const fault = polygonFault(p);
      if (fault !== null) throw new Error(`STAGE_CUTS ${key} ${name}: ${fault}`);
    }
  }
  const matteDir = matteDirOf(o.from);
  const warnings: string[] = [];
  const work = mkdtempSync(join(tmpdir(), "yard-finals-"));
  try {
    const inputs = rows.filter((r) => r.parent === null && (MADE.has(r.kind) || HUB[r.key] !== undefined) && existsSync(join(o.from, `${r.file}.png`)));
    const measured = python<Measured>(
      "measure",
      inputs.map((r): MeasureJob => {
        const raw = join(o.from, `${r.file}.png`);
        // A hub picture is matted only when it is a cut-out (`crop`); a `whole` one keeps the alpha hub.py made.
        const hub = HUB[r.key];
        if (hub !== undefined && hub.final.kind !== "crop") return { raw, alpha: false };
        if (hub === undefined && !ALPHA.has(r.kind)) return { raw, alpha: false };
        return { raw, alpha: true, work: join(work, "matte", `${r.file}.png`), ...(matteDir === null ? {} : { matte: join(matteDir, `${r.file}.png`) }) };
      }),
      work,
      j,
    );
    const m = new Map(inputs.map((r, i) => [r.key, measured[i]!]));
    const ops: RenderOp[] = [];
    const opKind: ArtKind[] = [];
    const push = (r: ArtRow, p: Placement): void => {
      const hub = HUB[r.key];
      ops.push({ ...p, src: m.get(r.key)!.src, out: join(o.out, r.file), alpha: hub === undefined ? ALPHA.has(r.kind) : hub.transparent || hub.final.kind === "whole" });
      opKind.push(r.kind);
    };
    const figure = (r: ArtRow): Figure | null => {
      const x = m.get(r.key)!;
      if (x.box === undefined || x.box === null || x.feet_x === undefined) {
        warnings.push(`${r.key}: nothing left after the matte; skipped`);
        return null;
      }
      if (x.cut !== undefined && x.cut.length > 0) warnings.push(`${r.key}: the figure touches its raw canvas's ${x.cut.join(" and ")} edge (cut by the generator?)`);
      const feetX = r.kind === "char" && HEIGHTS[r.contentId]?.anchor === "body" && x.body_x !== undefined ? x.body_x : x.feet_x;
      const d = drawnScale[r.key];
      if (d === undefined) return { box: x.box, feetX };
      const sha = createHash("sha256").update(readFileSync(join(o.from, `${r.file}.png`))).digest("hex");
      if (!sha.startsWith(d.raw)) {
        warnings.push(`${r.key}: DRAWN_SCALE's ratio ${d.ratio} was measured on raw ${d.raw}, not this ${sha.slice(0, 12)}; left at the idle's scale, measure it again (finals.py drawn)`);
        return { box: x.box, feetX };
      }
      return { box: x.box, feetX, drawn: d.ratio };
    };

    const characters: Record<string, CharacterEntry> = {};
    const byChar = new Map<string, ArtRow[]>();
    for (const r of inputs) if (r.kind === "char") byChar.set(r.contentId, [...(byChar.get(r.contentId) ?? []), r]);
    for (const [id, list] of byChar) {
      const h = HEIGHTS[id];
      if (h === undefined) throw new Error(`no height for ${id} in finals.ts HEIGHTS: write one from the story`);
      const figures = new Map<string, Figure>();
      for (const r of list) {
        const f = figure(r);
        if (f !== null) figures.set(r.pose ?? "idle", f);
      }
      if (!figures.has("idle")) {
        warnings.push(`${id}: no idle pose, so no scale; its ${list.length} poses are left out`);
        continue;
      }
      const lay = layoutCharacter(h.share * DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT, figures);
      // An enemy painted under this person's id (skins.ts ENEMY_NAMES) gets the same files under its own name.
      const enemies = Object.keys(ENEMY_NAMES).filter((e) => ENEMY_NAMES[e] === id);
      for (const r of list) {
        const pose = r.pose ?? "idle";
        const p = lay.poses.get(pose);
        if (p === undefined) continue;
        push(r, p);
        for (const e of enemies) push({ ...r, file: `char.${e}.${pose}` }, p);
      }
      characters[id] = { height: round4(h.share * DETECTIVE_HEIGHT), canvas: lay.canvas, baseline: lay.baseline, anchor: lay.anchor, facing: list[0]!.facing, poses: [...lay.poses.keys()] };
      for (const e of enemies) characters[e] = characters[id];
    }
    // A character that wears another's art (story §10: the Debtor on the Mugger) gets that one's entry.
    for (const r of rows) {
      if (r.kind !== "char" || r.parent === null || characters[r.contentId] !== undefined) continue;
      const from = rows.find((x) => x.key === r.parent)?.contentId;
      const entry = from === undefined ? undefined : characters[from];
      if (from !== undefined && entry !== undefined) characters[r.contentId] = { ...entry, shows: from };
    }

    const people: Record<string, PersonEntry> = {};
    for (const r of inputs) {
      if (r.kind !== "person") continue;
      const p = PEOPLE[r.contentId];
      if (p === undefined) throw new Error(`no bystander ${r.contentId} in people.ts`);
      const f = figure(r);
      if (f === null) continue;
      const lay = layoutCharacter(p.share * DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT, new Map([["idle", f]]));
      push(r, lay.poses.get("idle")!);
      people[r.contentId] = { height: round4(p.share * DETECTIVE_HEIGHT), canvas: lay.canvas, baseline: lay.baseline, anchor: lay.anchor, facing: r.facing };
    }

    const spots: HubSpots = HUB_SPOTS[o.style] ?? {};
    for (const r of inputs) {
      if (r.kind === "person") continue;
      const hub = HUB[r.key];
      if (hub !== undefined) {
        const x = m.get(r.key)!;
        const f = hub.final;
        if (f.kind === "crop") {
          const fig = figure(r);
          if (fig !== null) push(r, layoutCrop(fig.box, f.max));
        } else if (f.kind === "whole") push(r, { box: null, size: x.size, canvas: x.size, at: [0, 0] });
        else if (f.kind === "flat") push(r, layoutFlat(x.size, f.size));
        else {
          // A window view fills the window's measured box at the office's finished size (hubspots.ts), else its own size.
          const w = spots["office/base"]?.window;
          const size: Size = w === undefined ? f.size : [Math.round(w[2] * OFFICE_SIZE[0]), Math.round(w[3] * OFFICE_SIZE[1])];
          push(r, layoutFit(x.size, size));
        }
        continue;
      }
      if (r.kind === "bust" || r.kind === "duty" || r.kind === "relic") {
        const f = figure(r);
        if (f !== null) push(r, layoutSquare(f.box, SQUARE_SIDE[r.kind]));
      } else if (r.kind === "fx" || r.kind === "scene") {
        const f = figure(r);
        if (f !== null) push(r, layoutCrop(f.box, OVERLAY_MAX_HEIGHT));
      } else if (r.kind !== "char") {
        const size = m.get(r.key)!.size;
        const cat = FLAT_SIZE[r.kind]!;
        if (Math.abs(size[0] / size[1] - cat[0] / cat[1]) > 0.01 * (cat[0] / cat[1])) warnings.push(`${r.key}: ${size[0]}x${size[1]}, not the catalog's ${cat[0]}x${cat[1]} shape; kept whole at ${cat[0]} wide`);
        push(r, layoutFlat(size, cat));
      }
    }

    mkdirSync(o.out, { recursive: true });
    const rendered = python<Rendered>("render", ops, work, j);
    const written = rendered.map((x, i) => ({ ...x, kind: opKind[i]! }));
    const keep = new Set(written.map((w) => w.file));
    const finalName = new Set(rows.filter((r) => MADE.has(r.kind)).flatMap((r) => [`${r.file}.webp`, `${r.file}.png`]));
    const removed = readdirSync(o.out).filter((f) => finalName.has(f) && !keep.has(f));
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
    const hub = hubManifest(o.from, spots, warnings);
    const manifest: Manifest = {
      style: o.style,
      stage: { unit: "the background's height", head: STAGE.head, feet: STAGE.feet, detectiveX: STAGE.detectiveX, enemyX: STAGE.enemyX, spritePxPerUnit: SPRITE_PX_PER_UNIT },
      characters: sortKeys(characters),
      people: sortKeys(people),
      backgrounds: backgroundsOf(rows, scenes, readOverride(join(o.out, RAINING_OVERRIDE)), cuts),
      casts: casts(characters),
      ...(Object.keys(hub).length === 0 ? {} : { hub }),
    };
    writeFileSync(join(o.out, MANIFEST), `${JSON.stringify(manifest, null, 1)}\n`);
    const have = new Set(written.map((w) => w.file.replace(/\.(webp|png)$/, "")));
    const missing = rows.filter((r) => r.parent === null && MADE.has(r.kind) && !have.has(r.file));
    const mattes = { existing: measured.filter((x) => x.matte === "existing").length, made: measured.filter((x) => x.matte === "made").length };
    return { written, removed, warnings, mattes, manifest, missing };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

/**
 * The manifest's `hub`: each measured hub picture's hotspots (hubspots.ts), only while its raw image is the one they
 * were measured on, with what the screens draw with it: the map's lights per act and the design's station slots, the
 * office's window views, door-glass visitors and arrival props.
 */
export function hubManifest(from: string, spots: HubSpots, warnings: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const design = readDesign();
  const keys = Object.keys(HUB);
  const under = (prefix: string): Record<string, string> => Object.fromEntries(keys.filter((k) => k.startsWith(prefix)).map((k) => [k.slice(prefix.length), k]));
  const current = (key: string, raw: string): boolean => {
    const file = join(from, `${key.replace(/\//g, ".")}.png`);
    if (!existsSync(file)) return false;
    const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
    if (sha.startsWith(raw)) return true;
    warnings.push(`${key}: its hotspots were measured on raw ${raw}, not this ${sha.slice(0, 12)}; left out of the manifest, measure them again`);
    return false;
  };
  const map = spots["map/harrow"];
  if (map !== undefined && current("map/harrow", map.raw)) {
    const { raw: _raw, ...rest } = map;
    out["map/harrow"] = { ...rest, safe: design["map/harrow"].safe, lights: under("map/lights."), stations: design["district/stations"] };
  }
  const office = spots["office/base"];
  if (office !== undefined && current("office/base", office.raw)) {
    const { raw: _raw, ...rest } = office;
    out["office/base"] = { ...rest, windows: under("office/window."), glass: under("office/glass/"), arrivals: under("office/prop/") };
  }
  for (const shop of ["shop/pawnshop", "shop/gilded_bell"] as const) {
    const s = spots[shop];
    if (s !== undefined && current(shop, s.raw)) {
      const { raw: _raw, ...rest } = s;
      out[shop] = rest;
    }
  }
  return out;
}

/** The manifest's `casts`: the Debtor's figures that have an idle final; none while none is painted. */
function casts(characters: Readonly<Record<string, CharacterEntry>>): Manifest["casts"] {
  const debtor = debtorCasts(Object.keys(characters).filter((id) => DEBTOR_FIGURES[id] !== undefined && characters[id]!.poses.includes("idle")));
  return Object.keys(debtor).length === 0 ? {} : { debtor };
}

const round4 = (x: number): number => Math.round(x * 1e4) / 1e4;
const sortKeys = <T>(o: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

/** Whether an art row is played in Act 1: its character's, case's or act's act, a bystander's cases, or every bust, card, relic and district. */
function inAct1(r: ArtRow): boolean {
  if (HUB[r.key] !== undefined) return r.act === 1;
  if (r.kind === "char") return r.contentId === "augie" || DEBTOR_FIGURES[r.contentId] !== undefined || (noir.content.enemies[r.contentId as keyof typeof noir.content.enemies]?.acts.includes(1) ?? false);
  if (r.kind === "person") return PEOPLE[r.contentId]?.cases.some((c) => noir.content.cases[c as keyof typeof noir.content.cases]?.act === 1) ?? false;
  if (r.kind === "bgCase" || r.kind === "bgAct") return r.act === 1;
  if (r.kind === "fx" || r.kind === "scene") return false;
  return r.kind !== "panel" || r.contentId === "room9";
}

function main(argv: readonly string[]): number {
  const style = argv[0] as StyleId | undefined;
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  if (style === undefined || !STYLES.includes(style)) {
    console.error(`usage: pnpm art:finals <${STYLES.join("|")}> [--from <raw dir>] [--out <dir>] [-j N]`);
    return 2;
  }
  const paths = artPaths(readManifest("four-dollars"), style);
  const from = resolve(flag("--from") ?? paths.rawDir);
  const out = resolve(flag("--out") ?? paths.finalDir);
  if (!existsSync(from) || !statSync(from).isDirectory()) {
    console.error(`no raw folder at ${from}`);
    return 2;
  }
  const t = Date.now();
  const rep = makeFinals({ style, from, out, j: Number(flag("-j") ?? 4) });
  const kb = (n: number): string => `${(n / 1024).toFixed(0)} KB`;
  const byKind = new Map<string, { n: number; bytes: number; webp: number }>();
  for (const w of rep.written) {
    const k = byKind.get(w.kind) ?? { n: 0, bytes: 0, webp: 0 };
    byKind.set(w.kind, { n: k.n + 1, bytes: k.bytes + w.bytes, webp: k.webp + (w.file.endsWith(".webp") ? 1 : 0) });
  }
  console.log(`style ${style}: ${rep.written.length} finals from ${from} to ${out} in ${((Date.now() - t) / 1000).toFixed(0)} s (mattes: ${rep.mattes.existing} from the matte folder, ${rep.mattes.made} made now)`);
  for (const [kind, k] of byKind) console.log(`  ${kind.padEnd(11)} ${String(k.n).padStart(3)} files, ${kb(k.bytes).padStart(8)}, ${kb(k.bytes / k.n)} each, ${k.n - k.webp} PNG`);
  for (const [id, c] of Object.entries(rep.manifest.characters)) console.log(`  ${id.padEnd(15)} height ${c.height.toFixed(3)}  canvas ${c.canvas.join("x")}  baseline ${c.baseline}  anchor ${c.anchor}${c.shows === undefined ? "" : `  (shows ${c.shows})`}`);
  for (const [enemy, names] of Object.entries(rep.manifest.casts)) console.log(`  casts ${enemy}: ${Object.entries(names).map(([n, ids]) => `${n} -> ${ids.join(", ")}`).join("; ")}`);
  for (const [id, c] of Object.entries(rep.manifest.people)) console.log(`  person ${id.padEnd(8)} height ${c.height.toFixed(3)}  canvas ${c.canvas.join("x")}  baseline ${c.baseline}  anchor ${c.anchor}  faces ${c.facing}`);
  const rain = Object.entries(rep.manifest.backgrounds).filter(([, b]) => b.raining).map(([k]) => k);
  console.log(`  raining: ${rain.length === 0 ? "none" : rain.join(", ")}${existsSync(join(out, RAINING_OVERRIDE)) ? ` (with ${RAINING_OVERRIDE})` : ""}`);
  const cut = Object.entries(rep.manifest.backgrounds).filter(([, b]) => b.occluders !== undefined || b.ways !== undefined);
  console.log(`  stage cuts: ${cut.length === 0 ? "none" : cut.map(([k, b]) => `${k} (${b.occluders?.length ?? 0} occluders${b.ways === undefined ? "" : `, ways ${Object.keys(b.ways).join(" ")}`})`).join("; ")}`);
  if (rep.removed.length > 0) console.log(`  removed (no raw image now): ${rep.removed.join(", ")}`);
  for (const w of rep.warnings) console.log(`  warning: ${w}`);
  const act1 = rep.missing.filter(inAct1);
  const group = new Map<string, string[]>();
  for (const r of act1) group.set(r.kind, [...(group.get(r.kind) ?? []), r.file.slice(r.file.indexOf(".") + 1)]);
  console.log(`  Act 1 has no final for ${act1.length} images:`);
  for (const [kind, files] of group) console.log(`    ${kind} (${files.length}): ${files.join(", ")}`);
  console.log(`wrote ${join(out, MANIFEST)}`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
