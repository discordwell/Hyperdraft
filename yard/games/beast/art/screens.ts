// Beast's composed screens and scenes (T7; L57 "judged on a composed game screen", L58): the client's own frames,
// photographed whole at every size of the grid into the art run's `final/gloss/`, where `art.screens` measures them.
//
// - A frame tagged `compose:<name>` is a composed screen, with the mechanic's furniture on it, written to
//   `screens/<name>-<w>x<h>.png`. Each screen gets its figure mask in `screens/masks/<same name>` (white figures on
//   black): each figure's picture, cut to its alpha box, drawn into the box the stage says it stands in
//   (`__yard.stage()`) with the lean and the turn the stage draws it at, less what the page draws over the stage (a
//   cage's bars and door, a plate), so the outline check reads each figure's edge where a player sees it on its
//   ground. Regression (G1 r2, 2026-12-17): the mask stood every figure upright and whole, so a fallen body leaning 3 px
//   and a moth behind the open cage's bars read their edges off the figure, on the floor and on the bars: 9 of the 88
//   `art.outline` faults of G1 r1 were the mask's alone. A screen is drawn on the shell's 2D
//   stage, with WebGL2 taken from the page, even where the game has its own 3D stage (client/skin/theatre.tsx, LN367):
//   the 2D stage draws the kept style's pictures, which the masks are made from and the references were read on, and
//   a cube of the 3D stage's probe fits no picture (T7 r10, the screens unit).
// - A frame tagged `scene:<name>` is a scene shown whole (an intro screen), written to `scenes/<name>-<w>x<h>.png`,
//   beside the screens, where the art check reads it on a scene's own lines, from the page as a player's browser
//   draws it. A scene has no mask: its figures are
//   painted into its picture, and no part reads a scene's outline. A `scene:<n>` whose value is a whole number is the
//   client template's own tag (facts.tsx `place`: how many of a row scene's pictures are gone on from), not a scene
//   to compose.
//
// Then the art check reads the folders and prints each screen's and scene's hues and figure band beside the anchors.
// It serves the build (`pnpm client:build --game beast` writes it), opens each frame frozen, as the frames runner does
// (packages/shell/gfx/run.ts), and closes every browser and server it starts. Made from delve's tool
// (games/delve/art/screens.ts), with the scenes added (T7 r1, the screens unit). Run from yard/:
//
//   node games/beast/art/screens.ts                     every compose: and scene: frame, into final/gloss/
//   node games/beast/art/screens.ts --list              the build's frames and their tags, and nothing written
//   node games/beast/art/screens.ts --tag page:fight --limit 1 --out <folder>
//                                                       a proof on a build without those tags (never the final folder)
//   node games/beast/art/screens.ts --tag intro --scene --limit 1 --out <folder>
//                                                       the same, the picked frames composed as scenes
//   node games/beast/art/screens.ts --out <folder> --size 1920x1080 --no-check --hide '[data-plate-of]'
//                                                       a probe: every frame with what the selectors pick hidden, to
//                                                       read what one part adds to a screen (LN151; never the final folder)
//   node games/beast/art/screens.ts --dist <build> --out <folder> [--tag ... | --id ...]
//                                                       a proof on another build than the game's (a template's, built
//                                                       into a scratch folder; never the final folder)
//
// `--out` names the folder that holds `screens/` and `scenes/`, as `final/gloss/` does. Options: --size WxH (again
// for more; default the grid), --workers N (the art check's measure; default 1), --no-check (photograph only),
// --scene (with --tag or --id: the picked frames are scenes), --dist <folder> (serve that build, with --out).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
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
import type { Batch } from "../../../tools/art/check/batch.ts";
import { SCENES_FOLDER, SCREENS_FOLDER, readBatch } from "../../../tools/art/check/batch.ts";
import { artCheck, formatReport, referencesFor } from "../../../tools/art/check/check.ts";
import { GAME_ART, REPO, artRuns, referencesAt, refsLine } from "../../../tools/art/check/game.ts";
import { measureScreens } from "../../../tools/art/check/pixels.ts";
import type { Part } from "../../../tools/art/check/rules.ts";

