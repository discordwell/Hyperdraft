// `pnpm art:build [--game <id>] [<style>] [--raw DIR --out DIR] [--only file,file] [--force] [-j N]`: the built art
// route (DESIGN 7.1). A built style's pictures are rendered from models, not painted: the models are data in the game's
// art folder, `yard/games/<id>/art/built/<style>/` (look.json, palette.vox, figures/<id>.vox, scenes/<file>.scene; the
// formats are model.ts's and look.ts's), and this command renders every final from nothing, and again only what changed.
// Nothing is spent from the image plan.
//
//   pnpm art:build --game <id> <style>     <built folder> -> <art run>/raw/<style> -> <art run>/final/<style>
//   pnpm art:build --game <id>             the manifest's art.style
//   ... --raw DIR --out DIR                another raw and finals folder (a style stage's treatment)
//   ... --only char.miner.idle,bg.hill.night   render these again, whatever their stamps say
//   ... --force                            render everything again
//
// What it writes is what the painted route gives the rest of the harness. Each picture the game's catalog plans
// (`char.<id>.<pose>` for each figure in each pose of its pose plan, `person.<id>`, `card.<id>`, `bg.<place>.<name>`,
// ...) and each one more that the folder models (a figure's other poses, a scene the catalog does not plan yet) is
// rendered into the raw folder, a cut-out with its alpha written as its matte too; then the finals tool (finals.ts
// `makeFinals`) lays every picture out by the game's own finals table: the same keys, the poses on one canvas with the
// feet on one baseline and one anchor, the manifest, the finals folder the client reads and a freeze copies. A figure is
// rendered at the size its idle has on the stage, so its finals are not resampled; its height is its model's (the
// hero's idle is the scale), and the middle of its feet is taken from the model, not guessed from its pixels.
//
// Only what changed: every raw picture carries the hash of what made it (the renderer, the look, the palette, the model
// or scene and the models it names, the pose, the facing, the scale) in `<raw>/built.json`; a picture whose hash is
// unchanged and whose file is there is not rendered again. The finals are laid out again each time (seconds).
// `<finals>/built.json` says the batch is built and from which folder, for the art check's built part.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { ManifestError, gameArg, readManifest, withoutGame } from "../../../packages/core/node/manifest.ts";
import type { GameArt } from "../catalog.ts";
import { artFolder, artPaths, builtDir } from "../catalog.ts";
import type { FinalsRow, FinalsTable, Height, Report } from "../finals.ts";
import { SPRITE_PX_PER_UNIT, STAGE, finishOfKind, loadFinalsTable, makeFinals } from "../finals.ts";
import { parseName } from "../check/batch.ts";
import type { Facing } from "../people.ts";
import { alphaBox } from "./image.ts";
import type { Look, SceneSpec } from "./look.ts";
import type { BuiltRecord } from "./record.ts";
import { RECORD, sourceHash } from "./record.ts";
import { LOOK, mirrorLight, readLook, readScene, renderScene, sceneModels } from "./look.ts";
import type { Model } from "./model.ts";
import { PALETTE, loadModel, posesOf } from "./model.ts";
import type { Image } from "./png.ts";
import { decodePng, encodePng } from "./png.ts";
import type { Frame, Scene } from "./render.ts";
import { bounds, footing, render } from "./render.ts";


export const FIGURES = "figures";
export const SCENES = "scenes";
/** The stamp file in the raw folder has the record's name (record.ts): `<raw>/built.json`. */

const HERE = dirname(fileURLToPath(import.meta.url));
/** The renderer's hash: a change to how a picture is made renders every picture again. */
export const RENDERER = createHash("sha256")
  .update(["model.ts", "render.ts", "look.ts", "png.ts", "image.ts"].map((f) => readFileSync(join(HERE, f), "utf8")).join("\n"))
  .digest("hex")
  .slice(0, 12);

