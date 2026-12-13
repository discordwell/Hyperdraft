// Resizing as the player sees it (the owner, 2026-12-06, BRIEF 5.13: "it'd be nice to handle resizing much more
// gracefully because right now it just kind of awkwardly pops in"). Shared by the graphics loop's resize sweep
// (gfx/input/resize.spec.ts) and the capture tool that films it (gfx/resize-capture.ts).
//
// A recorder installed before the page's own scripts reads, once per frame after layout and before paint (a
// ResizeObserver on a sentinel the recorder nudges every animation frame), what that frame shows: the window, the
// design box, the stage canvas (its CSS box, its drawing buffer, and whether the buffer was resized since anything
// was drawn into it: a blank stage), where the stage stands each figure, and the centre of every `data-region`. The
// window is resized through the DevTools protocol one frame at a time while the client's clock is held and stepped a
// frame (16 ms) per step, so a walk or a slide the resize starts is seen frame by frame on any machine.
//
// The analysis fails a frame whose stage is blank, a stage drawn at another size than the DOM box it sits in, or a
// design box away from where the window puts it, for more than one frame running; a figure or a region that moves
// more than the frame's change of size explains (a move after the size has stopped changing is never explained); and
// any picture the page already had fetched again during the motion.

import type { CDPSession, Page } from "@playwright/test";
import { noir } from "@yard/content-noir";
import type { Observation } from "@yard/core";
import { observe } from "@yard/core";
import { openDayOff, waitIdle } from "../e2e/drive.ts";
import { frameFor } from "../src/shared/layout/screens.ts";
import { stageResolution } from "../src/stage/resolution.ts";
import { frame, frameObs, loadFrame } from "./input/frames.ts";

/** What one frame showed, read after layout and before paint. Positions are CSS pixels of the window. */
export type Sample = {
  readonly i: number;
  /** Epoch ms (performance.timeOrigin + now). */
  readonly t: number;
  readonly vw: number;
  readonly vh: number;
  readonly dpr: number;
  readonly screen: string;
  /**
   * What the screen shows, past its kind: the opening's beat, the case card, the card between acts, the ending's
   * picture. A screen that moves on by itself (on the clock the motion steps) changes it.
   */
  readonly view: string;
  readonly app: Box | null;
  /** The stage canvas: its box in the window, its buffer, its size in design pixels (its style), whether it is blank. */
  readonly canvas: (Box & { readonly bw: number; readonly bh: number; readonly dw: number; readonly dh: number; readonly blank: boolean }) | null;
  /** Each figure the stage stands, by who, at its feet. */
  readonly figures: Readonly<Record<string, readonly [number, number]>>;
  /** Each `data-region` (the n-th of its name), at its centre; none inside a running animation. */
  readonly els: Readonly<Record<string, readonly [number, number]>>;
};

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/**
 * The recorder, run in the page before its own scripts (page.addInitScript). It marks a canvas blank when its width or
 * height is set (which clears its drawing buffer) and drawn when a WebGL draw call lands in it.
 */
