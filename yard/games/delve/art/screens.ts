// The slice's composed screens (T7; L57 "judged on a composed game screen", L58; asks T3-course-screen and
// T3-course-screen-r2): the client's own frames, photographed whole with the mechanic's furniture on them, at every
// size of the grid, into the art run's `final/<style>/screens/`, where `art.screens` measures them. Each screen gets
// its figure mask in `masks/<same name>` (white figures on black): each figure's picture, cut to its alpha box, drawn
// into the box the stage says it stands in (`__yard.stage()`), so later stages' outline check can read the slice's
// screens too. The intro's screens (frames tagged `intro-screen:<n>`, B5.24-intro-pictured) are scenes: each is
// photographed whole as the player sees it, picture and lines, at every size of the grid into `final/<style>/scenes/`
// as `intro-<n>-<W>x<H>.png`, where `art.screens` reads them beside the screens and holds them to a scene's own lines
// (T7 round 9). Then the art check reads both folders and prints each one's hues and figure band beside the anchors.
//
// The game's manifest names this tool (`art.screens`, LN49), so a gate runs it with no arguments when the screens are
// not of the build it gates (harness/run/records.ts). It serves the build (`pnpm client:build --game delve` writes it),
// opens each frame frozen, as the frames runner does (packages/shell/gfx/run.ts), in one browser (`slots.browsers`
// is one browser job at a time), and closes every browser and server it starts. Run from yard/:
//
//   node games/delve/art/screens.ts                     every frame tagged compose:<name> and every page of `PAGES`
//                                                       into final/<style>/screens/, every intro-screen:<n> into
//                                                       final/<style>/scenes/
//   node games/delve/art/screens.ts --list              the build's frames and their tags, and nothing written
//   node games/delve/art/screens.ts --tag page:fight --limit 1 --out <folder>
//                                                       a proof, into <folder>/screens and <folder>/scenes as the art
//                                                       run lays them out (never the final folder)
//
// Options: --size WxH (again for more; default the grid), --workers N (the art check's measure; default 1),
// --no-check (photograph only).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { SIZE_GRID, TARGETS } from "../../../harness/targets.ts";
import { FROZEN_PAGE, launch } from "../../../packages/shell/gfx/browser.ts";
import type { Frame } from "../../../packages/shell/gfx/frames.ts";
import { YARD, hasTags, pageFrames, tagValue } from "../../../packages/shell/gfx/frames.ts";
import { whereOf } from "../../../packages/shell/gfx/run.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import type { ShellHooks } from "../../../packages/shell/src/page.ts";
import { INTRO_SCREEN_TAG, introScreenOf } from "../../../packages/shell/src/page.ts";
import { SCENES_FOLDER, readBatch } from "../../../tools/art/check/batch.ts";
import { artCheck, formatReport, referencesFor } from "../../../tools/art/check/check.ts";
import { GAME_ART, REPO, artRuns, referencesAt, refsLine } from "../../../tools/art/check/game.ts";
import { measureScreens } from "../../../tools/art/check/pixels.ts";
import type { Part } from "../../../tools/art/check/rules.ts";

const GAME = "delve";
/** The client's tag for a composed screen (client/shape.tsx `COMPOSE_TAG`): `compose:<name>`, one frame a name. */
const COMPOSE = "compose";

/**
 * G2 (the look unit, 2026-12-12): the pages the screen list adds that the art check reads beside the tagged fights and
 * the run, each composed under its name from the frame of that id (client/shape.tsx `FRAME`; plain node cannot load the
 * client's .tsx, so the ids are written here and the look test holds them to `FRAME`). The home is the third of the
 * style's kinds of screen (a fight, the run, the home: art.screens' least), drawn as the rest at the house's bunk over
 * `bg.home.day`; a pool piece's fight shows its opening line over the stage, which must not make the fight busier to
 * read (L61-dress).
 */
