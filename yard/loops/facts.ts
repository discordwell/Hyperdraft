// `node loops/facts.ts --game <id>`: frame facts (docs/yard/harness/BUILD.md S1; DESIGN.md 7.4), the graphics loop's
// step that lets a screen check run with no browser. For every frame of the game at every size of the grid
// (harness/targets.ts SIZE_GRID), one JSON file of facts: each control's box, clip, what covers it and what says why it
// is disabled; the words at rest; every overlay; intents and statuses as drawn; every number beside the engine's value.
// The game's client decides the walker (loops/client.ts):
//
// - the first game's own client: version 1 (packages/client/src/shared/facts.ts), over its recorded frames
//   (loops/frames.jsonl and the client's own, as its frames pass reads them). While it reads each page it holds itself
//   to the live page: the client's own checks for words at rest, a control inside the window, a control that moves the
//   game on, and an overlay over the hand (hooks/checks.ts) must give the same sentences from the fact file as from
//   the page.
// - a game the shell draws: version 2 (packages/shell/gfx/facts.ts), over the frames its page scripts
//   (`__yard.frames()`, kept in loops/.cache/<id>/frames.jsonl). The walker's verdicts are the one judge: there are no
//   live checks to hold it to. Then one frame of each kind of page those frames show, drawn with Names on
//   (`names:on`, `namesFrames`), at every size: the index keeps them apart, and `screen.text-size` alone reads them.
//
// A game the shell draws is then read as a phone reads it (loops/phone-facts.ts; the YARD kit, DESIGN 1.1): the form its
// page draws at the first size of the phone grid in a touch context, and for a game drawn in the phone form every frame
// at every phone size, the anchors of words a finger opens, and the turn upright and back; the index's `phone` holds it.
// With `--explain`, then what its pages mark and what each mark does (loops/explain-facts.ts; the kit's GRAMMAR.md), which
// feeds six checks that advise (6 to 25 minutes a game, so it runs when it is asked for): every frame's words,
// unmarked things and symbols read at 1440 by 900, and the frames at rest walked by the mouse and by a finger in
// Chromium and in WebKit, each word and thing explained, held, gone into, taken to its wiki page and back, and each card
// offered held for its upgrades; the index's `explain` holds it. What fails in it is said and fails nothing.
//
// Then three planted faults, the ones the owner found by eye (BRIEF 5.12, 5.13; DESIGN 7.4): a move-on control pushed
// half off the window must show a box outside it, an overlay laid over the cards a choice must leave in sight must show
// in their `coveredBy`, and a wall of words on a fight must go over the budget. Any mismatch, a plant not shown, or a
// frame that does not load fails.
//
// Facts are cached by the frame's hash, the build and the walker, at each size: an unchanged frame on an unchanged
// build costs nothing. Budget: a full pass of the first game's frames at five sizes on 2 pages, about 4 minutes on this
// machine with nothing cached (yard/notes/harness-S1.notes.md); seconds when cached.
//
//   node loops/facts.ts [--game ID] [--tag t]... [--id id]... [--frames file.jsonl] [--workers 2] [--size 1440x900]...
//                       [--dist DIR] [--force] [--no-photo] [--no-live] [--no-plants] [--plants-only] [--no-phone]
//                       [--explain]
//   node loops/facts.ts --contract --out DIR      the shell walker over the contract page (packages/shell/gfx/test/page)
//
// The client must be built (`pnpm gfx --game <id>` builds it first). It serves the build (or --dist) on YARD_GFX_PORT
// (4831), as the frames pass does, so the two run one after the other. Output, not in git: loops/.cache/<id>/facts/
// (or --out): <key>@<w>x<h>.json, index.json (which file holds which frame at which size) and report.json.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { basename, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { LIMITS, SIZE_GRID, TARGETS } from "../harness/targets.ts";
import { FROZEN_PAGE, launch } from "../packages/client/gfx/browser.ts";
import { clientFrames } from "../packages/client/gfx/client-frames.ts";
import { CLIENT_FRAMES, hasTags, readFrames } from "../packages/client/gfx/frames.ts";
import { serve as serveClient } from "../packages/client/gfx/serve.ts";
import type { MatchedId, PageRead } from "../packages/client/src/shared/facts.ts";
import { FACTS_VERSION, MATCHED, collectFacts, compareVerdict, handCovers, moveOnProblems, outsideWindow, wordsProblems } from "../packages/client/src/shared/facts.ts";
import { pageFrames, writeFrames } from "../packages/shell/gfx/frames.ts";
import { stampMade } from "./made.ts";
import { CONTRACT } from "../packages/shell/gfx/run.ts";
import { serve as serveShell } from "../packages/shell/gfx/serve.ts";
import * as v2 from "../packages/shell/gfx/facts.ts";
import type { CoverFacts } from "../packages/shell/gfx/cover.ts";
import { BUILD_FILE } from "../packages/shell/src/app/build.ts";
import { INTRO_TAG, MOMENT_TAG, NAMES_TAG, PAGE_KINDS, STAGING_TAG } from "../packages/shell/src/page.ts";
import { WRAPPER_FAN, fanVerdict, layWrapperFan } from "../packages/shell/gfx/plants.ts";
import { liftOver, putBack, shownOf, wordsUnder } from "../packages/shell/gfx/cover.ts";
import { gameArg, readManifest, withoutGame } from "../packages/core/node/manifest.ts";
import { lookOf } from "../harness/readers/look.ts";
import { REFERENCE } from "../harness/readers/pictures.ts";
import { screenOf } from "../harness/checks/screen/screen.ts";
import type { FrameFacts } from "../harness/checks/screen/facts.ts";
import type { Graphics } from "./client.ts";
import { collectHeld } from "./held.ts";
import { graphicsOf } from "./client.ts";
import { needClient } from "./steps.ts";
import type { PhonePass } from "./phone-facts.ts";
import { PHONE_NAMES, phonePass } from "./phone-facts.ts";
import type { PhoneIndex } from "../packages/shell/gfx/phone.ts";
import type { ExplainPass } from "./explain-facts.ts";
import { explainPass } from "./explain-facts.ts";
import type { ExplainIndex } from "../packages/shell/gfx/marks.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };

const YARD = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env["YARD_GFX_PORT"] ?? 4831);
export const GRID: readonly Size[] = SIZE_GRID.map(([width, height]) => ({ width, height }));
const sizeName = (s: Size) => `${s.width}x${s.height}`;

/** What the live check reports (hooks/checks.ts CheckReport), as far as this step reads it. */
type LiveReport = { readonly screen: string; readonly results: readonly { readonly check: string; readonly problems: readonly string[] }[] };

const sha = (...parts: readonly (string | Buffer)[]) => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p).update("\0");
  return h.digest("hex");
};

/** A frame of either kind: `{ id, tags, save }`, its save the first game's GameState or a shell game's own state. */
type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };

/** The frame's hash: its id, tags and save. */
export const frameHash = (f: Frame): string => sha(JSON.stringify({ id: f.id, tags: f.tags, save: f.save })).slice(0, 16);

