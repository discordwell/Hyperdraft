/// <reference lib="dom" />
// Pelagic's composed screens (T7 r1, unit screens, 2026-12-20; L57 "judged on a composed game screen", L58, LN2038):
// the client's own frames, photographed whole with the mechanic's furniture on them, at every size of the grid, into
// the art run's `final/lime-mat/screens/`, where `art.screens` measures them. The screens are the frames tagged
// `compose:<name>` (client/shape.tsx `COMPOSED`: T6's nine names, so the band reads the slice against the style's own
// renders). A scene shown whole is photographed as the player sees it, picture and lines, into `final/lime-mat/scenes/`:
// each intro screen (frames tagged `intro-screen:<n>`, B5.24-intro-pictured) as `intro-<n>-<W>x<H>.png`, and each
// picture of a scene the run plays over a page, an act's close among them (frames tagged `scene:<k>`), under its
// frame's id. Then the art check reads both folders and prints each one's hues and figure band beside the anchors.
//
// LN2038: the screens are renders made by this script in headless Chromium on software GL (SwiftShader), as T6 rendered
// the style's (LN2037, LN2048), on any machine; they are never committed (.gitignore holds the art run out). The one
// command that makes them again, from yard/, on the client's build (`pnpm client:build --game pelagic`):
//
//   node games/pelagic/art/screens.ts
//
// Each screen gets its figure mask in `masks/<same name>` (white figures on black), so the outline part reads the
// slice's figures. Pelagic's fight is drawn by its 3D stage (skin/theatre.ts on the shell's cinema world), whose probe
// stands each figure in a square box, so a flat picture drawn into that box is not the figure's outline. The mask is
// read from the stage itself instead: the page's three.js is tapped as it starts (three's `__THREE_DEVTOOLS__` hook,
// which every renderer and scene calls when made), and each live 3D canvas's last layer drawn (the cinema world's cast
// over its sky) is drawn again alone, its figures' bodies without their shade, flares or sparks, over black and over
// white: a pixel is a figure's where the two agree (its alpha over half), so a glow or a mote added over the water is
// not. The title's canvas is read the same way. A stage drawn
// in 2D (no renderer, or no WebGL2) is masked as the other games' tools mask it: each figure's picture from the page
// opened with `?nowebgl`, cut to its alpha box and drawn into the box the stage says it stands in (`__yard.stage()`).
//
// On each fight screen, at the smallest and the largest size asked, it also times the stage's frame as the stage last
// drew it, drawn again 36 times and read back, as T6's benchmark did at the grid's two ends (skin/benchmark.ts; LN2048,
// LN2056: the frame time no worse than T6 measured): a line, deciding nothing, and as slow as the machine is loaded.
//
// It writes only under `final/lime-mat/screens/` and `final/lime-mat/scenes/`, removes only what it wrote there before
// (its record, `screens.json` and `scenes.json`), and names every other picture it finds there (T6's renders of the
// style, skin/render.ts), which the art check reads beside the build's. The game's manifest may name it (`art.screens`),
// so a gate runs it with no arguments when the screens are not of the build it gates (harness/run/records.ts). It serves
// the build, opens each frame frozen, as the frames runner does (packages/shell/gfx/run.ts), in one browser in the
// machine's browser slot (`slots.browsers`), and closes every browser and server it starts. Run from yard/:
//
//   node games/pelagic/art/screens.ts             every frame tagged compose:<name> into final/lime-mat/screens/,
//                                                 every intro-screen:<n> and scene:<k> into final/lime-mat/scenes/
//   node games/pelagic/art/screens.ts --list      the build's frames and their tags, and nothing written
//   node games/pelagic/art/screens.ts --tag page:fight --limit 1 --out <folder>
//                                                 a proof, into <folder>/screens and <folder>/scenes as the art run
//                                                 lays them out (never the final folder)
//
// Options: --size WxH (again for more; default the grid), --workers N (the art check's measure; default 1),
// --no-check (photograph only), --dist <folder> (a proof's build made elsewhere, as `vite build --outDir`; with --out
// or --list only).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { SIZE_GRID, TARGETS } from "../../../harness/targets.ts";
import { openInSlot } from "../../../packages/lock/src/index.ts";
import { FROZEN_PAGE, LAUNCH } from "../../../packages/shell/gfx/browser.ts";
import type { Frame } from "../../../packages/shell/gfx/frames.ts";
import { YARD, hasTags, pageFrames, tagValue } from "../../../packages/shell/gfx/frames.ts";
import { whereOf } from "../../../packages/shell/gfx/run.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import type { ShellHooks } from "../../../packages/shell/src/page.ts";
import { ATTR, INTRO_SCREEN_TAG, SCENE_OVER, introScreenOf } from "../../../packages/shell/src/page.ts";
import { SCENES_FOLDER, readBatch } from "../../../tools/art/check/batch.ts";
import { artCheck, formatReport, referencesFor } from "../../../tools/art/check/check.ts";
import { GAME_ART, REPO, artRuns, referencesAt, refsLine } from "../../../tools/art/check/game.ts";
import { measureScreens } from "../../../tools/art/check/pixels.ts";
import type { Part } from "../../../tools/art/check/rules.ts";

