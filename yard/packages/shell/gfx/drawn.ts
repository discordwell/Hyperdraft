// How large the page draws each of a built game's pictures, in the screen's own pixels, against how large its file is:
// what a row of the game's `sent` is read from (src/art/sent.ts; node/pictures.ts sends no picture larger than its row).
//
//   node gfx/drawn.ts [--game ID] [--window 1728x934@2] [--minutes 4] [--out FILE]
//
// It opens the build `node bin/build.ts --game ID` left in dist/<id>, at the window named (absent, the owner's), and
// plays from the title by the page's hooks for as long as it is told, pointing at a card or a thing now and then for the
// large one a hover or a held explanation shows. Every 150 ms it reads each picture drawn, in the page's markup, its
// backgrounds and its drawings, and each figure on the stage, and keeps the widest. It prints a line a kind, the kind
// being how the name begins (`card`, `char`), widest first; `--out` writes every picture's row as JSON.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { SHELL, gameArg } from "../../core/node/manifest.ts";
import type { ShellHooks } from "../src/page.ts";
import { launch } from "./browser.ts";
import { serve } from "./serve.ts";

/** A picture as drawn: its file's size in pixels (0: not read), the widest it was drawn, and the page and region that drew it. */
type Seen = { file: number; across: number; tall: number; where: string };
type Win = { readonly __yard: ShellHooks; readonly __drawn: Record<string, Seen> };

const { values: v } = parseArgs({
  strict: false,
  options: { game: { type: "string" }, window: { type: "string", default: "1728x934@2" }, minutes: { type: "string", default: "4" }, out: { type: "string" } },
});
const size = /^(\d+)x(\d+)(?:@([\d.]+))?$/.exec(String(v.window));
if (size === null) throw new Error("--window is WIDTHxHEIGHT@SCALE, as 1728x934@2");
const [width, height, scale] = [Number(size[1]), Number(size[2]), Number(size[3] ?? 1)];
const phone = height < 600;