/** One rendered picture, as the stamp keeps it. */
export type Stamp = {
  readonly sha: string;
  /** The model or scene it is made from, from the style's folder. */
  readonly from: string;
  readonly pose: string | null;
  readonly facing: Facing;
  /** A figure's: its feet's middle in the raw picture (px), and how far its lowest cube reaches below its feet. */
  readonly feetX?: number;
  readonly below?: number;
  /** The alpha box's height in the raw picture (px). */
  readonly height: number;
};

/**
 * A file of the style's folder that the build did not render, and why (ask T6-built-skip, the second game's style stage,
 * 2026-12-10: `scenes/map.house.scene` was dropped with no line in the build's output). `planned`: the style's own finals
 * table lists the picture the file is named for, so the folder and the table disagree and the build exits non-zero.
 */
export type Skipped = { readonly file: string; readonly why: string; readonly planned: boolean };

export type BuildReport = {
  readonly rendered: readonly string[];
  readonly unchanged: readonly string[];
  /** Pictures rendered before that the models no longer make: removed from the raw folder and the finals. */
  readonly dropped: readonly string[];
  /** Pictures the catalog plans that the folder does not model, with why. */
  readonly unmodelled: readonly string[];
  /** Every model and scene of the folder that made no picture, with why. */
  readonly skipped: readonly Skipped[];
  readonly px: number;
  /** Figures whose stated height made their voxels another size than the cast's. */
  readonly scale: readonly string[];
  readonly finals: Report;
  readonly record: BuiltRecord;
  readonly seconds: number;
};

const sha = (...parts: readonly (string | number)[]): string => createHash("sha256").update(parts.join("\u0000")).digest("hex");

/** The scene a figure is rendered in: alone, in the style's look, facing the way it is shown. */
export function figureScene(model: Model, pose: string, look: Look, px: number, facing: Facing): Scene {
  const left = facing === "left";
  return {
    objects: [{ model, pose, at: [0, 0, 0], scale: 1, keyline: true, creases: true, ground: true, flipX: left }],
    camera: { turn: left ? -look.camera.turn : look.camera.turn, pitch: look.camera.pitch, px, ss: look.camera.ss },
    light: left ? mirrorLight(look.light) : look.light,
    keyline: { rgb: look.keyline.rgb, outer: look.keyline.outer * px, inner: look.keyline.inner * px, crease: look.keyline.crease },
  };
}

/** One frame for all of a figure's poses, so they share a baseline and an origin. */
export function figureFrame(scenes: readonly Scene[]): Frame {
  const b = scenes.map((s) => bounds(s));
  const m = Math.ceil(scenes[0]!.keyline.outer) + 2;
  const x0 = Math.min(...b.map((x) => x.x0));
  const y0 = Math.min(...b.map((x) => x.y0));
  const x1 = Math.max(...b.map((x) => x.x1));
  const y1 = Math.max(...b.map((x) => x.y1));
  return { w: Math.ceil(x1 - x0) + 2 * m, h: Math.ceil(y1 - y0) + 2 * m, ox: Math.ceil(-x0) + m, oy: Math.ceil(-y0) + m };
}

/** The finals table with the rows the folder models beyond the catalog's, finished as a data table finishes them. */
function withRows(table: FinalsTable, extra: readonly FinalsRow[]): FinalsTable {
  const mine = new Set(extra.map((r) => r.key));
  return {
    ...table,
    rows: (own) => [...table.rows(own), ...extra],
    finish: (r, style) => (mine.has(r.key) ? finishOfKind(r.kind) : table.finish(r, style)),
  };
}

/**
 * The finals table of a folder of models alone: no catalog rows, so every picture is one the folder models, finished
 * by its kind and stood on the default stage. The art check's built plants and the tests build with it.
 */
export const MODELS_ONLY: FinalsTable = {
  styles: null,
  rows: () => [],
  finish: (r) => finishOfKind(r.kind),
  background: (r) => r.kind === "place",
  height: () => undefined,
  person: () => undefined,
  scenes: {},
};

