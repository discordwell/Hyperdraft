// Draws the wiki's pictures: each fight's place with nobody in it, from its set (../spots/) as the fight has it; each foe
// cut out close, from his final where he has one and else from the figure the stage builds; and its front page's, the
// story's first picture at that page's size. The run's map stands the foes at its stops too, with Scuff and Wheels cut out
// the same way (../../stop-figure.tsx).
//
//   node games/only-skating/client/skin/render/wiki.ts <all | places | foes | signs | people | front | new | key,key,...> [--draft]      from yard/
//
// It writes art-runs/yard-only-skating/final/vigil/wiki/place.<fight>.webp, and place.<fight>.small.webp for a list, and
// foe.<foe>.webp, person.<who>.webp; with a foe his sign, sign.<foe>.webp: his head (../../heads.ts), for where he stands
// small beside a number; and a sheet of each to look at in /tmp/wiki-pictures/. A set that is changed is drawn again by
// its fight's key (`a1-bells`), a foe by his (`critic`). `signs` cuts everybody's sign anew from the pictures there are;
// `new` is every one with no picture yet; --draft writes the sheets alone.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { game } from "../../../content/index.ts";
import { looksLike } from "../../../content/keys.ts";
import { HEADS, type HeadBox } from "../../heads.ts";
import { ROOT, openStudio } from "./studio.ts";

/** The window a place is drawn in, and the share of the stage's height that is kept: under it there is only ground. */
const DESK = { w: 1600, h: 900 }, KEPT = 0.91;
/** A place across its page and in a list, and a foe's longer side; each as heavy as the owner's line takes in a moment. */
const PLACE = { w: 800, most: 52_000 }, SMALL = { w: 320, most: 9_000 }, FOE = { w: 480, most: 26_000 }, WHOLE = { w: 1100, most: 70_000 }, SIGN = { w: 132, most: 4_000 };
const FINAL = join(ROOT, "art-runs/yard-only-skating/final/vigil"), OUT = join(FINAL, "wiki"), SHEETS = "/tmp/wiki-pictures";

/** Whose figure a foe is, where he is another's by name (client/art.tsx `SAME_FIGURE`). */
const SAME: Readonly<Record<string, string>> = { velvet: "villain" };
/** One who stands there twice is cut out as the two of them. */
const PAIRS: Readonly<Record<string, string>> = { brother: "thing.brothers" };
const figureOf = (foe: string): string => SAME[foe] ?? (foe.includes("bailiff") ? "bailiff" : looksLike(foe));

const FIGHTS = Object.keys(game.content.cases).map((id) => id.replaceAll("_", "-"));
const FOES = [...new Set(Object.keys(game.content.enemies).map(figureOf))];
/** Who else stands on the run's map. */
const PEOPLE = ["player"];
const draft = process.argv.includes("--draft"), asked = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "new";
/** The front page's picture, and the final it is taken from. */
const FRONT = "front", FIRST_PICTURE = "panel.intro_city";
const nameOf = (key: string): string => (key === FRONT ? key : `${FIGHTS.includes(key) ? "place" : PEOPLE.includes(key) ? "person" : "foe"}.${key}`);
const every = [...FIGHTS, ...FOES, ...PEOPLE, FRONT];
const keys = asked === "all" ? every : asked === "places" ? FIGHTS : asked === "foes" || asked === "signs" ? FOES : asked === "people" ? PEOPLE : asked === "new" ? every.filter((k) => !existsSync(join(OUT, `${nameOf(k)}.webp`))) : asked.split(",").map((k) => (every.includes(k) ? k : figureOf(k)));
for (const k of keys) if (!every.includes(k)) throw new Error(`no such fight or foe: ${k}`);

/** A picture as a webp of at most `most` bytes, `w` on its longer side: all of it, what of it is not clear (`true`), or the square his head is in, or the top of it (`null`). */
async function webp(page: Page, picture: Buffer, type: string, { w, most }: { readonly w: number; readonly most: number }, close: boolean | HeadBox | null): Promise<Buffer> {
  const url = (await page.evaluate(
    async ([src, w, most, close]) => {
      const img = new Image();
      img.src = src as string;
      await img.decode();
      let [x, y, wide, high] = [0, 0, img.naturalWidth, img.naturalHeight];
      const canvas = document.createElement("canvas"), c = canvas.getContext("2d", { willReadFrequently: true })!;
      if (close === true) {
        [canvas.width, canvas.height] = [wide, high];
        c.drawImage(img, 0, 0);
        const px = c.getImageData(0, 0, wide, high).data;
        let [left, top, right, low] = [wide, high, 0, 0];
        for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) if (px[(j * wide + i) * 4 + 3]! > 24) { left = Math.min(left, i); right = Math.max(right, i); top = Math.min(top, j); low = Math.max(low, j); }
        [x, y, wide, high] = [left, top, right - left + 1, low - top + 1];
      }
      if (close === null) [x, wide, high] = [(wide - Math.min(wide, high)) / 2, Math.min(wide, high), Math.min(wide, high)];
      else if (typeof close === "object") [x, y, wide, high] = [close.x, close.y, close.side, close.side];
      const k = Math.min(1, (w as number) / Math.max(wide, high));
      [canvas.width, canvas.height] = [Math.round(wide * k), Math.round(high * k)];
      c.imageSmoothingQuality = "high";
      // By halves: a head brought down in one step is grain.
      let from: CanvasImageSource = img;
      while (wide > canvas.width * 2 && high > canvas.height * 2) {
        const half = document.createElement("canvas");
        [half.width, half.height] = [Math.ceil(wide / 2), Math.ceil(high / 2)];
        half.getContext("2d")!.drawImage(from, x, y, wide, high, 0, 0, half.width, half.height);
        [from, x, y, wide, high] = [half, 0, 0, half.width, half.height];
      }
      c.drawImage(from, x, y, wide, high, 0, 0, canvas.width, canvas.height);
      for (let q = 0.9; ; q -= 0.05) { const made = canvas.toDataURL("image/webp", q); if ((made.length * 3) / 4 < (most as number) || q < 0.35) return made; }
    },
    [`data:image/${type};base64,${picture.toString("base64")}`, w, most, close] as const,
  )) as string;
  return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
}

