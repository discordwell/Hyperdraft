// The graphics loop's frames pass (`pnpm gfx`, loops/README.md): reads the frame file, loads each frame's save into
// the built client with motion frozen, runs the checks the browser specs used to make after playing to a state
// (src/shared/hooks/checks.ts), photographs every frame at 1440 by 900 and a sample at 1280 by 720 and 1024 by 768,
// and writes contact sheets by case and by screen. It plays nothing.
//
//   node packages/client/gfx/run.ts [--tag case:wine_cellar]... [--id ref/v2-boss]... [--frames file.jsonl]
//                                   [--workers 4] [--no-sizes] [--no-shots]
//
// The client must be built (loops/gfx.ts builds it). Output: gfx/out/ (shots/, sheets/, report.json).

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import type { Browser, Page } from "@playwright/test";
import type { Game, GameState, LogEntry } from "@yard/core";
import { contentHash, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { CheckOpts, CheckReport } from "../src/shared/hooks/checks.ts";
import { REFERENCES, STAGE_STATES, referenceGame } from "../src/shared/hooks/reference.ts";
import { FROZEN_PAGE, launch } from "./browser.ts";
import type { Frame } from "./frames.ts";
import { FIXTURE_FRAMES, framesPath, hasTags, readFrames, tagValue } from "./frames.ts";
import { serve } from "./serve.ts";
import type { Known } from "./known.ts";
import { KNOWN, knownOf } from "./known.ts";
import { writeSheets } from "./sheets.ts";
import { specificFor } from "./specific.ts";
import { GREY_PICTURES, measure, oneHue } from "../e2e/palette.ts";

export const OUT = new URL("out/", import.meta.url).pathname;
const PORT = 4831;

type Size = { readonly width: number; readonly height: number };
export const FULL: Size = { width: 1440, height: 900 };
export const SAMPLE_SIZES: readonly Size[] = [
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
];

export type Shot = {
  readonly frame: string;
  readonly size: string;
  readonly file: string | null;
  readonly ms: number;
  /** Where the time went: load, settle, check (the staged spends among it), photograph, contrast. */
  readonly phases: Readonly<Record<string, number>>;
  readonly report: CheckReport | null;
  readonly failed: string | null;
};

type Args = { tags: string[]; ids: string[]; frames: string | undefined; workers: number; sizes: boolean; shots: boolean };

function args(argv: readonly string[]): Args {
  const a: Args = { tags: [], ids: [], frames: undefined, workers: 4, sizes: true, shots: true };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i + 1];
    if (argv[i] === "--tag" && v !== undefined) (a.tags.push(v), i++);
    else if (argv[i] === "--id" && v !== undefined) (a.ids.push(v), i++);
    else if (argv[i] === "--frames" && v !== undefined) ((a.frames = v), i++);
    else if (argv[i] === "--workers" && v !== undefined) ((a.workers = Number(v)), i++);
    else if (argv[i] === "--no-sizes") a.sizes = false;
    else if (argv[i] === "--no-shots") a.shots = false;
  }
  return a;
}

// ---------------------------------------------------------------------------
// What Node works out from a frame's save for the checks: the game it was written on, the heart tag's loss, and
// where the largest spend's symbols land.

const GAMES: readonly Game[] = [noir, ...[...REFERENCES, ...STAGE_STATES].map((r) => referenceGame(r.id))];
const HASHES = new Map<Game, string>();
function gameOf(save: GameState): Game {
  for (const g of GAMES) {
    let h = HASHES.get(g);
    if (h === undefined) HASHES.set(g, (h = contentHash(g.content)));
    if (h === save.contentHash) return g;
  }
  throw new Error(`a save from other content (${save.contentHash})`);
}

/** The HP Augie's hits took in a step's log (`hp` events with cause "damage"). */
function hitLoss(es: readonly LogEntry[]): number {
  let n = 0;
  for (const x of es) {
    if ("block" in x) n += hitLoss(x.children);
    else if (x.e === "hp" && x.unit.unit === "player" && x.cause === "damage") n -= x.delta;
  }
  return n;
}