/** The heights a game's art tables state (`art.cast.<id>.height` in `yard/games/<id>/art/tables.ts`), by figure id. */
async function statedHeights(m: Manifest): Promise<Record<string, number>> {
  const file = join(artFolder(m), "tables.ts");
  if (!existsSync(file)) return {};
  const t = (await import(pathToFileURL(file).href)) as { readonly art?: GameArt };
  return Object.fromEntries(Object.entries(t.art?.cast ?? {}).flatMap(([id, c]) => (c.height === undefined ? [] : [[id, c.height] as const])));
}

/** A catalog kind from a file name's head, for a picture the folder models and the catalog does not plan. */
function rowOfFile(file: string, facing: Facing): FinalsRow | null {
  const p = parseName(file);
  const kind = p.kind === "plate" ? "place" : p.kind;
  if (finishOfKind(kind) === null) return null;
  return { key: p.key, kind, contentId: p.id, pose: p.kind === "char" ? p.pose : null, file, parent: null, facing };
}

const listFiles = (dir: string, ext: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)).sort() : []);

/** The files of a folder of the style that are not of its kind (`figures/` holds `.vox`, `scenes/` holds `.scene`). */
const otherFiles = (dir: string, ext: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.endsWith(ext) && !e.name.startsWith(".")).map((e) => e.name).sort() : []);

/** How a picture of its own is named, so the finals place it: what a skipped scene's line tells the modeller. */
const PLACED_NAMES = "char.<id>.<pose>, person.<id>, bust.<id>, relic.<id>, card.<id>, bg.<place>.<name> or panel.<id>";

function readStamps(file: string): Record<string, Stamp> {
  if (!existsSync(file)) return {};
  const data = JSON.parse(readFileSync(file, "utf8")) as { readonly pictures?: Record<string, Stamp> };
  return { ...(data.pictures ?? {}) };
}

/** The matte folder beside a raw folder: `.../raw/<style>` -> `.../matte/<style>` (finals.ts reads mattes there). */
function matteDirOf(raw: string): string | null {
  const parts = resolve(raw).split("/");
  const i = parts.lastIndexOf("raw");
  if (i < 0) return null;
  parts[i] = "matte";
  return parts.join("/");
}

