// `node loops/resize.ts`: the resize sweep (DESIGN 7.4; BUILD.md S2; B5.13-resize, the owner 2026-12-06: "it'd be
// nice to handle resizing much more gracefully because right now it just kind of awkwardly pops in"). The one screen
// check that needs a live page; it belongs in `pnpm gfx:input`.
//
// Each kind of screen the owner can resize on (packages/client/gfx/resize.ts SCREENS) is opened at the grid's smallest
// size and walked through the grid (harness/targets.ts SIZE_GRID) and back, a frame a step, the client's clock held
// and stepped 16 ms a frame. A recorder put in before the page's own scripts reads each frame after layout and before
// paint: whether the stage is blank, and the box of every control and region. At each size the sweep stops and waits,
// and a page opened fresh at that size is read the same way. The three tests are in harness/checks/screen/sweep.ts:
// no blank frame; the layout after a resize equals the fresh page's; between two frames in a row nothing moves
// farther than the window's edge moved.
//
// Then three planted faults on the fight screen, each injected into the live page before its scripts: the stage's
// buffer cleared on every resize and left undrawn for four frames (a blank); END TURN nudged 1.5 px on every resize
// event, so after the sweep it stands where no fresh page puts it (stale); END TURN thrown 400 px left below 1350
// wide by a style, the same on a fresh page (a jump). Each must fail its test.
//
//   node loops/resize.ts [--screen name]... [--no-plants] [--plants-only] [--workers 2] [--dist DIR]
//
// The client must be built (`pnpm client:build`; `pnpm gfx:input` builds it first). It serves dist/ on YARD_GFX_PORT
// (4831). Output, not in git: loops/.cache/resize/record.json, which the check `screen.resize-sweep` reads. Budget:
// about 2 minutes on 2 pages for 14 screens and the plants.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { LivePlant, Rect, SweepRecord, SweepSample, SweepScreen, SweepStop, TestId } from "../harness/checks/screen/sweep.ts";
import { RECORD_SUBPATH, SWEEP_VERSION, TESTS, caught, failedTests, sweepFindings } from "../harness/checks/screen/sweep.ts";
import { SIZE_GRID } from "../harness/targets.ts";
import { launch } from "../packages/client/gfx/browser.ts";
import { clientFrames } from "../packages/client/gfx/client-frames.ts";
import { CLIENT_FRAMES, GAME_FRAMES } from "../packages/client/gfx/frames.ts";
import { SCREENS } from "../packages/client/gfx/resize.ts";
import { serve } from "../packages/client/gfx/serve.ts";
import { buildId } from "./facts.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type CDPSession = Awaited<ReturnType<ReturnType<Page["context"]>["newCDPSession"]>>;

const YARD = fileURLToPath(new URL("..", import.meta.url));
const DIST = `${YARD}packages/client/dist/`;
const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);
export const RECORD = join(YARD, RECORD_SUBPATH);

type Size = { readonly w: number; readonly h: number };
const GRID: readonly Size[] = SIZE_GRID.map(([w, h]) => ({ w, h }));
const name = (s: Size) => `${s.w}x${s.h}`;

/** The most the window's two edges move together in one frame of the sweep, in CSS pixels: a drag, not a fling. */
const STEP_PX = 32;
/** Frames the sweep waits at each size before reading it: longer than any walk the stage plays (900 ms). */
const HOLD = 60;
/** Wall time a screen just opened is given for its entrances, as gfx/resize.ts `settle` gives it. */
const ENTRANCE_MS = 1200;

// ---------------------------------------------------------------------------
// The recorder, run in the page before its own scripts (page.addInitScript). Self-contained.

/**
 * Marks the stage canvas blank when its width or height is set (which clears its buffer) and drawn when a WebGL draw
 * lands in it, as gfx/resize.ts `installRecorder` does. `__sweep.snap()` reads the frame: the window, the view, the
 * stage, and the box of every control (by the facts' id scheme, packages/client/src/shared/facts.ts `idOf`) and
 * every `data-region`, leaving out anything inside a running animation. While `__sweep.on`, each frame is read after
 * layout and before paint (a ResizeObserver on a speck nudged every animation frame).
 */