function checkOpts(f: Frame): CheckOpts {
  const game = gameOf(f.save);
  const o = observe(game, f.save);
  if (o.screen.view !== "encounter" || o.screen.pending !== null) return {};
  const empty = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
  let heartLoss: number | null = null;
  // A plan with a part not known yet (a move picked as the enemy acts) makes the tag a floor, not the loss.
  // The tag counts the hits (rule 154), so the loss it is held to is the hits' damage, not Bleeding's.
  if (empty !== undefined && o.screen.incoming.unknown.length === 0) {
    const r = step(game, f.save, empty.action);
    if (r.ok) heartLoss = hitLoss(r.events);
  }
  const ends = o.legal.flatMap((l) => (l.action.t === "endTurn" && l.action.spend.length > 0 && !l.action.optionalFirst ? [l.action] : []));
  let landing: CheckOpts["landing"] = null;
  const end = ends.reduce<(typeof ends)[number] | null>((a, b) => (a === null || b.spend.length > a.spend.length ? b : a), null);
  if (end !== null) {
    const r = step(game, f.save, end, { events: false });
    const after = r.ok ? observe(game, r.state).screen : null;
    if (after !== null && after.view === "encounter") landing = { spend: end.spend, placed: Object.fromEntries(after.beats.flatMap((b) => b.steps).map((s) => [s.key, s.placed])) };
  }
  return { heartLoss, landing, staged: f.tags.includes("turn-start") };
}

// ---------------------------------------------------------------------------

/** The frames photographed at the two smaller sizes too: the reference states, every case's first turn, the first of each screen. */
export function sampled(frames: readonly Frame[]): Set<string> {
  const out = new Set<string>();
  const firstOf = new Set<string>();
  for (const f of frames) {
    if (f.id.startsWith("ref/") || f.id.startsWith("first/") || f.id.startsWith("ex/")) out.add(f.id);
    const screen = tagValue(f, "screen");
    if (screen !== null && !firstOf.has(screen)) {
      firstOf.add(screen);
      out.add(f.id);
    }
  }
  return out;
}

const fileOf = (id: string, size: Size) => `${id.replace(/[^a-zA-Z0-9_.-]+/g, "__")}@${size.width}x${size.height}.png`;

type Worker = { page: Page; console: string[] };

