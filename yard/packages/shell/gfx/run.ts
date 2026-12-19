// The graphics loop's frames pass for a game on the shell (`pnpm gfx --game <id>`, loops/client.ts): asks the built
// page for the game's scripted frames (`__yard.frames()`) and keeps them in `loops/.cache/<id>/frames.jsonl`, loads
// each frame's save with time held, waits for it to settle, and photographs it at 1440 by 900 (a frame of each page
// kind at 1280 by 720 and 1024 by 768 too). A frame fails on what the page says went wrong (`__yard.errors()`: console
// and uncaught errors, refused folds, art that would not load) and on the facts walker's verdicts (gfx/facts.ts; one
// judge, no live checks in the page). It plays nothing. Copied from the first game's client (packages/client/gfx/run.ts)
// and cut of its live checks, known findings, frame-specific checks, own frames, skin A sample and palette measure.
//
//   node packages/shell/gfx/run.ts --game ID [--tag t]... [--id id]... [--workers 2] [--no-sizes] [--no-shots]
//   node packages/shell/gfx/run.ts --contract      the contract page (gfx/test/page), not a game's build
//
// The game must be built (`node packages/shell/bin/build.ts --game ID`). Output: gfx/out/<id>/ (shots/, sheets/,
// report.json), and the frames record.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Browser, Page } from "@playwright/test";
import { gameCache } from "../../../harness/checks/screen/facts.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { clientOf, readManifest } from "../../core/node/manifest.ts";
import { FROZEN_PAGE, launch } from "./browser.ts";
import type { ShellHooks } from "../src/page.ts";
import { MOMENT_TAG } from "../src/page.ts";
import { collectFacts, pageProblems } from "./facts.ts";
import type { Frame } from "./frames.ts";
import { YARD, hasTags, pageFrames, tagValue, writeFrames } from "./frames.ts";
import { serve } from "./serve.ts";
import { writeSheets } from "./sheets.ts";

/** YARD_GFX_PORT moves it, so two worktrees on one machine can run the loop side by side. */
const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);
/** The contract page (gfx/test/page/index.html): a page on the page contract that names no game. */
export const CONTRACT = fileURLToPath(new URL("test/page/", import.meta.url));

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
  /** What the page and the walker's verdicts say is wrong with it; empty when nothing is. */
  readonly problems: readonly string[];
  readonly failed: string | null;
};

/** Where a pass reads and writes: the build it serves, the frames record, the output folder. */
export type Where = { readonly id: string; readonly dist: string; readonly frames: string | null; readonly out: string };

/** A game's build and records, or the contract page's. */
export function whereOf(game: string | undefined, contract: boolean): Where {
  const out = (id: string) => fileURLToPath(new URL(`out/${id}/`, import.meta.url));
  if (contract) return { id: "contract", dist: CONTRACT, frames: null, out: out("contract") };
  if (game === undefined) throw new Error("the frames pass draws one game: --game <id> (or --contract)");
  const m = readManifest(game);
  const c = clientOf(m);
  if (c === null || c.kind !== "shell") throw new Error(`${game}'s client is not one the shell draws (yard/games/${game}/game.json client)`);
  return { id: game, dist: join(m.root, c.dist), frames: join(YARD, gameCache(game), "frames.jsonl"), out: out(game) };
}

/** The fight's words at rest: the owner's count (harness/targets.ts), the same number the screen check holds. */
export function fightBudget(): number {
  const v = TARGETS["screen.words-at-rest-fight"].value;
  if (typeof v !== "number") throw new Error("targets.ts screen.words-at-rest-fight has no number");
  return v;
}

/** The frames drawn at the two smaller sizes too: the first of each page kind the frames' tags name, or every frame of a few. */
export function sampled(frames: readonly Frame[]): Set<string> {
  if (frames.length <= 12) return new Set(frames.map((f) => f.id));
  const out = new Set<string>();
  const seen = new Set<string>();
  for (const f of frames) {
    const kind = tagValue(f, "page") ?? "";
    if (seen.has(kind)) continue;
    seen.add(kind);
    out.add(f.id);
  }
  return out;
}

const fileOf = (id: string, size: Size) => `${id.replace(/[^a-zA-Z0-9_.-]+/g, "__")}@${size.width}x${size.height}.png`;

type Worker = { readonly page: Page; readonly console: string[] };