export function installSweepRecorder(): void {
  type Rec = { on: boolean; samples: unknown[]; n: number; snap(): unknown };
  const w = window as unknown as { __sweep?: Rec };
  if (w.__sweep !== undefined) return;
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
  const CONTROL = 'button, [data-control], a[href], [data-move-on], [role=button], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);
  const snap = () => {
    const animated = document.getAnimations().flatMap((a) => (a.playState === "running" && a.effect instanceof KeyframeEffect && a.effect.target instanceof Element ? [a.effect.target] : []));
    const moving = (el: Element) => animated.some((a) => a.contains(el));
    const boxes: Record<string, [number, number, number, number]> = {};
    const ids = new Map<string, number>();
    let i = 0;
    for (const el of document.querySelectorAll(CONTROL)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || el.closest("script, style, noscript") !== null) continue;
      const k = i++;
      if (moving(el) || !(el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true })) continue;
      const a = (n: string) => el.getAttribute(n);
      const base =
        a("data-move-on") !== null ? `move-on:${a("data-move-on")}`
        : a("data-action-key") !== null ? `action:${a("data-action-key")}`
        : a("data-control") !== null ? `control:${a("data-control")}`
        : a("data-pile") !== null ? `pile:${a("data-pile")}`
        : a("data-region") !== null ? `region:${a("data-region")}`
        : a("aria-label") !== null ? `label:${cut(a("aria-label")!, 40)}`
        : (el.textContent ?? "").trim() !== "" ? `text:${cut((el.textContent ?? "").trim().replace(/\s+/g, " "), 40)}`
        : `${el.tagName.toLowerCase()}#${k}`;
      const n = ids.get(base) ?? 0;
      ids.set(base, n + 1);
      boxes[`c:${n === 0 ? base : `${base}~${n + 1}`}`] = [r2(r.x), r2(r.y), r2(r.width), r2(r.height)];
    }
    const seen = new Map<string, number>();
    for (const el of document.querySelectorAll<HTMLElement>("[data-region]")) {
      const region = el.dataset["region"]!;
      const n = seen.get(region) ?? 0;
      seen.set(region, n + 1);
      const r = el.getBoundingClientRect();
      if ((r.width === 0 && r.height === 0) || moving(el)) continue;
      boxes[`r:${region}#${n}`] = [r2(r.x), r2(r.y), r2(r.width), r2(r.height)];
    }
    const canvas = document.querySelector<HTMLCanvasElement>("[data-region=backdrop] canvas");
    const prologue = document.querySelector<HTMLElement>("[data-region=prologue]");
    const view = [
      document.body.dataset["screen"] ?? "",
      prologue === null ? "" : `prologue ${prologue.dataset["phase"] ?? ""} ${prologue.dataset["panel"] ?? ""}`,
      document.querySelector("[data-region=intro]") === null ? "" : "case card",
      document.querySelector("[data-region=act-card]") === null ? "" : "act card",
      document.querySelector("[data-ending-panel]")?.getAttribute("data-ending-panel") ?? "",
    ].join("|");
    return { vw: innerWidth, vh: innerHeight, view, blank: canvas === null ? null : blank.get(canvas) === true, boxes };
  };
  const rec: Rec = { on: false, samples: [], n: 0, snap };
  w.__sweep = rec;
  const start = () => {
    const speck = document.createElement("div");
    speck.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;pointer-events:none;opacity:0.02;z-index:2147483647";
    document.documentElement.append(speck);
    let flip = false;
    new ResizeObserver(() => {
      if (rec.on) rec.samples.push({ i: rec.n++, ...(snap() as object) });
    }).observe(speck);
    const pump = () => {
      flip = !flip;
      speck.style.width = flip ? "2px" : "1px";
      requestAnimationFrame(pump);
    };
    requestAnimationFrame(pump);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}

// ---------------------------------------------------------------------------
// The planted faults, each a script run in the page after the recorder and before the page's own.

type LiveFault = { readonly id: string; readonly aims: TestId; readonly what: string; readonly script: () => void };

export const FAULTS: readonly LiveFault[] = [
  {
    id: "resize-blank",
    aims: "blank",
    what: "the stage's buffer cleared on every resize and left undrawn for four frames",
    script: () => {
      let frame = 0;
      let until = 0;
      const count = () => {
        frame++;
        requestAnimationFrame(count);
      };
      requestAnimationFrame(count);
      addEventListener("resize", () => {
        until = frame + 4;
        const c = document.querySelector<HTMLCanvasElement>("[data-region=backdrop] canvas");
        if (c !== null) c.width = c.width;
      });
      for (const C of [globalThis.WebGL2RenderingContext, globalThis.WebGLRenderingContext]) {
        if (C === undefined) continue;
        const proto = C.prototype as unknown as Record<string, unknown>;
        for (const m of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) {
          const f = proto[m];
          if (typeof f !== "function") continue;
          proto[m] = function (this: WebGLRenderingContext, ...a: unknown[]) {
            if (frame < until) return undefined;
            return (f as (...x: unknown[]) => unknown).apply(this, a);
          };
        }
      }
    },
  },
  {
    id: "resize-stale",
    aims: "fresh",
    what: "END TURN nudged 1.5 px right on every resize event, never put back",
    script: () => {
      let n = 0;
      addEventListener("resize", () => {
        n++;
        const el = document.querySelector<HTMLElement>("[data-move-on=end-turn]");
        if (el !== null) el.style.translate = `${n * 1.5}px 0`;
      });
    },
  },
  {
    id: "resize-jump",
    aims: "jump",
    what: "END TURN thrown 400 px left below 1350 wide, by a style a fresh page applies too",
    script: () => {
      const add = () => {
        const s = document.createElement("style");
        s.textContent = "@media (max-width: 1350px) { [data-move-on=end-turn] { translate: -400px 0 !important; } }";
        document.head.append(s);
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add);
      else add();
    },
  },
];

