// Only Skating's composed screens (T7; L57 "judged on a composed game screen", L58): the client's own frames,
// photographed whole with the mechanic's furniture on them, at every size of the grid, into the art run's
// `final/<style>/screens/` (the manifest's `art.style`: `vigil` since T7 r5), where `art.screens` measures them. The
// screens are the frames tagged `compose:<name>` (client/shape.tsx `COMPOSED`: fight, hard, boss, run, home, last,
// offer).
//
// The stage is photographed as a player sees it: the game's own 3D stage (client/skin/theatre.tsx, the stage table's
// renderer; LN369, LN527) drawn by Chromium's software GL (`SOFTWARE`, the flags the picture diff draws by, so a shot
// is the same on every machine), the kept style's pictures being renders of that same code. Each screen gets its
// figure mask in `masks/<same name>` (white figures on black), drawn from the boxes the stage says it stands each
// figure in (`__yard.stage()`): each figure's picture as the stage's 2D fallback draws it (`?nowebgl`: vigil's final,
// or its stand-in), cut to its alpha box and stood in its box. The 3D stage's box is a square over the figure's feet
// (packages/shell/src/cinema/stage.tsx), so the picture keeps its own shape there, its height the box's and its feet on
// the box's foot; the 2D stage's box is the picture's own. A shot whose stage drew no 3D stage (a browser with no
// WebGL2) is a problem, named on its line.
//
// A scene shown whole is photographed as the player sees it, picture and lines, at every size of the grid into
// `final/<style>/scenes/`, where `art.screens` reads it beside the screens against the references' readings for
// scenes: each intro screen (frames tagged `intro-screen:<n>`, B5.24-intro-pictured) as `intro-<n>-<W>x<H>.png`, and
// each picture of a scene the run plays as it comes to a row of its map, an act's close among them (frames tagged
// `scene:<k>`, client/facts.tsx), under its frame's id. Then the art check reads both folders and prints each one's
// hues and figure band beside the anchors, and the home at 1024 by 768 against the accepted screens' busy line (LN314,
// T6's referee's finding 5).
//
// Delve's tool (games/delve/art/screens.ts) made this game's (T7 r1 unit screens, 2026-12-15; the 3D stage and the
// manifest's style, T7 r5 unit frames, 2026-12-20). The game's manifest names it (`art.screens`), so a gate runs it
// with no arguments when the screens are not of the build it gates (harness/run/records.ts). It serves the build
// (`pnpm client:build --game only-skating` writes it), opens each frame frozen, as the frames runner does
// (packages/shell/gfx/run.ts), in one browser (`slots.browsers`), and closes every browser and server it starts. Run
// from yard/:
//
//   node games/only-skating/art/screens.ts              every frame tagged compose:<name> into final/<style>/screens/,
//                                                       every intro-screen:<n> and scene:<k> into final/<style>/scenes/
//   node games/only-skating/art/screens.ts --list       the build's frames and their tags, and nothing written
//   node games/only-skating/art/screens.ts --tag page:fight --limit 1 --out <folder>
//                                                       a proof, into <folder>/screens and <folder>/scenes as the art
//                                                       run lays them out (never the final folder)
//
// Options: --size WxH (again for more; default the grid), --workers N (the art check's measure; default 1),
// --no-check (photograph only), --dist <folder> (a proof's build made elsewhere, as `vite build --outDir`; with --out
// or --list only).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { SIZE_GRID, TARGETS } from "../../../harness/targets.ts";
import { SOFTWARE } from "../../../loops/picture-diff.ts";
import { openInSlot } from "../../../packages/lock/src/index.ts";
import { FROZEN_PAGE, LAUNCH } from "../../../packages/shell/gfx/browser.ts";
import type { Frame } from "../../../packages/shell/gfx/frames.ts";
import { YARD, hasTags, pageFrames, tagValue } from "../../../packages/shell/gfx/frames.ts";
import { whereOf } from "../../../packages/shell/gfx/run.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import type { ShellHooks } from "../../../packages/shell/src/page.ts";
import { ATTR, INTRO_SCREEN_TAG, SCENE_OVER, introScreenOf } from "../../../packages/shell/src/page.ts";
import { SCENES_FOLDER, maskOf, readBatch } from "../../../tools/art/check/batch.ts";
import { artCheck, formatReport, referencesFor } from "../../../tools/art/check/check.ts";
import { GAME_ART, REPO, artRuns, referencesAt, refsLine } from "../../../tools/art/check/game.ts";
import { measureScreens } from "../../../tools/art/check/pixels.ts";
import type { Part } from "../../../tools/art/check/rules.ts";
import { OUTLINE_DE } from "../../../tools/art/check/rules.ts";