const cells: string[] = [];
function keep(name: string, file: Buffer): void {
  if (!draft) { mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, `${name}.webp`), file); }
  console.log(`${name}: ${(file.length / 1000).toFixed(1)} KB`);
  cells.push(`<div style="margin:6px;font:12px sans-serif;color:#b9c5d3"><img src="data:image/webp;base64,${file.toString("base64")}" style="display:block;max-width:400px;max-height:300px">${name}</div>`);
}

/** The shots of one of this folder's pages, one after another. */
async function shoot(html: string, on: string, each: (page: Page, cut: Page) => Promise<void>): Promise<void> {
  const studio = await openStudio(html, `${SHEETS}/.vite-cache-${on}`, `only-skating wiki pictures: ${on}`);
  try {
    const page = await studio.ctx.newPage(), cut = await studio.ctx.newPage();
    page.on("pageerror", (e) => console.error(String(e)));
    page.on("console", (m) => { if (m.type() === "error") console.error(m.text().slice(0, 600)); });
    await page.goto(studio.url);
    await page.waitForFunction(`window.${on} !== undefined`, undefined, { timeout: 120_000 });
    await each(page, cut);
    await cut.setViewportSize({ width: 1700, height: 200 });
    await cut.setContent(`<body style="margin:6px;background:#171b25;display:flex;flex-wrap:wrap;align-content:flex-start">${cells.splice(0).join("")}</body>`);
    await cut.screenshot({ path: join(SHEETS, `sheet-${on.replaceAll("_", "")}.png`), fullPage: true });
  } finally {
    await studio.close();
  }
}

mkdirSync(SHEETS, { recursive: true });
/** A foe cut out, and his sign off that. */
async function keepFoe(cut: Page, foe: string, file: Buffer): Promise<void> {
  if (asked !== "signs") keep(nameOf(foe), file);
  if (!PEOPLE.includes(foe)) keep(`sign.${foe}`, await webp(cut, file, "webp", SIGN, HEADS[foe] ?? null));
}
const places = keys.filter((k) => FIGHTS.includes(k)), foes = keys.filter((k) => !FIGHTS.includes(k));
if (places.length > 0)
  await shoot("spots.html", "__spots", async (page, cut) => {
    await page.setViewportSize({ width: DESK.w, height: DESK.h });
    for (const fight of places) {
      const { stage } = (await page.evaluate(`window.__spots.draw(${JSON.stringify({ fight, ...DESK, time: 2.5, plays: [], bare: true, chalk: "off", machine: null, old: false })})`)) as { stage: { x: number; y: number; w: number; h: number } };
      const png = await page.screenshot({ clip: { x: stage.x, y: stage.y, width: stage.w, height: Math.floor(stage.h * KEPT) }, timeout: 120_000 });
      keep(`place.${fight}`, await webp(cut, png, "png", PLACE, false));
      keep(`place.${fight}.small`, await webp(cut, png, "png", SMALL, false));
    }
  });
if (foes.length > 0)
  await shoot("index.html", "__look", async (page, cut) => {
    const shots = (await page.evaluate("window.__look.shots()")) as readonly { readonly id: string; readonly width: number; readonly height: number }[];
    for (const foe of foes) {
      if (foe === FRONT) { keep(FRONT, await webp(cut, readFileSync(join(FINAL, `${FIRST_PICTURE}.webp`)), "webp", WHOLE, false)); continue; }
      if (asked === "signs") {
        const his = join(OUT, `${nameOf(foe)}.webp`);
        if (existsSync(his)) await keepFoe(cut, foe, readFileSync(his)); else console.log(`${foe}: no picture to cut from`);
        continue;
      }
      const id = PAIRS[foe] ?? `char.${foe}.idle`, final = join(FINAL, `${id}.webp`), shot = shots.find((s) => s.id === id);
      if (existsSync(final)) { await keepFoe(cut, foe, await webp(cut, readFileSync(final), "webp", FOE, true)); continue; }
      if (shot === undefined) throw new Error(`nobody draws ${foe} (render/page.ts)`);
      await page.setViewportSize({ width: shot.width, height: shot.height });
      await page.evaluate(`window.__look.draw(${JSON.stringify(id)}, { mask: false })`);
      await keepFoe(cut, foe, await webp(cut, await page.screenshot({ omitBackground: true, timeout: 120_000 }), "png", FOE, true));
    }
  });