/** A script's name as the bundler writes it, the hash of what it holds after its own name: `index-PP6MyO4E.js`. */
const HASHED_SCRIPT = /^(.+)-[A-Za-z0-9_-]{8}\.js$/;
/** A file the bundler names by a hash of its own bytes (`card.lampstone-BaaGgNAW.png`): its name says what it holds. */
const HASHED_ASSET = /-[A-Za-z0-9_-]{8}\.(?:png|jpe?g|webp|gif|avif|svg|woff2?|ttf|otf|mp3|ogg|wav|m4a)$/;
/** The commit a build names, as the bundler inlines the page's environment: `VITE_YARD_COMMIT:\`2e351b61-dirty\``. */
const COMMIT = /VITE_YARD_COMMIT:(?:`[^`]*`|"[^"]*"|'[^']*'|null)/g;

function filesUnder(dir: string, at = ""): string[] {
  return readdirSync(join(dir, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesUnder(dir, join(at, e.name)) : [join(at, e.name)]));
}

/**
 * The build's identity: what its page is built from, read off the built files. Every file the build wrote, by its path,
 * with three things taken out that change when the page does not (HI-A, 2026-12-09): the commit the bundle names (the
 * first game's client), the script names that hash it in, and the shell's `build.json` beside the page, which holds
 * nothing but the commit (packages/shell/src/app/build.ts). Until then the id was the page's index.html, whose script names hash every script's
 * bytes, the commit among them: every commit made a new id, and every gate after a merge made its records again (2.5
 * minutes at the second game's slice) though no source of the page had changed. A file named by a hash of its own bytes
 * is read by its name; a source map is not read (it holds the scripts' positions, which the commit's length shifts); of
 * the art copied in, its status file alone (public/art/<style>/status.json), as before: art copied in under the same
 * keys is not seen, and `--force` reads again.
 */
export function buildId(dist: string): string {
  const files = filesUnder(dist)
    .filter((f) => f !== BUILD_FILE && !f.endsWith(".map") && !(f.split(sep)[0] === "art" && basename(f) !== "status.json"))
    .sort();
  const plain = new Map(files.flatMap((f) => {
    const m = HASHED_SCRIPT.exec(basename(f));
    return m === null ? [] : [[basename(f), `${m[1]}.js`] as const];
  }));
  const named = (s: string): string => [...plain].reduce((t, [h, p]) => t.split(h).join(p), s);
  const parts = files.flatMap((f) => {
    const path = named(f.split(sep).join("/"));
    if (HASHED_ASSET.test(f)) return [path];
    if (/\.(?:js|css|html|json|txt)$/.test(f)) return [path, named(readFileSync(join(dist, f), "utf8")).replace(COMMIT, "VITE_YARD_COMMIT:_")];
    return [path, readFileSync(join(dist, f))];
  });
  return sha(...parts).slice(0, 12);
}

/**
 * The walker's identity: the facts' version and the whole facts module, the walker and the verdicts both. A cached file
 * is never held to the live page again, so a change to a verdict (wordsProblems and the others, which the build does
 * not hold) must read every frame again. Keyed on the walker alone, a verdict planted off by one word passed cached.
 * Version 1 is the first game's client's walker, version 2 the shell's.
 */
const COVER = readFileSync(new URL("../packages/shell/gfx/cover.ts", import.meta.url));
// The look a reader's answer is filed with (harness/readers/look.ts): a file written before it, or by another grid, is
// read again.
const LOOK = readFileSync(new URL("../harness/readers/look.ts", import.meta.url));
// What the state holds beside the page (loops/held.ts, the screen truth check's): a file written before it is read again.
const HELD = readFileSync(new URL("./held.ts", import.meta.url));
export const WALKER = sha(String(FACTS_VERSION), readFileSync(new URL("../packages/client/src/shared/facts.ts", import.meta.url)), COVER, LOOK, HELD).slice(0, 12);
export const WALKER_V2 = sha(String(v2.FACTS_VERSION), readFileSync(new URL("../packages/shell/gfx/facts.ts", import.meta.url)), COVER, LOOK, HELD).slice(0, 12);

/** The walker of a facts version, as an index names it. */
export const walkerOf = (version: number): string => (version === 2 ? WALKER_V2 : WALKER);

/** Runs fainter than this are read for a layer over them (cover.ts `wordsUnder`): well above any contrast floor. */
const FAINT_READ = 3;

/** The fight's words at rest, the owner's count (targets.ts), handed to the shell walker's verdict. */
const FIGHT_BUDGET = TARGETS["screen.words-at-rest-fight"].value as number;

type Cdp = Awaited<ReturnType<ReturnType<Page["context"]>["newCDPSession"]>>;
const sessions = new WeakMap<Page, { readonly cdp: Cdp; size: string }>();

/**
 * The page's photograph as base64 PNG, through the DevTools protocol with its fast PNG setting: the same pixels as
 * `page.screenshot()` at a quarter of the time (32 ms against 102 at 1024 by 768, 69 against 299 at 2560 by 1440).
 *
 * The protocol session is this function's own, and Chromium keeps a window size set by `setViewportSize` on
 * Playwright's session alone: after a resize this session photographed the window as the browser sizes it, 87 px of
 * the new headless window's frame short, with the page laid out at that height (the HD readers' notes, 2026-12-08:
 * 1024x681 for 1024x768; the HE check, 2026-12-09: the right size with a clip, and the page drawn for the shorter
 * window). So the page's size is set on this session too before each photograph at a new size; then every pixel
 * equals `page.screenshot()`'s at every size of the grid. The facts step holds it to that on each size (`run`).
 */
export async function photograph(page: Page): Promise<string> {
  let s = sessions.get(page);
  if (s === undefined) {
    s = { cdp: await page.context().newCDPSession(page), size: "" };
    sessions.set(page, s);
  }
  const vp = page.viewportSize();
  const size = vp === null ? "" : `${vp.width}x${vp.height}`;
  if (vp !== null && size !== s.size) {
    await s.cdp.send("Emulation.setDeviceMetricsOverride", { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: false });
    s.size = size;
  }
  return (await s.cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true })).data;
}

/**
 * Why the fast photograph is not the page as Playwright photographs it, or null: compared pixel for pixel, the first
 * time a page is photographed at each size of a pass. The contrast of every text run is read off the fast one.
 */
export async function photographDiffers(page: Page, png: string): Promise<string | null> {
  const { decodePng, diffPictures } = await import("./picture-diff.ts");
  const fast = decodePng(Buffer.from(png, "base64"));
  const slow = decodePng(await page.screenshot());
  if (fast.width !== slow.width || fast.height !== slow.height) return `the fast photograph is ${fast.width}x${fast.height}, the page ${slow.width}x${slow.height}`;
  const d = diffPictures(fast, slow);
  return d.same ? null : `the fast photograph differs from the page${"pixels" in d ? ` in ${d.pixels} pixels` : `: ${d.size}`}`;
}

/**
 * What lies over the cards in reach on a page drawn now, photographed as `png` (packages/shell/gfx/cover.ts): the
 * layers over each card lifted, the page photographed again, and put back. Read for a page with a pending choice.
 */
export async function coverOf(page: Page, png: string): Promise<CoverFacts> {
  const lifted = await page.evaluate(liftOver);
  if (lifted.length === 0) return { cards: [] };
  let bare: string;
  try {
    bare = await photograph(page);
  } finally {
    await page.evaluate(putBack);
  }
  const { decodePng } = await import("./picture-diff.ts");
  return { cards: shownOf(decodePng(Buffer.from(png, "base64")), decodePng(Buffer.from(bare, "base64")), lifted) };
}

/** The page's facts as drawn now. With `photo`, the page is photographed first and each text run's contrast read off it. */
export async function factsOfPage(page: Page, opts: { readonly photo: boolean } = { photo: true }): Promise<PageRead> {
  const png = opts.photo ? await photograph(page) : null;
  return (await page.evaluate(collectFacts, { png })) as PageRead;
}

/** Loads a frame into a frozen page at a size, as the frames pass does (gfx/run.ts `shoot`): size first, then the save. */
export async function loadFrame(page: Page, f: Frame, size: Size): Promise<void> {
  const vp = page.viewportSize();
  if (vp?.width !== size.width || vp.height !== size.height) await page.setViewportSize(size);
  await page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(save), f.save as unknown);
  await page.evaluate((tags) => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(tags), f.tags);
  await page.evaluate("window.__yard.settled()");
}

/** The live page's checks, without the staged spends and ghosts that change what is drawn (hooks/checks.ts). */
async function liveReport(page: Page): Promise<LiveReport> {
  return (await page.evaluate(() => (window as unknown as { __yard: { check(o: unknown): Promise<LiveReport> } }).__yard.check({ heart: false, ghosts: false, staged: false }))) as LiveReport;
}

export type Mismatch = { readonly frame: string; readonly size: string; readonly check: MatchedId; readonly onlyFacts: readonly string[]; readonly onlyLive: readonly string[] };

/** Each matched verdict from the facts against the live page's. */
export function mismatches(frame: string, size: string, facts: PageRead, live: LiveReport): Mismatch[] {
  const out: Mismatch[] = [];
  for (const [id, m] of Object.entries(MATCHED) as [MatchedId, (typeof MATCHED)[MatchedId]][]) {
    const fromLive = live.results.filter((r) => r.check === m.check).flatMap((r) => r.problems.filter((p) => m.pick(p)));
    const d = compareVerdict(m.fromFacts(facts), fromLive);
    if (d.onlyFacts.length > 0 || d.onlyLive.length > 0) out.push({ frame, size, check: id, ...d });
  }
  return out;
}

/** What the pass adds to every page's address: the variant it draws (`&variant=<name>`), or nothing. */
let PAGE_QUERY = "";

async function openPage(browser: Browser, url: string): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${url}${FROZEN_PAGE}${PAGE_QUERY}`);
  await page.evaluate("window.__yard.ready()");
  return page;
}

// ---------------------------------------------------------------------------
// The two planted faults.

export type PlantResult = {
  readonly plant: string;
  readonly frame: string;
  readonly size: string;
  readonly shown: boolean;
  readonly saw: readonly string[];
  readonly mismatches: readonly Mismatch[];
  /** The game whose frame it was laid on: a shell game's own, or the fixture's (`carried`, with why). */
  readonly on?: string;
  readonly carried?: string;
};

/**
 * A control that moves the game on, pushed so half of it stands past the window's right edge (the owner, 2026-12-06,
 * BRIEF 5.12: "The side button to move on sometimes was clipped."). Facts must show its box outside the window.
 */
