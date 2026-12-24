// `pnpm yard hand --game <id>`: what the game's hand of cards and its lists of cards do under a player's pointer
// (packages/shell/gfx/card-manners.ts says what is asked of them). It lays hands of 5, 8, 10 and 12 real cards, goes along
// them, draws three while the pointer rests, opens every list the game has and points at its cards; in a window 1728 by
// 934, in one of 1440 by 900 and with a finger on a phone's 844 by 390. Then it says in about ten lines what is covered,
// cut, too small or jumps, the worst place of each, and where one sheet of pictures lies. It holds nothing back.
//
//   pnpm yard hand --game ID [--at URL] [--cards 5,8,10,12] [--window 1728x934]... [--out FILE]
//
// --at URL     a page served somewhere, in place of the build in packages/shell/dist (made first where it is older than the checkout)
// --cards      how many cards the hands are laid of
// --window     only these windows; with a `t` behind it a finger's (844x390t)
// --out FILE   what was found as JSON, each thing by itself
//
// Exits 0 whatever it found, 2 where it was asked wrongly, 75 where the machine gave no browser.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { type Manifest, ManifestError, readManifest } from "../../packages/core/node/manifest.ts";
import { withBrowser } from "../../packages/lock/src/index.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { type Manner, type MannersRead, type Picture, mannerLines, mannersOf } from "../../packages/shell/gfx/card-manners.ts";
import { serve } from "../../packages/shell/gfx/serve.ts";
import { drawsSlowly, no3d } from "../../loops/no-3d.ts";
import { nowBuilt } from "../../loops/now-built.ts";
import { openUp } from "../../loops/page-up.ts";
import { MACHINE_EXIT, needClient } from "../../loops/steps.ts";
import { CACHE, UP_MS, framesOf } from "../../loops/touch-state.ts";
import type { Browser } from "../../loops/whole.ts";

export const about = "--game <id> [--at <url>]: lays hands of real cards and opens every list of cards, points along them, and says what is covered, cut, too small or jumps, with one sheet of pictures";

const WINDOWS = ["1728x934", "1440x900", "844x390t"] as const;
type Window = { readonly said: string; readonly width: number; readonly height: number; readonly touch: boolean };
const windowOf = (s: string): Window | null => {
  const m = /^(\d{3,4})x(\d{3,4})(t?)$/.exec(s);
  return m === null ? null : { said: `${m[1]}x${m[2]}`, width: Number(m[1]), height: Number(m[2]), touch: m[3] === "t" };
};

/** A processor that draws for the browser and says so: `drawsSlowly` goes by time alone, and on eight quick cores the time is a card's (20 ms, 2026-12-23). */
async function onProcessor(browser: Browser): Promise<boolean> {
  const page = await browser.newPage();
  try {
    const name = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl"), named = gl?.getExtension("WEBGL_debug_renderer_info");
      return gl === null || named == null ? "" : String(gl.getParameter(named.UNMASKED_RENDERER_WEBGL));
    });
    return /swiftshader|llvmpipe|software/i.test(name);
  } finally {
    await page.close();
  }
}

type Read = MannersRead & { readonly window: Window; readonly pictures: readonly Picture[]; readonly failed: string | null };