const GAME = "beast";
/** The client's tags (client/shape.tsx `COMPOSE_TAG`, `SCENE_TAG`): `compose:<name>` and `scene:<name>`, one frame a name. */
const COMPOSE = "compose";
const SCENE = "scene";

type Kind = "screen" | "scene";
/** Where each kind goes under the output folder, as the art check reads them (tools/art/check/batch.ts). */
const FOLDER: Readonly<Record<Kind, string>> = { screen: SCREENS_FOLDER, scene: SCENES_FOLDER };
/** What this tool wrote last time, in each folder: a name it no longer writes is removed, and nothing else is. */
const RECORD: Readonly<Record<Kind, string>> = { screen: "screens.json", scene: "scenes.json" };
const KINDS: readonly Kind[] = ["screen", "scene"];

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/**
 * A figure as the stage stands it, in the page's pixels: its box as drawn upright, where its feet stand, and its lean
 * and turn in radians (packages/shell/src/page.ts `StageProbe`).
 */
type Placed = Box & { readonly id: string; readonly pose: string; readonly feet: { readonly x: number; readonly y: number }; readonly skew: number; readonly rotation: number };

/**
 * How the stage draws a figure about its feet (packages/shell/src/stage/actors.ts `draw`: the root's rotation, and its
 * lean as a skew on x of minus the lean), as a canvas transform's linear part `[a, b, c, d]`: a point `(x, y)` from the
 * feet lands at `(a x + c y, b x + d y)` from them. Pixi turns `(x, 0)` by the rotation and `(0, y)` by the rotation
 * less the skew (actors.ts `crown`).
 */
export function leanMatrix(skew: number, rotation: number): readonly [number, number, number, number] {
  return [Math.cos(rotation), Math.sin(rotation), -Math.sin(rotation + skew), Math.cos(rotation + skew)];
}

/**
 * The colour the stage's own canvas stands on while the page is photographed bare (`hiddenCut`): a pure green no
 * picture of the gloss holds (skin.tsx `PALETTE`), so a pixel the canvas draws always differs from it.
 */
export const BARE = "#00ff00";
/** How far apart two photographs of a pixel may be, summed over red, green and blue, and still be one pixel. */
export const SAME_BY = 12;

/**
 * Cuts from a mask (RGBA, figures white over alpha 127) each pixel the page draws over the stage: where the photograph
 * of the page and the same page with its stage's canvas hidden on `BARE` (`bare`) agree, what the player sees there is
 * the page's (a cage's bars, a plate), not a figure. Runs in node for the tests and in the page, as `__hiddenCut`.
 */
export function hiddenCut(mask: Uint8ClampedArray, photo: Uint8ClampedArray, bare: Uint8ClampedArray, same: number): void {
  for (let i = 0; i < mask.length; i += 4) {
    if (mask[i + 3]! <= 127) continue;
    if (Math.abs(photo[i]! - bare[i]!) + Math.abs(photo[i + 1]! - bare[i + 1]!) + Math.abs(photo[i + 2]! - bare[i + 2]!) <= same) mask[i + 3] = 0;
  }
}
/** One picture to compose: its name, its kind, and the frame it is photographed from. */
type Job = { readonly name: string; readonly kind: Kind; readonly frame: Frame };
type Written = { readonly file: string; readonly mask: string | null; readonly frame: string; readonly size: string; readonly figures: readonly Placed[]; readonly problems: readonly string[] };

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

/** A frame's scene name: the first `scene:` tag whose value is not a whole number (the template's count), or null. */
export function sceneOf(f: Frame): string | null {
  for (const t of f.tags) {
    if (!t.startsWith(`${SCENE}:`)) continue;
    const v = t.slice(SCENE.length + 1);
    if (v !== "" && !/^\d+$/.test(v)) return v;
  }
  return null;
}