async function openPage(browser: Browser, url: string, skin: "A" | "B" = "B"): Promise<Worker> {
  const ctx = await browser.newContext({ viewport: FULL, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const console: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => console.push(`page: ${e.message}`));
  await page.goto(`${url}${FROZEN_PAGE}${skin === "A" ? "&skin=A" : ""}`);
  await page.evaluate("window.__yard.ready()");
  return { page, console };
}

/**
 * The palette measure (ui-v2 section 10; the owner, 2026-12-03: "all of your designs are primarily orange/black"): the
 * interface photographed with every picture hidden on flat grey, held to the skin: B slate first, orange at most 2% of
 * its saturated pixels and near-black at most 10% (stage-v2, chips, band, table's palette tests); A one hue.
 */
async function palette(page: Page, skin: "A" | "B"): Promise<string[]> {
  const tag = await page.addStyleTag({ content: GREY_PICTURES });
  const m = await measure(page, null);
  await tag.evaluate((el) => (el as Element).remove());
  if (skin === "A") return oneHue(m) ? [] : [`skin A's interface is not one hue: ${JSON.stringify(m.byHue)}`];
  const out: string[] = [];
  if (m.byHue["orange"]! > 2) out.push(`orange is ${m.byHue["orange"]}% of the interface's saturated pixels`);
  if (m.nearBlack > 10) out.push(`near-black is ${m.nearBlack}% of the interface`);
  if (m.byHue["blue-slate"]! <= m.byHue["red"]!) out.push(`slate ${m.byHue["blue-slate"]}% is not first over red ${m.byHue["red"]}%`);
  return out;
}

/** Loads one frame at one size, checks it and photographs it. */
async function shoot(p: Worker, f: Frame, size: Size, opts: CheckOpts, shots: boolean, extra: { readonly skin: "A" | "B"; readonly palette: boolean }): Promise<Shot> {
  const t0 = performance.now();
  const { page } = p;
  const label = `${size.width}x${size.height}${extra.skin === "A" ? "-A" : ""}`;
  const phases: Record<string, number> = {};
  let mark = t0;
  const lap = (name: string) => {
    const now = performance.now();
    phases[name] = Math.round(now - mark);
    mark = now;
  };
  try {
    const vp = page.viewportSize();
    if (vp?.width !== size.width || vp.height !== size.height) await page.setViewportSize(size);
    p.console.length = 0;
    await page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(save), f.save as unknown);
    lap("load");
    await page.evaluate("window.__yard.settled()");
    lap("settle");
    const report = (await page.evaluate((o) => (window as unknown as { __yard: { check(o: unknown): Promise<CheckReport> } }).__yard.check(o), opts as unknown)) as CheckReport & { results: CheckReport["results"][number][] };
    lap("check");
    // Uncaught errors and files that failed to load; console.error calls the page's own check counted.
    const pageErrors = p.console.filter((e) => e.startsWith("page:") || e.includes("Failed to load resource"));
    for (const c of specificFor(f.id, size)) {
      const problems = await c.check(page);
      if (problems.length > 0) report.results.push({ check: c.name, problems } as never);
    }
    const full: CheckReport = pageErrors.length === 0 ? report : { ...report, results: [...report.results, { check: "page-errors", problems: pageErrors }] };
    // The photograph, which the contrast check reads too.
    const png = await page.screenshot();
    let file: string | null = null;
    if (shots) {
      file = `shots/${fileOf(extra.skin === "A" ? `${f.id}-A` : f.id, size)}`;
      writeFileSync(`${OUT}${file}`, png);
    }
    lap("photo");
    const contrast = (await page.evaluate((b64) => (window as unknown as { __yard: { contrast(p: string): Promise<string[]> } }).__yard.contrast(b64), png.toString("base64"))) as string[];
    lap("contrast");
    const colours = extra.palette && report.screen === "encounter" ? await palette(page, extra.skin) : [];
    lap("palette");
    const checked: CheckReport = { ...full, results: [...full.results, ...(contrast.length === 0 ? [] : [{ check: "contrast", problems: contrast }]), ...(colours.length === 0 ? [] : [{ check: "palette", problems: colours }])] };
    return { frame: f.id, size: label, file, ms: performance.now() - t0, phases, report: checked, failed: null };
  } catch (e) {
    return { frame: f.id, size: label, file: null, ms: performance.now() - t0, phases, report: null, failed: e instanceof Error ? e.message.split("\n")[0]! : String(e) };
  }
}

export type PassResult = { readonly frames: number; readonly shots: readonly Shot[]; readonly ms: { readonly total: number; readonly open: number; readonly frames: number; readonly sheets: number } };