export const PAGES: Readonly<Record<string, string>> = {
  /** `FRAME.rest`. */
  home: "rest",
  /** `FRAME.piece`. */
  "meadow-piece": "piece-opening",
};
/** The folder of the screens, beside the scenes' (batch.ts reads `../scenes` with a folder of screens). */
const SCREENS_FOLDER = "screens";
/** What this tool wrote last time in each folder: a name it no longer writes is removed, and nothing else is. */
const RECORD = { screen: "screens.json", scene: "scenes.json" } as const;

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A figure as the stage stands it, in the page's pixels. */
type Placed = Box & { readonly id: string; readonly pose: string };
/** A composed screen, with its figure mask; or a scene shown whole (an intro's screen), with no mask. */
type Kind = "screen" | "scene";
/** One picture to compose: what it is, its name, and the frame it is photographed from. */
type Job = { readonly kind: Kind; readonly name: string; readonly frame: Frame };
type Shot = { readonly file: string; readonly frame: string; readonly size: string; readonly problems: readonly string[] };
type Written = Shot & { readonly mask: string; readonly figures: readonly Placed[] };
/** A scene as written: the picture its intro screen drew (an art key) and whether it was the game's or its stand-in. */
type SceneWritten = Shot & { readonly picture: string | null; readonly standIn: boolean };

const sizeName = (s: Size): string => `${s.width}x${s.height}`;

function parseSize(v: string): Size {
  const m = /^(\d+)x(\d+)$/.exec(v);
  if (m === null) throw new Error(`--size ${v}: want WxH, as 1440x900`);
  return { width: Number(m[1]), height: Number(m[2]) };
}

/** A port no server on this machine listens on (the owner's play servers hold some): the system picks it. */
function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(0, "127.0.0.1", () => {
      const a = s.address();
      const port = typeof a === "object" && a !== null ? a.port : 0;
      s.close(() => (port > 0 ? done(port) : fail(new Error("no free port"))));
    });
  });
}

/** The intro's screen a frame draws, from 1, when it is tagged `intro-screen:<n>`; else null. */
function introScreen(f: Frame): number | null {
  return tagValue(f, INTRO_SCREEN_TAG) === null ? null : introScreenOf(f.tags) + 1;
}

/** The name a page of `PAGES` is composed under, by its frame's id; null for a frame that is no page of it. */
const pageOf = (id: string): string | null => Object.entries(PAGES).find(([, frame]) => frame === id)?.[0] ?? null;

/** The pages of `PAGES` whose frame the build does not make: each is a problem, never a page left out unsaid. */
export function missingPages(frames: readonly Pick<Frame, "id">[]): readonly string[] {
  const ids = new Set(frames.map((f) => f.id));
  return Object.entries(PAGES).flatMap(([name, frame]) => (ids.has(frame) ? [] : [`page ${name}: the build makes no frame ${frame}`]));
}

/**
 * What to compose: each frame tagged `compose:<name>`, a screen under its name, each frame of `PAGES`, a screen under
 * its page's name, and each frame tagged `intro-screen:<n>`, a scene named `intro-<n>`; or, with tags or ids asked for,
 * the first `limit` frames that carry them, each under its id, since no two frames share one (frames.ts `checkFrames`)
 * while a frame's id may be another's compose name (`hall-8` and the frame tagged `compose:hall-8`); a scene where it is
 * an intro's screen, else a screen.
 */
export function jobsOf(frames: readonly Frame[], tags: readonly string[], ids: readonly string[], limit: number | null): Job[] {
  const asked = tags.length > 0 || ids.length > 0;
  const picked = frames.filter((f) => (asked ? (ids.length === 0 || ids.includes(f.id)) && hasTags(f, tags) : tagValue(f, COMPOSE) !== null || pageOf(f.id) !== null || introScreen(f) !== null));
  const jobs = (limit === null ? picked : picked.slice(0, limit)).map((frame): Job => {
    const named = tagValue(frame, COMPOSE) ?? pageOf(frame.id);
    const n = named === null ? introScreen(frame) : null;
    const name = asked ? frame.id : n === null ? named! : `intro-${n}`;
    return { kind: n === null ? "screen" : "scene", name: name.replace(/[^a-zA-Z0-9_.-]+/g, "_"), frame };
  });
  const seen = new Map<string, string>();
  for (const j of jobs) {
    const key = `${j.kind} ${j.name}`;
    const other = seen.get(key);
    if (other !== undefined) throw new Error(`frames ${other} and ${j.frame.id} are both the ${j.kind} ${j.name}: one frame a name`);
    seen.set(key, j.frame.id);
  }
  return jobs;
}

type Win = { __yard: ShellHooks };

/** Opens the frozen build: with `nowebgl` the stage's DOM fallback, whose figures are images of their pictures. */
async function openPage(browser: Browser, url: string, nowebgl: boolean): Promise<{ readonly page: Page; readonly console: string[] }> {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const console: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => console.push(`page: ${e.message}`));
  await page.goto(`${url}${FROZEN_PAGE}${nowebgl ? "&nowebgl" : ""}`);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  return { page, console };
}