const fileSafe = (name: string): string => name.replace(/[^a-zA-Z0-9_.-]+/g, "_");

/**
 * The pictures to compose: each frame tagged `compose:<name>` as a screen and each tagged `scene:<name>` as a scene,
 * under that name; or, with tags or ids asked for, the frames that carry them, a scene when it names one or `asScene`
 * says so and else a screen, under its name or else its id. One frame a name in each folder.
 */
export function jobsOf(frames: readonly Frame[], tags: readonly string[], ids: readonly string[], limit: number | null, asScene = false): Job[] {
  const asked = tags.length > 0 || ids.length > 0;
  const jobs: Job[] = [];
  for (const frame of frames) {
    const compose = tagValue(frame, COMPOSE);
    const scene = sceneOf(frame);
    if (asked) {
      if ((ids.length === 0 || ids.includes(frame.id)) && hasTags(frame, tags)) jobs.push({ name: fileSafe(scene ?? compose ?? frame.id), kind: scene !== null || asScene ? "scene" : "screen", frame });
      continue;
    }
    if (compose !== null) jobs.push({ name: fileSafe(compose), kind: "screen", frame });
    if (scene !== null) jobs.push({ name: fileSafe(scene), kind: "scene", frame });
  }
  const seen = new Map<string, string>();
  for (const j of jobs) {
    const key = `${j.kind}/${j.name}`;
    const other = seen.get(key);
    if (other !== undefined) throw new Error(`frames ${other} and ${j.frame.id} are both ${j.kind === "scene" ? SCENE : COMPOSE}:${j.name}: one frame a name`);
    seen.set(key, j.frame.id);
  }
  return limit === null ? jobs : jobs.slice(0, limit);
}

type Win = { __yard: ShellHooks };

/**
 * How a page is opened. `served`: as a player's browser draws it, the game's own 3D stage too (the scenes, and the
 * frames' list). `flat`: WebGL2 taken from the window, as the stage contract's `nowebgl2` case does
 * (packages/shell/gfx/input/stage-contract.spec.ts), so the shell draws its own 2D stage in place of the game's 3D one
 * (cinema/available.ts): the composed screens, whose figures are the kept style's pictures, so each mask fits its
 * figure and the screen reads against the style's references. `fallback`: `?nowebgl`, the stage's DOM fallback, whose
 * figures are images of their pictures.
 */
type Opening = "served" | "flat" | "fallback";

async function openPage(browser: Browser, url: string, how: Opening): Promise<{ readonly page: Page; readonly console: string[] }> {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const console: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => console.push(`page: ${e.message}`));
  if (how === "flat") await page.addInitScript(() => void Reflect.deleteProperty(window, "WebGL2RenderingContext"));
  await page.goto(`${url}${FROZEN_PAGE}${how === "fallback" ? "&nowebgl" : ""}`);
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
  if (HIDE.length > 0) await page.addStyleTag({ content: hideCss(HIDE) });
  return page.evaluate(() => (window as unknown as Win).__yard.errors());
}

/** A probe's selectors (`--hide`): what they pick is hidden in every frame photographed. */
let HIDE: readonly string[] = [];
/** The style a probe adds: each selector's parts hidden, keeping their room, so nothing else moves. */
export const hideCss = (selectors: readonly string[]): string => selectors.map((s) => `${s} { visibility: hidden !important; }`).join("\n");

/**
 * Run in the page: where the stage stands each figure now, in the page's pixels, and the stage's own box; `cinema` when
 * the game's own 3D stage drew (cinema/stage.tsx marks its canvas `data-cinema`), whose figures no mask of a picture fits.
 */