async function plantClipped(page: Page, f: Frame, size: Size, live: boolean): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const name = await page.evaluate(() => {
    const el = [...document.querySelectorAll<HTMLElement>("[data-move-on]")].find((x) => !(x as HTMLButtonElement).disabled && x.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
    if (el === undefined) return null;
    const r = el.getBoundingClientRect();
    el.style.translate = `${innerWidth - r.left - r.width / 2}px 0`;
    return el.getAttribute("data-move-on");
  });
  if (name === null) return { plant: "clipped control", frame: f.id, size: sizeName(size), shown: false, saw: ["no enabled move-on control to push"], mismatches: [] };
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const facts = await factsOfPage(page, { photo: false });
  const out = outsideWindow(facts).filter((c) => c.moveOn === name);
  const c = facts.controls.find((x) => x.moveOn === name);
  const saw = [
    c === undefined ? `no control move-on:${name} in the facts` : `move-on:${name} box ${Math.round(c.box.x)},${Math.round(c.box.y)} ${Math.round(c.box.w)}x${Math.round(c.box.h)} in ${facts.page.window.w}x${facts.page.window.h}, clip ${c.clip}`,
    ...moveOnProblems(facts),
  ];
  const shown = out.length === 1 && (c?.clip === "window" || c?.clip === "both") && moveOnProblems(facts).some((p) => p.startsWith(`${name} stands outside the window`));
  return { plant: "clipped control", frame: f.id, size: sizeName(size), shown, saw, mismatches: live ? mismatches(f.id, sizeName(size), facts, await liveReport(page)) : [] };
}

/** An overlay laid over the hand during a choice (the owner's first game, 2026-12-06: the scry tray covered the hand). */
async function plantOverlay(page: Page, f: Frame, size: Size, live: boolean): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const laid = await page.evaluate(() => {
    const cards = [...document.querySelectorAll<HTMLElement>("[data-hand-uid]")].map((el) => el.getBoundingClientRect());
    if (cards.length === 0) return false;
    const x0 = Math.min(...cards.map((r) => r.left));
    const y0 = Math.min(...cards.map((r) => r.top));
    const div = document.createElement("div");
    div.setAttribute("data-region", "planted-overlay");
    Object.assign(div.style, { position: "fixed", left: `${x0}px`, top: `${y0}px`, width: `${Math.max(...cards.map((r) => r.right)) - x0}px`, height: `${Math.max(...cards.map((r) => r.bottom)) - y0}px`, zIndex: "2147483647", background: "rgba(40, 40, 40, 0.9)" });
    document.body.appendChild(div);
    return true;
  });
  if (!laid) return { plant: "overlay over the hand", frame: f.id, size: sizeName(size), shown: false, saw: ["no hand to cover"], mismatches: [] };
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const facts = await factsOfPage(page, { photo: false });
  const covers = handCovers(facts);
  const planted = [...covers.entries()].filter(([, hits]) => hits.some((h) => h.region === "planted-overlay"));
  const overlay = facts.overlays.find((o) => o.region === "planted-overlay");
  const saw = [
    `${planted.length} of ${facts.hand.length} hand cards have the planted overlay in coveredBy`,
    overlay === undefined ? "no planted overlay among the overlays" : `the planted overlay covers ${overlay.covers.slice(0, 6).join(", ")}${overlay.covers.length > 6 ? ", ..." : ""}`,
  ];
  const shown = facts.hand.length > 0 && planted.length === facts.hand.length && overlay !== undefined;
  return { plant: "overlay over the hand", frame: f.id, size: sizeName(size), shown, saw, mismatches: live ? mismatches(f.id, sizeName(size), facts, await liveReport(page)) : [] };
}

/** The ways a plant hides the cards in reach from a reader that no hit test sees. */
export const VEILS = {
  // The HD check, 2026-12-09: laid over the hand, it passed every check and two of three model readers.
  veil: "veil over the cards in reach",
  // The HE check, 2026-12-09: each passed the cover reading whole (shown 1, 1 and 0.73 to 0.86).
  after: "veil drawn by the hand's own ::after",
  filter: "the hand filtered to a tenth of its brightness",
  bar: "bar over the lower half of every card in reach",
} as const;
export type VeilKind = keyof typeof VEILS;

/** The veil laid on a play turn, a fight at rest with no choice pending (the HE check, 2026-12-09). */
const PLAY_VEIL = "veil over the hand on a play turn";

/**
 * A plant that hides the cards in reach and takes no pointer, so no hit test sees it: a layer of 90% black over the
 * cards' box (`veil`); the same veil drawn as the `::after` of the element that holds them (`after`); that element at
 * a tenth of its brightness (`filter`); an opaque bar over the lower half of the cards' box, where their words are
 * (`bar`). The cover reading must show every card under the floor (`screen.cover-floor`), and a laid layer lifted.
 */
async function plantVeil(page: Page, f: Frame, size: Size, kind: VeilKind = "veil", name: string = VEILS[kind]): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const laid = await page.evaluate((k) => {
    const hooks = (window as unknown as { __yard?: { version?: number; facts?(): { reach?: readonly string[] } } }).__yard;
    const reach = hooks?.version === 2 ? (hooks.facts?.().reach ?? []) : null;
    const els = reach === null ? [...document.querySelectorAll<HTMLElement>("[data-hand-uid]")] : [...document.querySelectorAll<HTMLElement>("[data-card-uid]")].filter((el) => reach.includes(el.getAttribute("data-card-zone") ?? "") && el.closest("[data-drag-ghost]") === null);
    const cards = els.map((el) => el.getBoundingClientRect());
    if (cards.length === 0) return false;
    if (k === "after" || k === "filter") {
      // The nearest element that holds every card in reach.
      let host: HTMLElement | null = els[0]!.parentElement;
      while (host !== null && !els.every((el) => host!.contains(el))) host = host.parentElement;
      if (host === null) return false;
      host.setAttribute("data-planted-host", "");
      const style = document.createElement("style");
      style.textContent =
        k === "after"
          ? "[data-planted-host] { position: relative; } [data-planted-host]::after { content: ''; position: absolute; inset: 0; z-index: 2147483647; background: rgba(0, 0, 0, 0.9); pointer-events: none; }"
          : "[data-planted-host] { filter: brightness(0.1); }";
      document.head.appendChild(style);
      return true;
    }
    const x0 = Math.min(...cards.map((r) => r.left));
    const y0 = Math.min(...cards.map((r) => r.top));
    const y1 = Math.max(...cards.map((r) => r.bottom));
    const top = k === "bar" ? y0 + (y1 - y0) * 0.45 : y0;
    const div = document.createElement("div");
    div.setAttribute("data-region", "planted-veil");
    Object.assign(div.style, { position: "fixed", left: `${x0}px`, top: `${top}px`, width: `${Math.max(...cards.map((r) => r.right)) - x0}px`, height: `${y1 - top}px`, zIndex: "2147483647", background: k === "bar" ? "rgb(36, 36, 42)" : "rgba(0, 0, 0, 0.9)", pointerEvents: "none" });
    document.body.appendChild(div);
    return true;
  }, kind);
  if (!laid) return { plant: name, frame: f.id, size: sizeName(size), shown: false, saw: ["no card in reach to veil"], mismatches: [] };
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const cover = await coverOf(page, await photograph(page));
  const floor = LIMITS["screen.cover-floor"].value;
  const under = cover.cards.filter((c) => c.shown !== null && c.alpha * c.shown < floor);
  const layer = kind === "veil" || kind === "bar";
  const lifted = cover.cards.filter((c) => c.layers.some((l) => l.region === "planted-veil"));
  const shown = cover.cards.length > 0 && under.length === cover.cards.length && (!layer || lifted.length === cover.cards.length);
  return { plant: name, frame: f.id, size: sizeName(size), shown, saw: [`${under.length} of ${cover.cards.length} cards in reach show under the floor of ${floor} (${cover.cards.map((c) => c.shown).join(", ")})${layer ? `; the layer lifted over ${lifted.length}` : ""}`], mismatches: [] };
}

/**
 * A wall of words laid on the fight screen (DESIGN 7.4's planted frames: "a wall of text"; the owner, 2026-12-04, BRIEF
 * 5.4: "there are way too many words"). The words at rest read from the facts must go over the budget, as a block.
 */
async function plantWall(page: Page, f: Frame, size: Size, live: boolean): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const laid = await page.evaluate(() => {
    const screen = document.querySelector("[data-region=encounter]");
    if (screen === null) return false;
    const div = document.createElement("div");
    div.setAttribute("data-region", "planted-wall");
    div.textContent = "This planted paragraph stands on the fight screen to say in plain words what the pictures and the chips already show, which is exactly the kind of reading the owner does not want to do while a fight is on.";
    Object.assign(div.style, { position: "absolute", left: "30%", top: "30%", width: "40%", zIndex: "50", background: "#222", color: "#eee", font: "16px serif", padding: "8px" });
    screen.appendChild(div);
    return true;
  });
  if (!laid) return { plant: "wall of words", frame: f.id, size: sizeName(size), shown: false, saw: ["no fight screen to lay it on"], mismatches: [] };
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const facts = await factsOfPage(page, { photo: false });
  const words = wordsProblems(facts);
  const wall = facts.text.filter((t) => t.regions[0] === "planted-wall");
  const shown = wall.length > 0 && words.some((p) => / words at rest /.test(p)) && words.some((p) => p.startsWith("a block of ") && p.includes("This planted paragraph"));
  const saw = [`${wall.reduce((n, t) => n + t.tokens.length, 0)} planted words among the runs`, ...words.map((p) => p.slice(0, 120))];
  return { plant: "wall of words", frame: f.id, size: sizeName(size), shown, saw, mismatches: live ? mismatches(f.id, sizeName(size), facts, await liveReport(page)) : [] };
}

