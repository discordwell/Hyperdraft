// The widest each kind of picture is drawn, in the screen's own pixels: what scripts/pictures.ts holds a picture's size to
// (scripts/picture-sizes.ts). Walks the frames given (loops/frames.ts writes them) on a desk of 1728 by 934 at ratio 2 and
// on the largest phone held sideways at ratio 3, holds a card up in each fight, and walks the wiki's pages beside the build.
//
//   node packages/client/gfx/drawn.ts <frames.jsonl>... [--dir <build>] [--port 9782]

import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Page } from "@playwright/test";
import { chromium } from "@playwright/test";
import { readFrames } from "./frames.ts";
import { serve } from "./serve.ts";

const { values: opt, positionals } = parseArgs({ allowPositionals: true, options: { dir: { type: "string" }, port: { type: "string", default: "9782" }, wiki: { type: "boolean", default: false } } });
const dir = resolve(opt.dir ?? fileURLToPath(new URL("../dist", import.meta.url)));
const site = await serve(Number(opt.port), dir);

type Seen = { readonly file: string; readonly w: number; readonly natural: number };
/** Every painting the page shows now, by file, with the width its whole picture is drawn at in screen pixels. */
const shown = (page: Page): Promise<Seen[]> =>
  page.evaluate(() => {
    const out: { file: string; w: number; natural: number }[] = [];
    const file = (u: string) => /\/art\/[^/]+\/((?:standin\/)?[^/?"]+\.(?:webp|png|avif))/.exec(u)?.[1] ?? null;
    const dpr = devicePixelRatio;
    for (const i of document.images) {
      const f = file(i.currentSrc || i.src);
      const r = i.getBoundingClientRect();
      if (f === null || r.width < 2 || i.naturalWidth === 0) continue;
      const fit = getComputedStyle(i).objectFit;
      const ar = i.naturalWidth / i.naturalHeight;
      const w = fit === "cover" ? Math.max(r.width, r.height * ar) : fit === "contain" ? Math.min(r.width, r.height * ar) : fit === "fill" ? Math.max(r.width, r.height * ar) : i.naturalWidth;
      out.push({ file: f, w: w * dpr, natural: i.naturalWidth });
    }
    for (const e of document.querySelectorAll<HTMLElement>("[data-face],[data-face-from]")) {
      const s = getComputedStyle(e);
      const f = file(s.backgroundImage);
      const size = /^([\d.]+)(px|%)/.exec(s.backgroundSize);
      if (f === null || size === null) continue;
      const r = e.getBoundingClientRect();
      const px = size[2] === "%" ? (Number(size[1]) / 100) * r.width : Number(size[1]) * (r.width / Math.max(1, e.offsetWidth));
      out.push({ file: f, w: px * dpr, natural: 0 });
    }
    const stage = (globalThis as { __yardStage?: { probe(): { plate: { key: string; w: number } | null } } }).__yardStage?.probe();
    const c = document.querySelector<HTMLCanvasElement>("[data-region=backdrop] canvas:last-of-type");
    if (stage?.plate != null && c !== null) out.push({ file: `${stage.plate.key.replaceAll("/", ".")}.webp`, w: stage.plate.w * (c.width / Math.max(1, c.clientWidth)), natural: 0 });
    return out;
  });

const kind = (f: string): string => (f.startsWith("bg.") ? f.split(".").slice(0, 2).join(".") : f.split(".")[0]!);
const best = new Map<string, { w: number; file: string; where: string }>();
const per = new Map<string, { w: number; where: string }>();
const keep = (s: readonly Seen[], where: string): void => {
  for (const x of s) {
    if (x.w > (best.get(kind(x.file))?.w ?? 0)) best.set(kind(x.file), { w: x.w, file: x.file, where });
    if (x.w > (per.get(x.file)?.w ?? 0)) per.set(x.file, { w: x.w, where });
  }
};

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
const FORMS = [
  { name: "desk", viewport: { width: 1728, height: 934 }, deviceScaleFactor: 2 },
  { name: "phone", viewport: { width: 932, height: 430 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
];
const frames = positionals.length === 0 ? [] : readFrames(positionals.map((p) => resolve(p)));
await Promise.all(
  FORMS.map(async (form) => {
    const ctx = await browser.newContext(form);
    const page = await ctx.newPage();
    await page.goto(`${site.url}index.html?hooks=1&nowebgl=1`);
    await page.evaluate(() => (window as unknown as { __yard: { ready(): Promise<void> } }).__yard.ready());
    keep(await shown(page), `${form.name} title`);
    for (const f of frames) {
      try {
        await page.evaluate(async (g) => {
          const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } }).__yard;
          await y.loadSave(g.save);
          await y.place(g.tags);
          await y.settled();
        }, f as unknown as { save: unknown; tags: readonly string[] });
        const where = `${form.name} ${f.id} ${f.tags.find((t) => t.startsWith("screen:") || t.startsWith("case:")) ?? ""}`;
        keep(await shown(page), where);
        // A card, a relic, a person or a lead under the pointer may be drawn larger: each is looked at under it.
        for (const sel of ["[data-uid]", "[data-relic]", "[data-face]", "[data-card]", "[data-lead]"]) {
          const at = page.locator(sel).last();
          if ((await at.count()) === 0) continue;
          await at.hover({ timeout: 500, force: true }).catch(() => {});
          await page.waitForTimeout(250);
          keep(await shown(page), `${where}, ${sel} under the pointer`);
        }
      } catch (e) {
        console.error(`${form.name} ${f.id}: ${(e as Error).message.slice(0, 160)}`);
      }
    }
    // The places a run's frames do not stop at: the four opening pictures, the map, each district, the cutscenes.
    const save = frames.find((f) => f.tags.includes("screen:office"))?.save ?? null;
    if (save !== null)
      for (const tags of [["screen:prologue", "prologue:panel1"], ["screen:map"], ["screen:district", "district:flats"], ["screen:district", "district:downtown"], ["screen:close"], ["screen:file"], ["screen:calendar"], ["screen:cutscene", "cutscene:1-closing", "panel:0"], ["screen:cutscene", "cutscene:ending", "panel:0"]]) {
        await page.evaluate(async (g) => {
          const y = (window as unknown as { __yard: { loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } }).__yard;
          await y.loadSave(g.save);
          await y.place(g.tags);
          await y.settled();
        }, { save: save as unknown, tags }).catch((e: Error) => console.error(`${form.name} ${tags.join(" ")}: ${e.message.slice(0, 160)}`));
        await page.waitForTimeout(400);
        keep(await shown(page), `${form.name} ${tags.join(" ")}`);
      }
    await page.close();
    if (opt.wiki && existsSync(join(dir, "wiki/index.html"))) {
      const w = await ctx.newPage();
      const pages = ["", "cards", "relics", "enemies", "cases", "characters", "people"].flatMap((d) => (existsSync(join(dir, "wiki", d)) ? readdirSync(join(dir, "wiki", d)).filter((f) => f.endsWith(".html")).map((f) => join(d, f)) : []));
      const some = new Map<string, string[]>();
      for (const p of pages) (some.get(p.split("/").slice(0, -1).join("/")) ?? some.set(p.split("/").slice(0, -1).join("/"), []).get(p.split("/").slice(0, -1).join("/"))!).push(p);
      for (const list of some.values())
        for (const p of list.slice(0, 14)) {
          await w.goto(`${site.url}wiki/${p}`);
          await w.evaluate(() => { for (const i of document.images) i.loading = "eager"; for (const d of document.querySelectorAll("details")) d.open = true; });
          await w.waitForLoadState("networkidle").catch(() => {});
          keep(await shown(w), `${form.name} wiki/${p}`);
        }
    }
    await ctx.close();
  }),
);
await browser.close();
site.close();
console.log("kind          widest   file, where");
for (const [k, b] of [...best].sort((a, b) => (a[0] < b[0] ? -1 : 1))) console.log(`${k.padEnd(12)} ${String(Math.ceil(b.w)).padStart(6)}   ${b.file}, ${b.where}`);
if (process.env["PER_FILE"] !== undefined) for (const [f, b] of [...per].sort((a, b) => (a[0] < b[0] ? -1 : 1))) console.log(`  ${f.padEnd(44)} ${String(Math.ceil(b.w)).padStart(6)}  ${b.where}`);