/** Builds one style: renders what changed into the raw folder, then lays out the finals. */
export async function buildStyle(o: {
  readonly m: Manifest;
  readonly style: string;
  readonly raw?: string;
  readonly out?: string;
  readonly only?: readonly string[];
  readonly force?: boolean;
  readonly j?: number;
  /** The built folder, when not the game's (a plant's or a test's). */
  readonly dir?: string;
  /** The finals table, when not the game's (a test's, or a plant's with no game). */
  readonly table?: FinalsTable;
  /** Heights the game states, as shares of the hero's idle, by figure id; its art tables' (`cast.<id>.height`) when absent. */
  readonly stated?: Readonly<Record<string, number>>;
}): Promise<BuildReport> {
  const started = Date.now();
  const { m, style } = o;
  const dir = o.dir ?? builtDir(m, style);
  if (!existsSync(join(dir, LOOK))) throw new ManifestError(`${m.id}'s style ${style} is not built: ${relative(m.root, join(dir, LOOK))} does not exist`);
  const paths = o.raw !== undefined && o.out !== undefined ? null : artPaths(m, style);
  const rawDir = resolve(o.raw ?? paths!.rawDir);
  const outDir = resolve(o.out ?? paths!.finalDir);
  const matteDir = matteDirOf(rawDir);
  const lookText = readFileSync(join(dir, LOOK), "utf8");
  const look = readLook(dir);
  const paletteText = existsSync(join(dir, PALETTE)) ? readFileSync(join(dir, PALETTE), "utf8") : "";
  const table = o.table ?? (await loadFinalsTable(m)).table;
  const stated = o.stated ?? (await statedHeights(m));

  const figureIds = listFiles(join(dir, FIGURES), ".vox");
  const sceneFiles = listFiles(join(dir, SCENES), ".scene");
  const models = new Map<string, Model>();
  const model = (file: string): Model => {
    const at = resolve(file);
    let x = models.get(at);
    if (x === undefined) {
      x = loadModel(at, () => paletteText);
      models.set(at, x);
    }
    return x;
  };
  const figureFile = (id: string): string => join(dir, FIGURES, `${id}.vox`);
  if (!figureIds.includes(look.hero)) throw new ManifestError(`${relative(m.root, join(dir, LOOK))} names the hero ${look.hero}, and ${FIGURES}/${look.hero}.vox does not exist`);

  // What the catalog plans, and what the folder models beyond it.
  const rows = table.rows(() => true);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const facingOf = (id: string): Facing => rows.find((r) => r.kind === "char" && r.contentId === id)?.facing ?? (id === look.hero ? "right" : "left");
  const extra: FinalsRow[] = [];
  for (const id of figureIds)
    for (const pose of posesOf(model(figureFile(id)))) {
      const file = `char.${id}.${pose}`;
      if (!byKey.has(`char/${id}/${pose}`) && !rows.some((r) => r.file === file)) extra.push({ key: `char/${id}/${pose}`, kind: "char", contentId: id, pose, file, parent: null, facing: facingOf(id) });
    }
  // A scene the table does not plan is placed by its name's kind; one whose kind the finals make nothing of is skipped,
  // and said so.
  const skipped: Skipped[] = [];
  for (const file of sceneFiles) {
    if (rows.some((r) => r.file === file)) continue;
    const r = rowOfFile(file, "right");
    if (r !== null) extra.push(r);
    else skipped.push({ file: `${SCENES}/${file}.scene`, why: `"${file}" names a ${parseName(file).kind} picture, which the finals make nothing of: a picture of its own is named ${PLACED_NAMES}, as the catalog names it`, planned: false });
  }
  const extraKeys = new Set(extra.map((r) => r.key));
  const finishOf = (r: FinalsRow): ReturnType<typeof finishOfKind> => (extraKeys.has(r.key) ? finishOfKind(r.kind) : table.finish(r, style));
  // Every picture of its own the finals make: a row shown with another's picture (a parent) is made from that one.
  const all = [...rows, ...extra].filter((r) => r.parent === null && finishOf(r) !== null);
  // A scene the table plans and makes nothing of here: shown with another's picture, or finished as none in this style.
  for (const file of sceneFiles) {
    const r = rows.find((x) => x.file === file);
    if (r === undefined || all.includes(r)) continue;
    skipped.push({ file: `${SCENES}/${file}.scene`, why: r.parent !== null ? `the style's table shows ${r.key} with ${r.parent}'s picture, so nothing is made from this scene` : `the style's table plans ${r.key} and makes nothing of it in style ${style}`, planned: true });
  }
  for (const f of otherFiles(join(dir, FIGURES), ".vox")) skipped.push({ file: `${FIGURES}/${f}`, why: "not a model: a figure is figures/<id>.vox", planned: false });
  for (const f of otherFiles(join(dir, SCENES), ".scene")) skipped.push({ file: `${SCENES}/${f}`, why: "not a scene: a scene is scenes/<picture file>.scene", planned: false });
  const unmodelled: string[] = [];

  // The scale: the hero's idle, keyline and all, stands at its height on the stage with no resampling.
  const stage = table.stage ?? STAGE;
  const heroPx = (stage.feet - stage.head) * SPRITE_PX_PER_UNIT;
  const heroModel = model(figureFile(look.hero));
  if (!heroModel.poses.has("idle")) throw new ManifestError(`${FIGURES}/${look.hero}.vox has no idle pose, which sets the scale`);
  /** A figure's idle height at one pixel a voxel, its keyline's width at that scale included. */
  const unitHeight = (mdl: Model): number => {
    const b = bounds(figureScene(mdl, mdl.poses.has("idle") ? "idle" : "rest", look, 1, "right"));
    return b.y1 - b.y0 + 2 * look.keyline.outer;
  };
  const px = heroPx / unitHeight(heroModel);
  // A figure whose height the game states is rendered at the size that gives it, so it is not resampled either: its
  // voxels are then larger or smaller than the cast's, and the report says by how much.
  const scaleNotes: string[] = [];
  const pxOf = (id: string, mdl: Model): number => {
    const want = id === look.hero ? undefined : stated[id];
    if (want === undefined) return px;
    const own = unitHeight(mdl) / unitHeight(heroModel);
    const ratio = want / own;
    if (Math.abs(ratio - 1) > 0.01) scaleNotes.push(`${id}: the game states ${want} of the hero's height and its model stands ${own.toFixed(2)}, so its voxels are ${ratio.toFixed(2)} of the cast's`);
    return px * ratio;
  };

  mkdirSync(rawDir, { recursive: true });
  if (matteDir !== null) mkdirSync(matteDir, { recursive: true });
  const stampFile = join(rawDir, RECORD);
  const stamps = readStamps(stampFile);
  const rendered: string[] = [];
  const unchanged: string[] = [];
  const again = (file: string, hash: string): boolean => o.force === true || (o.only ?? []).includes(file) || stamps[file]?.sha !== hash || !existsSync(join(rawDir, `${file}.png`));
  const save = (file: string, img: Image, matte: boolean): void => {
    writeFileSync(join(rawDir, `${file}.png`), encodePng(img));
    if (matte && matteDir !== null) writeFileSync(join(matteDir, `${file}.png`), encodePng(img));
  };
  const boxHeight = (img: Image): number => {
    const b = alphaBox(img);
    return b === null ? 0 : b[3] - b[1];
  };

  // Figures: every pose of a figure on one frame.
  const figureRows = new Map<string, FinalsRow[]>();
  for (const r of all) {
    if (r.kind !== "char" && r.kind !== "person") continue;
    if (!figureIds.includes(r.contentId)) {
      unmodelled.push(`${r.file}: no ${FIGURES}/${r.contentId}.vox`);
      continue;
    }
    figureRows.set(r.contentId, [...(figureRows.get(r.contentId) ?? []), r]);
  }
  for (const [id, list] of figureRows) {
    const file = figureFile(id);
    const mdl = model(file);
    const text = readFileSync(file, "utf8");
    const wanted = list.filter((r) => {
      const pose = r.kind === "person" ? "idle" : (r.pose ?? "idle");
      if (mdl.poses.has(pose)) return true;
      unmodelled.push(`${r.file}: ${FIGURES}/${id}.vox has no pose ${pose}`);
      return false;
    });
    if (wanted.length === 0) continue;
    const facing = facingOf(id);
    const poseOf = (r: FinalsRow): string => (r.kind === "person" ? "idle" : (r.pose ?? "idle"));
    const fpx = pxOf(id, mdl);
    const scenes = new Map(wanted.map((r) => [r.file, figureScene(mdl, poseOf(r), look, fpx, facing)]));
    const frame = figureFrame([...scenes.values()]);
    for (const r of wanted) {
      const pose = poseOf(r);
      const hash = sha(RENDERER, lookText, paletteText, text, pose, facing, fpx.toFixed(6), frame.w, frame.h, frame.ox, frame.oy);
      const finish = finishOf(r);
      if (!again(r.file, hash)) {
        unchanged.push(r.file);
        continue;
      }
      const scene = scenes.get(r.file)!;
      const img = render(scene, frame);
      save(r.file, img, finish?.matte === true);
      const f = footing(scene);
      stamps[r.file] = { sha: hash, from: `${FIGURES}/${id}.vox`, pose, facing, feetX: Math.round((frame.ox + f.feetX) * 100) / 100, below: Math.round(f.below * 100) / 100, height: boxHeight(img) };
      rendered.push(r.file);
    }
  }
  // A model that made no picture: no pose but its rest, or none the table plans that it has.
  const made = new Set([...rendered, ...unchanged]);
  for (const id of figureIds) {
    if ((figureRows.get(id) ?? []).some((r) => made.has(r.file))) continue;
    const listed = rows.filter((r) => (r.kind === "char" || r.kind === "person") && r.contentId === id);
    const planned = listed.some((r) => all.includes(r));
    const why = posesOf(model(figureFile(id))).length === 0 ? "it has no pose but its rest, so no picture is made of it" : planned ? "it has none of the poses the style's table plans for it (see not modelled)" : `the style's table makes nothing of it in style ${style}`;
    skipped.push({ file: `${FIGURES}/${id}.vox`, why, planned });
  }

  // Scenes: a place, a card, a relic, a bust, a panel.
  for (const r of all) {
    if (r.kind === "char" || r.kind === "person") continue;
    if (!sceneFiles.includes(r.file)) {
      unmodelled.push(`${r.file}: no ${SCENES}/${r.file}.scene`);
      continue;
    }
    const sceneFile = join(dir, SCENES, `${r.file}.scene`);
    const spec: SceneSpec = readScene(sceneFile);
    const hash = sha(RENDERER, lookText, paletteText, readFileSync(sceneFile, "utf8"), ...sceneModels(spec).map((f) => readFileSync(f, "utf8")));
    if (!again(r.file, hash)) {
      unchanged.push(r.file);
      continue;
    }
    const img = renderScene(spec, look, model);
    save(r.file, img, finishOf(r)?.matte === true);
    stamps[r.file] = { sha: hash, from: `${SCENES}/${r.file}.scene`, pose: null, facing: r.facing, height: boxHeight(img) };
    rendered.push(r.file);
  }
  // The raw folder converges on the models: a picture no longer modelled (a figure renamed or removed, a pose dropped)
  // leaves the raw folder, its matte and its final, so no batch holds a picture its models cannot make.
  const current = new Set([...rendered, ...unchanged]);
  const dropped = Object.keys(stamps).filter((f) => !current.has(f));
  for (const f of dropped) {
    delete stamps[f];
    for (const file of [join(rawDir, `${f}.png`), ...(matteDir === null ? [] : [join(matteDir, `${f}.png`)]), join(outDir, `${f}.webp`), join(outDir, `${f}.png`)]) rmSync(file, { force: true });
  }
  writeFileSync(stampFile, `${JSON.stringify({ renderer: RENDERER, px: Math.round(px * 1e4) / 1e4, pictures: Object.fromEntries(Object.entries(stamps).sort(([a], [b]) => (a < b ? -1 : 1))) }, null, 1)}\n`);

  // Heights from the renders (the hero's idle is one), feet from the models.
  const heroIdle = stamps[`char.${look.hero}.idle`]?.height ?? boxHeight(decodePng(readFileSync(join(rawDir, `char.${look.hero}.idle.png`))));
  const heights: Record<string, Height> = {};
  const feet: Record<string, number> = {};
  for (const [id, list] of figureRows) {
    const idle = list.find((r) => r.kind === "person" || (r.pose ?? "idle") === "idle");
    const s = idle === undefined ? undefined : stamps[idle.file];
    if (s !== undefined && heroIdle > 0) heights[id] = { share: Math.round((s.height / heroIdle) * 1e4) / 1e4, why: `its model's idle beside the hero's (${FIGURES}/${id}.vox)` };
    for (const r of list) {
      const x = stamps[r.file]?.feetX;
      if (x !== undefined) feet[r.key] = x;
    }
  }
  const finals = makeFinals({ table: withRows(table, extra), style, from: rawDir, out: outDir, j: o.j ?? 2, heights, feet });

  const madeHere = new Set(Object.keys(stamps).filter((f) => existsSync(join(rawDir, `${f}.png`))));
  const record: BuiltRecord = {
    style,
    models: relative(m.root, dir),
    hero: look.hero,
    px: Math.round(px * 1e4) / 1e4,
    renderer: RENDERER,
    pictures: Object.fromEntries(
      [...madeHere].sort().map((f) => {
        const s = stamps[f]!;
        return [f, { from: s.from, pose: s.pose, facing: s.facing, ...(s.below === undefined ? {} : { below: s.below }) }];
      }),
    ),
    // What each picture is made from, as its text was: the art check reads a batch whose models moved on as stale.
    sources: Object.fromEntries([...new Set([...madeHere].map((f) => stamps[f]!.from))].sort().map((from) => [from, sourceHash(readFileSync(join(dir, from), "utf8"))])),
  };
  writeFileSync(join(outDir, RECORD), `${JSON.stringify(record, null, 1)}\n`);
  return { rendered, unchanged, dropped, unmodelled, skipped, px, scale: scaleNotes, finals, record, seconds: (Date.now() - started) / 1000 };
}