const GAME = "only-skating";
/** The client's tag for a composed screen (client/shape.tsx `composeTag`): `compose:<name>`, one frame a name. */
const COMPOSE = "compose";
/** The client's tag for a picture of a scene the run plays on its map (client/facts.tsx): `scene:<k>`, k pictures gone on from. */
const ROW_SCENE = "scene";
/**
 * The screen LN314 names (T6's referee's finding 5: the home at 1024 by 768 comes under the busy line), read against
 * the accepted screens' figure band at its width after every run that composes it. `home` is client/shape.tsx
 * `COMPOSED`'s; plain node cannot load the client's .tsx, so the name is written here.
 */
export const WATCHED = { name: "home", size: "1024x768", row: "LN314" } as const;
/** The folder of the screens, beside the scenes' (batch.ts reads `../scenes` with a folder of screens). */
const SCREENS_FOLDER = "screens";
/** What this tool wrote last time in each folder: a name it no longer writes is removed, and nothing else is. */
const RECORD = { screen: "screens.json", scene: "scenes.json" } as const;

type Browser = Awaited<ReturnType<(typeof import("../../../packages/shell/gfx/browser.ts"))["launch"]>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A figure as the stage stands it, in the page's pixels. */
type Placed = Box & { readonly id: string; readonly pose: string };
/** A composed screen, with its figure mask; or a scene shown whole (an intro's screen, a row's scene), with no mask. */
type Kind = "screen" | "scene";
/** One picture to compose: what it is, its name, and the frame it is photographed from. */
export type Job = { readonly kind: Kind; readonly name: string; readonly frame: Frame };
type Shot = { readonly file: string; readonly frame: string; readonly size: string; readonly problems: readonly string[] };
type Written = Shot & { readonly mask: string; readonly figures: readonly Placed[] };
/** A scene as written: the intro's picture it drew (an art key) and whether that was its stand-in; null off the intro. */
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

type Chromium = { launch(o: typeof LAUNCH & { readonly args?: readonly string[] }): Promise<Browser> };

/**
 * The graphics loop's Chromium (packages/shell/gfx/browser.ts `LAUNCH`, Playwright from the shell's package) drawing
 * WebGL in software (`SOFTWARE`), opened in the machine's browser slot as `launch` opens it.
 */
async function launchSoftware(): Promise<Browser> {
  const pw = createRequire(join(YARD, "packages/shell/package.json")).resolve("@playwright/test");
  const mod = (await import(pathToFileURL(pw).href)) as { readonly chromium?: Chromium; readonly default?: { readonly chromium: Chromium } };
  const chromium = mod.chromium ?? mod.default!.chromium;
  return openInSlot("a browser of only-skating's screens tool", () => chromium.launch({ ...LAUNCH, args: [...SOFTWARE] }));
}

/** The intro's screen a frame draws, from 1, when it is tagged `intro-screen:<n>`; else null. */
function introScreen(f: Frame): number | null {
  return tagValue(f, INTRO_SCREEN_TAG) === null ? null : introScreenOf(f.tags) + 1;
}

/** The pictures of a row's scene a frame has gone on from, when it is tagged `scene:<k>`; else null. */
function rowScene(f: Frame): number | null {
  const v = tagValue(f, ROW_SCENE);
  return v === null || !/^\d+$/.test(v) ? null : Number(v);
}

/** A frame shown whole as a scene: an intro screen or a picture of a row's scene. */
const isScene = (f: Frame): boolean => introScreen(f) !== null || rowScene(f) !== null;