async function openPage(browser: Browser, url: string): Promise<Worker> {
  const ctx = await browser.newContext({ viewport: FULL, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const console: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => console.push(`page: ${e.message}`));
  await page.goto(`${url}${FROZEN_PAGE}`);
  await page.evaluate("window.__yard.ready()");
  return { page, console };
}

/** The worker's page loaded again from its address, its hooks ready: what a frame that threw left is gone. */
async function fresh(w: Worker): Promise<void> {
  await w.page.reload();
  await w.page.evaluate("window.__yard.ready()");
  w.console.length = 0;
}

type Hooks = { __yard: { loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void>; errors(): readonly string[] } };

/**
 * Each legal action's control as the page drawn now holds it (page.ts `gesture`): the selector of the control it is
 * made on and whether it is on the page, and for a click behind a click (`Gesture.behind`), the opener's. Run in the
 * page; the shell's own title and new-run pages, before a run, are not the game's.
 */
export type ControlsRead = { readonly kind: string | null; readonly controls: readonly { readonly key: string; readonly at: string; readonly on: boolean; readonly behind: { readonly sel: string; readonly on: boolean } | null }[] };

export function controlsRead(): ControlsRead {
  const y = (window as unknown as { __yard: Partial<ShellHooks> }).__yard;
  const kind = document.body.getAttribute("data-page-kind");
  if (y.legal === undefined || y.gesture === undefined || kind === "title" || kind === "newRun") return { kind, controls: [] };
  return {
    kind,
    controls: y.legal().flatMap((l) => {
      const g = y.gesture!(l.key);
      const at = g === null ? null : g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
      if (at === null) return [];
      const behind = g !== null && g.kind === "click" && g.behind !== undefined ? { sel: g.behind, on: document.querySelector(g.behind) !== null } : null;
      return [{ key: l.key, at, on: document.querySelector(at) !== null, behind }];
    }),
  };
}

/**
 * Every legal action has its control on the game's page drawn now, where its gesture says: a page that leaves one out
 * leaves the player with no way to take it. A control behind a click (LN539: a shop's removal shows the deck only once
 * a control is pressed) is not missing while the control that opens it is on the page; with neither, it is.
 */
export function controlsMissing(r: ControlsRead): string[] {
  return r.controls.flatMap((c) => {
    if (c.on || c.behind?.on === true) return [];
    if (c.behind === null) return [`${c.key} is legal and its control ${c.at} is not on the ${r.kind} page`];
    return [`${c.key} is legal and neither its control ${c.at} nor ${c.behind.sel}, which opens it, is on the ${r.kind} page`];
  });
}

/** A frame held at a step's moment (page.ts MOMENT_TAG): the page draws the numbers the replay has folded by then. */
export const atMoment = (f: Pick<Frame, "tags">): boolean => f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:`));

/**
 * What is wrong with a frame, from what its page said and what the facts read. A frame held at a step's moment is not
 * held to the step's last observation: its numbers are the replay's by then, and the next turn's controls are not yet
 * drawn (ask beast T7-moment-truth: every staging frame of a blow that is not its step's last change failed truth and
 * controls, whatever the page drew). Its truth is read on the frame of the step's end.
 */
export function frameProblems(f: Pick<Frame, "tags">, got: { readonly said: readonly string[]; readonly loads: readonly string[]; readonly page: readonly string[]; readonly missing: readonly string[] }): string[] {
  const moment = atMoment(f);
  return [...got.said.map((e) => `page: ${e}`), ...got.loads.map((e) => `page: ${e}`), ...got.page.filter((p) => !(moment && p.startsWith("truth: "))), ...(moment ? [] : got.missing.map((m) => `control: ${m}`))];
}

/** Loads one frame at one size, photographs it, and reads what is wrong with it. */
async function shoot(w: Worker, f: Frame, size: Size, out: string, shots: boolean): Promise<Shot> {
  const t0 = performance.now();
  const label = `${size.width}x${size.height}`;
  const { page } = w;
  try {
    const vp = page.viewportSize();
    if (vp?.width !== size.width || vp.height !== size.height) await page.setViewportSize(size);
    w.console.length = 0;
    await page.evaluate((save) => (window as unknown as Hooks).__yard.loadSave(save), f.save);
    await page.evaluate((tags) => (window as unknown as Hooks).__yard.place(tags), f.tags);
    await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
    const png = await page.screenshot();
    let file: string | null = null;
    if (shots) {
      file = `shots/${fileOf(f.id, size)}`;
      writeFileSync(`${out}${file}`, png);
    }
    const said = await page.evaluate(() => (window as unknown as Hooks).__yard.errors());
    const read = await page.evaluate(collectFacts, { png: null });
    const loads = w.console.filter((e) => e.startsWith("page:") || e.includes("Failed to load resource"));
    const missing = atMoment(f) ? [] : controlsMissing(await page.evaluate(controlsRead));
    const problems = frameProblems(f, { said, loads, page: pageProblems(read, fightBudget()), missing });
    return { frame: f.id, size: label, file, ms: performance.now() - t0, problems, failed: null };
  } catch (e) {
    return { frame: f.id, size: label, file: null, ms: performance.now() - t0, problems: [], failed: e instanceof Error ? e.message.split("\n")[0]! : String(e) };
  }
}

/**
 * Whether a frame left its page broken: it did not load, or the page threw. Every frame drawn after it on that page
 * failed for the throw (ask delve T5-frames-reload: 26 of 37 failing, 3 on fresh pages), so the page is loaded again.
 */
export const threw = (s: Shot): boolean => s.failed !== null || s.problems.some((p) => p.startsWith("page: "));

export type PassResult = { readonly id: string; readonly frames: number; readonly shots: readonly Shot[]; readonly ms: number };

export async function pass(argv: readonly string[]): Promise<PassResult> {
  const { values } = parseArgs({
    args: [...argv],
    options: { game: { type: "string" }, contract: { type: "boolean", default: false }, tag: { type: "string", multiple: true, default: [] }, id: { type: "string", multiple: true, default: [] }, workers: { type: "string", default: "2" }, "no-sizes": { type: "boolean", default: false }, "no-shots": { type: "boolean", default: false } },
  });
  const where = whereOf(values.game, values.contract);
  const t0 = performance.now();
  const workers = Number(values.workers);
  if (!Number.isInteger(workers) || workers < 1) throw new Error("--workers needs a whole number of 1 or more");
  rmSync(`${where.out}shots`, { recursive: true, force: true });
  mkdirSync(`${where.out}shots`, { recursive: true });
  const server = await serve(PORT, where.dist);
  const browser = await launch();
  const shots: Shot[] = [];
  let all: Frame[] = [];
  try {
    const first = await openPage(browser, server.url);
    const frames = await pageFrames(first.page);
    // Every frame the page gives is kept, whatever this pass draws: the facts step and the readers find them there.
    if (where.frames !== null) writeFrames(where.frames, frames);
    all = frames.filter((f) => (values.id.length === 0 || values.id.includes(f.id)) && hasTags(f, values.tag));
    const sample = values["no-sizes"] ? new Set<string>() : sampled(all);
    const jobs = all.flatMap((f) => [{ f, size: FULL }, ...(sample.has(f.id) ? SAMPLE_SIZES.map((size) => ({ f, size })) : [])]);
    const pages = [first, ...(await Promise.all(Array.from({ length: Math.max(0, Math.min(workers, jobs.length) - 1) }, () => openPage(browser, server.url))))];
    let next = 0;
    await Promise.all(
      pages.map(async (w) => {
        for (let j = next++; j < jobs.length; j = next++) {
          const shot = await shoot(w, jobs[j]!.f, jobs[j]!.size, where.out, !values["no-shots"]);
          shots.push(shot);
          if (threw(shot)) await fresh(w);
        }
      }),
    );
  } finally {
    await browser.close();
    server.close();
  }
  const order = new Map(all.map((f, i) => [f.id, i]));
  shots.sort((x, y) => order.get(x.frame)! - order.get(y.frame)! || x.size.localeCompare(y.size));
  if (!values["no-shots"]) await writeSheets(where.out, all, shots);
  const result: PassResult = { id: where.id, frames: all.length, shots, ms: performance.now() - t0 };
  writeFileSync(`${where.out}report.json`, `${JSON.stringify(result, null, 1)}\n`);
  return result;
}

/** Prints the pass's failures and time; whether it passed. A game that gives no frame fails: nothing was drawn. */
export function summarize(r: PassResult): boolean {
  let failing = 0;
  for (const s of r.shots) {
    const problems = s.failed === null ? s.problems : [`did not load: ${s.failed}`];
    if (problems.length === 0) continue;
    failing++;
    console.log(`FAIL ${s.frame} @${s.size}`);
    for (const p of problems.slice(0, 6)) console.log(`  ${p}`);
  }
  if (r.frames === 0) console.log(`FAIL ${r.id}: its page gives no frame to draw (__yard.frames(), the game's frames.scripted())`);
  console.log(`gfx: ${r.id}: ${r.frames} frames, ${r.shots.length} pictures, ${failing} failing; ${(r.ms / 1000).toFixed(1)} s.`);
  return failing === 0 && r.frames > 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(summarize(await pass(process.argv.slice(2))) ? 0 : 1);