const GAME = "pelagic";
/** The client's tag for a composed screen (client/shape.tsx `composeTag`): `compose:<name>`, one frame a name. */
const COMPOSE = "compose";
/** The template's tag for a picture of a scene the run plays over a page (client/facts.tsx): `scene:<k>`, k pictures gone on from. */
const ROW_SCENE = "scene";
/**
 * Chromium's software GL, LN2038: loops/picture-diff.ts `SOFTWARE`, written again here because that module imports
 * the simulator and the first game's content, and the gate makes the screens again whenever anything this tool
 * imports changes (harness/run/records.ts `toolMaker`).
 */
const SOFTWARE = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-gpu-compositing", "--disable-gpu-rasterization", "--disable-accelerated-2d-canvas", "--disable-checker-imaging", "--disable-partial-raster", "--num-raster-threads=1"];
/** Frames a stage's frame time is averaged over, as T6's (skin/render.ts `frames`), after five not counted. */
const FRAME_SAMPLES = 36;
/** The folder of the screens, beside the scenes' (batch.ts reads `../scenes` with a folder of screens). */
const SCREENS_FOLDER = "screens";
/** What this tool wrote last time in each folder: a name it no longer writes is removed, and nothing else is. */
const RECORD = { screen: "screens.json", scene: "scenes.json" } as const;

type Playwright = typeof import("@playwright/test");
type Browser = Awaited<ReturnType<Playwright["chromium"]["launch"]>>;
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
/** How a screen's mask was read: from its 3D canvases, from the 2D stage's pictures, both, or neither (no figure drawn). */
type MaskFrom = "3d" | "2d" | "3d+2d" | "none";
/** The stage's frame time, as the stage last drew it, and its buffer's size in pixels. */
type FrameTime = { readonly ms: number; readonly buffer: readonly [number, number] };
type Written = Shot & { readonly mask: string; readonly maskFrom: MaskFrom; readonly figures: readonly Placed[]; readonly frameTime: FrameTime | null };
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

// ---- the 3D stage's own figures ---------------------------------------------------------------------------------------

/**
 * Run in the page before its scripts: taps every three.js renderer the page makes (three calls
 * `__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail }))` from each WebGLRenderer's and Scene's
 * constructor), keeping, for each, the calls of the frame it drew last: a `clear` of the colour starts a frame (the
 * cinema world clears by hand, `autoClear` off), as does a `render` with `autoClear` on. Calls three makes inside a
 * render (its background's clear) are its own and not kept. `quiet` runs draws of this tool's own that are not kept.
 */