export function installRecorder(): void {
  type Rec = { on: boolean; samples: unknown[]; n: number };
  const w = window as unknown as { __resizeRec?: Rec; __yardStage?: { probe(): { figures: readonly { who: unknown; x: number; y: number; alpha: number; leaving: boolean }[] } } };
  if (w.__resizeRec !== undefined) return;
  const rec: Rec = { on: false, samples: [], n: 0 };
  w.__resizeRec = rec;
  const blank = new WeakMap<object, boolean>();
  for (const prop of ["width", "height"] as const) {
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, prop)!;
    Object.defineProperty(HTMLCanvasElement.prototype, prop, {
      configurable: true,
      enumerable: d.enumerable ?? true,
      get(this: HTMLCanvasElement) {
        return d.get!.call(this) as number;
      },
      set(this: HTMLCanvasElement, v: number) {
        d.set!.call(this, v);
        blank.set(this, true);
      },
    });
  }
  for (const C of [globalThis.WebGL2RenderingContext, globalThis.WebGLRenderingContext]) {
    if (C === undefined) continue;
    const proto = C.prototype as unknown as Record<string, unknown>;
    for (const m of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) {
      const f = proto[m];
      if (typeof f !== "function") continue;
      proto[m] = function (this: WebGLRenderingContext, ...a: unknown[]) {
        blank.set(this.canvas, false);
        return (f as (...x: unknown[]) => unknown).apply(this, a);
      };
    }
  }
  const box = (r: DOMRect) => ({ x: r.x, y: r.y, w: r.width, h: r.height });
  const sample = () => {
    const app = document.querySelector<HTMLElement>("[data-region=app]");
    // The stage's own canvas, whose buffer the stage sizes and whose figures the probe places; not the 3D street drawn
    // behind it (`data-cinema`, src/stage/cinema.ts, a share of the backdrop's box with a buffer of its own). Regression
    // (the join of block world's two lines, 2026-12-13): the first canvas was read, the 3D street's, styled "100%": every
    // screen read as stretched (a 250 by 250 buffer asked), every figure as jumping, and the 5K stage as 2048 wide.
    const canvas = document.querySelector<HTMLCanvasElement>("[data-region=backdrop] canvas:not([data-cinema])");
    const figures: Record<string, [number, number]> = {};
    let c: (Box & { bw: number; bh: number; dw: number; dh: number; blank: boolean }) | null = null;
    if (canvas !== null) {
      const r = canvas.getBoundingClientRect();
      const cssW = parseFloat(canvas.style.width) || r.width;
      const cssH = parseFloat(canvas.style.height) || r.height;
      c = { ...box(r), bw: canvas.width, bh: canvas.height, dw: cssW, dh: cssH, blank: blank.get(canvas) === true };
      const stage = w.__yardStage;
      if (stage !== undefined)
        for (const f of stage.probe().figures) if (f.alpha > 0 && !f.leaving) figures[String(f.who)] = [r.x + (f.x * r.width) / cssW, r.y + (f.y * r.height) / cssH];
    }
    // Regions inside a running animation (a pin dropping in, a ring) move by their animation, not by the layout.
    const animated = document.getAnimations().flatMap((a) => (a.playState === "running" && a.effect instanceof KeyframeEffect && a.effect.target instanceof Element ? [a.effect.target] : []));
    const els: Record<string, [number, number]> = {};
    const seen = new Map<string, number>();
    for (const el of document.querySelectorAll<HTMLElement>("[data-region]")) {
      const name = el.dataset["region"]!;
      const k = seen.get(name) ?? 0;
      seen.set(name, k + 1);
      if (animated.some((a) => a.contains(el))) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      els[`${name}#${k}`] = [r.x + r.width / 2, r.y + r.height / 2];
    }
    const prologue = document.querySelector<HTMLElement>("[data-region=prologue]");
    const view = [
      document.body.dataset["screen"] ?? "",
      prologue === null ? "" : `prologue ${prologue.dataset["phase"] ?? ""} ${prologue.dataset["panel"] ?? ""}`,
      document.querySelector("[data-region=case-name]") === null ? "" : "case name",
      document.querySelector("[data-region=act-card]") === null ? "" : "act card",
      // A cutscene's picture (a seam's, the won run's ending since story v2 K7): its id and the picture on screen.
      [document.querySelector<HTMLElement>("[data-cutscene]")].map((c) => (c === null ? "" : `${c.dataset["cutscene"] ?? ""} ${c.dataset["panel"] ?? ""}`))[0],
    ].join("|");
    rec.samples.push({ i: rec.n++, t: performance.timeOrigin + performance.now(), vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio, screen: document.body.dataset["screen"] ?? "", view, app: app === null ? null : box(app.getBoundingClientRect()), canvas: c, figures, els });
  };
  const start = () => {
    // A speck in the window's corner, all but transparent: it changes size every frame, so the observer below fires
    // each frame, and colour, so each frame is painted and the screencast films every one.
    const sentinel = document.createElement("div");
    sentinel.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;pointer-events:none;opacity:0.02;z-index:2147483647";
    document.documentElement.append(sentinel);
    let flip = false;
    // After layout, before paint, each frame the sentinel changed size.
    new ResizeObserver(() => {
      if (rec.on) sample();
    }).observe(sentinel);
    const pump = () => {
      flip = !flip;
      sentinel.style.width = flip ? "2px" : "1px";
      sentinel.style.background = flip ? "#000" : "#fff";
      requestAnimationFrame(pump);
    };
    requestAnimationFrame(pump);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}