/**
 * Loads a frame at a size, as the frames runner does, and returns what the page says went wrong. `settle: false` for
 * the fallback, which only names its pictures: `settled` waits five seconds there for a WebGL stage that never comes.
 */
async function load(page: Page, f: Frame, size: Size, settle = true): Promise<readonly string[]> {
  const vp = page.viewportSize();
  if (vp?.width !== size.width || vp.height !== size.height) await page.setViewportSize(size);
  await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
  await page.evaluate((tags) => (window as unknown as Win).__yard.place(tags), f.tags);
  if (settle) await page.evaluate(() => (window as unknown as Win).__yard.settled());
  return page.evaluate(() => (window as unknown as Win).__yard.errors());
}

/** Run in the page: where the stage stands each figure now, in the page's pixels, and the stage's own box. */
function standing(): { readonly stage: Box | null; readonly figures: readonly Placed[] } {
  const probe = (window as unknown as Win).__yard.stage();
  const canvas = document.querySelector<HTMLCanvasElement>('[data-region="stage"] canvas');
  if (probe === null || canvas === null) return { stage: null, figures: [] };
  // The probe's boxes are on the canvas; the page may scale the whole design box (App.tsx).
  const r = canvas.getBoundingClientRect();
  const k = canvas.offsetWidth > 0 ? r.width / canvas.offsetWidth : 1;
  const region = (canvas.parentElement ?? canvas).getBoundingClientRect();
  const figures = probe.figures.flatMap((f) => (f.box === null || f.alpha <= 0 ? [] : [{ id: f.id, pose: f.pose, x: r.left + f.box.x * k, y: r.top + f.box.y * k, w: f.box.w * k, h: f.box.h * k }]));
  return { stage: { x: region.left, y: region.top, w: region.width, h: region.height }, figures };
}

/** Run in the stage's DOM fallback: each figure's picture, by figure id (a drawn stand-in is an SVG address). */
function pictures(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const img of document.querySelectorAll<HTMLImageElement>('[data-stage="fallback"] img[data-figure]')) {
    const id = img.dataset["figure"];
    if (id !== undefined) out[id] = img.currentSrc || img.src;
  }
  return out;
}

/**
 * Run in the page: the figure mask, white figures on black at the page's size. Each picture is cut to its alpha box
 * as the stage measures it (packages/shell/src/stage/actors.ts `raster` and `measure`: a drawing rasterized at twice
 * its size, the box read from a copy at most 256 px long, alpha over 16) and drawn into the box the stage stands it
 * in, inside the stage. A pixel is a figure's where that alpha is over half.
 */
async function drawMask(a: { readonly width: number; readonly height: number; readonly stage: Box; readonly figures: readonly (Box & { readonly src: string })[] }): Promise<string> {
  const raster = (src: string) =>
    new Promise<HTMLCanvasElement>((done, fail) => {
      const img = new Image();
      img.onload = () => {
        const k = src.startsWith("data:image/svg") ? 2 : 1;
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round((img.naturalWidth || 100) * k));
        c.height = Math.max(1, Math.round((img.naturalHeight || 200) * k));
        c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        done(c);
      };
      img.onerror = () => fail(new Error(`failed to load ${src.startsWith("data:") ? "a drawing" : src}`));
      img.src = src;
    });
  const alphaBox = (c: HTMLCanvasElement) => {
    const s = Math.min(1, 256 / Math.max(c.width, c.height));
    const cw = Math.max(1, Math.round(c.width * s));
    const ch = Math.max(1, Math.round(c.height * s));
    const small = document.createElement("canvas");
    small.width = cw;
    small.height = ch;
    const g = small.getContext("2d", { willReadFrequently: true });
    if (g === null) return { left: 0, top: 0, right: c.width, bottom: c.height };
    g.drawImage(c, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data;
    let top = ch;
    let bottom = -1;
    let left = cw;
    let right = -1;
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++)
        if (d[(y * cw + x) * 4 + 3]! > 16) {
          if (y < top) top = y;
          if (y > bottom) bottom = y;
          if (x < left) left = x;
          if (x > right) right = x;
        }
    return bottom < 0 ? { left: 0, top: 0, right: c.width, bottom: c.height } : { left: left / s, top: top / s, right: (right + 1) / s, bottom: (bottom + 1) / s };
  };
  const layer = document.createElement("canvas");
  layer.width = a.width;
  layer.height = a.height;
  const g = layer.getContext("2d", { willReadFrequently: true });
  if (g === null) throw new Error("no 2D canvas in the page");
  g.save();
  g.beginPath();
  g.rect(a.stage.x, a.stage.y, a.stage.w, a.stage.h);
  g.clip();
  for (const f of a.figures) {
    const c = await raster(f.src);
    const b = alphaBox(c);
    g.drawImage(c, b.left, b.top, b.right - b.left, b.bottom - b.top, f.x, f.y, f.w, f.h);
  }
  g.restore();
  const px = g.getImageData(0, 0, a.width, a.height);
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = d[i + 3]! > 127 ? 255 : 0;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  g.putImageData(px, 0, 0);
  return layer.toDataURL("image/png");
}