function tapThree(): void {
  type Call = readonly ["clear" | "render", readonly unknown[]];
  type Drawn = { readonly canvas: HTMLCanvasElement; readonly renderer: Record<string, unknown>; calls: Call[]; readonly raw: { clear(...a: unknown[]): void; render(...a: unknown[]): void }; quiet(fn: () => void): void };
  const tapped: Drawn[] = [];
  const tap = new EventTarget();
  tap.addEventListener("observe", (e) => {
    const r = (e as CustomEvent).detail as Record<string, unknown> | null;
    if (r === null || typeof r !== "object" || typeof r["render"] !== "function" || typeof r["clear"] !== "function" || !(r["domElement"] instanceof HTMLCanvasElement)) return;
    const raw = { clear: (r["clear"] as (...a: unknown[]) => void).bind(r), render: (r["render"] as (...a: unknown[]) => void).bind(r) };
    let inside = 0;
    const d: Drawn = {
      canvas: r["domElement"] as HTMLCanvasElement,
      renderer: r,
      calls: [],
      raw,
      quiet(fn) {
        inside++;
        try {
          fn();
        } finally {
          inside--;
        }
      },
    };
    r["clear"] = (...a: unknown[]) => {
      if (inside === 0) {
        if (a[0] !== false) d.calls = [];
        d.calls.push(["clear", a]);
      }
      raw.clear(...a);
    };
    r["render"] = (...a: unknown[]) => {
      if (inside === 0) {
        if (r["autoClear"] === true) d.calls = [];
        d.calls.push(["render", a]);
      }
      d.quiet(() => raw.render(...a));
    };
    // A canvas draws from its last renderer (the cinema stage makes a world again on its canvas when the place changes):
    // the ones before it on that canvas, and those whose canvas left the page, are let go.
    for (let i = tapped.length - 1; i >= 0; i--) if (tapped[i]!.canvas === d.canvas || !tapped[i]!.canvas.isConnected) tapped.splice(i, 1);
    tapped.push(d);
  });
  (window as unknown as Record<string, unknown>)["__THREE_DEVTOOLS__"] = tap;
  (window as unknown as Record<string, unknown>)["__pelagicScreens"] = tapped;
}

/** What the page's 3D canvases give a screen's mask: its figures, white on black at the page's size; and the stage's frame time. */
type Matte = { readonly url: string; readonly canvases: number; readonly figurePx: number; readonly stage: boolean; readonly frameTime: FrameTime | null };

/**
 * Run in the page, after the screenshot: for each live 3D canvas (the last renderer made on it, its canvas on the page
 * and seen), its last layer drawn again alone over black and over white, as it stands now; a pixel is a figure's where
 * the two differ by under half (its alpha over half). Then the canvas's frame is drawn again as it was. On the fight's
 * stage (`[data-region="stage"]`), the frame is drawn again `samples` times first (none: not timed), each read back. Returns
 * null when the page has no live 3D canvas.
 */
