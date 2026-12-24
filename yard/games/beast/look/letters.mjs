// Every word and number a page shows, by the size it is read at: its letters' size after any scale, smallest first.
// From yard/, against a page that is being served:
//   node games/beast/look/letters.mjs <page address> [<width>x<height>] [<under, px>] [<a saved state's file> ...]
// With no state it reads the title. Nothing one has to read stands under 16 px at 1728 wide (asked for so, 2026-12-23).

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

/** Run in the page: a line for each text it shows, with where it stands and how many there are alike. */
export function letters() {
  const seen = new Map();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
    const text = n.data.replace(/\s+/g, " ").trim();
    const el = n.parentElement;
    if (text === "" || el === null || el.closest("script, style, noscript, [data-region=live]") !== null) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== "visible" || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (r.width <= 1.5 || style.clipPath !== "none" || (style.position === "absolute" && el.offsetWidth <= 1)) continue;
    // What it is scaled by on its way to the window: a drawing's own matrix, or every box's round it.
    let scale = 1;
    const m = el instanceof SVGElement ? el.getScreenCTM() : null;
    if (m !== null) scale = Math.hypot(m.c, m.d);
    else for (let up = el; up !== null; up = up.parentElement) {
      const { transform, scale: by, zoom } = getComputedStyle(up);
      const t = transform === "none" ? null : new DOMMatrix(transform);
      scale *= (t === null ? 1 : Math.hypot(t.c, t.d)) * (by === "none" ? 1 : Number(by.split(" ").at(-1))) * (Number(zoom) || 1);
    }
    const px = Math.round(parseFloat(style.fontSize) * scale * 10) / 10;
    const at = el.closest("[data-words], [data-region], [data-control], [data-value-of], [data-zone], [data-plate-of]");
    const where = at === null ? "" : [...at.attributes].filter((a) => /^data-(words|region|control|value-of|zone|plate-of)$/.test(a.name)).map((a) => `${a.name.slice(5)}=${a.value}`).join(" ");
    const line = seen.get(`${px}|${where}|${text}`) ?? { px, where, text: text.slice(0, 70), n: 0, x: Math.round(r.left), y: Math.round(r.top) };
    seen.set(`${px}|${where}|${text}`, { ...line, n: line.n + 1 });
  }
  return [...seen.values()].sort((a, b) => a.px - b.px);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [address, size = "1728x934", under = "16", ...states] = process.argv.slice(2);
  const [width, height] = size.split("x").map(Number);
  const { chromium } = createRequire(new URL("../../../packages/shell/package.json", import.meta.url))("@playwright/test");
  const browser = await chromium.launch(process.env.BROWSER === undefined ? {} : { executablePath: process.env.BROWSER });
  const page = await browser.newPage({ viewport: { width, height } });
  for (const state of states.length === 0 ? [null] : states) {
    await page.goto(`${address}?hooks=1`);
    await page.waitForFunction(() => window.__yard !== undefined);
    if (state !== null) await page.evaluate((s) => window.__yard.loadSave(s), JSON.parse(readFileSync(state, "utf8")));
    await page.evaluate(() => window.__yard.settled());
    const lines = (await page.evaluate(letters)).filter((x) => x.px < Number(under));
    console.log(`${state ?? "the title"}: ${lines.length} under ${under} px at ${size}`);
    for (const x of lines) console.log(`${String(x.px).padStart(6)}  ${x.text}${x.n > 1 ? ` (${x.n})` : ""}  [${x.where}]`);
  }
  await browser.close();
}