async function main(argv: readonly string[]): Promise<number> {
  const m = readManifest(gameArg(argv));
  const args = withoutGame(argv);
  const flag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args[i + 1];
  };
  const valued = new Set(["--raw", "--out", "--only", "-j"]);
  const positional = args.filter((a, i) => !a.startsWith("-") && !valued.has(args[i - 1] ?? ""));
  const style = positional[0] ?? m.art?.style;
  if (style === undefined) {
    console.error(`usage: pnpm art:build [--game <id>] <style> [--raw DIR --out DIR] [--only file,file] [--force] [-j N]; ${m.id}'s manifest names no art.style`);
    return 2;
  }
  const raw = flag("--raw");
  const out = flag("--out");
  if ((raw === undefined) !== (out === undefined)) {
    console.error("art:build: --raw and --out go together");
    return 2;
  }
  const only = flag("--only")?.split(",");
  const r = await buildStyle({ m, style, ...(raw === undefined ? {} : { raw }), ...(out === undefined ? {} : { out }), ...(only === undefined ? {} : { only }), force: args.includes("--force"), j: Number(flag("-j") ?? 2) });
  console.log(`${m.id}, style ${style} (built, from ${r.record.models}): ${r.rendered.length} rendered, ${r.unchanged.length} unchanged${r.dropped.length > 0 ? `, ${r.dropped.length} no longer modelled and removed` : ""}, in ${r.seconds.toFixed(1)} s; ${r.px.toFixed(2)} px a voxel`);
  for (const [id, c] of Object.entries(r.finals.manifest.characters)) console.log(`  ${id.padEnd(15)} height ${c.height.toFixed(3)}  canvas ${c.canvas.join("x")}  baseline ${c.baseline}  anchor ${c.anchor}  faces ${c.facing}  poses ${c.poses.join(" ")}`);
  for (const [id, c] of Object.entries(r.finals.manifest.people)) console.log(`  person ${id.padEnd(8)} height ${c.height.toFixed(3)}  canvas ${c.canvas.join("x")}`);
  console.log(`  finals: ${r.finals.written.length} written to ${out ?? relative(m.root, artPaths(m, style).finalDir)}${r.finals.removed.length > 0 ? `; removed ${r.finals.removed.join(", ")}` : ""}`);
  for (const s of r.scale) console.log(`  scale: ${s}`);
  for (const w of r.finals.warnings) console.log(`  warning: ${w}`);
  const hanging = Object.entries(r.record.pictures).filter(([, p]) => (p.below ?? 0) > 2);
  for (const [f, p] of hanging) console.log(`  warning: ${f}: a loose part reaches ${p.below!.toFixed(1)} px below the feet, so the figure stands off its baseline (the art check's built part fails it)`);
  if (r.unmodelled.length > 0) console.log(`  not modelled yet: ${r.unmodelled.length}\n${r.unmodelled.map((u) => `    ${u}`).join("\n")}`);
  return skippedLines(r.skipped, console.log);
}

/**
 * Prints every model and scene the build did not render, with why, and gives the command's exit code: 1 when the
 * style's own table plans a picture one of them is named for, else 0.
 */
export function skippedLines(skipped: readonly Skipped[], print: (line: string) => void): 0 | 1 {
  if (skipped.length === 0) return 0;
  print(`  not rendered: ${skipped.length}`);
  for (const s of skipped) print(`    ${s.file}: ${s.why}${s.planned ? " (the style's table plans it)" : ""}`);
  const planned = skipped.filter((s) => s.planned).length;
  if (planned === 0) return 0;
  print(`FAIL: ${planned} ${planned === 1 ? "file the style's table plans" : "files the style's table plans"} made no picture`);
  return 1;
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
