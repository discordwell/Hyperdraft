// What `yard picture` (harness/cmd/picture.ts) shows: the numbered page of pictures and the same page as one JPEG, the key
// picture small enough for git, a picture pasted into it at its place, and a set on one sheet. The browser draws all of them.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "../../packages/shell/gfx/browser.ts";

type Page = Awaited<ReturnType<Awaited<ReturnType<typeof launch>>["newPage"]>>;

/** `key.png` stands in git as it is, not in the large-file store: no wider and no heavier than this. */
const KEY = { width: 1600, bytes: 2_000_000 };

async function inBrowser<T>(scale: number, draw: (page: Page) => Promise<T>): Promise<T> {
  const browser = await launch();
  try {
    return await draw(await browser.newPage({ viewport: { width: 1728, height: 934 }, deviceScaleFactor: scale }));
  } finally {
    await browser.close();
  }
}

/** A PNG's own size, out of its head. */
export function sizeOf(png: string): { readonly w: number; readonly h: number } {
  const head = readFileSync(png);
  return { w: head.readUInt32BE(16), h: head.readUInt32BE(20) };
}

const inline = (file: string): string => `data:image/png;base64,${readFileSync(file).toString("base64")}`;

/** The pictures alone on a page, the first at its own size, each decoded or an error; and that size. */
async function lay(page: Page, files: readonly string[]): Promise<{ readonly width: number; readonly height: number }> {
  await page.setContent(`<style>*{margin:0}img{display:block}</style>${files.map((f) => `<img src="${inline(f)}">`).join("")}`);
  await page.evaluate("Promise.all([...document.images].map((i) => i.decode()))");
  return page.evaluate<{ width: number; height: number }>("({ width: document.images[0].naturalWidth, height: document.images[0].naturalHeight })");
}

/** `from` as the game's key picture: its own size, or as much smaller as `KEY` asks. */
export const writeKey = (from: string, to: string): Promise<void> =>
  inBrowser(1, async (page) => {
    const own = await lay(page, [from]);
    for (let width = Math.min(own.width, KEY.width); ; width = Math.round(width * 0.9)) {
      const height = Math.round((own.height * width) / own.width);
      await page.setViewportSize({ width, height });
      await page.addStyleTag({ content: `img{width:${width}px;height:${height}px}` });
      const png = await page.screenshot();
      if (png.length <= KEY.bytes) return writeFileSync(to, png);
    }
  });

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** `picture` in the key picture, whole in its box and standing on the box's foot. False where the browser cannot read it. */
export const paste = (key: string, picture: string, at: Box, to: string): Promise<boolean> =>
  inBrowser(1, async (page) => {
    await page.setContent(`<img src="${inline(picture)}">`);
    if (!(await page.evaluate<boolean>("document.images[0].decode().then(() => true, () => false)"))) return false;
    await page.setViewportSize(await lay(page, [key, picture]));
    await page.addStyleTag({ content: `img + img{position:absolute;left:${at.x}px;top:${at.y}px;width:${at.w}px;height:${at.h}px;object-fit:contain;object-position:50% 100%}` });
    await page.screenshot({ path: to });
    return true;
  });

const text = (s: string): string => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export type Sheet = {
  readonly title: string;
  /** His own passages, over the pictures. */
  readonly his: readonly string[];
  /** Each picture: its number, its path from the page, and what somebody who was told nothing says it is; null while it is new and nobody has. */
  readonly pictures: readonly { readonly n: number; readonly file: string; readonly said: string | null }[];
  /** The key picture, first among the others. */
  readonly key?: string;
  readonly asks: readonly string[];
};

const CSS = `
:root { color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { background: #1d1d1d; color: #ece8e1; font: 19px/1.4 Georgia, "Times New Roman", serif; padding: 22px 24px 26px; }
h1 { font-size: 21px; font-weight: 400; max-width: 78em; text-wrap: pretty; }
.seen { margin-top: 16px; max-width: 86em; font-size: 16px; color: #a9a59d; }
.seen b { margin-left: .5em; color: #ece8e1; }
main { margin-top: 16px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; max-width: max(1100px, calc((100vh - 190px) / var(--tall))); }
.row { display: flex; align-items: flex-start; gap: 16px; }
.of { position: relative; display: block; flex: var(--wide) 1 0; min-width: 0; aspect-ratio: var(--wide); }
.of img { display: block; width: 100%; }
.of b { position: absolute; left: 0; bottom: 0; min-width: 1.7em; padding: .1em .4em; background: #1d1d1d; color: #fff; font: 700 24px/1.3 Helvetica, Arial, sans-serif; text-align: center; }
.asks { list-style: none; padding: 0; margin-top: 18px; }
@media (max-width: 760px) { .row { flex-direction: column; } .of { flex: none; width: 100%; } body { padding: 16px; } }
`;