const PNG = /^data:image\/png;base64,/;

type Opened = { readonly page: Page; readonly console: string[] };

/** Loads a frame at a size and photographs the page; what the page said went wrong is the shot's problems. */
async function photograph(gl: Opened, job: Job, size: Size): Promise<{ readonly file: string; readonly shot: Buffer; readonly problems: string[] }> {
  gl.console.length = 0;
  const said = await load(gl.page, job.frame, size);
  const shot = await gl.page.screenshot();
  return { file: `${job.name}-${sizeName(size)}.png`, shot, problems: [...said.map((e) => `page: ${e}`), ...gl.console.filter((e) => e.startsWith("page:") || e.includes("Failed to load resource"))] };
}

/** Photographs one screen at one size and draws its mask. */
async function compose(gl: Opened, job: Job, size: Size, srcs: Readonly<Record<string, string>>, out: string): Promise<Written> {
  const { file, shot, problems } = await photograph(gl, job, size);
  const at = await gl.page.evaluate(standing);
  const drawn = at.figures.flatMap((f) => {
    const src = srcs[f.id];
    if (src === undefined) problems.push(`mask: figure ${f.id} stands on the stage and the stage's fallback draws no picture of it`);
    return src === undefined ? [] : [{ x: f.x, y: f.y, w: f.w, h: f.h, src }];
  });
  const stage = at.stage ?? { x: 0, y: 0, w: 0, h: 0 };
  const url = await gl.page.evaluate(drawMask, { width: size.width, height: size.height, stage, figures: drawn });
  if (!PNG.test(url)) throw new Error(`${file}: the page gave no PNG for the mask`);
  writeFileSync(join(out, file), shot);
  writeFileSync(join(out, "masks", file), Buffer.from(url.replace(PNG, ""), "base64"));
  return { file, mask: `masks/${file}`, frame: job.frame.id, size: sizeName(size), figures: at.figures, problems };
}

/**
 * Photographs one intro screen whole at one size, as the player sees it. The page's facts say which screen it drew and
 * its picture: a frame that draws no intro, or another screen than its tag names, is a problem; a stand-in is not (a
 * picture not made yet is drawn as its stand-in), and the line says so.
 */
async function composeScene(gl: Opened, job: Job, size: Size, out: string): Promise<SceneWritten> {
  const { file, shot, problems } = await photograph(gl, job, size);
  const intro = await gl.page.evaluate(() => (window as unknown as Win).__yard.facts().intro ?? null);
  const n = introScreen(job.frame) ?? 1;
  const at = intro?.at ?? 0;
  if (intro === null) problems.push(`scene: frame ${job.frame.id} is tagged ${INTRO_SCREEN_TAG}:${n} and the page draws no introduction`);
  else if (at !== n - 1) problems.push(`scene: frame ${job.frame.id} is tagged ${INTRO_SCREEN_TAG}:${n} and the page draws the introduction's screen ${at + 1}`);
  writeFileSync(join(out, file), shot);
  return { file, frame: job.frame.id, size: sizeName(size), picture: intro?.screens?.[at]?.picture ?? null, standIn: intro?.standIn === true, problems };
}

type Kept<W extends Shot> = { readonly build: string; readonly at: string; readonly screens: readonly W[] };

/** Removes the pictures (and their masks) this tool wrote last time in a folder and does not write now; every other file stays. */
function dropStale(out: string, record: string, now: ReadonlySet<string>): string[] {
  const f = join(out, record);
  if (!existsSync(f)) return [];
  let last: Kept<Shot>;
  try {
    last = JSON.parse(readFileSync(f, "utf8")) as Kept<Shot>;
  } catch {
    return [];
  }
  const gone: string[] = [];
  for (const s of last.screens ?? []) {
    if (now.has(s.file) || s.file.includes("/") || s.file.includes("..")) continue;
    rmSync(join(out, s.file), { force: true });
    rmSync(join(out, "masks", s.file), { force: true });
    gone.push(s.file);
  }
  return gone;
}