// ---------------------------------------------------------------------------
// Driving a page.

type Hooks = { __yard: { ready(): Promise<void>; settled(): Promise<void>; clock: { freeze(): void; advance(ms: number): Promise<void> } }; __sweep: { on: boolean; samples: unknown[]; n: number; snap(): unknown } };

async function setWindow(cdp: CDPSession, s: Size): Promise<void> {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: s.w, height: s.h, deviceScaleFactor: 1, mobile: false });
}

async function tick(page: Page): Promise<void> {
  await page.evaluate(() => (window as unknown as Hooks).__yard.clock.advance(16));
}

const snapAt = async (page: Page, i: number): Promise<SweepSample> => ({ i, ...((await page.evaluate(() => (window as unknown as Hooks).__sweep.snap())) as Omit<SweepSample, "i">) });

/** A page with the recorder (and a planted fault), at a size, on a screen, settled, its clock held. */
async function openScreen(browser: Browser, url: string, screen: (typeof SCREENS)[number], size: Size, fault: LiveFault | null): Promise<{ readonly page: Page; readonly cdp: CDPSession; close(): Promise<void> }> {
  const context = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    await page.addInitScript(installSweepRecorder);
    if (fault !== null) await page.addInitScript(fault.script);
    await page.goto(`${url}index.html?hooks=1`);
    await page.evaluate(() => (window as unknown as Hooks).__yard.ready());
    const cdp = await context.newCDPSession(page);
    await setWindow(cdp, size);
    await screen.open(page);
    await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
    await page.waitForTimeout(ENTRANCE_MS);
    await page.evaluate(() => (window as unknown as Hooks).__yard.clock.freeze());
    await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
    return { page, cdp, close: () => context.close() };
  } catch (e) {
    await context.close();
    throw e;
  }
}

/** The sweep's path: from the grid's smallest size up through every size and back, with a stop at each. */
function legs(): readonly { readonly to: Size; readonly steps: readonly Size[] }[] {
  const order = [...GRID.slice(1), GRID[0]!];
  let from = GRID[0]!;
  return order.map((to) => {
    const n = Math.ceil((Math.abs(to.w - from.w) + Math.abs(to.h - from.h)) / STEP_PX);
    const steps = Array.from({ length: n }, (_, i) => ({ w: Math.round(from.w + ((to.w - from.w) * (i + 1)) / n), h: Math.round(from.h + ((to.h - from.h) * (i + 1)) / n) }));
    from = to;
    return { to, steps };
  });
}

/** Sweeps one screen: the walk through the grid on one page, and a fresh page at each size it stopped at. */
async function sweepScreen(browser: Browser, url: string, screen: (typeof SCREENS)[number], fault: LiveFault | null): Promise<SweepScreen> {
  const first = GRID[0]!;
  let walk: Awaited<ReturnType<typeof openScreen>> | null = null;
  try {
    walk = await openScreen(browser, url, screen, first, fault);
    const { page, cdp } = walk;
    const start = await snapAt(page, -1);
    await page.evaluate(() => {
      const r = (window as unknown as Hooks).__sweep;
      r.samples = [];
      r.n = 0;
      r.on = true;
    });
    const resized: { readonly size: Size; readonly at: SweepSample }[] = [];
    await tick(page);
    for (const leg of legs()) {
      for (const s of leg.steps) {
        await setWindow(cdp, s);
        await tick(page);
      }
      for (let i = 0; i < HOLD; i++) await tick(page);
      resized.push({ size: leg.to, at: await snapAt(page, -1) });
    }
    const samples = (await page.evaluate(() => {
      const r = (window as unknown as Hooks).__sweep;
      r.on = false;
      return r.samples;
    })) as SweepSample[];
    await walk.close();
    walk = null;
    const stops: SweepStop[] = [];
    for (const r of resized) {
      if (r.size === first) {
        stops.push({ size: name(r.size), resized: r.at, fresh: start });
        continue;
      }
      const fresh = await openScreen(browser, url, screen, r.size, fault);
      try {
        stops.push({ size: name(r.size), resized: r.at, fresh: await snapAt(fresh.page, -1) });
      } finally {
        await fresh.close();
      }
    }
    return { name: screen.name, samples, stops, error: null };
  } catch (e) {
    return { name: screen.name, samples: [], stops: [], error: e instanceof Error ? e.message.split("\n")[0]! : String(e) };
  } finally {
    await walk?.close();
  }
}