/**
 * What to compose: each frame tagged `compose:<name>`, a screen under its name; each frame tagged `intro-screen:<n>`, a
 * scene named `intro-<n>`; and each frame tagged `scene:<k>`, a scene under its frame's id. With tags or ids asked for,
 * the first `limit` frames that carry them, each under its id, since no two frames share one (frames.ts `checkFrames`)
 * while a frame's id may be another's compose name; a scene where it is one, else a screen.
 */
export function jobsOf(frames: readonly Frame[], tags: readonly string[], ids: readonly string[], limit: number | null): Job[] {
  const asked = tags.length > 0 || ids.length > 0;
  const picked = frames.filter((f) => (asked ? (ids.length === 0 || ids.includes(f.id)) && hasTags(f, tags) : tagValue(f, COMPOSE) !== null || isScene(f)));
  const jobs = (limit === null ? picked : picked.slice(0, limit)).map((frame): Job => {
    const n = introScreen(frame);
    const scene = isScene(frame);
    const name = asked ? frame.id : n !== null ? `intro-${n}` : scene ? frame.id : tagValue(frame, COMPOSE)!;
    return { kind: scene ? "scene" : "screen", name: name.replace(/[^a-zA-Z0-9_.-]+/g, "_"), frame };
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

/**
 * How a page of the frozen build is opened: `stage`, as a player sees it, the 3D stage drawn; `fallback`, `?nowebgl`,
 * the stage's DOM fallback, whose figures are images of their pictures; `mask`, the 3D stage drawing its figures'
 * silhouette (`silhouettes`).
 */
type How = "stage" | "fallback" | "mask";

/** Opens the frozen build as `how` says. */
async function openPage(browser: Browser, url: string, how: How): Promise<{ readonly page: Page; readonly console: string[] }> {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const console: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => console.push(`page: ${e.message}`));
  if (how === "mask") await page.addInitScript(silhouettes);
  await page.goto(`${url}${FROZEN_PAGE}${how === "fallback" ? "&nowebgl" : ""}`);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  return { page, console };
}

/**
 * Run in the mask page before its scripts: every WebGL2 context draws its figures' silhouette. The 3D stage draws a
 * frame in two passes (packages/shell/src/cinema/scene.tsx `draw`): the place, then, after a clear of the depth alone,
 * its figures. From that clear the colour is cleared to white too, and every draw of the figures' pass blends to
 * white times one less the fragment's alpha, so each pixel is as dark as the figures cover it: a figure black, a glow
 * grey by how little it covers, the ground white. Its exact shape, as the stage draws it, from its own drawing.
 */
function silhouettes(): void {
  const gl = WebGL2RenderingContext.prototype as unknown as Record<string, (this: WebGL2RenderingContext, ...a: unknown[]) => unknown>;
  let figures = false;
  const clear = gl["clear"]!;
  gl["clear"] = function (this: WebGL2RenderingContext, ...a: unknown[]) {
    const bits = a[0] as number;
    if (bits === this.DEPTH_BUFFER_BIT) {
      figures = true;
      this.clearColor(1, 1, 1, 1);
      return clear.call(this, this.COLOR_BUFFER_BIT | this.DEPTH_BUFFER_BIT);
    }
    if ((bits & this.COLOR_BUFFER_BIT) !== 0) figures = false;
    return clear.call(this, ...a);
  };
  for (const name of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements"]) {
    const draw = gl[name];
    if (draw === undefined) continue;
    gl[name] = function (this: WebGL2RenderingContext, ...a: unknown[]) {
      if (figures) {
        this.enable(this.BLEND);
        this.blendEquation(this.FUNC_ADD);
        this.blendFuncSeparate(this.ZERO, this.ONE_MINUS_SRC_ALPHA, this.ZERO, this.ONE);
      }
      return draw.call(this, ...a);
    };
  }
}

/** The mask page's style at a shot: the stage's canvas alone, everything drawn over or round it hidden. */
const CANVAS_ALONE = `body * { visibility: hidden !important; } [data-region="stage"] canvas { visibility: visible !important; }`;

/**
 * The colour the stage's canvas stands on while the page is photographed bare: a pure green the look's inks never
 * reach (client/skin/palette.ts), so a pixel the 3D stage draws always differs from it (beast's tool, `BARE`).
 */
const BARE = "#00ff00";
/** The page's style for its bare shot: the stage's canvas hidden on `BARE`, so what still stands there is the page's. */
const CANVAS_BARE = `[data-region="stage"] canvas { visibility: hidden !important; } [data-region="stage"] { background: ${BARE} !important; }`;
/** How far apart two photographs of a pixel may be, summed over red, green and blue, and still be one pixel. */
const SAME_BY = 12;

/**
 * Run in the page: the figure mask from a shot of the mask page (`silhouette`, a PNG's data address), white where the
 * figures cover more than half of a pixel inside the stage's box, black elsewhere, less every pixel the page draws over
 * the stage (a landing's ring, a plate): there the photograph of the page (`photo`) and its bare shot (`bare`) agree.
 */
async function maskOfShot(a: { readonly silhouette: string; readonly photo: string; readonly bare: string; readonly same: number; readonly width: number; readonly height: number; readonly stage: Box }): Promise<string> {
  const c = document.createElement("canvas");
  c.width = a.width;
  c.height = a.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (g === null) throw new Error("no 2D canvas in the page");
  const pixels = async (src: string): Promise<Uint8ClampedArray> => {
    const img = new Image();
    await new Promise<void>((done, fail) => {
      img.onload = () => done();
      img.onerror = () => fail(new Error("a shot did not load"));
      img.src = src;
    });
    g.clearRect(0, 0, a.width, a.height);
    g.drawImage(img, 0, 0);
    return g.getImageData(0, 0, a.width, a.height).data;
  };
  const photo = await pixels(a.photo);
  const bare = await pixels(a.bare);
  await pixels(a.silhouette);
  const px = g.getImageData(0, 0, a.width, a.height);
  const d = px.data;
  const x0 = Math.max(0, Math.floor(a.stage.x));
  const y0 = Math.max(0, Math.floor(a.stage.y));
  const x1 = Math.min(a.width, Math.ceil(a.stage.x + a.stage.w));
  const y1 = Math.min(a.height, Math.ceil(a.stage.y + a.stage.h));
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      const inside = x >= x0 && x < x1 && y >= y0 && y < y1;
      const covered = inside && (d[i]! + d[i + 1]! + d[i + 2]!) / 3 < 128;
      const page = Math.abs(photo[i]! - bare[i]!) + Math.abs(photo[i + 1]! - bare[i + 1]!) + Math.abs(photo[i + 2]! - bare[i + 2]!) <= a.same;
      const v = covered && !page ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
  g.putImageData(px, 0, 0);
  return c.toDataURL("image/png");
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

/**
 * Run in the page: where the stage stands each figure now, in the page's pixels, and the stage's own box; `cinema` when
 * the game's own 3D stage drew (packages/shell/src/cinema/stage.tsx marks its canvas `data-cinema`).
 */
function standing(): { readonly stage: Box | null; readonly figures: readonly Placed[]; readonly cinema: boolean } {
  const probe = (window as unknown as Win).__yard.stage();
  const canvas = document.querySelector<HTMLCanvasElement>('[data-region="stage"] canvas');
  const cinema = canvas?.hasAttribute("data-cinema") === true;
  if (probe === null || canvas === null) return { stage: null, figures: [], cinema };
  // The probe's boxes are on the canvas; the page may scale the whole design box (App.tsx).
  const r = canvas.getBoundingClientRect();
  const k = canvas.offsetWidth > 0 ? r.width / canvas.offsetWidth : 1;
  const region = (canvas.parentElement ?? canvas).getBoundingClientRect();
  const figures = probe.figures.flatMap((f) => (f.box === null || f.alpha <= 0 ? [] : [{ id: f.id, pose: f.pose, x: r.left + f.box.x * k, y: r.top + f.box.y * k, w: f.box.w * k, h: f.box.h * k }]));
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
 * Run in the page: the 2D fallback's figure mask, white figures on black at the page's size. Each picture is cut to its
 * alpha box as the stage measures it (packages/shell/src/stage/actors.ts `raster` and `measure`: a drawing rasterized
 * at twice its size, the box read from a copy at most 256 px long, alpha over 16) and drawn into the box the stage
 * stands it in, inside the stage. A pixel is a figure's where that alpha is over half.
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

/**
 * The pages a screen is photographed on: the stage as a player sees it, the mask page (the 3D stage's silhouettes),
 * and the 2D fallback's pictures of a frame's figures, read only when the 3D stage did not draw.
 */
type Pages = { readonly gl: Opened; readonly mask: Opened; readonly pictures: (f: Frame) => Promise<Readonly<Record<string, string>>> };

/**
 * Photographs one screen at one size and draws its mask: on the 3D stage from the mask page's shot of its silhouettes;
 * on the 2D fallback from its pictures in the boxes the stage stands them in.
 */
async function compose(p: Pages, job: Job, size: Size, out: string): Promise<Written> {
  const { file, shot, problems } = await photograph(p.gl, job, size);
  const at = await p.gl.page.evaluate(standing);
  const stage = at.stage ?? { x: 0, y: 0, w: 0, h: 0 };
  let url: string;
  if (at.cinema) {
    const said = await load(p.mask.page, job.frame, size);
    problems.push(...said.map((e) => `mask page: ${e}`));
    if (!(await p.mask.page.evaluate(standing)).cinema) problems.push("mask: the mask page's 3D stage did not draw");
    const shotOf = async (page: Page, css: string): Promise<string> => {
      const style = await page.addStyleTag({ content: css });
      const png = await page.screenshot();
      await style.evaluate((e) => (e as Element).remove());
      return `data:image/png;base64,${png.toString("base64")}`;
    };
    const silhouette = await shotOf(p.mask.page, CANVAS_ALONE);
    const bare = await shotOf(p.gl.page, CANVAS_BARE);
    url = await p.gl.page.evaluate(maskOfShot, { silhouette, photo: `data:image/png;base64,${shot.toString("base64")}`, bare, same: SAME_BY, width: size.width, height: size.height, stage });
  } else {
    problems.push("stage: the game's 3D stage did not draw (no WebGL2 in the browser), so the screen shows the 2D fallback");
    const srcs = await p.pictures(job.frame);
    const drawn = at.figures.flatMap((f) => {
      const src = srcs[f.id];
      if (src === undefined) problems.push(`mask: figure ${f.id} stands on the stage and the stage's fallback draws no picture of it`);
      return src === undefined ? [] : [{ x: f.x, y: f.y, w: f.w, h: f.h, src }];
    });
    url = await p.gl.page.evaluate(drawMask, { width: size.width, height: size.height, stage, figures: drawn });
  }
  if (!PNG.test(url)) throw new Error(`${file}: the page gave no PNG for the mask`);
  writeFileSync(join(out, file), shot);
  writeFileSync(join(out, "masks", file), Buffer.from(url.replace(PNG, ""), "base64"));
  return { file, mask: `masks/${file}`, frame: job.frame.id, size: sizeName(size), figures: at.figures, problems };
}

/**
 * Photographs one scene whole at one size, as the player sees it. An intro screen: the page's facts say which screen it
 * drew and its picture, and a frame that draws no intro, or another screen than its tag names, is a problem; a stand-in
 * is not (a picture not made yet is drawn as its stand-in), and the line says so. A row's scene: the page must draw the
 * scene's picture its tag names over itself (`data-page-over` = `scene:<k + 1>`, page.ts `SCENE_OVER`).
 */
async function composeScene(gl: Opened, job: Job, size: Size, out: string): Promise<SceneWritten> {
  const { file, shot, problems } = await photograph(gl, job, size);
  const n = introScreen(job.frame);
  if (n === null) {
    const want = `${SCENE_OVER}:${(rowScene(job.frame) ?? 0) + 1}`;
    const over = await gl.page.evaluate((a) => document.body.getAttribute(a), ATTR.pageOver);
    if (over !== want) problems.push(`scene: frame ${job.frame.id} is tagged ${ROW_SCENE}:${rowScene(job.frame)} and the page draws ${over === null ? "nothing" : over} over itself, not ${want}`);
    writeFileSync(join(out, file), shot);
    return { file, frame: job.frame.id, size: sizeName(size), picture: null, standIn: false, problems };
  }
  const intro = await gl.page.evaluate(() => (window as unknown as Win).__yard.facts().intro ?? null);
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

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

/**
 * LN314's reading (T6's referee's finding 5): the home at 1024 by 768 against the accepted screens' busy line at its
 * width, measured as `art.screens` measures it (its mask, the outline's line), so the art check's own reading is reused.
 * A line, deciding nothing: the band decides.
 */
function watchedLine(screensDir: string, workers: number): string {
  const file = `${WATCHED.name}-${WATCHED.size}.png`;
  const path = join(screensDir, file);
  const head = `${WATCHED.row}: ${file}`;
  if (!existsSync(path)) return `${head}: not composed (the build has no frame tagged ${COMPOSE}:${WATCHED.name}, or it was not photographed at ${WATCHED.size})`;
  const refs = referencesFor(GAME);
  const mask = maskOf(path);
  const [m] = measureScreens([{ path, ...(mask === null ? {} : { mask }), line: refs?.accepted?.outline?.dE ?? OUTLINE_DE }], workers);
  if (m === undefined || "error" in m) return `${head}: unreadable${m === undefined ? "" : `: ${m.error}`}`;
  const at = refs?.accepted?.screens?.edgeBandAt[String(m.width)];
  const band = `figure band ${pct(m.edges.edge_share_band)} at ${m.width} wide`;
  if (at === undefined) return `${head}: ${band}; the references hold no accepted screens' line at that width: unread`;
  return `${head}: ${band}, the accepted screens' busy line ${pct(at)}: ${m.edges.edge_share_band <= at ? "under" : "over"}`;
}

/**
 * The art check's screen parts on the screens folder, with the scenes beside it, read as `art.screens` reads them:
 * each screen's and scene's hues and figure band beside the anchors, and the outline of each masked figure. Then each
 * one's lead hue, red plus orange and near-black (L58: no orange, red or warm ink; the key is slate, not black).
 */
function measured(root: string, workers: number, watch: boolean): readonly string[] {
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
  // Cached by the reading above: the same pictures, measured once.
  const colour = measureScreens(
    batch.pictures.map((p) => ({ path: p.path })),
    workers,
  ).map((m, i) => `    ${batch.pictures[i]!.file}: ${"error" in m ? m.error : `lead ${m.hues.lead} ${pct(m.hues.lead_share)}, bands of 5% or more ${m.hues.over_5.join(" ")}, red plus orange ${pct(m.colour.bands.red + m.colour.bands.orange)}, near-black ${pct(m.colour.black)}`}`);
  return [
    ...formatReport(report).map((l) => l.replaceAll(root, shown(root))),
    "  each picture's colour (its lead hue band by share of the saturated pixels; red plus orange and near-black of all its pixels):",
    ...colour,
    ...(screens && watch ? [`  ${watchedLine(join(root, SCREENS_FOLDER), workers)}`] : []),
  ];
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
      dist: { type: "string" },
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
  if (asked && values.out === undefined && !values.list) throw new Error("--tag and --id pick frames for a proof: name its folder with --out (the art run's screens and scenes are the compose:, intro-screen: and scene: frames alone)");
  const runs = artRuns(GAME);
  const art = GAME_ART[GAME];
  if (values.out === undefined && (runs === null || art === undefined)) throw new Error(`${GAME}'s art run is not on disk (set YARD_ART_RUNS, or pass --out)`);
  // The art run's layout: the screens in `screens/`, the scenes beside them in `scenes/`, where the art check reads them.
  const root = resolve(values.out ?? join(runs!, "final", art!.style));
  const dirs: Readonly<Record<Kind, string>> = { screen: join(root, SCREENS_FOLDER), scene: join(root, SCENES_FOLDER) };
  // The final screens are of the build the gate gates, the lane's own; a proof may photograph a build made elsewhere.
  if (values.dist !== undefined && values.out === undefined && !values.list) throw new Error("--dist names a build for a proof: name its folder with --out (the art run's screens are of the game's own build)");
  const dist = values.dist === undefined ? whereOf(GAME, false).dist : resolve(values.dist);
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build at ${dist}: pnpm client:build --game ${GAME}`);

  const written: Written[] = [];
  const scenes: SceneWritten[] = [];
  let jobs: Job[] = [];
  const server = await serve(await freePort(), dist);
  let browser: Browser | null = null;
  try {
    browser = await launchSoftware();
    const gl = await openPage(browser, server.url, "stage");
    const frames = await pageFrames(gl.page);
    if (values.list) {
      for (const f of frames) console.log(`${f.id}  ${f.tags.join(" ")}`);
      console.log(
        `${frames.length} frames; ${frames.filter((f) => tagValue(f, COMPOSE) !== null).length} tagged ${COMPOSE}:<name>, ${frames.filter((f) => introScreen(f) !== null).length} tagged ${INTRO_SCREEN_TAG}:<n>, ${frames.filter((f) => rowScene(f) !== null).length} tagged ${ROW_SCENE}:<k>`,
      );
      return 0;
    }
    jobs = jobsOf(frames, values.tag, values.id, limit);
    if (jobs.length === 0) {
      console.log(asked ? `no frame of the build carries ${[...values.tag, ...values.id.map((i) => `id ${i}`)].join(", ")}` : `the build gives no frame tagged ${COMPOSE}:<name>, ${INTRO_SCREEN_TAG}:<n> or ${ROW_SCENE}:<k>: build the slice's client (pnpm client:build --game ${GAME}), or pick a proof's frames with --tag and --out`);
      return 1;
    }
    if (jobs.some((j) => j.kind === "screen")) mkdirSync(join(dirs.screen, "masks"), { recursive: true });
    if (jobs.some((j) => j.kind === "scene")) mkdirSync(dirs.scene, { recursive: true });
    // A screen's mask is the 3D stage's own silhouettes; the fallback, which draws each figure as an image of its picture,
    // the same at every size, is opened only for a shot whose 3D stage did not draw. A scene needs neither.
    const b = browser;
    let fallback: Opened | null = null;
    const pages: Pages | null = jobs.some((j) => j.kind === "screen")
      ? {
          gl,
          mask: await openPage(b, server.url, "mask"),
          pictures: async (f) => {
            fallback ??= await openPage(b, server.url, "fallback");
            await load(fallback.page, f, sizes[0]!, false);
            return fallback.page.evaluate(pictures);
          },
        }
      : null;
    for (const job of jobs) {
      if (job.kind === "scene") {
        for (const size of sizes) {
          const w = await composeScene(gl, job, size, dirs.scene);
          scenes.push(w);
          console.log(`${SCENES_FOLDER}/${w.file}: frame ${w.frame}${w.picture === null ? "" : `, picture ${w.picture}`}${w.standIn ? " (its stand-in: the game has no picture under the key yet)" : ""}${w.problems.length === 0 ? "" : `; ${w.problems.length} problems`}`);
          for (const p of w.problems.slice(0, 6)) console.log(`  ${p}`);
        }
        continue;
      }
      for (const size of sizes) {
        const w = await compose(pages!, job, size, dirs.screen);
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
  const hash = createHash("sha256").update(readFileSync(join(dist, "index.html"))).digest("hex").slice(0, 12);
  const build = `${dist.startsWith(YARD) ? relative(YARD, dist) : dist} (index.html ${hash})`;
  // Each folder there is gets this run's record, and what the tool wrote there before and not now goes; a folder the
  // run had nothing for is not made.
  const gone = [
    ...(existsSync(dirs.screen) ? keep(dirs.screen, RECORD.screen, build, written) : []),
    ...(existsSync(dirs.scene) ? keep(dirs.scene, RECORD.scene, build, scenes).map((f) => `${SCENES_FOLDER}/${f}`) : []),
  ];
  console.log(`${written.length} screens and ${scenes.length} scenes of ${jobs.length} frames at ${sizes.map(sizeName).join(", ")} into ${shown(root)}, from the build ${build}${gone.length === 0 ? "" : `; removed ${gone.length} this tool wrote before: ${gone.join(", ")}`}`);
  // A proof's screens are named by their frames, so the home is read only where the screens are named by compose tag.
  if (!values["no-check"]) for (const l of measured(root, workers, !asked)) console.log(l);
  return [...written, ...scenes].some((w) => w.problems.length > 0) ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
