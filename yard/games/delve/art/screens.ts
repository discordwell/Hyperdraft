// The slice's composed screens (T7; L57 "judged on a composed game screen", L58; asks T3-course-screen and
// T3-course-screen-r2): the client's own frames, photographed whole with the mechanic's furniture on them, at every
// size of the grid, into the art run's `final/<style>/screens/`, where `art.screens` measures them. Each screen gets
// its figure mask in `masks/<same name>` (white figures on black): each figure's picture, cut to its alpha box, drawn
// into the box the stage says it stands in (`__yard.stage()`), so later stages' outline check can read the slice's
// screens too. Then the art check reads the folder and prints each screen's hues and figure band beside the anchors.
//
// It serves the build (`pnpm client:build --game delve` writes it), opens each frame tagged `compose:<name>` frozen, as
// the frames runner does (packages/shell/gfx/run.ts), and closes every browser and server it starts. Run from yard/:
//
//   node games/delve/art/screens.ts                     every frame tagged compose:<name>, into final/<style>/screens/
//   node games/delve/art/screens.ts --list              the build's frames and their tags, and nothing written
//   node games/delve/art/screens.ts --tag page:fight --limit 1 --out <folder>
//                                                       a proof on a build without compose: tags (never the final folder)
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
import { readBatch } from "../../../tools/art/check/batch.ts";
import { artCheck, formatReport, referencesFor } from "../../../tools/art/check/check.ts";
import { GAME_ART, REPO, artRuns, referencesAt, refsLine } from "../../../tools/art/check/game.ts";
import { measureScreens } from "../../../tools/art/check/pixels.ts";

const GAME = "delve";
/** The client's tag for a composed screen (client/shape.tsx `COMPOSE_TAG`): `compose:<name>`, one frame a name. */
const COMPOSE = "compose";
/** What this tool wrote last time, beside the screens: a name it no longer writes is removed, and nothing else is. */
const RECORD = "screens.json";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A figure as the stage stands it, in the page's pixels. */
type Placed = Box & { readonly id: string; readonly pose: string };
/** One screen to compose: its name, and the frame it is photographed from. */
type Job = { readonly name: string; readonly frame: Frame };
type Written = { readonly file: string; readonly mask: string; readonly frame: string; readonly size: string; readonly figures: readonly Placed[]; readonly problems: readonly string[] };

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

/**
 * The screens to compose: each frame tagged `compose:<name>` under its name; or, with tags or ids asked for, the
 * frames that carry them, under their compose name or else their id.
 */
