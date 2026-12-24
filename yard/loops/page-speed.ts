// How fast a game's page is on this machine: the wait from the press that begins a run until the page stands still, and
// the time of a frame where the run begins and in its first fight. With `--act 3` the fight is one of act 3: timed as it
// stands at its fullest (fullest.ts), then as it moves, played from its start to its end at full speed.
//
//   node loops/page-speed.ts --game ID [--size 1728x934] [--ratio 2] [--difficulty hard] [--seed 1] [--act 3]
//
// The client must be built. A frame is timed with the browser's own limit off (no wait for the screen), so a page drawn
// faster than the screen shows its real cost. With each place come the parts of it that are the same on any machine: what
// the page's own code took of the frame, its draw calls and its triangles. On a machine with no graphics card the 3D is
// left undrawn (no-3d.ts) and only those parts are worth reading; it says so.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { withBrowser } from "../packages/lock/src/index.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import type { Difficulty } from "../packages/shell/src/game.ts";
import { graphicsOf } from "./client.ts";
import { type Fullest, fullestFight, readerOf } from "./fullest.ts";
import { drawsSlowly, no3d } from "./no-3d.ts";
import { lastPick } from "./own-player.ts";
import { loopGame, needClient } from "./steps.ts";
import { type Client, type Page, type Win, kindOf, sizeOf } from "./whole.ts";

type Frame = { readonly at: number; readonly script: number; readonly calls: number; readonly triangles: number };
type Meter = { frames: Frame[] };
type Metered = { __speed: Meter };

/** Put in the page before its own code: each frame's end, the time its callbacks took, and what it drew. */
function meter(): void {
  const m: Meter = { frames: [] };
  (window as unknown as Metered).__speed = m;
  let script = 0;
  let calls = 0;
  let triangles = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) =>
    raf((t) => {
      const t0 = performance.now();
      try {
        f(t);
      } finally {
        script += performance.now() - t0;
      }
    });
  const tick = (): void => {
    m.frames.push({ at: performance.now(), script, calls, triangles });
    script = calls = triangles = 0;
    raf(tick);
  };
  raf(tick);
  const get = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, kind: string, o?: unknown) => unknown;
  const seen = new WeakSet<object>();
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, o?: unknown): unknown {
    const gl = get.call(this, kind, o) as Record<string, (...a: number[]) => unknown> | null;
    if (gl === null || !/webgl/.test(kind) || seen.has(gl)) return gl;
    seen.add(gl);
    // Where each call holds its count of corners, and its count of copies.
    for (const [name, n, copies] of [["drawArrays", 2, null], ["drawElements", 1, null], ["drawArraysInstanced", 2, 3], ["drawElementsInstanced", 1, 4]] as const) {
      const draw = gl[name];
      if (typeof draw !== "function") continue;
      gl[name] = (...a: number[]) => {
        calls++;
        if (a[0] === 4) triangles += (a[n]! / 3) * (copies === null ? 1 : a[copies]!);
        return draw.apply(gl, a);
      };
    }
    return gl;
  } as typeof HTMLCanvasElement.prototype.getContext;
}

const at = (xs: readonly number[], share: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * share))] ?? 0;
const ms = (x: number): string => `${x.toFixed(1)} ms`;

/** A place's frames in words, from the frames of a few seconds there. */
function frameSaid(frames: readonly Frame[]): string {
  const gaps = frames.slice(1).map((f, i) => f.at - frames[i]!.at);
  if (gaps.length === 0) return "no frame was drawn";
  const of = (f: (x: Frame) => number): number => at(frames.slice(1).map(f), 0.5);
  return `${ms(at(gaps, 0.5))} a frame, ${ms(at(gaps, 0.95))} at the slow end; of it the page's code ${ms(of((f) => f.script))}; ${of((f) => f.calls)} draw calls, ${Math.round(of((f) => f.triangles)).toLocaleString("en")} triangles`;
}

const WATCH_MS = 4000;
/** A gap a person sees as a stop, and how long none may come before the page is said to stand still. */
const STOP_MS = 50;
const QUIET_MS = 1500;
/** The longest it is waited for. */
const MOVES_MS = 25_000;
/** How long a fight is played on: a person's whole fight is watched, a page that draws slowly is not waited for. */
const PLAYED_MS = 60_000;