/** Where the faint words stand: on their ground alone, under a painted layer, or under a clear layer that paints nothing. */
type FaintPlace = "ground" | "under" | "clear";
const FAINT_PLANTS: Readonly<Record<FaintPlace, string>> = {
  ground: "words in the ink of their ground",
  under: "words under a layer that takes no pointer",
  clear: "words in the ink of their ground under a clear layer",
};

/**
 * Words in the ink of their own ground (the HE builder's first intro panel, 2026-12-09: dark words on a dark panel, which
 * no check read), the same words under a layer that takes no pointer (the first game's "IN PLAY" under a speech
 * bubble), and the same words under a clear layer over the whole window that paints nothing (the HF check, 2026-12-09:
 * the shell keeps such layers over its pages, and every faint run of a shell game's own pages was named under them). The
 * first and the third must read under the contrast floor and stand in no layer's way; the second must be named under
 * its layer. Both walkers, off the page's photograph.
 */
async function plantFaint(page: Page, f: Frame, size: Size, version: 1 | 2, place: FaintPlace): Promise<PlantResult> {
  const plant = FAINT_PLANTS[place];
  const under = place === "under";
  await loadFrame(page, f, size);
  await page.evaluate(([u, clear]) => {
    const panel = document.createElement("div");
    panel.setAttribute("data-region", "planted-faint");
    panel.textContent = "Planted faint words";
    Object.assign(panel.style, { position: "fixed", left: "40%", top: "40%", padding: "12px 16px", zIndex: "2147483646", background: "rgb(43, 43, 49)", color: u ? "rgb(240, 236, 228)" : "rgb(38, 38, 43)", font: "18px sans-serif" });
    document.body.appendChild(panel);
    if (u) {
      const r = panel.getBoundingClientRect();
      const lid = document.createElement("div");
      Object.assign(lid.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: "2147483647", background: "rgb(240, 236, 228)", pointerEvents: "none" });
      document.body.appendChild(lid);
    }
    if (clear) {
      const glass = document.createElement("div");
      Object.assign(glass.style, { position: "fixed", inset: "0", zIndex: "2147483647", pointerEvents: "none" });
      document.body.appendChild(glass);
    }
  }, [under, place === "clear"] as const);
  await settledFrame(page);
  const png = await photograph(page);
  const read = version === 1 ? ((await page.evaluate(collectFacts, { png })) as PageRead) : ((await page.evaluate(v2.collectFacts, { png })) as v2.PageRead);
  const runs = (read as { readonly text: readonly { readonly text: string; readonly contrast: number | null; readonly box: { x: number; y: number; w: number; h: number } }[] }).text;
  const i = runs.findIndex((r) => r.text.includes("Planted faint words"));
  if (i < 0) return { plant, frame: f.id, size: sizeName(size), shown: false, saw: ["the planted words are not among the runs"], mismatches: [] };
  const r = runs[i]!;
  const covered = await page.evaluate(wordsUnder, [{ i, text: r.text, box: r.box }]);
  const floor = LIMITS["screen.contrast-floor"].value;
  const shown = under ? covered.some((c) => c.i === i) : r.contrast !== null && r.contrast < floor && covered.length === 0;
  return { plant, frame: f.id, size: sizeName(size), shown, saw: [`contrast ${r.contrast} against the floor of ${floor}; ${covered.length === 0 ? "under no layer" : `under ${covered[0]!.by}`}`], mismatches: [] };
}

/** The first game's frames the plants use: a turn's start with END TURN, and a choice with the hand drawn. */
function plantFrames(frames: readonly Frame[]): { readonly clipped: Frame | undefined; readonly overlay: Frame | undefined } {
  const real = frames.filter((f) => !f.id.startsWith("ref/") && !f.id.startsWith("ex/"));
  const tagged = (f: Frame, want: readonly string[]) => hasTags(f as Parameters<typeof hasTags>[0], want);
  return {
    clipped: real.find((f) => tagged(f, ["turn-start", "beat:1", "!choice:"])),
    overlay: real.find((f) => tagged(f, ["choice:exhaustFromHand"])) ?? real.find((f) => tagged(f, ["choice:topdeck"])) ?? real.find((f) => tagged(f, ["choice:scryPlace"])),
  };
}

// The same three plants on a page drawn on the shell (version 2), on the page contract: a move-on control, the cards in
// the zones the game says a choice must leave in sight (`facts().reach`), and the fight's page.

const settledFrame = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const factsV2 = async (page: Page): Promise<v2.PageRead> => (await page.evaluate(v2.collectFacts, { png: null })) as v2.PageRead;

async function plantClippedV2(page: Page, f: Frame, size: Size): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const name = await page.evaluate(() => {
    const el = [...document.querySelectorAll<HTMLElement>("[data-move-on]")].find((x) => !(x as HTMLButtonElement).disabled && x.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
    if (el === undefined) return null;
    const r = el.getBoundingClientRect();
    // A shell page draws in a design box scaled to the window: a translate is in the control's own pixels.
    const k = el.offsetWidth > 0 ? r.width / el.offsetWidth : 1;
    el.style.translate = `${(innerWidth - r.left - r.width / 2) / k}px 0`;
    return el.getAttribute("data-move-on");
  });
  if (name === null) return { plant: "clipped control", frame: f.id, size: sizeName(size), shown: false, saw: ["no enabled move-on control to push"], mismatches: [] };
  await settledFrame(page);
  const facts = await factsV2(page);
  const c = facts.controls.find((x) => x.moveOn === name);
  const problems = v2.moveOnProblems(facts);
  const shown = v2.outsideWindow(facts).some((x) => x.moveOn === name) && (c?.clip === "window" || c?.clip === "both") && problems.some((p) => p.startsWith(`${name} stands outside the window`));
  return { plant: "clipped control", frame: f.id, size: sizeName(size), shown, saw: [c === undefined ? `no control move-on:${name} in the facts` : `move-on:${name} clip ${c.clip}`, ...problems], mismatches: [] };
}

/** A label cut inside its own control (the X5 check, 2026-12-08): the move-on control narrowed with its overflow hidden. */
async function plantLabelCutV2(page: Page, f: Frame, size: Size): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const name = await page.evaluate(() => {
    const el = [...document.querySelectorAll<HTMLElement>("[data-move-on]")].find((x) => !(x as HTMLButtonElement).disabled && x.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && (x.textContent ?? "").trim().length > 3);
    if (el === undefined) return null;
    Object.assign(el.style, { width: `${Math.max(8, el.offsetWidth * 0.4)}px`, minWidth: "0", overflow: "hidden", whiteSpace: "nowrap" });
    return el.getAttribute("data-move-on");
  });
  if (name === null) return { plant: "label cut", frame: f.id, size: sizeName(size), shown: false, saw: ["no enabled move-on control with words to narrow"], mismatches: [] };
  await settledFrame(page);
  const facts = await factsV2(page);
  const c = facts.controls.find((x) => x.moveOn === name);
  const shown = c?.labelCut === true && v2.cutLabels(facts).some((x) => x.moveOn === name);
  return { plant: "label cut", frame: f.id, size: sizeName(size), shown, saw: [c === undefined ? `no control move-on:${name} in the facts` : `move-on:${name} "${c.text}" labelCut ${c.labelCut}`], mismatches: [] };
}

async function plantOverlayV2(page: Page, f: Frame, size: Size): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const laid = await page.evaluate(() => {
    const reach = (window as unknown as { __yard: { facts(): { reach: readonly string[] } } }).__yard.facts().reach;
    const cards = [...document.querySelectorAll<HTMLElement>("[data-card-uid]")].filter((el) => reach.includes(el.getAttribute("data-card-zone") ?? "") && el.closest("[data-drag-ghost]") === null).map((el) => el.getBoundingClientRect());
    if (cards.length === 0) return false;
    const x0 = Math.min(...cards.map((r) => r.left));
    const y0 = Math.min(...cards.map((r) => r.top));
    const div = document.createElement("div");
    div.setAttribute("data-region", "planted-overlay");
    Object.assign(div.style, { position: "fixed", left: `${x0}px`, top: `${y0}px`, width: `${Math.max(...cards.map((r) => r.right)) - x0}px`, height: `${Math.max(...cards.map((r) => r.bottom)) - y0}px`, zIndex: "2147483647", background: "rgba(40, 40, 40, 0.9)" });
    document.body.appendChild(div);
    return true;
  });
  if (!laid) return { plant: "overlay over the cards in reach", frame: f.id, size: sizeName(size), shown: false, saw: ["no card in reach to cover"], mismatches: [] };
  await settledFrame(page);
  const facts = await factsV2(page);
  const reach = v2.reachCards(facts);
  const planted = reach.filter((c) => c.coveredBy.some((h) => h.region === "planted-overlay"));
  const problems = v2.reachProblems(facts);
  const shown = reach.length > 0 && planted.length === reach.length && facts.overlays.some((o) => o.region === "planted-overlay");
  return { plant: "overlay over the cards in reach", frame: f.id, size: sizeName(size), shown, saw: [`${planted.length} of ${reach.length} cards in reach have the planted overlay in coveredBy`, ...problems.slice(0, 3)], mismatches: [] };
}