function jobsOf(frames: readonly Frame[], tags: readonly string[], ids: readonly string[], limit: number | null): Job[] {
  const asked = tags.length > 0 || ids.length > 0;
  const picked = frames.filter((f) => (asked ? (ids.length === 0 || ids.includes(f.id)) && hasTags(f, tags) : tagValue(f, COMPOSE) !== null));
  const jobs = picked.map((frame) => ({ name: (tagValue(frame, COMPOSE) ?? frame.id).replace(/[^a-zA-Z0-9_.-]+/g, "_"), frame }));
  const seen = new Map<string, string>();
  for (const j of jobs) {
    const other = seen.get(j.name);
    if (other !== undefined) throw new Error(`frames ${other} and ${j.frame.id} are both ${COMPOSE}:${j.name}: one frame a name`);
    seen.set(j.name, j.frame.id);
  }
  return limit === null ? jobs : jobs.slice(0, limit);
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

/** Photographs one screen at one size and draws its mask. */
async function compose(gl: { readonly page: Page; readonly console: string[] }, job: Job, size: Size, srcs: Readonly<Record<string, string>>, out: string): Promise<Written> {
  gl.console.length = 0;
  const file = `${job.name}-${sizeName(size)}.png`;
  const said = await load(gl.page, job.frame, size);
  const shot = await gl.page.screenshot();
  const at = await gl.page.evaluate(standing);
  const problems = [...said.map((e) => `page: ${e}`), ...gl.console.filter((e) => e.startsWith("page:") || e.includes("Failed to load resource"))];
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

type Kept = { readonly build: string; readonly at: string; readonly screens: readonly Written[] };

/** Removes the screens and masks this tool wrote last time and does not write now; every other file stays. */
function dropStale(out: string, now: ReadonlySet<string>): string[] {
  const f = join(out, RECORD);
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
    rmSync(join(out, s.file), { force: true });
    rmSync(join(out, "masks", s.file), { force: true });
    gone.push(s.file);
  }
  return gone;
}

/** A folder as a line shows it: from the repository's root when it is inside it. */
const shown = (dir: string): string => (dir.startsWith(REPO) ? relative(REPO, dir) : dir);

/**
 * The art check's screen parts on the folder, read as `art.screens` reads it: each screen's hues and figure band beside
 * the anchors, and the outline of each masked figure. Then each screen's lead hue, red plus orange and near-black (LN9).
 */
function measured(out: string, workers: number): readonly string[] {
  const at = referencesAt(GAME);
  const margin = TARGETS["art.hue-margin"].value;
  if (typeof margin !== "number") throw new Error("targets.ts art.hue-margin has no number");
  const batch = readBatch(out, { name: `${GAME}'s composed screens`, screens: true });
  const report = artCheck({ batch, refs: referencesFor(GAME, at), refsFrom: refsLine(at), margin: margin / 100, wanted: null, parts: ["screens", "outline"], workers });
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  // Cached by the reading above: the same screens, measured once.
  const colour = measureScreens(
    batch.pictures.map((p) => ({ path: p.path })),
    workers,
  ).map((m, i) => `    ${batch.pictures[i]!.file}: ${"error" in m ? m.error : `lead ${m.hues.lead} ${pct(m.hues.lead_share)}, bands of 5% or more ${m.hues.over_5.join(" ")}, red plus orange ${pct(m.colour.bands.red + m.colour.bands.orange)}, near-black ${pct(m.colour.black)}`}`);
  return [...formatReport(report).map((l) => l.replace(out, shown(out))), "  each screen's colour (its lead hue band by share of the saturated pixels; red plus orange and near-black of all its pixels):", ...colour];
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
  // A proof's screens are not the slice's: they never go where the gate measures.
  if (asked && values.out === undefined && !values.list) throw new Error("--tag and --id pick frames for a proof: name its folder with --out (the art run's screens are the compose: frames alone)");
  const runs = artRuns(GAME);
  const art = GAME_ART[GAME];
  if (values.out === undefined && (runs === null || art === undefined)) throw new Error(`${GAME}'s art run is not on disk (set YARD_ART_RUNS, or pass --out)`);
  const out = resolve(values.out ?? join(runs!, "final", art!.style, "screens"));
  const where = whereOf(GAME, false);
  if (!existsSync(join(where.dist, "index.html"))) throw new Error(`no build at ${where.dist}: pnpm client:build --game ${GAME}`);

  const server = await serve(await freePort(), where.dist);
  const browser = await launch();
  const written: Written[] = [];
  let jobs: Job[] = [];
  try {
    const gl = await openPage(browser, server.url, false);
    const frames = await pageFrames(gl.page);
    if (values.list) {
      for (const f of frames) console.log(`${f.id}  ${f.tags.join(" ")}`);
      console.log(`${frames.length} frames; ${frames.filter((f) => tagValue(f, COMPOSE) !== null).length} tagged ${COMPOSE}:<name>`);
      return 0;
    }
    jobs = jobsOf(frames, values.tag, values.id, limit);
    if (jobs.length === 0) {
      console.log(asked ? `no frame of the build carries ${[...values.tag, ...values.id.map((i) => `id ${i}`)].join(", ")}` : `the build gives no frame tagged ${COMPOSE}:<name>: build the slice's client (pnpm client:build --game ${GAME}), or pick a proof's frames with --tag and --out`);
      return 1;
    }
    mkdirSync(join(out, "masks"), { recursive: true });
    const fallback = await openPage(browser, server.url, true);
    for (const job of jobs) {
      // The fallback draws each figure as an image of its picture, the same at every size.
      await load(fallback.page, job.frame, sizes[0]!, false);
      const srcs = await fallback.page.evaluate(pictures);
      for (const size of sizes) {
        const w = await compose(gl, job, size, srcs, out);
        written.push(w);
        console.log(`${w.file}: frame ${w.frame}, ${w.figures.length} figures${w.problems.length === 0 ? "" : `; ${w.problems.length} problems`}`);
        for (const p of w.problems.slice(0, 6)) console.log(`  ${p}`);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  const gone = dropStale(out, new Set(written.map((w) => w.file)));
  // The build's page names its hashed scripts, so its hash names the build the screens were taken from.
  const build = createHash("sha256").update(readFileSync(join(where.dist, "index.html"))).digest("hex").slice(0, 12);
  const record: Kept = { build: `${relative(YARD, where.dist)} (index.html ${build})`, at: new Date().toISOString(), screens: written };
  writeFileSync(join(out, RECORD), `${JSON.stringify(record, null, 1)}\n`);
  console.log(`${written.length} screens of ${jobs.length} frames at ${sizes.map(sizeName).join(", ")} into ${shown(out)}, from the build ${record.build}${gone.length === 0 ? "" : `; removed ${gone.length} this tool wrote before: ${gone.join(", ")}`}`);
  if (!values["no-check"]) for (const l of measured(out, workers)) console.log(l);
  return written.some((w) => w.problems.length > 0) ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await main(process.argv.slice(2)));