/** A folder as a line shows it: from the repository's root when it is inside it. */
const shown = (dir: string): string => (dir.startsWith(REPO) ? relative(REPO, dir) : dir);

/**
 * The art check's screen parts on the screens folder, with the scenes beside it, read as `art.screens` reads them:
 * each screen's and scene's hues and figure band beside the anchors, and the outline of each masked figure. Then each
 * one's lead hue, red plus orange and near-black (LN9).
 */
function measured(root: string, workers: number): readonly string[] {
  const at = referencesAt(GAME);
  const margin = TARGETS["art.hue-margin"].value;
  if (typeof margin !== "number") throw new Error("targets.ts art.hue-margin has no number");
  // A folder of screens brings the scenes beside it; a proof of scenes alone has only theirs.
  const screens = existsSync(join(root, SCREENS_FOLDER));
  const batch = readBatch(join(root, screens ? SCREENS_FOLDER : SCENES_FOLDER), { name: `${GAME}'s composed screens and scenes`, ...(screens ? { screens: true } : { scenes: true }) });
  const holds = (k: string) => batch.pictures.some((p) => p.kind === k);
  const parts: Part[] = [...(holds("screen") ? (["screens", "outline"] as const) : []), ...(holds("scene") ? (["scenes"] as const) : [])];
  if (parts.length === 0) return ["  the art check: no screen or scene to read"];
  const report = artCheck({ batch, refs: referencesFor(GAME, at), refsFrom: refsLine(at), margin: margin / 100, wanted: null, parts, workers });
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  // Cached by the reading above: the same pictures, measured once.
  const colour = measureScreens(
    batch.pictures.map((p) => ({ path: p.path })),
    workers,
  ).map((m, i) => `    ${batch.pictures[i]!.file}: ${"error" in m ? m.error : `lead ${m.hues.lead} ${pct(m.hues.lead_share)}, bands of 5% or more ${m.hues.over_5.join(" ")}, red plus orange ${pct(m.colour.bands.red + m.colour.bands.orange)}, near-black ${pct(m.colour.black)}`}`);
  return [...formatReport(report).map((l) => l.replaceAll(root, shown(root))), "  each picture's colour (its lead hue band by share of the saturated pixels; red plus orange and near-black of all its pixels):", ...colour];
}

/** Writes a folder's record of what the tool wrote there now, after removing what it wrote before and not now. */
function keep<W extends Shot>(out: string, record: string, build: string, written: readonly W[]): string[] {
  const gone = dropStale(out, record, new Set(written.map((w) => w.file)));
  const kept: Kept<W> = { build, at: new Date().toISOString(), screens: written };
  writeFileSync(join(out, record), `${JSON.stringify(kept, null, 1)}\n`);
  return gone;
}