// ---------------------------------------------------------------------------

type Args = { screens: string[]; plants: boolean; plantsOnly: boolean; workers: number; dist: string };

function args(argv: readonly string[]): Args {
  const a: Args = { screens: [], plants: true, plantsOnly: false, workers: 2, dist: DIST };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--screen" && v !== undefined) (a.screens.push(v), i++);
    else if (k === "--workers" && v !== undefined) ((a.workers = Number(v)), i++);
    else if (k === "--dist" && v !== undefined) ((a.dist = v.endsWith("/") ? v : `${v}/`), i++);
    else if (k === "--no-plants") a.plants = false;
    else if (k === "--plants-only") a.plantsOnly = true;
    else throw new Error(`resize: unknown argument ${k}`);
  }
  if (!Number.isInteger(a.workers) || a.workers < 1) throw new Error("resize: --workers needs a whole number of 1 or more");
  const unknown = a.screens.filter((s) => !SCREENS.some((x) => x.name === s));
  if (unknown.length > 0) throw new Error(`resize: no screen ${unknown.join(", ")}; the screens are ${SCREENS.map((s) => s.name).join(", ")}`);
  return a;
}

export async function run(argv: readonly string[]): Promise<boolean> {
  const a = args(argv);
  const t0 = performance.now();
  if (!existsSync(`${a.dist}index.html`)) throw new Error(`resize: no ${a.dist}index.html: build the client first (pnpm client:build)`);
  if (!existsSync(GAME_FRAMES)) throw new Error(`resize: no ${GAME_FRAMES}: run \`pnpm game:frames\` first`);
  if (!existsSync(CLIENT_FRAMES)) await clientFrames();
  const screens = a.plantsOnly ? [] : SCREENS.filter((s) => a.screens.length === 0 || a.screens.includes(s.name));
  const fight = SCREENS.find((s) => s.name === "fight")!;
  const server = await serve(PORT, undefined, a.dist);
  const browser = await launch();
  // One queue, the screens then the plants on the fight screen, worked by `workers` pages at a time.
  const jobs = [...screens.map((screen) => ({ screen, fault: null })), ...(a.plants || a.plantsOnly ? FAULTS.map((fault) => ({ screen: fight, fault })) : [])];
  const done = new Array<SweepScreen>(jobs.length);
  try {
    let next = 0;
    await Promise.all(
      Array.from({ length: Math.min(a.workers, jobs.length) }, async () => {
        for (let j = next++; j < jobs.length; j = next++) done[j] = await sweepScreen(browser, server.url, jobs[j]!.screen, jobs[j]!.fault);
      }),
    );
  } finally {
    await browser.close();
    server.close();
  }
  const swept = done.slice(0, screens.length);
  const plants: LivePlant[] = jobs.slice(screens.length).map((j, k) => ({ plant: j.fault!.id, aims: j.fault!.aims, what: j.fault!.what, sweep: done[screens.length + k]! }));
  const record: SweepRecord = { version: SWEEP_VERSION, build: buildId(a.dist), at: new Date().toISOString(), sizes: [...GRID.map(name), name(GRID[0]!)], screens: swept, plants };
  if (!a.plantsOnly) {
    mkdirSync(dirname(RECORD), { recursive: true });
    writeFileSync(RECORD, JSON.stringify(record));
  }

  let ok = true;
  for (const s of swept) {
    if (s.error !== null) {
      ok = false;
      console.log(`FAIL ${s.name}: could not be swept: ${s.error}`);
      continue;
    }
    const found = sweepFindings(s);
    if (found.length > 0) ok = false;
    console.log(`${found.length === 0 ? "ok  " : "FAIL"} ${s.name}: ${s.samples.length} frames, ${s.stops.length} stops${found.length === 0 ? "" : `; ${TESTS.map((t) => `${t} ${found.filter((x) => x.test === t).length}`).join(", ")}`}`);
    for (const f of found.slice(0, 4)) console.log(`       ${f.test}: ${f.text}`);
  }
  for (const p of plants) {
    const seen = caught(p);
    if (!seen) ok = false;
    const failed = failedTests(p.sweep);
    console.log(`plant ${p.plant} (aims at ${p.aims}) ${seen ? "caught" : "NOT CAUGHT"}: fails ${failed.length === 0 ? "no test" : failed.join(", ")}${p.sweep.error === null ? "" : `; ${p.sweep.error}`}`);
  }
  console.log(`resize: ${swept.length} screens, ${plants.length} plants, ${((performance.now() - t0) / 1000).toFixed(1)} s. ${ok ? "ok" : "FAILED"}. ${a.plantsOnly ? "(record not written)" : RECORD}`);
  return ok;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit((await run(process.argv.slice(2))) ? 0 : 1);
