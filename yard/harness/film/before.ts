// `pnpm yard film before NAME [URL]`: the title and each picture of the opening as they stand before the game's script is
// here, beside the same with it, and which words are missing there.
//
// The build draws both ahead (packages/shell/src/app/early.ts), and on a slow line somebody new reads the whole opening so.
// What comes "a moment later" by a counter in the script never comes there: every speech of Last Train's opening was missing,
// and nothing had looked at that page with the script held back (2026-12-27). What waits there has to wait by CSS.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeSubdir } from "../../loops/cache.ts";
import { needClient } from "../../loops/steps.ts";
import { UP_MS } from "../../loops/touch-state.ts";
import type { Page } from "../../loops/whole.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { serveGame } from "../cmd/play.ts";

const YARD = fileURLToPath(new URL("../../", import.meta.url));
const SIZE = { width: 1500, height: 811 };
/** Every script of the game but the story's own, which the title fetches by itself. */
const SCRIPTS = /^(?!.*\/story-[^/]*\.js).*\.js(\?|$)/;
/** A page rests once it has said nothing new for so long; and the longest it is waited for. */
const SILENT_MS = 4_000;
const RESTS_MS = 60_000;
const LOOK_MS = 200;

/** The page on the glass: not one that fades over it, nor one made ready out of sight. */
const SEEN = ":not([inert], [inert] *)";
const DIFFICULTY = `:is([data-control="new-regular"], [data-control="start"])${SEEN}`;
const ON = `[data-control="intro-continue"]${SEEN}`;

type Stand = { readonly picture: Buffer; readonly words: readonly string[] };

/**
 * Every word one can see, in the order of the page: the opening's own while it stands, for the run's first page may lie under
 * it already. What stands before the script hangs beside the body, not in it.
 */
const words = (page: Page): Promise<readonly string[]> =>
  page.evaluate(() => {
    const told = [...document.querySelectorAll('[data-region="intro"]')].findLast((x) => x.closest("[inert]") === null);
    const all: string[] = [], text = document.createTreeWalker(told ?? document.documentElement, NodeFilter.SHOW_TEXT);
    for (let n = text.nextNode(); n !== null; n = text.nextNode()) {
      const el = n.parentElement!;
      if (el.closest("head, script, style, noscript, [inert]") === null && el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) all.push(...n.nodeValue!.split(/\s+/).filter((w) => w !== ""));
    }
    return all;
  });