async function matte(a: { readonly width: number; readonly height: number; readonly samples: number }): Promise<Matte | null> {
  type Call = readonly ["clear" | "render", readonly unknown[]];
  type Drawn = { readonly canvas: HTMLCanvasElement; readonly renderer: Record<string, (...x: unknown[]) => unknown>; readonly calls: Call[]; readonly raw: { clear(...x: unknown[]): void; render(...x: unknown[]): void }; quiet(fn: () => void): void };
  const tapped = ((window as unknown as Record<string, unknown>)["__pelagicScreens"] ?? []) as Drawn[];
  const live = new Map<HTMLCanvasElement, Drawn>();
  for (const d of tapped) {
    const r = d.canvas.getBoundingClientRect();
    if (d.canvas.isConnected && r.width > 0 && r.height > 0 && d.calls.some((c) => c[0] === "render")) live.set(d.canvas, d);
  }
  if (live.size === 0) return null;
  const page = document.createElement("canvas");
  page.width = a.width;
  page.height = a.height;
  const g = page.getContext("2d", { willReadFrequently: true });
  if (g === null) throw new Error("no 2D canvas in the page");
  g.fillStyle = "#000";
  g.fillRect(0, 0, a.width, a.height);
  let frameTime: FrameTime | null = null;
  let stage = false;
  for (const d of live.values()) {
    const c = d.canvas;
    const r = d.renderer;
    const top = d.calls.filter((x) => x[0] === "render").at(-1)!;
    let was = 0;
    r["getClearColor"]!({ copy: (x: { getHex(): number }) => ((was = x.getHex()), {}) });
    const alpha = r["getClearAlpha"]!() as number;
    const redraw = () => d.quiet(() => d.calls.forEach(([kind, args]) => (kind === "clear" ? d.raw.clear(...args) : d.raw.render(...args))));
    const region = c.closest('[data-region="stage"]');
    if (region !== null) stage = true;
    if (region !== null && a.samples > 0) {
      const gl = r["getContext"]!() as WebGL2RenderingContext;
      const px = new Uint8Array(4);
      const once = () => {
        redraw();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      };
      for (let i = 0; i < 5; i++) once();
      const t0 = performance.now();
      for (let i = 0; i < a.samples; i++) once();
      frameTime = { ms: (performance.now() - t0) / a.samples, buffer: [c.width, c.height] };
    }
    // The figures alone. Where the layer holds the shell's cast (packages/shell/src/cinema/scene.tsx `actor`: a group of
    // the model, its shade and flares as sprites, its sparks as points), only the cast; and of each figure its body, not
    // its shade under it nor its light: every sprite, every cloud of points and every mesh drawn by adding light is hidden
    // while the matte is drawn, then shown again.
    type Node = { type: string; visible: boolean; isSprite?: boolean; isPoints?: boolean; isMesh?: boolean; material?: unknown; children: Node[]; traverse(fn: (n: Node) => void): void };
    const layer = top[1][0] as Node;
    const hidden: Node[] = [];
    const hide = (n: Node) => {
      if (!n.visible) return;
      n.visible = false;
      hidden.push(n);
    };
    const isActor = (n: Node) => n.type === "Group" && n.children.some((x) => x.isSprite === true) && n.children.some((x) => x.isPoints === true);
    if (layer.children.some(isActor)) layer.children.filter((n) => !isActor(n)).forEach(hide);
    const adds = (n: Node) => [n.material].flat().some((m) => (m as { blending?: number } | undefined)?.blending === 2);
    layer.traverse((n) => (n.isSprite === true || n.isPoints === true || (n.isMesh === true && adds(n)) ? hide(n) : undefined));
    // The figures over a ground, copied out before the canvas is drawn again.
    const over = (ground: number): Uint8ClampedArray => {
      r["setClearColor"]!(ground, 1);
      d.quiet(() => {
        d.raw.clear(true, true, true);
        d.raw.render(...top[1]);
      });
      const k = document.createElement("canvas");
      k.width = c.width;
      k.height = c.height;
      const kg = k.getContext("2d", { willReadFrequently: true })!;
      kg.drawImage(c, 0, 0);
      return kg.getImageData(0, 0, c.width, c.height).data;
    };
    const dark = over(0x000000);
    const light = over(0xffffff);
    for (const n of hidden) n.visible = true;
    r["setClearColor"]!(was, alpha);
    redraw();
    const m = new ImageData(c.width, c.height);
    for (let i = 0; i < dark.length; i += 4) {
      const v = Math.max(Math.abs(dark[i]! - light[i]!), Math.abs(dark[i + 1]! - light[i + 1]!), Math.abs(dark[i + 2]! - light[i + 2]!)) < 128 ? 255 : 0;
      m.data[i] = v;
      m.data[i + 1] = v;
      m.data[i + 2] = v;
      m.data[i + 3] = 255;
    }
    const k = document.createElement("canvas");
    k.width = c.width;
    k.height = c.height;
    k.getContext("2d")!.putImageData(m, 0, 0);
    // Where the canvas shows on the page (the design box may be scaled), inside what clips it.
    const at = c.getBoundingClientRect();
    const clip = (region ?? c.parentElement ?? c).getBoundingClientRect();
    g.save();
    g.beginPath();
    g.rect(clip.left, clip.top, clip.width, clip.height);
    g.clip();
    g.globalCompositeOperation = "lighten";
    g.drawImage(k, at.left, at.top, at.width, at.height);
    g.restore();
  }
  const px = g.getImageData(0, 0, a.width, a.height);
  let figurePx = 0;
  for (let i = 0; i < px.data.length; i += 4) {
    const v = px.data[i]! > 127 ? 255 : 0;
    if (v > 0) figurePx++;
    px.data[i] = v;
    px.data[i + 1] = v;
    px.data[i + 2] = v;
    px.data[i + 3] = 255;
  }
  g.putImageData(px, 0, 0);
  return { url: page.toDataURL("image/png"), canvases: live.size, figurePx, stage, frameTime };
}

// ---- the 2D stage's figures (as the other games' tools read them) -----------------------------------------------------

/** Opens the frozen build: with `nowebgl` the stage's DOM fallback, whose figures are images of their pictures. */
async function openPage(browser: Browser, url: string, nowebgl: boolean): Promise<{ readonly page: Page; readonly console: string[] }> {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const console: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => console.push(`page: ${e.message}`));
  if (!nowebgl) await page.addInitScript(tapThree);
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