export async function pass(argv: readonly string[]): Promise<PassResult> {
  const a = args(argv);
  const t0 = performance.now();
  const path = framesPath(a.frames);
  if (path === FIXTURE_FRAMES) await import("./fixture-frames.ts");
  const all = readFrames(path).filter((f) => (a.ids.length === 0 || a.ids.includes(f.id)) && hasTags(f, a.tags));
  rmSync(`${OUT}shots`, { recursive: true, force: true });
  mkdirSync(`${OUT}shots`, { recursive: true });
  const sample = a.sizes ? sampled(all) : new Set<string>();
  // Every frame at 1440 by 900; the sample at the two smaller sizes, and in skin A at 1440 (skins.spec), with the palette
  // measured on the sample in both skins.
  type Job = { readonly f: Frame; readonly size: Size; readonly opts: CheckOpts; readonly skin: "A" | "B"; readonly palette: boolean };
  const jobs: Job[] = [];
  for (const f of all) {
    const opts = checkOpts(f);
    const sampledFrame = sample.has(f.id);
    jobs.push({ f, size: FULL, opts, skin: "B", palette: sampledFrame });
    if (sampledFrame) {
      for (const s of SAMPLE_SIZES) jobs.push({ f, size: s, opts: { ...opts, staged: false }, skin: "B", palette: false });
      jobs.push({ f, size: FULL, opts: { ...opts, staged: false, landing: null }, skin: "A", palette: true });
    }
  }
  const server = await serve(PORT);
  const browser = await launch();
  const shots: Shot[] = [];
  let opened = 0;
  let framesMs = 0;
  try {
    const t1 = performance.now();
    const workers = await Promise.all(Array.from({ length: Math.max(1, Math.min(a.workers, jobs.length)) }, async () => ({ B: await openPage(browser, server.url), A: null as Worker | null })));
    opened = performance.now() - t1;
    const t2 = performance.now();
    let next = 0;
    await Promise.all(
      workers.map(async (w) => {
        for (let j = next++; j < jobs.length; j = next++) {
          const job = jobs[j]!;
          const page = job.skin === "A" ? (w.A ??= await openPage(browser, server.url, "A")) : w.B;
          shots.push(await shoot(page, job.f, job.size, job.opts, a.shots, job));
        }
      }),
    );
    framesMs = performance.now() - t2;
  } finally {
    await browser.close();
    server.close();
  }
  const t3 = performance.now();
  const order = new Map(jobs.map((j, i) => [`${j.f.id}@${j.size.width}x${j.size.height}${j.skin === "A" ? "-A" : ""}`, i]));
  shots.sort((x, y) => order.get(`${x.frame}@${x.size}`)! - order.get(`${y.frame}@${y.size}`)!);
  if (a.shots) await writeSheets(OUT, all, shots);
  const sheetsMs = performance.now() - t3;
  const result: PassResult = { frames: all.length, shots, ms: { total: performance.now() - t0, open: opened, frames: framesMs, sheets: sheetsMs } };
  writeFileSync(`${OUT}report.json`, `${JSON.stringify({ file: path, ...result }, null, 1)}\n`);
  return result;
}

/** A shot's problems not in the known list (known.ts), and the known ones it showed. */
export function newProblems(s: Shot): { readonly fresh: readonly string[]; readonly known: readonly Known[] } {
  if (s.failed !== null) return { fresh: [`did not load: ${s.failed}`], known: [] };
  const fresh: string[] = [];
  const known: Known[] = [];
  for (const c of s.report?.results ?? [])
    for (const p of c.problems) {
      const k = knownOf(c.check, p, `${s.frame}@${s.size}`);
      if (k === null) fresh.push(`${c.check}: ${p}`);
      else known.push(k);
    }
  return { fresh, known };
}

/** Prints the pass's failures and timings; returns whether it passed. */
export function summarize(r: PassResult): boolean {
  const seen = new Set<Known>();
  let failing = 0;
  for (const s of r.shots) {
    const { fresh, known } = newProblems(s);
    for (const k of known) seen.add(k);
    if (fresh.length === 0) continue;
    failing++;
    console.log(`FAIL ${s.frame} @${s.size}`);
    for (const p of fresh.slice(0, 6)) console.log(`  ${p}`);
  }
  for (const k of seen) console.log(`known (${k.check}): ${k.why}`);
  for (const k of KNOWN) if (!seen.has(k) && r.frames > 100) console.log(`known finding not seen in any frame, cut it from gfx/known.ts if its cause is fixed: ${k.why}`);
  const sec = (ms: number) => (ms / 1000).toFixed(1);
  console.log(`gfx: ${r.frames} frames, ${r.shots.length} pictures, ${failing} failing; ${sec(r.ms.total)} s (pages ${sec(r.ms.open)}, frames ${sec(r.ms.frames)}, sheets ${sec(r.ms.sheets)}). Sheets: ${OUT}sheets/index.html`);
  return failing === 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(summarize(await pass(process.argv.slice(2))) ? 0 : 1);
