// The glyph sheet: every glyph of glyphs.mjs at 56 px and at the 18 px it is drawn at on a chip, each on the chip
// colour it is used on, with its dark offset. Writes ../glyph-sheet.html and ../glyph-sheet.png.
//
//   node art-runs/yard-noir/review/ui-v2/glyphs/tools/sheet.mjs

import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GLYPHS, HAT, PAL, SYMBOLS } from "./glyphs.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../../../..");
const require = createRequire(resolve(ROOT, "yard/packages/client/package.json"));
const { chromium } = require("@playwright/test");
const FONTS = "../../../../../yard/packages/client/dist/assets";

const ON = {
  harm: [PAL.RED, PAL.CREAM], status: [PAL.PAPER, PAL.RED], board: [PAL.PAPER, PAL.INK], case: [PAL.YELLOW, PAL.SLATE_DARK],
  you: [PAL.SLATE, PAL.CREAM], table: [PAL.SLATE_DARK, PAL.CREAM], symbol: [PAL.CREAM, PAL.INK],
};
const icon = (svg, px, color, off) =>
  `<svg width="${px}" height="${px}" viewBox="-1 -1 26 26" style="overflow:visible"><g style="color:${PAL.CHARCOAL}" transform="translate(${off} ${off})">${svg}</g><g style="color:${color}">${svg}</g></svg>`;

const all = [
  ...Object.entries(GLYPHS).map(([id, g]) => [id, g.group, g.svg, g.meaning]),
  ["hat", "board", HAT, "rule"],
  ...Object.entries(SYMBOLS).map(([id, svg]) => [id, "symbol", svg, "rule"]),
];
const cells = all
  .map(([id, group, svg, meaning]) => {
    const [bg, fg] = ON[group];
    return `<div class="cell"><div class="tile" style="background:${bg}">${icon(svg, 56, fg, 2.2)}</div><div class="tile small" style="background:${bg}">${icon(svg, 18, fg, 1.4)}</div><div class="name">${id}</div><div class="g">${group} · ${meaning}</div></div>`;
  })
  .join("");

const html = `<!doctype html><meta charset="utf-8"><title>Glyph sheet</title>
<style>
@font-face { font-family: "League Gothic"; src: url(${FONTS}/league-gothic-latin-400-normal-BQfHUhlb.woff2); }
@font-face { font-family: "Source Serif 4"; src: url(${FONTS}/source-serif-4-latin-400-normal-DJ5YJwmz.woff2); }
body { margin: 0; background: ${PAL.CHARCOAL}; color: ${PAL.CREAM}; font-family: "Source Serif 4", serif; padding: 16px; width: 1408px; }
h1 { font: 34px "League Gothic"; letter-spacing: .04em; margin: 0 0 12px; }
.grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 12px; }
.cell { background: ${PAL.SLATE_DARK}; border: 1px solid ${PAL.CREAM}55; border-radius: 6px; padding: 8px; display: grid; grid-template-columns: 80px 1fr; grid-template-rows: auto auto auto; gap: 4px 8px; align-items: center; }
.tile { width: 72px; height: 72px; border-radius: 8px; display: grid; place-items: center; grid-row: span 3; box-shadow: 3px 3px 0 ${PAL.CHARCOAL}; border: 2px solid ${PAL.CREAM}96; }
.tile.small { width: 30px; height: 30px; grid-row: auto; border-radius: 6px; }
.name { font: 20px "League Gothic"; letter-spacing: .04em; }
.g { font-size: 11px; opacity: .8; }
</style><h1>GLYPHS · ${all.length} · each at 56 px and 18 px, on the chip colour it is used on</h1><div class="grid">${cells}</div>`;

writeFileSync(resolve(HERE, "../glyph-sheet.html"), html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`file://${resolve(HERE, "../glyph-sheet.html")}`);
await page.waitForTimeout(400);
await page.screenshot({ path: resolve(HERE, "../glyph-sheet.png"), fullPage: true });
await browser.close();