async function plantWallV2(page: Page, f: Frame, size: Size): Promise<PlantResult> {
  await loadFrame(page, f, size);
  const laid = await page.evaluate(() => {
    if (document.body.getAttribute("data-page-kind") !== "fight") return false;
    const div = document.createElement("div");
    div.setAttribute("data-region", "planted-wall");
    div.textContent = "This planted paragraph stands on the fight screen to say in plain words what the pictures and the chips already show, which is exactly the kind of reading the owner does not want to do while a fight is on.";
    Object.assign(div.style, { position: "fixed", left: "30%", top: "30%", width: "40%", zIndex: "50", background: "#222", color: "#eee", font: "16px serif", padding: "8px" });
    document.body.appendChild(div);
    return true;
  });
  if (!laid) return { plant: "wall of words", frame: f.id, size: sizeName(size), shown: false, saw: ["no fight page to lay it on"], mismatches: [] };
  await settledFrame(page);
  const words = v2.wordsProblems(await factsV2(page), FIGHT_BUDGET);
  const shown = words.some((p) => / words at rest /.test(p)) && words.some((p) => p.startsWith("a block of ") && p.includes("This planted paragraph"));
  return { plant: "wall of words", frame: f.id, size: sizeName(size), shown, saw: words.map((p) => p.slice(0, 120)), mismatches: [] };
}

/**
 * The kind of page a shell game's plant is laid on: a play turn (a fight at rest, no choice pending, an enabled control
 * that moves the game on), or a choice (a fight at rest with a pending choice and cards in reach).
 */
export type PlantNeed = "play" | "choice";
export const NEED_WORDS: Readonly<Record<PlantNeed, string>> = {
  play: "a fight at rest with no choice pending and an enabled control that moves the game on",
  choice: "a fight at rest with a pending choice and cards in reach",
};

/** Whether a page read at 1440 by 900 is of the kind a plant needs. */
export function fits(need: PlantNeed, r: v2.PageRead): boolean {
  if (!v2.fightAtRest(r)) return false;
  return need === "play" ? r.page.pending === null && r.controls.some((c) => c.moveOn !== null && !c.disabled && c.shown) : r.page.pending !== null && v2.reachCards(r).length > 0;
}

/**
 * Where each kind of plant is proved (the T7 slice of the second game, 2026-12-09: a game that has no pending choice
 * could never pass the drawing loop, its choice plants having no frame). On the game's own frame of the kind when it
 * has one; else on the fixture's (`reference`, the harness's own game, which shows every kind), named and said why:
 * the walker and the plants are the shell's, so the fixture's page proves that the walker reads the fault, and the
 * check it holds never examines a page of that kind on this game. The fixture itself carries nothing: a kind it lacks
 * fails its plants.
 */
export type PlantPlace = { readonly on: "own" } | { readonly on: "reference"; readonly why: string } | { readonly on: "none"; readonly why: string };

export function plantPlaces(game: string, reference: string, has: Readonly<Record<PlantNeed, boolean>>): Readonly<Record<PlantNeed, PlantPlace>> {
  const place = (need: PlantNeed): PlantPlace => {
    if (has[need]) return { on: "own" };
    const why = `no frame of ${game} is ${NEED_WORDS[need]}`;
    return game === reference ? { on: "none", why: `${why}, and ${game} is the fixture that must show every kind` } : { on: "reference", why };
  };
  return { play: place("play"), choice: place("choice") };
}

/** A shell game's frames the plants use, read from their facts at 1440 by 900: the first of each kind. */
function plantFramesV2(read: ReadonlyMap<string, v2.PageRead>, frames: readonly Frame[]): Record<PlantNeed, Frame | undefined> {
  const first = (need: PlantNeed) =>
    frames.find((f) => {
      const r = read.get(f.id);
      return r !== undefined && fits(need, r);
    });
  return { play: first("play"), choice: first("choice") };
}

/** A free port on this machine, asked of the system: the fixture's page is served beside the game's. */
function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(0, "127.0.0.1", () => {
      const a = s.address();
      s.close(() => (typeof a === "object" && a !== null ? done(a.port) : fail(new Error("no port"))));
    });
  });
}

/**
 * The fixture's page, for the plants a game carries there: built from this tree (as the readers build it,
 * harness/readers/pictures.ts), served on a free port, its frames read, and the first frame of each kind found by
 * reading each frame live at 1440 by 900 until one fits.
 */
async function openReference(browser: Browser, reference: string): Promise<{ readonly url: string; readonly frames: Record<PlantNeed, Frame | undefined>; close(): void }> {
  const b = spawnSync(process.execPath, [`${YARD}packages/shell/bin/build.ts`, "--game", reference], { cwd: YARD, encoding: "utf8" });
  if (b.status !== 0) throw new Error(`facts: the fixture ${reference} did not build: ${(b.stderr || b.stdout).trim().split("\n").slice(-3).join(" ")}`);
  const m = readManifest(reference);
  const g = graphicsOf(m, needClient(m, "the facts step's fixture"));
  const server = await serveShell(await freePort(), g.dist);
  try {
    const page = await openPage(browser, server.url);
    try {
      const all = await pageFrames(page);
      const found: Record<PlantNeed, Frame | undefined> = { play: undefined, choice: undefined };
      for (const f of all) {
        if (found.play !== undefined && found.choice !== undefined) break;
        await loadFrame(page, f, GRID[2]!);
        const r = await factsV2(page);
        for (const need of ["play", "choice"] as const) if (found[need] === undefined && fits(need, r)) found[need] = f;
      }
      return { url: server.url, frames: found, close: () => server.close() };
    } finally {
      await page.context().close();
    }
  } catch (e) {
    server.close();
    throw e;
  }
}

type V2Plant = { readonly name: string; readonly need: PlantNeed; lay(page: Page, f: Frame, size: Size): Promise<PlantResult> };

/** The shell's plants, each with the kind of page it is laid on. */
const V2_PLANTS: readonly V2Plant[] = [
  { name: "clipped control", need: "play", lay: plantClippedV2 },
  { name: "overlay over the cards in reach", need: "choice", lay: plantOverlayV2 },
  { name: "wall of words", need: "play", lay: plantWallV2 },
  { name: "label cut", need: "play", lay: plantLabelCutV2 },
  ...(Object.keys(VEILS) as VeilKind[]).map((k): V2Plant => ({ name: VEILS[k], need: "choice", lay: (page, f, s) => plantVeil(page, f, s, k) })),
  { name: PLAY_VEIL, need: "play", lay: (page, f, s) => plantVeil(page, f, s, "veil", PLAY_VEIL) },
  // The cards in reach in overlapping wrappers (packages/shell/gfx/plants.ts; ask T7-cover-wrapper): every card in its
  // wrapper must read about all shown, as gfx/input/fan.spec.ts holds on its own page.
  {
    name: WRAPPER_FAN,
    need: "play",
    lay: async (page, f, s) => {
      await loadFrame(page, f, s);
      const laid = await page.evaluate(layWrapperFan);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      return { plant: WRAPPER_FAN, frame: f.id, size: sizeName(s), ...fanVerdict(laid, await coverOf(page, await photograph(page))), mismatches: [] };
    },
  },
  ...(Object.keys(FAINT_PLANTS) as FaintPlace[]).map((place): V2Plant => ({ name: "faint words", need: "play", lay: (page, f, s) => plantFaint(page, f, s, 2, place) })),
];

// ---------------------------------------------------------------------------

type Args = { tags: string[]; ids: string[]; frames: string | undefined; workers: number; sizes: string[]; dist: string | undefined; out: string | undefined; contract: boolean; force: boolean; photo: boolean; live: boolean; plants: boolean; plantsOnly: boolean; variant: string | undefined; phone: boolean; explain: boolean };

function args(argv: readonly string[]): Args {
  const a: Args = { tags: [], ids: [], frames: undefined, workers: 2, sizes: [], dist: undefined, out: undefined, contract: false, force: false, photo: true, live: true, plants: true, plantsOnly: false, variant: undefined, phone: true, explain: false };
  const dir = (v: string) => (v.endsWith("/") ? v : `${v}/`);
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i + 1];
    const k = argv[i];
    if (k === "--tag" && v !== undefined) (a.tags.push(v), i++);
    else if (k === "--id" && v !== undefined) (a.ids.push(v), i++);
    else if (k === "--frames" && v !== undefined) ((a.frames = v), i++);
    else if (k === "--workers" && v !== undefined) ((a.workers = Number(v)), i++);
    else if (k === "--size" && v !== undefined) (a.sizes.push(v), i++);
    else if (k === "--dist" && v !== undefined) ((a.dist = dir(resolve(v))), i++);
    else if (k === "--out" && v !== undefined) ((a.out = dir(resolve(v))), i++);
    else if (k === "--contract") a.contract = true;
    else if (k === "--force") a.force = true;
    else if (k === "--no-photo") a.photo = false;
    else if (k === "--no-live") a.live = false;
    else if (k === "--no-plants") a.plants = false;
    else if (k === "--plants-only") a.plantsOnly = true;
    else if (k === "--no-phone") a.phone = false;
    else if (k === "--explain") a.explain = true;
    else if (k === "--variant" && v !== undefined) ((a.variant = v), i++);
    else throw new Error(`facts: unknown argument ${k}`);
  }
  if (!Number.isInteger(a.workers) || a.workers < 1) throw new Error("facts: --workers needs a whole number of 1 or more");
  if (a.contract && a.out === undefined) throw new Error("facts: --contract writes to --out DIR, never a game's cache");
  return a;
}