/** Run in the page: where the stage stands each figure now, in the page's pixels, the stage's own box, and whether a 3D canvas draws it. */
function standing(): { readonly stage: Box | null; readonly figures: readonly Placed[]; readonly cinema: boolean } {
  const probe = (window as unknown as Win).__yard.stage();
  const canvas = document.querySelector<HTMLCanvasElement>('[data-region="stage"] canvas');
  if (probe === null || canvas === null) return { stage: null, figures: [], cinema: false };
  // The probe's boxes are on the canvas; the page may scale the whole design box (App.tsx).
  const r = canvas.getBoundingClientRect();
  const k = canvas.offsetWidth > 0 ? r.width / canvas.offsetWidth : 1;
  const region = (canvas.parentElement ?? canvas).getBoundingClientRect();
  const figures = probe.figures.flatMap((f) => (f.box === null || f.alpha <= 0 ? [] : [{ id: f.id, pose: f.pose, x: r.left + f.box.x * k, y: r.top + f.box.y * k, w: f.box.w * k, h: f.box.h * k }]));
  const tapped = ((window as unknown as Record<string, unknown>)["__pelagicScreens"] ?? []) as readonly { readonly canvas: HTMLCanvasElement }[];
  return { stage: { x: region.left, y: region.top, w: region.width, h: region.height }, figures, cinema: tapped.some((d) => d.canvas === canvas) };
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
 * Run in the page: the figure mask, white figures on black at the page's size, over the 3D canvases' mask when there
 * is one (`under`). Each picture is cut to its alpha box as the 2D stage measures it (packages/shell/src/stage/actors.ts
 * `raster` and `measure`: a drawing rasterized at twice its size, the box read from a copy at most 256 px long, alpha
 * over 16) and drawn into the box the stage stands it in, inside the stage. A pixel is a figure's where that alpha is
 * over half.
 */
async function drawMask(a: { readonly width: number; readonly height: number; readonly stage: Box; readonly figures: readonly (Box & { readonly src: string })[]; readonly under: string | null }): Promise<string> {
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
  if (a.under !== null) {
    const img = new Image();
    await new Promise<void>((done, fail) => {
      img.onload = () => done();
      img.onerror = () => fail(new Error("failed to load the 3D canvases' mask"));
      img.src = a.under!;
    });
    g.globalCompositeOperation = "lighten";
    g.drawImage(img, 0, 0);
  }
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
 * Photographs one screen at one size and draws its mask: the 3D canvases' figures read from the canvases, and a stage
 * drawn in 2D from its pictures, asked of the fallback page (`srcs`, opened once a screen and only when needed).
 */
async function compose(gl: Opened, job: Job, size: Size, timed: boolean, srcs: () => Promise<Readonly<Record<string, string>>>, out: string): Promise<Written> {
  const { file, shot, problems } = await photograph(gl, job, size);
  const at = await gl.page.evaluate(standing);
  const m = await gl.page.evaluate(matte, { width: size.width, height: size.height, samples: timed ? FRAME_SAMPLES : 0 });
  if (m !== null && m.stage && at.figures.length > 0 && m.figurePx === 0) problems.push(`mask: the 3D stage stands ${at.figures.length} figures and its cast drew none alone`);
  // A stage the 2D stage draws (no renderer, or no WebGL2) is masked from its pictures.
  const flat = at.cinema ? [] : at.figures;
  const pics = flat.length > 0 ? await srcs() : {};
  const drawn = flat.flatMap((f) => {
    const src = pics[f.id];
    if (src === undefined) problems.push(`mask: figure ${f.id} stands on the stage and the stage's fallback draws no picture of it`);
    return src === undefined ? [] : [{ x: f.x, y: f.y, w: f.w, h: f.h, src }];
  });
  const url = drawn.length === 0 && m !== null ? m.url : await gl.page.evaluate(drawMask, { width: size.width, height: size.height, stage: at.stage ?? { x: 0, y: 0, w: 0, h: 0 }, figures: drawn, under: m?.url ?? null });
  if (!PNG.test(url)) throw new Error(`${file}: the page gave no PNG for the mask`);
  const three = m !== null && m.figurePx > 0;
  const maskFrom: MaskFrom = three && drawn.length > 0 ? "3d+2d" : three ? "3d" : drawn.length > 0 ? "2d" : "none";
  writeFileSync(join(out, file), shot);
  writeFileSync(join(out, "masks", file), Buffer.from(url.replace(PNG, ""), "base64"));
  return { file, mask: `masks/${file}`, maskFrom, frame: job.frame.id, size: sizeName(size), figures: at.figures, frameTime: m?.frameTime ?? null, problems };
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

/** The record this tool wrote last time in a folder, or null when there is none it can read. */
function lastRecord(out: string, record: string): Kept<Shot> | null {
  const f = join(out, record);
  if (!existsSync(f)) return null;
  try {
    return JSON.parse(readFileSync(f, "utf8")) as Kept<Shot>;
  } catch {
    return null;
  }
}

/** Removes the pictures (and their masks) this tool wrote last time in a folder and does not write now; every other file stays. */
function dropStale(out: string, record: string, now: ReadonlySet<string>): string[] {
  const gone: string[] = [];
  for (const s of lastRecord(out, record)?.screens ?? []) {
    if (now.has(s.file) || s.file.includes("/") || s.file.includes("..")) continue;
    rmSync(join(out, s.file), { force: true });
    rmSync(join(out, "masks", s.file), { force: true });
    gone.push(s.file);
  }
  return gone;
}

/** The pictures in a folder that this run did not write: another tool's (T6's renders of the style), which the art check reads too. */
function others(out: string, now: ReadonlySet<string>): string[] {
  return existsSync(out) ? readdirSync(out).filter((f) => /\.(png|webp|jpe?g)$/i.test(f) && !now.has(f)).sort() : [];
}

/** A folder as a line shows it: from the repository's root when it is inside it. */
const shown = (dir: string): string => (dir.startsWith(REPO) ? relative(REPO, dir) : dir);

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

/**
 * The art check's screen parts on the screens folder, with the scenes beside it, read as `art.screens` reads them:
 * each screen's and scene's hues and figure band beside the anchors, and the outline of each masked figure. Then each
 * one's lead hue, red plus orange and near-black (LN2034, LN2047: a look led by orange, near-black or the water's blue
 * is not Pelagic's; LN2056a: lime leads every screen).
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

/** Chromium on software GL in the machine's browser slot (taking none under a loop or a gate that holds it). */
function launch(): Promise<Browser> {
  const { chromium } = createRequire(join(YARD, "packages/shell/package.json"))("@playwright/test") as Playwright;
  return openInSlot(`a browser of ${GAME}'s screens`, () => chromium.launch({ ...LAUNCH, args: SOFTWARE }));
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
    browser = await launch();
    const gl = await openPage(browser, server.url, false);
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
    // The fallback draws each figure of a 2D stage as an image of its picture, the same at every size: opened once, and
    // only when a screen's stage is drawn in 2D.
    let fallback: Opened | null = null;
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
      let srcs: Readonly<Record<string, string>> | null = null;
      const pics = async (): Promise<Readonly<Record<string, string>>> => {
        if (srcs !== null) return srcs;
        fallback ??= await openPage(browser!, server.url, true);
        await load(fallback.page, job.frame, sizes[0]!, false);
        srcs = await fallback.page.evaluate(pictures);
        return srcs;
      };
      for (const size of sizes) {
        const w = await compose(gl, job, size, size === sizes[0] || size === sizes.at(-1), pics, dirs.screen);
        written.push(w);
        const time = w.frameTime === null ? "" : `, stage frame ${w.frameTime.ms.toFixed(1)} ms at ${w.frameTime.buffer.join("x")}`;
        console.log(`${SCREENS_FOLDER}/${w.file}: frame ${w.frame}, ${w.figures.length} figures, mask ${w.maskFrom}${time}${w.problems.length === 0 ? "" : `; ${w.problems.length} problems`}`);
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
  const times = written.flatMap((w) => (w.frameTime === null ? [] : [`${w.file.replace(/\.png$/, "")} ${w.frameTime.ms.toFixed(1)}`]));
  if (times.length > 0) console.log(`  the stage's frame in ms, by screen and size (${FRAME_SAMPLES} frames each, software GL): ${times.join(", ")}`);
  const foreign = [...others(dirs.screen, new Set(written.map((w) => w.file))), ...others(dirs.scene, new Set(scenes.map((w) => w.file))).map((f) => `${SCENES_FOLDER}/${f}`)];
  if (foreign.length > 0) console.log(`  ${foreign.length} pictures there are not of this build (another tool's: T6's renders, skin/render.ts), and the art check reads them too: ${foreign.join(", ")}`);
  if (!values["no-check"]) for (const l of measured(root, workers)) console.log(l);
  return [...written, ...scenes].some((w) => w.problems.length > 0) ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