async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      list: { type: "boolean", default: false },
      tag: { type: "string", multiple: true, default: [] },
      id: { type: "string", multiple: true, default: [] },
      limit: { type: "string" },
      size: { type: "string", multiple: true, default: [] },
      out: { type: "string" },
      workers: { type: "string", default: "1" },
      "no-check": { type: "boolean", default: false },
    },
  });
  const workers = Number(values.workers);
  if (!Number.isInteger(workers) || workers < 1) throw new Error("--workers needs a whole number of 1 or more");
  const limit = values.limit === undefined ? null : Number(values.limit);
  if (limit !== null && (!Number.isInteger(limit) || limit < 1)) throw new Error("--limit needs a whole number of 1 or more");
  const sizes: readonly Size[] = values.size.length > 0 ? values.size.map(parseSize) : SIZE_GRID.map(([width, height]) => ({ width, height }));
  const asked = values.tag.length > 0 || values.id.length > 0;
  // A proof's pictures are not the slice's: they never go where the gate measures.
  if (asked && values.out === undefined && !values.list) throw new Error("--tag and --id pick frames for a proof: name its folder with --out (the art run's screens and scenes are the compose: and intro-screen: frames alone)");
  const runs = artRuns(GAME);
  const art = GAME_ART[GAME];
  if (values.out === undefined && (runs === null || art === undefined)) throw new Error(`${GAME}'s art run is not on disk (set YARD_ART_RUNS, or pass --out)`);
  // The art run's layout: the screens in `screens/`, the scenes beside them in `scenes/`, where the art check reads them.
  const root = resolve(values.out ?? join(runs!, "final", art!.style));
  const dirs: Readonly<Record<Kind, string>> = { screen: join(root, SCREENS_FOLDER), scene: join(root, SCENES_FOLDER) };
  const where = whereOf(GAME, false);
  if (!existsSync(join(where.dist, "index.html"))) throw new Error(`no build at ${where.dist}: pnpm client:build --game ${GAME}`);

  const written: Written[] = [];
  const scenes: SceneWritten[] = [];
  const lost: string[] = [];
  let jobs: Job[] = [];
  const server = await serve(await freePort(), where.dist);
  let browser: Browser | null = null;
  try {
    browser = await launch();
    const gl = await openPage(browser, server.url, false);
    const frames = await pageFrames(gl.page);
    if (values.list) {
      for (const f of frames) console.log(`${f.id}  ${f.tags.join(" ")}`);
      console.log(`${frames.length} frames; ${frames.filter((f) => tagValue(f, COMPOSE) !== null).length} tagged ${COMPOSE}:<name>, ${frames.filter((f) => introScreen(f) !== null).length} tagged ${INTRO_SCREEN_TAG}:<n>`);
      return 0;
    }
    jobs = jobsOf(frames, values.tag, values.id, limit);
    if (!asked) lost.push(...missingPages(frames));
    for (const l of lost) console.log(l);
    if (jobs.length === 0) {
      console.log(asked ? `no frame of the build carries ${[...values.tag, ...values.id.map((i) => `id ${i}`)].join(", ")}` : `the build gives no frame tagged ${COMPOSE}:<name> or ${INTRO_SCREEN_TAG}:<n>: build the slice's client (pnpm client:build --game ${GAME}), or pick a proof's frames with --tag and --out`);
      return 1;
    }
    if (jobs.some((j) => j.kind === "screen")) mkdirSync(join(dirs.screen, "masks"), { recursive: true });
    if (jobs.some((j) => j.kind === "scene")) mkdirSync(dirs.scene, { recursive: true });
    // The fallback draws each figure as an image of its picture, the same at every size; a scene needs none.
    const fallback = jobs.some((j) => j.kind === "screen") ? await openPage(browser, server.url, true) : null;
    for (const job of jobs) {
      if (job.kind === "scene") {
        for (const size of sizes) {
          const w = await composeScene(gl, job, size, dirs.scene);
          scenes.push(w);
          console.log(`${SCENES_FOLDER}/${w.file}: frame ${w.frame}, picture ${w.picture ?? "none"}${w.standIn ? " (its stand-in: the game has no picture under the key yet)" : ""}${w.problems.length === 0 ? "" : `; ${w.problems.length} problems`}`);
          for (const p of w.problems.slice(0, 6)) console.log(`  ${p}`);
        }
        continue;
      }
      await load(fallback!.page, job.frame, sizes[0]!, false);
      const srcs = await fallback!.page.evaluate(pictures);
      for (const size of sizes) {
        const w = await compose(gl, job, size, srcs, dirs.screen);
        written.push(w);
        console.log(`${SCREENS_FOLDER}/${w.file}: frame ${w.frame}, ${w.figures.length} figures${w.problems.length === 0 ? "" : `; ${w.problems.length} problems`}`);
        for (const p of w.problems.slice(0, 6)) console.log(`  ${p}`);
      }
    }
  } finally {
    await browser?.close();
    server.close();
  }

  // The build's page names its hashed scripts, so its hash names the build the pictures were taken from.
  const hash = createHash("sha256").update(readFileSync(join(where.dist, "index.html"))).digest("hex").slice(0, 12);
  const build = `${relative(YARD, where.dist)} (index.html ${hash})`;
  // Each folder there is gets this run's record, and what the tool wrote there before and not now goes; a folder the
  // run had nothing for is not made.
  const gone = [
    ...(existsSync(dirs.screen) ? keep(dirs.screen, RECORD.screen, build, written) : []),
    ...(existsSync(dirs.scene) ? keep(dirs.scene, RECORD.scene, build, scenes).map((f) => `${SCENES_FOLDER}/${f}`) : []),
  ];
  console.log(`${written.length} screens and ${scenes.length} scenes of ${jobs.length} frames at ${sizes.map(sizeName).join(", ")} into ${shown(root)}, from the build ${build}${gone.length === 0 ? "" : `; removed ${gone.length} this tool wrote before: ${gone.join(", ")}`}`);
  if (!values["no-check"]) for (const l of measured(root, workers)) console.log(l);
  return lost.length > 0 || [...written, ...scenes].some((w) => w.problems.length > 0) ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