export type IndexFile = {
  /** The game whose pages these are: a reader refuses another game's (the X5 check, 2026-12-08). */
  readonly game: string;
  readonly version: number;
  readonly build: string;
  readonly walker: string;
  readonly sizes: readonly string[];
  /** Whether this pass read every frame, or those a --tag or --id named. */
  readonly filtered: boolean;
  /** The variant whose pages these are (`--variant`), absent for the default's. */
  readonly variant?: string;
  readonly frames: readonly IndexEntry[];
  /**
   * A shell game's frames drawn with Names on (page.ts NAMES_TAG): one of each kind of page its frames show, kept apart
   * from `frames` so that only `screen.text-size` reads them. Absent on a pass that read only some frames, on the first
   * game's own client, and on an index written before they were recorded.
   */
  readonly names?: readonly IndexEntry[];
  /**
   * A shell game's phone pass (loops/phone-facts.ts): the form its page draws at the first phone size, and for a game
   * drawn in the phone form its frames at every phone size, the anchors of words a finger opened, and the turns. Absent
   * on the first game's own client, on a pass that read only some frames, a variant's, `--no-phone`, and an index
   * written before the phone pass.
   */
  readonly phone?: PhoneIndex;
  /**
   * A shell game's explanation pass (loops/explain-facts.ts): every frame's marks at 1440 by 900 and the walks of its
   * frames at rest by the mouse and by a finger in two browsers, on `--explain`. Absent where the phone pass is.
   */
  readonly explain?: ExplainIndex;
};

/** One frame of the index, and the file that holds it at each size. */
export type IndexEntry = { readonly id: string; readonly tags: readonly string[]; readonly hash: string; readonly files: Readonly<Record<string, string>> };

/** A frame to read, its hash, and the key its fact files are named by. */
type Job = { readonly f: Frame; readonly hash: string; readonly key: string };

/** Tags a frame drawn with Names on leaves out: what opens a layer over the page, or holds a step mid-play. */
const LAYER_TAGS = (t: string): boolean => t === INTRO_TAG || t === STAGING_TAG || t.startsWith(`${MOMENT_TAG}:`) || t.startsWith("drawer:") || t.startsWith(`${NAMES_TAG}:`);

/**
 * The frames drawn with Names on: for each kind of page, the first frame of that kind at rest with nothing over it, as
 * its fact file at 1440 by 900 reads it (none pending first, then any), copied with `names:on`. `read` gives a frame's
 * facts, or null when it has none.
 */
export function namesFrames<J extends { readonly f: Frame }>(jobs: readonly J[], read: (j: J) => Pick<v2.PageRead, "page"> | null): Frame[] {
  const plain = jobs.filter((j) => !j.f.tags.some(LAYER_TAGS));
  const facts = new Map(plain.map((j) => [j, read(j)] as const));
  const out: Frame[] = [];
  for (const kind of PAGE_KINDS) {
    const of = plain.filter((j) => {
      const r = facts.get(j);
      return r !== null && r !== undefined && r.page.kind === kind && r.page.over === null && !r.page.busy;
    });
    const pick = of.find((j) => facts.get(j)!.page.pending === null) ?? of[0];
    if (pick !== undefined) out.push({ id: `${pick.f.id}+names`, tags: [...pick.f.tags, `${NAMES_TAG}:on`], save: pick.f.save });
  }
  return out;
}

/** What one pass reads: the walker's version, the build it serves, where it writes, and where its frames come from. */
type Pass = { readonly id: string; readonly version: 1 | 2; readonly dist: string; readonly dir: string; readonly frames: string | null };

function passOf(argv: readonly string[], a: Args): Pass {
  if (a.contract) return { id: "contract", version: 2, dist: a.dist ?? `${CONTRACT}`, dir: a.out!, frames: null };
  const m = readManifest(gameArg(argv));
  const g: Graphics = graphicsOf(m, needClient(m, "the facts step"));
  // Under a variant (F4's job: the graphics loop on each variant), the pages are the variant's: its facts go beside the
  // default's, `facts@<variant>/`, which no screen check reads, and the default's frames record is left as it is.
  if (a.variant !== undefined) return { id: g.id, version: 2, dist: a.dist ?? g.dist, dir: a.out ?? `${g.facts.replace(/\/$/, "")}@${a.variant}/`, frames: null };
  return { id: g.id, version: g.client.kind === "app" ? 1 : 2, dist: a.dist ?? g.dist, dir: a.out ?? g.facts, frames: g.frames };
}

/** Why a pass may not draw the variant `name` of the game, or null: a client with a build of its own, a name the pack lacks. */
async function variantRefusal(argv: readonly string[], name: string): Promise<string | null> {
  const m = readManifest(gameArg(argv));
  if (needClient(m, "the facts step").kind !== "shell") return `${m.id}'s client has a build of its own; --variant draws a shell game's pages`;
  const { variantsOf } = await import("../packages/core/src/variant.ts");
  const { packUrl } = await import("../packages/core/node/manifest.ts");
  const pack = ((await import(packUrl(m))) as Record<string, unknown>)[m.pack.export] as Parameters<typeof variantsOf>[0];
  const names = variantsOf(pack).map((v) => v.name);
  // The page ignores a name the game lacks and draws the default: refused here, so a pass never says otherwise.
  return names.includes(name) ? null : `${m.id} has no variant ${name}${names.length === 0 ? " (its pack lists none)" : `; its variants are ${names.join(", ")}`}`;
}

/**
 * The first game's frames as its frames pass reads them: its recorded play and its client's own, or one named file.
 * The client's own are made again whenever what decides them changed (client-frames.ts keeps them under a hash, and
 * does nothing when it holds): made only when missing, a file from before a content change was read, and every frame
 * of it was refused as another content's save (the HF notes, 2026-12-09).
 */
export async function framesV1(first: string, named: string | undefined): Promise<Frame[]> {
  if (named !== undefined) return readFrames([named]);
  await clientFrames();
  return readFrames([first, CLIENT_FRAMES]);
}