function standing(): { readonly stage: Box | null; readonly figures: readonly Placed[]; readonly cinema: boolean } {
  const probe = (window as unknown as Win).__yard.stage();
  const canvas = document.querySelector<HTMLCanvasElement>('[data-region="stage"] canvas');
  const cinema = document.querySelector("[data-region=\"stage\"] canvas[data-cinema]") !== null;
  if (probe === null || canvas === null) return { stage: null, figures: [], cinema };
  // The probe's boxes are on the canvas; the page may scale the whole design box (App.tsx).
  const r = canvas.getBoundingClientRect();
  const k = canvas.offsetWidth > 0 ? r.width / canvas.offsetWidth : 1;
  const region = (canvas.parentElement ?? canvas).getBoundingClientRect();
  const figures = probe.figures.flatMap((f) =>
    f.box === null || f.alpha <= 0 ? [] : [{ id: f.id, pose: f.pose, x: r.left + f.box.x * k, y: r.top + f.box.y * k, w: f.box.w * k, h: f.box.h * k, feet: { x: r.left + f.x * k, y: r.top + f.y * k }, skew: f.skew, rotation: f.rotation }],
  );
  return { stage: { x: region.left, y: region.top, w: region.width, h: region.height }, figures, cinema };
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
 * in, inside the stage, leaned and turned about its feet as the stage draws it (`leanMatrix`, handed in per figure). A
 * pixel is a figure's where that alpha is over half and the page draws nothing over the stage there (`hiddenCut`, put
 * on the window as `__hiddenCut`, between the photograph and the bare page).
 */
async function drawMask(a: {
  readonly width: number;
  readonly height: number;
  readonly stage: Box;
  readonly figures: readonly (Box & { readonly src: string; readonly feet: { readonly x: number; readonly y: number }; readonly m: readonly [number, number, number, number] })[];
  readonly photo: string;
  readonly bare: string;
  readonly same: number;
}): Promise<string> {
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
    g.save();
    g.transform(f.m[0], f.m[1], f.m[2], f.m[3], f.feet.x, f.feet.y);
    g.drawImage(c, b.left, b.top, b.right - b.left, b.bottom - b.top, f.x - f.feet.x, f.y - f.feet.y, f.w, f.h);
    g.restore();
  }
  g.restore();
  const px = g.getImageData(0, 0, a.width, a.height);
  const d = px.data;
  const pixels = (src: string) =>
    new Promise<Uint8ClampedArray>((done, fail) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = a.width;
        c.height = a.height;
        const cg = c.getContext("2d", { willReadFrequently: true });
        if (cg === null) return fail(new Error("no 2D canvas in the page"));
        cg.drawImage(img, 0, 0);
        done(cg.getImageData(0, 0, a.width, a.height).data);
      };
      img.onerror = () => fail(new Error("a photograph of the page would not load"));
      img.src = src;
    });
  const cut = (window as unknown as { __hiddenCut: (mask: Uint8ClampedArray, photo: Uint8ClampedArray, bare: Uint8ClampedArray, same: number) => void }).__hiddenCut;
  cut(d, await pixels(a.photo), await pixels(a.bare), a.same);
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

type Gl = { readonly page: Page; readonly console: string[] };

/** What the page said went wrong while a frame loaded: its own errors, an uncaught one, and art that would not load. */
const problemsOf = (gl: Gl, said: readonly string[]): string[] => [...said.map((e) => `page: ${e}`), ...gl.console.filter((e) => e.startsWith("page:") || e.includes("Failed to load resource"))];