type Cell = { readonly wide: number; readonly html: string };

/** Three to a row at most, and the shorter rows first: the key picture stands in the larger one. */
function rows(cells: readonly Cell[]): readonly (readonly Cell[])[] {
  const n = Math.ceil(cells.length / 3);
  const all: (readonly Cell[])[] = [];
  for (let i = 0, at = 0; i < n; i++) {
    const to = at + Math.floor((cells.length + i) / n);
    all.push(cells.slice(at, to));
    at = to;
  }
  return all;
}

/** The page, its pictures' paths from `folder`. A row's pictures are as high as each other, whatever their shapes. */
export function sheetPage(s: Sheet, folder: string): string {
  const cell = (file: string, number: string): Cell => {
    const { w, h } = sizeOf(join(folder, file));
    const wide = Number((w / h).toFixed(4));
    return { wide, html: `<a class="of" style="--wide: ${wide}" href="${file}"><img src="${file}" alt="">${number}</a>` };
  };
  const all = rows([...(s.key === undefined ? [] : [cell(s.key, "")]), ...s.pictures.map((p) => cell(p.file, `<b>${p.n}${p.said === null ? " new" : ""}</b>`))]);
  const seen = s.pictures.flatMap((p) => (p.said === null ? [] : [` <b>${p.n}</b> ${text(p.said)}`]));
  // How high the rows are together, for a width of 1: the window's height then gives the width at which all of them are seen.
  const tall = all.reduce((sum, row) => sum + 1 / row.reduce((n, c) => n + c.wide, 0), 0);
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${text(s.title)}</title>
<style>${CSS}</style>
<h1>${s.his.map((h) => `\u201c${text(h)}\u201d`).join(" ")}</h1>
<main style="--tall: ${tall.toFixed(4)}">
${all.map((row) => `<div class="row">\n${row.map((c) => c.html).join("\n")}\n</div>`).join("\n")}
</main>
${seen.length === 0 ? "" : `<p class="seen">Somebody who was told nothing says:${seen.join("")}</p>\n`}${s.asks.length === 0 ? "" : `<ul class="asks">${s.asks.map((a) => `<li>${text(a)}</li>`).join("")}</ul>\n`}</html>
`;
}

/** Writes the page and, beside it, the page as one picture: his window, twice as fine. */
export async function writeSheet(html: string, s: Sheet): Promise<string> {
  const jpg = html.replace(/\.html$/, ".jpg");
  writeFileSync(html, sheetPage(s, dirname(html)));
  await inBrowser(2, async (page) => {
    await page.goto(pathToFileURL(html).href);
    await page.evaluate("Promise.all([...document.images].map((i) => i.decode()))");
    await page.screenshot({ path: jpg, type: "jpeg", quality: 85, fullPage: true });
  });
  return jpg;
}

/**
 * A set on one sheet, as far as it is painted, each picture with its number in the table and twice at one height: first all
 * in black, then all in colour. What is cut out is its outline; a picture with a ground is brought down to its big shapes.
 */
export async function writeSet(jpg: string, pictures: readonly { readonly n: number; readonly file: string; readonly cut: boolean }[]): Promise<void> {
  const all = (black: boolean): string => `<main>${pictures.map(({ n, file, cut }) => `<a><img src="${pathToFileURL(file).href}"${black ? ` class="${cut ? "outline" : "shapes"}"` : ""}><b>${n}</b></a>`).join("")}</main>`;
  const css = "body{margin:0;padding:16px;background:#cfcbc4}main{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:26px}a{position:relative}img{display:block;height:250px}.outline{filter:brightness(0)}.shapes{filter:grayscale(1) blur(3px) contrast(9)}b{position:absolute;left:0;bottom:0;padding:1px 8px;background:#1d1d1d;color:#fff;font:700 20px Helvetica,Arial,sans-serif}";
  const page = jpg.replace(/\.jpg$/, ".html");
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>${css}</style>${all(true)}${all(false)}`);
  await inBrowser(1, async (at) => {
    await at.goto(pathToFileURL(page).href);
    await at.evaluate("Promise.all([...document.images].map((i) => i.decode()))");
    await at.screenshot({ path: jpg, type: "jpeg", quality: 88, fullPage: true });
  });
}