/** Runs in the page before its own scripts: reads what is drawn, for as long as the page is open. */
function watch(): void {
  const seen: Record<string, Seen> = ((window as unknown as { __drawn: Record<string, Seen> }).__drawn = {});
  /** A build's `card.x-Ab12Cd34.webp` is the art run's `card.x`. */
  const nameOf = (url: string) => decodeURIComponent(url.split(/[?#]/)[0]!.split("/").at(-1)!).replace(/(-[\w-]{8})?\.(webp|png)$/, "");
  const note = (url: string, file: number, across: number, tall: number, el: Element) => {
    if (url === "" || /^(data|blob):/.test(url)) return;
    const s = (seen[nameOf(url)] ??= { file: 0, across: 0, tall: 0, where: "" });
    s.file = Math.max(s.file, file);
    const wide = Math.round(across * devicePixelRatio);
    if (wide <= s.across) return;
    Object.assign(s, { across: wide, tall: Math.round(tall * devicePixelRatio), where: `${document.body.getAttribute("data-page-kind") ?? ""}/${el.closest("[data-region]")?.getAttribute("data-region") ?? ""}` });
  };
  const look = () => {
    for (const i of document.images) {
      const r = i.getBoundingClientRect();
      if (!i.complete || i.naturalWidth === 0 || r.width < 1 || r.height < 1) continue;
      const [fit, q] = [getComputedStyle(i).objectFit, i.naturalWidth / i.naturalHeight];
      const across = fit === "cover" ? Math.max(r.width, r.height * q) : fit === "contain" ? Math.min(r.width, r.height * q) : r.width;
      note(i.currentSrc, i.naturalWidth, across, across / q, i);
    }
    for (const el of document.querySelectorAll<HTMLElement>("[style*='url(']")) {
      const url = /url\(["']?([^"')]+)/.exec(el.style.backgroundImage)?.[1];
      const r = el.getBoundingClientRect();
      if (url !== undefined) note(url, 0, r.width, r.height, el);
    }
    for (const el of document.querySelectorAll<SVGImageElement>("svg image")) {
      const r = el.getBoundingClientRect();
      note(el.href.baseVal, 0, r.width, r.height, el);
    }
    const stage = (window as unknown as Partial<Win>).__yard?.stage?.() ?? null;
    for (const f of stage?.figures ?? []) {
      if (f.box === null) continue;
      const k = `stage.${f.id}.${f.pose}`;
      const s = (seen[k] ??= { file: 0, across: 0, tall: 0, where: "stage" });
      s.across = Math.max(s.across, Math.round(f.box.w * devicePixelRatio));
      s.tall = Math.max(s.tall, Math.round(f.box.h * devicePixelRatio));
    }
  };
  setInterval(look, 150);
}

const id = gameArg(process.argv.slice(2));
const host = await serve(9400 + Math.floor(Math.random() * 250), join(SHELL, "dist", id));
const browser = await launch();
try {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone })).newPage();
  await page.addInitScript(watch);
  await page.goto(`${host.url}index.html?hooks=1&motion=off`);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());

  /** Presses the first control on the page the selectors name; false where there is none. */
  const press = async (...selectors: string[]): Promise<boolean> => {
    const pressed = await page.evaluate((all) => {
      const el = all.map((s) => document.querySelector<HTMLElement>(s)).find((x) => x !== null);
      el?.click();
      return el !== undefined;
    }, selectors);
    await page.waitForTimeout(400);
    return pressed;
  };
  const kindNow = () => page.evaluate(() => `${document.body.getAttribute("data-page-kind") ?? ""}${document.querySelector("[data-region=intro]") === null ? "" : "+intro"}`);
  const kinds = new Set<string>();
  let acts = 0;
  for (const end = Date.now() + Number(v.minutes) * 60_000; Date.now() < end; ) {
    const kind = await kindNow();
    kinds.add(kind);
    if (kind.endsWith("+intro")) {
      await page.waitForTimeout(900);
      if (!(await press("[data-region=intro] [data-move-on]", "[data-region=intro] button"))) await page.keyboard.press("Enter");
      continue;
    }
    if (kind === "title" || kind === "newRun" || kind === "ending") {
      if (!(await press("[data-control=new-regular]", "[data-control=new-run]", "[data-control=start]", "[data-control=again]", "[data-control=to-title]", "[data-move-on]"))) await page.waitForTimeout(300);
      continue;
    }
    if (!phone && acts % 8 === 3) {
      const at = await page.evaluate(() => {
        const all = [...document.querySelectorAll("[data-card], [data-tip], [data-thing]")].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 20);
        const r = all[Math.floor(Math.random() * all.length)];
        return r === undefined ? null : { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (at !== null) {
        await page.mouse.move(at.x, at.y);
        await page.waitForTimeout(500);
      }
    }
    const key = await page.evaluate(() => {
      const ahead = (window as unknown as Win).__yard.ahead();
      const some = (xs: typeof ahead) => xs[Math.floor(Math.random() * xs.length)]?.key ?? null;
      // A play as often as a step that moves the run on, so that a fight is seen and the run still goes deep.
      return Math.random() < 0.5 ? (some(ahead.filter((a) => !a.commits)) ?? some(ahead)) : (some(ahead.filter((a) => a.commits)) ?? some(ahead));
    });
    if (key === null) await press("[data-move-on]:not([disabled])");
    else await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
    acts++;
  }

  const seen = await page.evaluate(() => (window as unknown as Win).__drawn);
  if (v.out !== undefined) writeFileSync(String(v.out), `${JSON.stringify(seen, null, 1)}\n`);
  console.log(`${id} at ${width}x${height}@${scale}: ${acts} steps, pages ${[...kinds].join(" ")}`);
  const rows = Object.entries(seen).sort(([, a], [, b]) => b.across - a.across);
  for (const kind of [...new Set(rows.map(([name]) => name.split(".")[0]!))].sort()) {
    const all = rows.filter(([name]) => name.split(".")[0] === kind);
    const widest = all.slice(0, 4);
    console.log(`${kind.padEnd(8)} ${String(all.length).padStart(4)}  ${widest.map(([n, s]) => `${n} ${s.across}x${s.tall}${s.file === 0 ? "" : ` of ${s.file}`} (${s.where})`).join(", ")}`);
  }
} finally {
  await browser.close();
  host.close();
}