/** Photographs one screen at one size and draws its mask. */
async function composeScreen(gl: Gl, job: Job, size: Size, srcs: Readonly<Record<string, string>>, dir: string): Promise<Written> {
  gl.console.length = 0;
  const file = `${job.name}-${sizeName(size)}.png`;
  const said = await load(gl.page, job.frame, size);
  const shot = await gl.page.screenshot();
  const at = await gl.page.evaluate(standing);
  // The same page with the stage's canvas hidden on a colour no picture holds: what still stands there is the page's.
  const bareCss = await gl.page.addStyleTag({ content: `[data-region="stage"] canvas { visibility: hidden !important; } [data-region="stage"] { background: ${BARE} !important; }` });
  const bare = await gl.page.screenshot();
  await bareCss.evaluate((el) => (el as Element).remove());
  await gl.page.addScriptTag({ content: `window.__hiddenCut = ${hiddenCut.toString()};` });
  const problems = problemsOf(gl, said);
  if (at.cinema) problems.push("stage: the game's own 3D stage drew where the shell's 2D stage was asked for, so no mask fits its figures");
  const drawn = at.figures.flatMap((f) => {
    const src = srcs[f.id];
    if (src === undefined) problems.push(`mask: figure ${f.id} stands on the stage and the stage's fallback draws no picture of it`);
    return src === undefined ? [] : [{ x: f.x, y: f.y, w: f.w, h: f.h, src, feet: f.feet, m: leanMatrix(f.skew, f.rotation) }];
  });
  const stage = at.stage ?? { x: 0, y: 0, w: 0, h: 0 };
  const png = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`;
  const url = await gl.page.evaluate(drawMask, { width: size.width, height: size.height, stage, figures: drawn, photo: png(shot), bare: png(bare), same: SAME_BY });
  if (!PNG.test(url)) throw new Error(`${file}: the page gave no PNG for the mask`);
  writeFileSync(join(dir, file), shot);
  writeFileSync(join(dir, "masks", file), Buffer.from(url.replace(PNG, ""), "base64"));
  return { file, mask: `masks/${file}`, frame: job.frame.id, size: sizeName(size), figures: at.figures, problems };
}

/** Photographs one scene at one size: the page whole, as the player sees it. */
async function composeScene(gl: Gl, job: Job, size: Size, dir: string): Promise<Written> {
  gl.console.length = 0;
  const file = `${job.name}-${sizeName(size)}.png`;
  const said = await load(gl.page, job.frame, size);
  writeFileSync(join(dir, file), await gl.page.screenshot());
  return { file, mask: null, frame: job.frame.id, size: sizeName(size), figures: [], problems: problemsOf(gl, said) };
}

type Kept = { readonly build: string; readonly at: string; readonly screens: readonly Written[] };

/** Removes the pictures and masks this tool wrote last time in a folder and does not write now; every other file stays. */
function dropStale(dir: string, record: string, now: ReadonlySet<string>): string[] {
  const f = join(dir, record);
  if (!existsSync(f)) return [];
  let last: Kept;
  try {
    last = JSON.parse(readFileSync(f, "utf8")) as Kept;
  } catch {
    return [];
  }
  const gone: string[] = [];
  for (const s of last.screens ?? []) {
    if (now.has(s.file) || s.file.includes("/") || s.file.includes("..")) continue;
    rmSync(join(dir, s.file), { force: true });
    rmSync(join(dir, "masks", s.file), { force: true });
    gone.push(s.file);
  }
  return gone;
}

/** A folder as a line shows it: from the repository's root when it is inside it. */
const shown = (dir: string): string => (dir.startsWith(REPO) ? relative(REPO, dir) : dir);

const holdsPictures = (dir: string): boolean => existsSync(dir) && readdirSync(dir).some((f) => /\.(png|webp|jpe?g)$/i.test(f));

/**
 * The art check's parts on the folder, read as `art.screens` reads it: each screen's hues and figure band beside the
 * anchors and the outline of each masked figure, and each scene beside a scene's own lines. Then each picture's lead
 * hue, red plus orange and near-black (LN9 of the first game: no picture leans red or orange).
 */
function measured(root: string, workers: number): readonly string[] {
  const screens = join(root, SCREENS_FOLDER);
  const scenes = join(root, SCENES_FOLDER);
  // The scenes beside a folder of screens are read with it (batch.ts); a folder of scenes alone is read as scenes.
  const batch: Batch | null = holdsPictures(screens) ? readBatch(screens, { name: `${GAME}'s composed screens`, screens: true }) : holdsPictures(scenes) ? readBatch(scenes, { name: `${GAME}'s composed scenes`, scenes: true }) : null;
  if (batch === null) return [`  no screen or scene in ${shown(root)} to measure`];
  const at = referencesAt(GAME);
  const margin = TARGETS["art.hue-margin"].value;
  if (typeof margin !== "number") throw new Error("targets.ts art.hue-margin has no number");
  const parts: Part[] = [...(batch.pictures.some((p) => p.kind === "screen") ? (["screens", "outline"] as const) : []), ...(batch.pictures.some((p) => p.kind === "scene") ? (["scenes"] as const) : [])];
  const report = artCheck({ batch, refs: referencesFor(GAME, at), refsFrom: refsLine(at), margin: margin / 100, wanted: null, parts, workers });
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  // Cached by the reading above: the same pictures, measured once.
  const colour = measureScreens(
    batch.pictures.map((p) => ({ path: p.path })),
    workers,
  ).map((m, i) => `    ${batch.pictures[i]!.file}: ${"error" in m ? m.error : `lead ${m.hues.lead} ${pct(m.hues.lead_share)}, bands of 5% or more ${m.hues.over_5.join(" ")}, red plus orange ${pct(m.colour.bands.red + m.colour.bands.orange)}, near-black ${pct(m.colour.black)}`}`);
  return [...formatReport(report).map((l) => l.replaceAll(root, shown(root))), "  each picture's colour (its lead hue band by share of the saturated pixels; red plus orange and near-black of all its pixels):", ...colour];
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
      scene: { type: "boolean", default: false },
      hide: { type: "string", multiple: true, default: [] },
      dist: { type: "string" },
    },
  });
  if (values.hide.length > 0 && values.out === undefined) throw new Error("--hide is a probe: name its folder with --out, never the final folder");
  if (values.dist !== undefined && values.out === undefined && !values.list) throw new Error("--dist serves another build, for a proof: name its folder with --out, never the final folder");
  HIDE = values.hide;
  const workers = Number(values.workers);
  if (!Number.isInteger(workers) || workers < 1) throw new Error("--workers needs a whole number of 1 or more");
  const limit = values.limit === undefined ? null : Number(values.limit);
  if (limit !== null && (!Number.isInteger(limit) || limit < 1)) throw new Error("--limit needs a whole number of 1 or more");
  const sizes: readonly Size[] = values.size.length > 0 ? values.size.map(parseSize) : SIZE_GRID.map(([width, height]) => ({ width, height }));
  const asked = values.tag.length > 0 || values.id.length > 0;
  // A proof's pictures are not the slice's: they never go where the gate measures.
  if (values.scene && !asked) throw new Error("--scene composes the frames --tag or --id picks as scenes: pick them");
  if (asked && values.out === undefined && !values.list) throw new Error("--tag and --id pick frames for a proof: name its folder with --out (the art run's screens and scenes are the compose: and scene: frames alone)");
  const runs = artRuns(GAME);
  const art = GAME_ART[GAME];
  if (values.out === undefined && (runs === null || art === undefined)) throw new Error(`${GAME}'s art run is not on disk (set YARD_ART_RUNS, or pass --out)`);
  const root = resolve(values.out ?? join(runs!, "final", art!.style));
  const dirOf = (k: Kind): string => join(root, FOLDER[k]);
  const dist = values.dist === undefined ? whereOf(GAME, false).dist : resolve(values.dist);
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build at ${dist}: pnpm client:build --game ${GAME}`);

  const server = await serve(await freePort(), dist);
  const written: Record<Kind, Written[]> = { screen: [], scene: [] };
  // Launched inside the try, so a browser that will not start still closes the server.
  let browser: Browser | null = null;
  try {
    browser = await launch();
    const gl = await openPage(browser, server.url, "served");
    const frames = await pageFrames(gl.page);
    if (values.list) {
      for (const f of frames) console.log(`${f.id}  ${f.tags.join(" ")}`);
      console.log(`${frames.length} frames; ${frames.filter((f) => tagValue(f, COMPOSE) !== null).length} tagged ${COMPOSE}:<name>, ${frames.filter((f) => sceneOf(f) !== null).length} tagged ${SCENE}:<name>`);
      return 0;
    }
    const jobs = jobsOf(frames, values.tag, values.id, limit, values.scene);
    if (jobs.length === 0) {
      console.log(asked ? `no frame of the build carries ${[...values.tag, ...values.id.map((i) => `id ${i}`)].join(", ")}` : `the build gives no frame tagged ${COMPOSE}:<name> or ${SCENE}:<name>: build the slice's client (pnpm client:build --game ${GAME}), or pick a proof's frames with --tag and --out`);
      return 1;
    }
    const screenJobs = jobs.filter((j) => j.kind === "screen");
    if (screenJobs.length > 0) mkdirSync(join(dirOf("screen"), "masks"), { recursive: true });
    if (jobs.some((j) => j.kind === "scene")) mkdirSync(dirOf("scene"), { recursive: true });
    // Only screens need these: the shell's 2D stage, and the fallback, which draws each figure as an image of its
    // picture, the same at every size.
    const flat = screenJobs.length > 0 ? await openPage(browser, server.url, "flat") : null;
    const fallback = screenJobs.length > 0 ? await openPage(browser, server.url, "fallback") : null;
    for (const job of jobs) {
      let srcs: Readonly<Record<string, string>> = {};
      if (job.kind === "screen" && fallback !== null) {
        await load(fallback.page, job.frame, sizes[0]!, false);
        srcs = await fallback.page.evaluate(pictures);
      }
      for (const size of sizes) {
        const w = job.kind === "screen" ? await composeScreen(flat!, job, size, srcs, dirOf("screen")) : await composeScene(gl, job, size, dirOf("scene"));
        written[job.kind].push(w);
        console.log(`${FOLDER[job.kind]}/${w.file}: frame ${w.frame}${job.kind === "screen" ? `, ${w.figures.length} figures` : ""}${w.problems.length === 0 ? "" : `; ${w.problems.length} problems`}`);
        for (const p of w.problems.slice(0, 6)) console.log(`  ${p}`);
      }
    }
  } finally {
    await browser?.close();
    server.close();
  }

  // The build's page names its hashed scripts, so its hash names the build the pictures were taken from.
  const hash = createHash("sha256").update(readFileSync(join(dist, "index.html"))).digest("hex").slice(0, 12);
  const build = `${relative(YARD, dist)} (index.html ${hash})`;
  const at = new Date().toISOString();
  for (const k of KINDS) {
    const dir = dirOf(k);
    // A folder this run wrote nothing to and never wrote before is left unmade.
    if (!existsSync(dir)) continue;
    const gone = dropStale(dir, RECORD[k], new Set(written[k].map((w) => w.file)));
    const record: Kept = { build, at, screens: written[k] };
    writeFileSync(join(dir, RECORD[k]), `${JSON.stringify(record, null, 1)}\n`);
    const of = new Set(written[k].map((w) => w.frame)).size;
    console.log(`${written[k].length} ${FOLDER[k]} of ${of} frames at ${sizes.map(sizeName).join(", ")} into ${shown(dir)}, from the build ${build}${gone.length === 0 ? "" : `; removed ${gone.length} this tool wrote before: ${gone.join(", ")}`}`);
  }
  if (!values["no-check"]) for (const l of measured(root, workers)) console.log(l);
  return KINDS.some((k) => written[k].some((w) => w.problems.length > 0)) ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