/** Waits until all is said on it and nothing on it is on its way, and has a picture of it. */
async function rests(page: Page): Promise<Stand> {
  const until = performance.now() + RESTS_MS;
  let was = (await words(page)).join(" ");
  for (let since = performance.now(); performance.now() - since < SILENT_MS && performance.now() < until; await page.waitForTimeout(LOOK_MS)) {
    const is = (await words(page)).join(" "), moves = await page.evaluate(() => document.getAnimations().some((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity));
    if (is !== was || moves) since = performance.now();
    was = is;
  }
  return { picture: await page.screenshot(), words: await words(page) };
}

/** A button under the mouse is drawn lit, and says what it does. */
const away = (page: Page): Promise<void> => page.mouse.move(1, SIZE.height - 1);

/** The title and each picture of the opening as somebody new sees them, with the game's scripts or before them. */
async function opening(page: Page, url: string, held: boolean): Promise<readonly Stand[]> {
  page.setDefaultTimeout(UP_MS);
  // A hosted page sends its runs to the site: this one is nobody's. What is held is let go as the page closes.
  await page.route("**/*", (r) => (r.request().method() !== "GET" ? r.abort() : held && SCRIPTS.test(r.request().url()) ? undefined : r.continue()));
  await page.goto(url, { waitUntil: "commit" });
  const stands = held ? "[data-early]" : '[data-region="app"]:not([data-early] *)';
  await page.locator(stands).first().waitFor({ state: "attached" });
  const all = [await rests(page)], told = page.locator(`[data-intro-screen]${SEEN}`);
  const on = async (at: string): Promise<void> => (await page.locator(at).last().click(), await away(page));
  if ((await page.locator(DIFFICULTY).count()) === 0) await on(`[data-control="new-run"]${SEEN}`);
  // A build may have drawn the title alone ahead: then the press waits.
  if (held && !(await page.evaluate(() => (globalThis as { yardEarly?: { story?: unknown } }).yardEarly?.story !== undefined))) return all;
  await on(DIFFICULTY);
  // A game without an opening goes into its run from there.
  const of = await Promise.race([told.first().waitFor().then(() => page.locator("[data-intro-screens]").last().getAttribute("data-intro-screens")), page.locator('body[data-page-kind]:not([data-page-kind="title"], [data-page-kind="newRun"], [data-page-over="intro"])').waitFor().then(() => null)]);
  for (let n = 1; n <= Number(of ?? 0); n++) {
    await page.locator(`[data-intro-screen="${n}"]${SEEN}`).last().waitFor();
    // The title may lie over it for a while yet: then its button takes no press.
    await page.locator(ON).last().click({ trial: true });
    await away(page);
    all.push(await rests(page));
    if (n < Number(of)) await on(ON);
  }
  return all;
}

/** What of these words the others lack, those that follow each other joined. */
export function lacks(here: readonly string[], there: readonly string[]): readonly string[] {
  const left = new Map<string, number>();
  for (const w of there) left.set(w, (left.get(w) ?? 0) + 1);
  const runs: string[][] = [[]];
  for (const w of here) {
    const n = left.get(w) ?? 0;
    if (n > 0) left.set(w, n - 1), runs.push([]);
    else runs.at(-1)!.push(w);
  }
  return runs.filter((r) => r.length > 0).map((r) => r.join(" "));
}

/** Lays both sheets side by side into `film/before/`, and says page by page what is missing before the script. */
export async function filmBefore(game: string, at?: string): Promise<number> {
  const m = readManifest(game), out = join(YARD, beforeSubdir(m.id));
  if (needClient(m, "film before").kind !== "shell") return console.error(`${m.id} draws its pages without the shell, and has none before its script.`), 2;
  const url = new URL("index.html", at ?? (await serveGame(m)).url).href, browser = await launch();
  try {
    // Two browsers' worth of storage: to both of them he is somebody new.
    const page = async (): Promise<Page> => (await browser.newContext({ viewport: SIZE })).newPage();
    const [before, whole] = await Promise.all([opening(await page(), url, true), opening(await page(), url, false)]);
    const name = (i: number): string => (i === 0 ? "the title" : `picture ${i}`);
    let missing = whole.length - before.length;
    for (const [i, b] of before.entries()) {
      const less = lacks(whole[i]!.words, b.words), more = lacks(b.words, whole[i]!.words), quoted = (all: readonly string[]): string => all.map((x) => `"${x}"`).join(", ");
      missing += less.length;
      console.log(`${name(i)}: ${less.length === 0 ? "every word is there before the script" : `MISSING before the script: ${quoted(less)}`}${more.length === 0 ? "" : `; only before it: ${quoted(more)}`}`);
    }
    if (whole.length === 1) console.log("It has no opening.");
    else if (before.length === 1) console.log("The opening is NOT THERE before the script: somebody new presses and waits. The build says why (\"opening story waits for the script, for ...\").");
    const img = (s: Stand | undefined): string => (s === undefined ? "<i>nothing</i>" : `<img src="data:image/png;base64,${s.picture.toString("base64")}">`);
    const sheet = await browser.newPage({ viewport: { width: 1500, height: 400 } });
    await sheet.setContent(`<style>body{margin:0;background:#111;color:#fff;font:16px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:4px 8px}img{width:100%;display:block}</style>${whole.map((w, i) => `<b>${name(i)}, before the script</b><b>${name(i)}, with it</b>${img(before[i])}${img(w)}`).join("")}`);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "sheet.jpg"), await sheet.screenshot({ fullPage: true, type: "jpeg", quality: 85 }));
    console.log(`Side by side: ${join(out, "sheet.jpg")}`);
    return missing === 0 ? 0 : 1;
  } finally {
    await browser.close();
  }
}