/** One window of its own: a page is opened in it, and its hand and lists are read. */
async function read(browser: Browser, m: Manifest, url: string, w: Window, counts: readonly number[], flat: boolean): Promise<Read> {
  const ctx = await browser.newContext({ viewport: { width: w.width, height: w.height }, ...(w.touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
  const pictures: Picture[] = [];
  try {
    const page = await ctx.newPage();
    if (flat) await page.addInitScript(no3d);
    await openUp(page, `${url.replace(/[^/]*$/, "")}index.html?hooks=1`, UP_MS);
    const frames = await framesOf(m.id, url, page);
    const got = await mannersOf(page, { counts, frames, touch: w.touch, pictures: (p) => void pictures.push(p) });
    return { ...got, window: w, pictures, failed: null };
  } catch (e) {
    return { hands: [], lists: [], found: [], unread: [], window: w, pictures, failed: (e instanceof Error ? e.message : String(e)).split("\n")[0]! };
  } finally {
    await ctx.close().catch(() => undefined);
  }
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** All the pictures on one sheet, each with what it shows and what is wrong there. */
async function sheet(browser: Browser, title: string, reads: readonly Read[], file: string): Promise<void> {
  const wide = 560;
  const figures = (r: Read): string =>
    r.pictures
      .map((p) => {
        const wrong = r.found.filter((f) => f.where === p.name || (p.name.endsWith(", one up") && f.where === p.name.slice(0, -8) && ["covered", "flat", "small"].includes(f.kind)));
        return `<figure><img src="data:image/png;base64,${p.png.toString("base64")}"><figcaption>${esc(p.name)}${wrong.map((f) => `<br><b>${f.kind}</b> ${esc(f.what)}`).join("")}</figcaption></figure>`;
      })
      .join("");
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:14px;background:#17181b;color:#e9e4d8;font:15px/1.3 system-ui,sans-serif}h2{font-size:18px;margin:14px 0 8px}.row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start}figure{margin:0;width:${wide}px}img{width:${wide}px;display:block}figcaption{padding-top:3px;color:#b9b3a5}b{color:#ff9b8a}</style><h2>${esc(title)}</h2>${reads.map((r) => `<h2>${r.window.said}${r.window.touch ? ", a finger" : ""}</h2><div class="row">${figures(r)}</div>`).join("")}`;
  const ctx = await browser.newContext({ viewport: { width: 4 * wide + 58, height: 900 } });
  try {
    const page = await ctx.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.screenshot({ path: file, fullPage: true, type: "jpeg", quality: 82 });
  } finally {
    await ctx.close();
  }
}

/** The same thing found in several windows is said once, in all of them. */
function together(reads: readonly Read[]): readonly (Manner & { readonly at?: string })[] {
  const by = new Map<string, { m: Manner; at: string[] }>();
  for (const r of reads)
    for (const m of r.found) {
      const key = `${m.kind}|${m.where}|${m.what.replace(/\d+(?:\.\d+)?/g, "#")}`, had = by.get(key);
      if (had === undefined) by.set(key, { m, at: [r.window.said] });
      else {
        if (!had.at.includes(r.window.said)) had.at.push(r.window.said);
        if (m.much > had.m.much) had.m = m;
      }
    }
  return [...by.values()].map(({ m, at }) => (reads.length === 1 ? m : { ...m, at: at.length === reads.length ? "every window" : at.join(" and ") }));
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, at: { type: "string" }, cards: { type: "string", default: "5,8,10,12" }, window: { type: "string", multiple: true }, out: { type: "string" } } });
  const windows = (v.window ?? WINDOWS).map(windowOf), counts = v.cards.split(",").map(Number);
  if (v.game === undefined || windows.includes(null) || counts.some((n) => !(n > 0))) {
    console.error("usage: pnpm yard hand --game <id> [--at <url>] [--cards 5,8,10,12] [--window 1728x934]... [--out <file>]");
    return 2;
  }
  let m: Manifest;
  try {
    m = readManifest(v.game);
  } catch (e) {
    if (!(e instanceof ManifestError)) throw e;
    console.error(`hand: ${e.message}`);
    return 2;
  }
  if (needClient(m, "hand").kind !== "shell") {
    console.log(`hand ${m.id}: its client is an app of its own, not drawn by the shell: nothing read`);
    return 0;
  }
  const dist = v.at === undefined ? await nowBuilt(m, "hand") : null;
  return withBrowser(`the hand of ${m.id}`, async (env) => {
    Object.assign(process.env, env);
    const server = dist === null ? null : await serve(0, dist), url = v.at ?? server!.url;
    try {
      let browser: Browser;
      try {
        browser = await launch();
      } catch (e) {
        console.error(`hand: no browser could be started: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
        return MACHINE_EXIT;
      }
      try {
        const t0 = performance.now(), flat = (await onProcessor(browser)) || (await drawsSlowly(browser));
        const [first, ...rest] = windows as readonly Window[];
        // Beside each other: a window waits for its page most of the time.
        const reads = await Promise.all([first!, ...rest].map((w) => read(browser, m, url, w, counts, flat)));
        const found = together(reads), hands = [...new Set(reads.flatMap((r) => r.hands))].sort((a, b) => a - b), lists = [...new Set(reads.flatMap((r) => r.lists))];
        const dir = join(CACHE, m.id, "hand"), file = join(dir, "sheet.jpg");
        mkdirSync(dir, { recursive: true });
        await sheet(browser, `The hand and the lists of ${m.id}`, reads, file);
        if (v.out !== undefined) {
          mkdirSync(dirname(resolve(v.out)), { recursive: true });
          writeFileSync(resolve(v.out), `${JSON.stringify(reads.map(({ pictures: _, ...r }) => r), null, 1)}\n`);
        }
        console.log(`hand ${m.id}: ${hands.length === 0 ? "no hand of its own cards could be laid" : `hands of ${hands.join(", ")} cards`}, and ${lists.length === 0 ? "no list of cards was found" : `${lists.length} lists (${lists.join(", ")})`}; ${windows.map((w) => w!.said).join(", ")}; in ${Math.round((performance.now() - t0) / 1000)} s`);
        for (const l of mannerLines(found)) console.log(`  ${l}`);
        if (found.length === 0 && reads.every((r) => r.failed === null)) console.log("  nothing is covered, cut, too small or jumps");
        for (const what of new Set(reads.flatMap((r) => r.unread))) console.log(`  not looked at: ${what}`);
        for (const r of reads) if (r.failed !== null) console.log(`  ${r.window.said} was not read to its end: ${r.failed}`);
        console.log(`  pictures: ${file}`);
        return 0;
      } finally {
        await browser.close();
      }
    } finally {
      server?.close();
    }
  });
}