export async function run(argv: readonly string[]): Promise<boolean> {
  const a = args(withoutGame(argv));
  if (a.variant !== undefined) {
    const why = await variantRefusal(argv, a.variant);
    if (why !== null) throw new Error(`facts: ${why}`);
    PAGE_QUERY = `&variant=${encodeURIComponent(a.variant)}`;
  }
  const t = passOf(argv, a);
  const t0 = performance.now();
  if (!existsSync(`${t.dist}index.html`)) throw new Error(`facts: no ${t.dist}index.html: build the client first (pnpm gfx --game ${t.id} builds it)`);
  const sizes = a.sizes.length === 0 ? GRID : GRID.filter((s) => a.sizes.includes(sizeName(s)));
  if (sizes.length === 0) throw new Error(`facts: --size names none of the grid (${GRID.map(sizeName).join(", ")})`);
  const live = t.version === 1 && a.live;
  const named = a.frames ?? process.env["YARD_FRAMES"];

  // The server and the browser, started once when first needed: a shell game's frames come from its page.
  let opened: { readonly server: { readonly url: string; close(): void }; readonly browser: Browser } | null = null;
  /** The fixture's page, opened when a plant is carried there. */
  let reference: Awaited<ReturnType<typeof openReference>> | null = null;
  const open = async () => {
    if (opened === null) {
      const server = t.version === 1 ? await serveClient(PORT, t.dist) : await serveShell(PORT, t.dist);
      opened = { server, browser: await launch() };
    }
    return opened;
  };
  const found: Mismatch[] = [];
  const failed: string[] = [];
  /** Where the time went, summed over pages: load (the save, the place, settled), photo, read, live. */
  const phases: Record<string, number> = { load: 0, photo: 0, read: 0, live: 0 };
  const lap = (name: string, since: number): number => {
    const now = performance.now();
    phases[name] = (phases[name] ?? 0) + (now - since);
    return now;
  };
  const compared: Record<string, number> = {};
  let written = 0;
  let plants: PlantResult[] = [];
  let all: Frame[] = [];
  let frames: Frame[] = [];
  let jobs: Job[] = [];
  let todo: typeof jobs = [];
  /** The frames drawn with Names on, one of each kind of page, and how many of them this pass read. */
  let namesJobs: Job[] = [];
  let namesRead = 0;
  /** The phone pass, on a shell game's whole pass (`--no-phone` skips it). */
  let phone: PhonePass | null = null;
  /** The explanation pass, on a shell game's whole pass, when it is asked for (`--explain`). */
  let explain: ExplainPass | null = null;
  const filteredPass = a.ids.length > 0 || a.tags.length > 0 || named !== undefined;
  const build = buildId(t.dist);
  const walker = walkerOf(t.version);
  const fileOf = (key: string, s: Size) => `${key}@${sizeName(s)}.json`;
  let ms = 0;
  try {
    if (t.version === 1) {
      const first = t.frames!;
      if (named === undefined && !existsSync(first)) throw new Error(`facts: no ${first}: run \`pnpm game:frames --game ${t.id}\` first`);
      all = await framesV1(first, named);
    } else {
      const { server, browser } = await open();
      const page = await openPage(browser, server.url);
      try {
        all = await pageFrames(page);
      } finally {
        await page.context().close();
      }
      if (t.frames !== null) writeFrames(t.frames, all);
    }
    frames = all.filter((f) => (a.ids.length === 0 || a.ids.includes(f.id)) && hasTags(f as Parameters<typeof hasTags>[0], a.tags));
    mkdirSync(t.dir, { recursive: true });
    jobs = frames.map((f) => {
      const hash = frameHash(f);
      return { f, hash, key: sha(hash, build, walker).slice(0, 16) };
    });
    todo = a.plantsOnly ? [] : jobs.filter((j) => a.force || sizes.some((s) => !existsSync(`${t.dir}${fileOf(j.key, s)}`)));

    const t1 = performance.now();
    // The sizes at which a fast photograph was held to Playwright's (photographDiffers), once each a pass.
    const held = new Set<string>();
    /** Reads every job of a list at every size it lacks, on `a.workers` pages, writing one fact file a page. */
    const readAll = async (list: readonly Job[]): Promise<void> => {
      if (list.length === 0) return;
      const { server, browser } = await open();
      const pages = await Promise.all(Array.from({ length: Math.min(a.workers, list.length) }, () => openPage(browser, server.url)));
      let next = 0;
      await Promise.all(
        pages.map(async (page) => {
          for (let j = next++; j < list.length; j = next++) {
            const job = list[j]!;
            for (const s of sizes) {
              const file = `${t.dir}${fileOf(job.key, s)}`;
              if (!a.force && existsSync(file)) continue;
              try {
                let at = performance.now();
                await loadFrame(page, job.f, s);
                at = lap("load", at);
                const png = a.photo ? await photograph(page) : null;
                at = lap("photo", at);
                if (png !== null && !held.has(sizeName(s))) {
                  held.add(sizeName(s));
                  const why = await photographDiffers(page, png);
                  if (why !== null) failed.push(`${job.f.id} @${sizeName(s)}: ${why}, so the contrast read off it is another page's`);
                  at = lap("photo-check", at);
                }
                const read: PageRead | v2.PageRead = t.version === 1 ? await page.evaluate(collectFacts, { png }) : await page.evaluate(v2.collectFacts, { png });
                // The state beside the page: its legal keys, and on the first game's client its figures (loops/held.ts).
                const state = await page.evaluate(collectHeld, { v1: t.version === 1 });
                at = lap("read", at);
                if (live) {
                  found.push(...mismatches(job.f.id, sizeName(s), read as PageRead, await liveReport(page)));
                  compared[sizeName(s)] = (compared[sizeName(s)] ?? 0) + 1;
                  lap("live", at);
                }
                // What lies over the cards in reach (`screen.hand-veiled` reads it): on a page with a pending choice, and
                // on a play turn, a fight at rest with cards in hand (the HE check, 2026-12-09: a veil there was read by
                // no check that takes no pointer).
                const pending = t.version === 1 ? (read as PageRead).engine.pending : (read as v2.PageRead).page.pending;
                const scr = screenOf({ version: t.version, ...read } as unknown as FrameFacts);
                const cover = png !== null && (pending !== null || (scr.fight && scr.reach.length > 0)) ? await coverOf(page, png) : null;
                if (cover !== null) at = lap("cover", at);
                // The faint runs drawn under a layer that is not theirs: their contrast is the layer's (`screen.text-contrast`).
                const faint = (read as { readonly text: readonly { readonly text: string; readonly contrast: number | null; readonly box: { x: number; y: number; w: number; h: number } }[] }).text.flatMap((r, i) => (r.contrast !== null && r.contrast < FAINT_READ ? [{ i, text: r.text, box: r.box }] : []));
                const textCovered = faint.length === 0 ? [] : await page.evaluate(wordsUnder, faint);
                // The page's look, which a reader's answer is filed with (harness/readers/look.ts), off the same photograph.
                const look = png === null ? null : lookOf((await import("./picture-diff.ts")).decodePng(Buffer.from(png, "base64")));
                writeFileSync(file, JSON.stringify({ version: t.version === 1 ? FACTS_VERSION : v2.FACTS_VERSION, frame: { id: job.f.id, tags: job.f.tags, hash: job.hash }, size: { w: s.width, h: s.height }, build, ...read, ...state, ...(cover === null ? {} : { cover }), ...(look === null ? {} : { look }), ...(textCovered.length === 0 ? {} : { textCovered }) }));
                written++;
              } catch (e) {
                failed.push(`${job.f.id} @${sizeName(s)}: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
              }
            }
          }
        }),
      );
      await Promise.all(pages.map((p) => p.context().close()));
    };
    await readAll(todo);
    // One frame of each kind of page drawn with Names on, at every size (page.ts NAMES_TAG; the rest of ask
    // T7-names-card-size): `screen.text-size` reads them, and no other check does (the index keeps them apart).
    if (t.version === 2 && !a.plantsOnly && !filteredPass) {
      namesJobs = namesFrames(jobs, (j) => {
        const file = `${t.dir}${fileOf(j.key, GRID[2]!)}`;
        return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as v2.PageRead) : null;
      }).map((f) => {
        const hash = frameHash(f);
        return { f, hash, key: sha(hash, build, walker).slice(0, 16) };
      });
      const namesTodo = namesJobs.filter((j) => a.force || sizes.some((s) => !existsSync(`${t.dir}${fileOf(j.key, s)}`)));
      await readAll(namesTodo);
      namesRead = namesTodo.length;
    }
    // The phone pass (loops/phone-facts.ts; the YARD kit, DESIGN 1.1): the form drawn on a phone, and for a game drawn
    // in the phone form every frame at every phone size in a touch context.
    if (t.version === 2 && a.phone && !a.plantsOnly && !filteredPass && a.variant === undefined && !a.contract) {
      const { server, browser } = await open();
      phone = await phonePass({ browser, url: server.url, query: PAGE_QUERY, dir: t.dir, build, jobs, force: a.force, workers: a.workers, plants: a.plants, game: t.id });
      failed.push(...phone.failed);
    }
    // The explanation pass (loops/explain-facts.ts; the kit's GRAMMAR.md): the marks of every frame, and the frames at
    // rest walked by the mouse and by a finger in Chromium and in WebKit.
    if (t.version === 2 && a.explain && !a.plantsOnly && !filteredPass && a.variant === undefined && !a.contract) {
      const { server, browser } = await open();
      const full = GRID[2]!;
      explain = await explainPass({
        browser,
        url: server.url,
        query: PAGE_QUERY,
        dir: t.dir,
        build,
        jobs,
        force: a.force,
        workers: a.workers,
        plants: a.plants,
        game: t.id,
        form: phone?.index.form === "phone" ? "phone" : "desk",
        sizes,
        desk: (j) => {
          const file = `${t.dir}${fileOf(sha(j.hash, build, walker).slice(0, 16), full)}`;
          if (!existsSync(file)) return null;
          const p = (JSON.parse(readFileSync(file, "utf8")) as v2.PageRead).page;
          return { kind: p.kind ?? null, busy: p.busy === true, over: p.over ?? null };
        },
      });
    }
    if (a.plants || a.plantsOnly) {
      const { server, browser } = await open();
      // Each plant on a page of its own: what one lays (a node the app does not own, a style) stays until the page goes.
      const fresh = async (plant: string, url: string, f: Frame | undefined, lay: (page: Page, f: Frame) => Promise<PlantResult>): Promise<PlantResult> => {
        if (f === undefined) return { plant, frame: "-", size: "-", shown: false, saw: ["no frame of the kind it needs"], mismatches: [] };
        const page = await openPage(browser, url);
        try {
          return await lay(page, f);
        } finally {
          await page.context().close();
        }
      };
      plants = [];
      if (t.version === 1) {
        const p = plantFrames(all);
        for (const s of [GRID[2]!, GRID[0]!]) {
          plants.push(await fresh("clipped control", server.url, p.clipped, (page, f) => plantClipped(page, f, s, live)));
          plants.push(await fresh("overlay over the hand", server.url, p.overlay, (page, f) => plantOverlay(page, f, s, live)));
          plants.push(await fresh("wall of words", server.url, p.clipped, (page, f) => plantWall(page, f, s, live)));
          for (const k of Object.keys(VEILS) as VeilKind[]) plants.push(await fresh(VEILS[k], server.url, p.overlay, (page, f) => plantVeil(page, f, s, k)));
          plants.push(await fresh(PLAY_VEIL, server.url, p.clipped, (page, f) => plantVeil(page, f, s, "veil", PLAY_VEIL)));
          for (const place of Object.keys(FAINT_PLANTS) as FaintPlace[]) plants.push(await fresh("faint words", server.url, p.clipped, (page, f) => plantFaint(page, f, s, 1, place)));
        }
      } else {
        const full = GRID[2]!;
        const read = new Map<string, v2.PageRead>();
        for (const j of jobs) {
          const file = `${t.dir}${fileOf(j.key, full)}`;
          if (existsSync(file)) read.set(j.f.id, JSON.parse(readFileSync(file, "utf8")) as v2.PageRead);
        }
        const own = plantFramesV2(read, frames);
        const places = plantPlaces(t.id, REFERENCE, { play: own.play !== undefined, choice: own.choice !== undefined });
        const needed = V2_PLANTS.some((p) => places[p.need].on === "reference");
        reference = needed ? await openReference(browser, REFERENCE) : null;
        for (const s of [GRID[2]!, GRID[0]!])
          for (const p of V2_PLANTS) {
            const place = places[p.need];
            if (place.on === "own") plants.push({ ...(await fresh(p.name, server.url, own[p.need], (page, f) => p.lay(page, f, s))), on: t.id });
            else if (place.on === "none") plants.push({ plant: p.name, frame: "-", size: sizeName(s), shown: false, saw: [place.why], mismatches: [], on: t.id });
            else {
              const r = reference!;
              const f = r.frames[p.need];
              const got = f === undefined ? { plant: p.name, frame: "-", size: sizeName(s), shown: false, saw: [`${place.why}, and no frame of the fixture ${REFERENCE} is either`], mismatches: [] } : await fresh(p.name, r.url, f, (page, x) => p.lay(page, x, s));
              plants.push({ ...got, on: REFERENCE, carried: place.why });
            }
          }
      }
    }
    ms = performance.now() - t1;
  } finally {
    (reference as { close(): void } | null)?.close();
    const o = opened as { readonly server: { close(): void }; readonly browser: Browser } | null;
    if (o !== null) {
      await o.browser.close();
      o.server.close();
    }
  }

  // The index: which file holds which frame at which size.
  const entry = (j: Job) => ({ id: j.f.id, tags: j.f.tags, hash: j.hash, files: Object.fromEntries(sizes.filter((s) => existsSync(`${t.dir}${fileOf(j.key, s)}`)).map((s) => [sizeName(s), fileOf(j.key, s)])) });
  const index: IndexFile = {
    game: t.id,
    ...(a.variant === undefined ? {} : { variant: a.variant }),
    version: t.version === 1 ? FACTS_VERSION : v2.FACTS_VERSION,
    build,
    walker,
    sizes: sizes.map(sizeName),
    filtered: filteredPass,
    frames: jobs.map(entry),
    ...(t.version === 2 && !filteredPass ? { names: namesJobs.map(entry) } : {}),
    ...(phone === null ? {} : { phone: phone.index }),
    ...(explain === null ? {} : { explain: explain.index }),
  };
  if (!a.plantsOnly) writeFileSync(`${t.dir}index.json`, `${JSON.stringify(index, null, 1)}\n`);
  // A whole pass of the game's own facts files what made them (made.ts): a gate makes again facts other code made.
  if (!a.plantsOnly && !filteredPass && a.variant === undefined && !a.contract && a.out === undefined) stampMade(YARD, t.id, "facts", build);
  const missingFiles = (a.plantsOnly ? 0 : [...index.frames, ...(index.names ?? [])].reduce((n, f) => n + sizes.length - Object.keys(f.files).length, 0)) + (index.phone?.frames ?? []).reduce((n, f) => n + PHONE_NAMES.length - Object.keys(f.files).length, 0);
  plants = [...plants, ...(phone?.plants ?? [])];
  const plantMismatches = plants.flatMap((p) => p.mismatches);
  const report = { game: t.id, version: index.version, build, walker, frames: frames.length, names: namesJobs.length, sizes: sizes.map(sizeName), computed: todo.length + namesRead, written, cached: jobs.length - todo.length, missingFiles, failed, compared, mismatches: found, plants, ...(phone === null ? {} : { phone: { form: phone.index.form, frames: phone.index.frames.length, sizes: phone.index.sizes, read: phone.read, cached: phone.cached, tips: phone.index.tips.reduce((n, t) => n + t.tries.length, 0), turns: phone.index.turns.length, ms: phone.ms } }), ...(explain === null ? {} : { explain: { frames: explain.index.frames.length, walked: explain.index.ways.map((w) => `${w.way} ${w.frames.length} frames ${w.spots.length} spots${w.blind === null ? "" : ` (${w.blind})`}`), cached: explain.cached, notLaid: explain.notLaid, ms: explain.ms, phases: explain.phases } }), ms: { total: Math.round(performance.now() - t0), pages: Math.round(ms), ...Object.fromEntries(Object.entries(phases).map(([k, v]) => [k, Math.round(v)])) } };
  writeFileSync(`${t.dir}report.json`, `${JSON.stringify(report, null, 1)}\n`);

  for (const m of [...found, ...plantMismatches].slice(0, 20)) {
    console.log(`MISMATCH ${m.check} ${m.frame} @${m.size}`);
    for (const p of m.onlyFacts.slice(0, 3)) console.log(`  facts only: ${p.slice(0, 200)}`);
    for (const p of m.onlyLive.slice(0, 3)) console.log(`  live only:  ${p.slice(0, 200)}`);
  }
  for (const f of failed.slice(0, 10)) console.log(`FAIL ${f}`);
  // The explanation pass advises: what fails in it is said here and counts in no verdict of this step.
  for (const f of explain?.failed ?? []) console.log(`advice: explain: ${f}`);
  for (const n of explain?.notLaid ?? []) console.log(`advice: explain: plant not laid: ${n}`);
  for (const p of explain?.plants ?? []) console.log(`advice: explain: plant ${p.plant} ${p.shown ? "shown" : "NOT SHOWN"} (${p.frame} @${p.size}): ${p.saw.join("; ")}`);
  for (const p of plants) console.log(`plant ${p.plant} ${p.shown ? "shown" : "NOT SHOWN"} (${p.frame} @${p.size}${p.carried === undefined ? "" : ` on the fixture ${p.on}`}): ${p.saw.join("; ")}`);
  // Per game, which plants its own frames proved and which the fixture carried, and why (a plant is never skipped).
  const carried = [...new Set(plants.filter((p) => p.carried !== undefined).map((p) => `${p.plant} (${p.carried})`))];
  if (t.version === 2 && plants.length > 0) console.log(`facts: plants on ${t.id}'s own frames: ${plants.filter((p) => p.carried === undefined && p.shown).length} of ${plants.filter((p) => p.carried === undefined).length} shown; carried by the fixture ${REFERENCE}: ${plants.filter((p) => p.carried !== undefined && p.shown).length} of ${plants.filter((p) => p.carried !== undefined).length} shown${carried.length === 0 ? "" : `: ${carried.join("; ")}`}`);
  const checks = Object.values(compared).reduce((x, y) => x + y, 0);
  const noFrames = frames.length === 0 ? [`${t.id} gives no frame to read`] : [];
  for (const n of noFrames) console.log(`FAIL ${n}`);
  const ok = noFrames.length === 0 && found.length === 0 && plantMismatches.length === 0 && failed.length === 0 && missingFiles === 0 && plants.every((p) => p.shown);
  console.log(
    `facts: ${t.id} (walker version ${index.version}): ${frames.length} frames at ${sizes.length} sizes; ${todo.length} read (${written} files), ${jobs.length - todo.length} cached; ${index.names === undefined ? "" : `${index.names.length} frames with Names on (${namesRead} read); `}${phone === null ? "" : phone.index.form !== "phone" ? `${phone.index.form === null ? "no form drawn on a phone (the ask for a larger window alone)" : `drawn in the ${phone.index.form} form on a phone`}, so no phone page read; ` : `phone: ${phone.index.frames.length} frames at ${phone.index.sizes.length} sizes, ${phone.read} pages read, ${phone.index.tips.reduce((n, t) => n + t.tries.length, 0)} anchors opened by a finger, ${phone.index.turns.length} turns (${(phone.ms / 1000).toFixed(1)} s); `}${explain === null ? "" : `explain: ${explain.index.frames.length} frames read for marks${(explain.index.words ?? []).length === 0 ? "" : `, their words again at ${explain.index.words!.map((w) => `${w.size}${w.form === "phone" ? " (phone)" : ""}`).join(", ")}`}, ${explain.index.ways.map((w) => `${w.way} ${w.spots.length} spots on ${w.frames.length} frames${w.blind === null ? "" : ` (blind: ${w.blind})`}`).join(", ")} (${(explain.ms / 1000).toFixed(1)} s${explain.cached ? ", cached" : `: ${Object.entries(explain.phases).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}`).join(", ")}`}); `}${live ? `${checks} pages held to the live checks, ${found.length} mismatches` : "no live checks (the walker's verdicts are the judge)"}; ${plants.filter((p) => p.shown).length} of ${plants.length} plants shown; ${(ms / 1000).toFixed(1)} s. ${ok ? "ok" : "FAILED"}. ${t.dir}`,
  );
  return ok;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit((await run(process.argv.slice(2))) ? 0 : 1);