export async function startRecording(page: Page): Promise<void> {
  await page.evaluate(() => {
    const r = (window as unknown as { __resizeRec: { on: boolean; samples: unknown[] } }).__resizeRec;
    r.samples = [];
    r.on = true;
  });
}

export async function stopRecording(page: Page): Promise<Sample[]> {
  return page.evaluate(() => {
    const r = (window as unknown as { __resizeRec: { on: boolean; samples: unknown[] } }).__resizeRec;
    r.on = false;
    return r.samples as never;
  });
}

// ---------------------------------------------------------------------------
// Motions: what a player does to a window

/** A window size in CSS pixels at a device pixel ratio; `hold` frames after it with nothing changing. */
export type Step = { readonly w: number; readonly h: number; readonly dpr: number; readonly hold?: number };
export type Motion = { readonly name: string; readonly what: string; readonly steps: readonly Step[] };

/** The frames a held size is watched for: longer than any walk the stage plays (stage/director.ts walkMax 900 ms). */
const SETTLE = 70;

function line(from: Step, to: Step, n: number): Step[] {
  return Array.from({ length: n }, (_, i) => {
    const u = (i + 1) / n;
    return { w: Math.round(from.w + (to.w - from.w) * u), h: Math.round(from.h + (to.h - from.h) * u), dpr: from.dpr + (to.dpr - from.dpr) * u };
  });
}

/** The motions at a device pixel ratio `dpr` (a Retina screen is 2), each starting and ending at 1440 by 900. */
export function motions(dpr: number, opts: { readonly short?: boolean } = {}): readonly Motion[] {
  const base: Step = { w: 1440, h: 900, dpr };
  const at = (w: number, h: number, hold = SETTLE, z = 1): Step => ({ w: Math.round(w / z), h: Math.round(h / z), dpr: dpr * z, hold });
  const slowN = opts.short === true ? 12 : 60;
  const all: Motion[] = [
    {
      name: "drag-slow",
      what: "an edge dragged slowly: 1440 to 1200 wide, 900 to 780 high, and back",
      steps: [...line(base, { ...base, w: 1200 }, slowN), { ...at(1200, 900, 20) }, ...line({ ...base, w: 1200 }, { w: 1200, h: 780, dpr }, slowN / 2), at(1200, 780, SETTLE), ...line({ w: 1200, h: 780, dpr }, base, slowN), at(1440, 900)],
    },
    {
      name: "drag-fast",
      what: "an edge flung: 1440 to 1024 wide in 5 frames, to 1920 by 1080, back to 1440 by 900",
      steps: [...line(base, { w: 1024, h: 768, dpr }, 5), at(1024, 768), ...line({ w: 1024, h: 768, dpr }, { w: 1920, h: 1080, dpr }, 6), at(1920, 1080), ...line({ w: 1920, h: 1080, dpr }, base, 4), at(1440, 900)],
    },
    {
      name: "snap",
      what: "snapped between sizes: 1100 by 700, 1680 by 1050, 1280 by 800, 1440 by 900",
      steps: [at(1100, 700), at(1680, 1050), at(1280, 800), at(1440, 900)],
    },
    {
      name: "fullscreen",
      what: "in and out of full screen on a 14-inch laptop: 1512 by 862 (the browser's bars) to 1512 by 982",
      steps: [at(1512, 862), at(1512, 982), at(1512, 862), at(1440, 900)],
    },
    {
      name: "zoom",
      what: "browser zoom 110%, 125%, 90%, then 100%",
      steps: [at(1440, 900, SETTLE, 1.1), at(1440, 900, SETTLE, 1.25), at(1440, 900, SETTLE, 0.9), at(1440, 900)],
    },
  ];
  return all;
}