async function main(argv: readonly string[]): Promise<number> {
  const m = loopGame(argv);
  const c = needClient(m, "the page speed");
  const flag = (name: string, or: string): string => (argv.includes(name) ? (argv[argv.indexOf(name) + 1] ?? or) : or);
  if (c.kind !== "shell") throw new Error(`${m.id}'s client is an app of its own, not drawn by the shell`);
  const dist = graphicsOf(m, c).dist;
  if (!existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const e = ((await loadShellClient(m)) as unknown as Client).engine;
  const seed = Number(flag("--seed", "1"));
  const size = flag("--size", "1728x934");
  const ratio = Number(flag("--ratio", "2"));
  const difficulty = flag("--difficulty", "hard") as Difficulty;
  const act = argv.includes("--act") ? Number(flag("--act", "3")) : null;
  const full = act === null ? null : fullestFight(e, act, await readerOf(m, e), difficulty);
  if (act !== null && full === null) throw new Error(`no run came to a fight in act ${act} on ${difficulty}`);
  return withBrowser(`the page speed of ${m.id}`, async (env) => {
    Object.assign(process.env, env);
    const server = await serve(0, dist);
    const browser = await launch(["--disable-gpu-vsync", "--disable-frame-rate-limit"]);
    try {
      const flat = await drawsSlowly(browser);
      const page = await (await browser.newContext({ viewport: sizeOf(size), deviceScaleFactor: ratio })).newPage();
      page.setDefaultTimeout(120_000);
      await page.route("**/runlog", (route) => route.fulfill({ status: 204 }));
      if (flat) await page.addInitScript(no3d);
      await page.addInitScript(meter);
      console.log(`page-speed ${m.id}, ${size} at ${ratio} pixels a point${flat ? ". This machine has no graphics card, so nothing 3D was drawn: read the page's code, the calls and the triangles, not the frame" : ""}`);
      const t0 = Date.now();
      await page.goto(`${server.url}index.html?hooks=1&seed=${seed}`);
      await page.waitForFunction(() => "__yard" in window);
      await page.evaluate(() => (window as unknown as Win).__yard.ready());
      console.log(`  the title stands after ${Date.now() - t0} ms`);
      console.log(`  the title: ${frameSaid(await watch(page))}`);
      const own = page.locator(`[data-control="new-${difficulty}"]`);
      if ((await own.count()) === 0) {
        await page.locator('[data-control="new-run"]').click();
        await page.locator(`[data-setting="difficulty-${difficulty}"]`).click();
      }
      console.log(`  the press on ${difficulty}: ${await pressed(page, (await own.count()) > 0 ? `[data-control="new-${difficulty}"]` : '[data-control="start"]')}`);
      console.log(`  where the run begins: ${frameSaid(await watch(page))}`);
      if (full !== null) {
        await later(page, act!, full);
        return 0;
      }
      const pick = lastPick(seed);
      for (let n = 0; n < 60 && (await kindOf(page)) !== "fight"; n++) {
        const key = pick(e.legal((await page.evaluate(() => (window as unknown as Win).__yard.observation())) as Parameters<typeof e.legal>[0]));
        if (key === null) break;
        await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
        await page.waitForTimeout(400);
      }
      if ((await kindOf(page)) !== "fight") console.log("  no fight was reached in 60 actions");
      else {
        console.log(`  the fight comes up: ${await settles(page, 0)}`);
        console.log(`  the fight: ${frameSaid(await watch(page))}`);
      }
      return 0;
    } finally {
      await browser.close();
      server.close();
    }
  });
}

/** The fight of a later act: opened at its fullest, then opened at its start and played as its player played it. */
async function later(page: Page, act: number, f: Fullest): Promise<void> {
  await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.state);
  console.log(`  a fight of act ${act} at its fullest (the run of seed ${f.seed}) comes up: ${await settles(page, 0)}`);
  console.log(`  that fight, waiting for you: ${frameSaid(await watch(page))}`);
  await page.evaluate(async (s) => {
    await (window as unknown as Win).__yard.loadSave(s);
    (window as unknown as Metered).__speed.frames = [];
  }, f.from);
  const until = Date.now() + PLAYED_MS;
  let n = 0;
  for (const key of f.keys) {
    if (Date.now() > until) break;
    const took = await page.evaluate(async (k) => {
      const y = (window as unknown as Win).__yard;
      const t = y.act(k);
      await y.ready();
      return t;
    }, key);
    if (!took.ok) throw new Error(`the page refused ${key}: ${took.reason}`);
    n++;
  }
  console.log(`  that fight as it moves, from its start ${n === f.keys.length ? "to its end" : `cut after ${PLAYED_MS / 1000} s`} (${n} actions): ${frameSaid(await page.evaluate(() => (window as unknown as Metered).__speed.frames))}`);
}

async function watch(page: Page): Promise<readonly Frame[]> {
  await page.evaluate(() => void ((window as unknown as Metered).__speed.frames = []));
  await page.waitForTimeout(WATCH_MS);
  return page.evaluate(() => (window as unknown as Metered).__speed.frames);
}

/** Presses `at` by the mouse and says how long the page stood, and when it moved freely. */
async function pressed(page: Page, at: string): Promise<string> {
  await page.evaluate((sel) => {
    document.querySelector(sel)!.addEventListener("click", () => ((window as unknown as { __from: number }).__from = performance.now()), { capture: true, once: true });
  }, at);
  await page.locator(at).first().click();
  return settles(page, await page.evaluate(() => (window as unknown as { __from: number }).__from));
}

/** When the last stop of the page after `from` was over, `from` on the page's clock (0: from now on). */
async function settles(page: Page, from: number): Promise<string> {
  const said = await page.evaluate(
    ([start, stop, quiet, most]) =>
      new Promise<{ readonly after: number | null; readonly longest: number; readonly stops: number }>((done) => {
        const m = (window as unknown as Metered).__speed;
        const since = start === 0 ? performance.now() : start;
        const look = (): void => {
          const fs = m.frames.filter((f) => f.at >= since);
          const stops = fs.map((f, i) => ({ end: f.at, ms: f.at - (fs[i - 1]?.at ?? since) })).filter((g) => g.ms > stop);
          const last = stops.at(-1)?.end ?? fs[0]?.at ?? since;
          const over = performance.now() - last >= quiet;
          if (!over && performance.now() - since < most) return void setTimeout(look, 100);
          done({ after: over ? last - since : null, longest: Math.max(0, ...stops.map((g) => g.ms)), stops: stops.length });
        };
        look();
      }),
    [from, STOP_MS, QUIET_MS, MOVES_MS] as const,
  );
  const stops = said.stops === 0 ? "" : `, ${said.stops} stop${said.stops === 1 ? "" : "s"} over ${STOP_MS} ms on the way, the longest ${Math.round(said.longest)} ms`;
  return `${said.after === null ? `the page still stops now and then after ${MOVES_MS / 1000} s` : `the page moves freely after ${Math.round(said.after)} ms`}${stops}`;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