/** Sets the window's size and pixel ratio through the DevTools protocol, as a resized or zoomed window does. */
export async function setWindow(cdp: CDPSession, s: Step): Promise<void> {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: s.w, height: s.h, deviceScaleFactor: s.dpr, mobile: false });
}

/** One frame: the client's clock (held by the caller) moves 16 ms and the page draws. */
async function tick(page: Page): Promise<void> {
  await page.evaluate(() => (window as unknown as { __yard: { clock: { advance(ms: number): Promise<void> } } }).__yard.clock.advance(16));
}

/**
 * Plays a motion with the client's clock held, a frame per step, and returns what each frame showed and the images
 * fetched meanwhile.
 */
export async function play(page: Page, cdp: CDPSession, m: Motion): Promise<{ readonly samples: readonly Sample[]; readonly fetched: readonly Fetch[] }> {
  // Art fetched again: a picture the page already had, asked for once more during the motion. A screen that moves on
  // by itself on the clock the motion steps (the opening's panels, the ending's pictures) fetches its next picture;
  // that is not the resize's.
  const had = new Set(imagesOf(page));
  const fetched: Fetch[] = [];
  const onRequest = (r: { resourceType(): string; url(): string }) => {
    if (isImage(r) && had.has(r.url())) fetched.push({ url: r.url().replace(/^.*\/play\/yard-noir\//, ""), t: Date.now() });
  };
  page.on("request", onRequest);
  await startRecording(page);
  try {
    // A frame before the first change: what the motion starts from.
    await tick(page);
    for (const s of m.steps) {
      await setWindow(cdp, s);
      await tick(page);
      for (let i = 0; i < (s.hold ?? 0); i++) await tick(page);
    }
    await tick(page);
  } finally {
    page.off("request", onRequest);
  }
  return { samples: await stopRecording(page), fetched };
}

// ---------------------------------------------------------------------------
// The analysis

/** A picture asked for during a motion, and when (epoch ms). */
export type Fetch = { readonly url: string; readonly t: number };

/** How near a screen moving on by itself a fetch is counted as the screen's (ms either way). */
const MOVED_ON_MS = 1000;

export type Finding = { readonly kind: "blank" | "stretch" | "box" | "jump" | "art"; readonly frame: number; readonly text: string };

const near = (a: number, b: number, tol: number): boolean => Math.abs(a - b) <= tol;

/** Device pixels a stage buffer may differ from its CSS box by (Pixi rounds the buffer to whole pixels). */
const BUFFER_TOL = 2;
/** CSS pixels the design box may stand off the window's fit (sub-pixel rounding). */
const BOX_TOL = 1;
/** CSS pixels anything may move on its own between frames (a bystander's 1.5 px sway, rounding). */
const MOVE_TOL = 2.5;
/** How far a point may move per pixel the window changed: a rectangle between its 1024 and 1440 values moves at most this much faster. */
const MOVE_PER_PX = 1.5;

/**
 * What a motion showed that the player should not see: a blank stage; a stage drawn at another size than its box, or a
 * design box off the window's fit, for more than `lag` frames running; anything moving more than the window's change
 * explains; pictures fetched again.
 */
export function analyze(samples: readonly Sample[], fetched: readonly Fetch[], lag = 1): Finding[] {
  const out: Finding[] = [];
  let stretchRun = 0;
  let boxRun = 0;
  for (const [n, s] of samples.entries()) {
    const c = s.canvas;
    if (c !== null && c.blank) out.push({ kind: "blank", frame: n, text: `frame ${n} at ${s.vw}x${s.vh}@${s.dpr}: the stage is blank (its buffer was resized and nothing drawn yet)` });
    // The buffer the stage's box asks for: its design size at the stage's resolution for this window (capped, stage/resolution.ts).
    const want = c === null ? null : { w: c.dw * stageResolution(s.dpr, c.w / c.dw), h: c.dh * stageResolution(s.dpr, c.h / c.dh) };
    const agrees = c === null || want === null || (near(c.bw, want.w, BUFFER_TOL) && near(c.bh, want.h, BUFFER_TOL));
    stretchRun = agrees ? 0 : stretchRun + 1;
    if (stretchRun === lag + 1 && c !== null && want !== null) out.push({ kind: "stretch", frame: n, text: `frames ${n - lag}..${n} at ${s.vw}x${s.vh}@${s.dpr}: the stage is drawn ${c.bw}x${c.bh} where its box asks for ${Math.round(want.w)}x${Math.round(want.h)}` });
    const fit = frameFor({ w: s.vw, h: s.vh });
    const at = fit.ok ? { x: fit.frame.offset.x, y: fit.frame.offset.y, w: fit.frame.size.w * fit.frame.scale, h: fit.frame.size.h * fit.frame.scale } : null;
    const boxOk = at === null || s.app === null || (near(s.app.x, at.x, BOX_TOL) && near(s.app.y, at.y, BOX_TOL) && near(s.app.w, at.w, BOX_TOL) && near(s.app.h, at.h, BOX_TOL));
    boxRun = boxOk ? 0 : boxRun + 1;
    if (boxRun === lag + 1 && s.app !== null && at !== null)
      out.push({ kind: "box", frame: n, text: `frames ${n - lag}..${n} at ${s.vw}x${s.vh}: the screen is laid out at ${fmt(s.app)} where the window puts it at ${fmt(at)}` });
    if (n === 0) continue;
    const p = samples[n - 1]!;
    if (p.view !== s.view) continue;
    const allowX = MOVE_TOL + MOVE_PER_PX * (Math.abs(s.vw - p.vw) + Math.abs(s.vh - p.vh));
    const allowY = allowX;
    const moved = (what: string, a: readonly [number, number], b: readonly [number, number]) => {
      const dx = Math.abs(b[0] - a[0]);
      const dy = Math.abs(b[1] - a[1]);
      if (dx > allowX || dy > allowY)
        out.push({ kind: "jump", frame: n, text: `frame ${n} at ${s.vw}x${s.vh}@${s.dpr} (was ${p.vw}x${p.vh}@${p.dpr}): ${what} moved ${Math.round(b[0] - a[0])},${Math.round(b[1] - a[1])} px; the window's change explains ${Math.round(allowX)}` });
    };
    for (const [who, at] of Object.entries(s.figures)) {
      const was = p.figures[who];
      if (was !== undefined) moved(`figure ${who}`, was, at);
    }
    for (const [k, at] of Object.entries(s.els)) {
      const was = p.els[k];
      if (was !== undefined) moved(`region ${k}`, was, at);
    }
  }
  // What a screen fetched as it moved on by itself (the opening reaching the case card, which shows the case's
  // picture as a page image after the stage drew it) is that screen's, not the resize's.
  const movedOn = samples.flatMap((s, n) => (n > 0 && samples[n - 1]!.view !== s.view ? [s.t] : []));
  const own = fetched.filter((f) => !movedOn.some((t) => f.t >= t - MOVED_ON_MS && f.t <= t + MOVED_ON_MS));
  for (const url of [...new Set(own.map((f) => f.url))]) out.push({ kind: "art", frame: -1, text: `fetched again during the motion: ${url}` });
  return out;
}

function fmt(b: Box): string {
  return `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)}`;
}

/** The findings in a few lines: each kind's count and its first few. */
export function summarize(findings: readonly Finding[], first = 3): string[] {
  const out: string[] = [];
  for (const kind of ["blank", "stretch", "box", "jump", "art"] as const) {
    const of = findings.filter((f) => f.kind === kind);
    if (of.length === 0) continue;
    out.push(`${kind}: ${of.length}`);
    for (const f of of.slice(0, first)) out.push(`  ${f.text}`);
  }
  return out;
}

// ---------------------------------------------------------------------------
// The screens

type Hooks = { __yard: { settled(): Promise<void>; place(t: readonly string[]): Promise<void>; actCard(c: unknown): void; ending(n: number): void } };

const placeFrame = async (page: Page, tags: readonly string[]): Promise<void> => {
  const f = frame(tags);
  await loadFrame(page, [f.id]);
  await page.evaluate((t) => (window as unknown as Hooks).__yard.place(t), f.tags);
};

/** Every kind of screen the owner can resize on, opened on a page with the hooks. */
export const SCREENS: readonly { readonly name: string; readonly open: (page: Page) => Promise<void> }[] = [
  { name: "title", open: async () => {} },
  { name: "intro", open: (page) => placeFrame(page, ["screen:prologue", "prologue:panel0"]) },
  { name: "case-name", open: (page) => placeFrame(page, ["screen:card"]) },
  { name: "office", open: async (page) => void (await loadFrame(page, ["screen:office", "act:1"])) },
  { name: "map", open: (page) => placeFrame(page, ["screen:map"]) },
  { name: "district", open: (page) => placeFrame(page, ["screen:district"]) },
  { name: "fight", open: async (page) => void (await loadFrame(page, ["turn-start", "enemies:3"])) },
  { name: "scry", open: async (page) => void (await loadFrame(page, ["choice:scryPlace"])) },
  { name: "reward", open: async (page) => void (await loadFrame(page, ["screen:reward"])) },
  { name: "fence", open: async (page) => void (await loadFrame(page, ["screen:shop"])) },
  { name: "study", open: async (page) => void (await loadFrame(page, ["screen:study"])) },
  {
    name: "rest",
    open: async (page) => {
      await loadFrame(page, [frameObs(["screen:office"], (o: Observation) => o.run.hp < o.run.maxHp && o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest")).id]);
      await waitIdle(page);
      await page.keyboard.press("Escape");
      await openDayOff(page, "rest");
    },
  },
  {
    name: "act-card",
    open: async (page) => {
      await loadFrame(page, ["act-card:2"]);
      const def = noir.content.acts[1]!;
      await page.evaluate((c) => (window as unknown as Hooks).__yard.actCard(c), { act: 2, name: def.name });
    },
  },
  {
    name: "ending",
    open: async (page) => {
      const won = frame(["screen:won"]);
      if (observe(noir, won.save).screen.view !== "over") throw new Error("the won frame is not the ending");
      await loadFrame(page, [won.id]);
      await page.evaluate(() => (window as unknown as Hooks).__yard.ending(0));
    },
  },
];

const images = new WeakMap<Page, Set<string>>();
const isImage = (r: { resourceType(): string; url(): string }): boolean => r.resourceType() === "image" || /\.(webp|png|jpe?g)(\?|$)/.test(r.url());

/** Every image the page has asked for since it opened. */
function imagesOf(page: Page): ReadonlySet<string> {
  return images.get(page) ?? new Set();
}

/** Opens a page with the recorder and the hooks (not frozen: the stage plays its moves on the clock the motion steps). */
export async function openPage(page: Page, base = ""): Promise<CDPSession> {
  const seen = new Set<string>();
  images.set(page, seen);
  page.on("request", (r) => {
    if (isImage(r)) seen.add(r.url());
  });
  await page.addInitScript(installRecorder);
  await page.goto(`${base}index.html?hooks=1`);
  await page.evaluate(() => (window as unknown as { __yard: { ready(): Promise<void> } }).__yard.ready());
  return page.context().newCDPSession(page);
}

/** Settles a screen just opened and holds the client's clock, so nothing moves but what the motion moves. */
export async function settle(page: Page, cdp: CDPSession, dpr: number): Promise<void> {
  await setWindow(cdp, { w: 1440, h: 900, dpr });
  await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
  // Entrances (a pin dropping in, the case card's turn) end before the motion starts.
  await page.waitForTimeout(1200);
  await page.evaluate(() => (window as unknown as { __yard: { clock: { freeze(): void } } }).__yard.clock.freeze());
  await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
}
