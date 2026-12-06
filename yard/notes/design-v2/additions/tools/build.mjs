// Writes the additions' mock pages and photographs each at 1440x900 and 1024x768.
// Run: node notes/design-v2/additions/tools/glyphs.ts && node notes/design-v2/additions/tools/build.mjs [id ...]
// The art is read in place from the finals (YARD_ART_OUT, else the main checkout's art-runs/yard-noir/final/B).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { SCREENS } from "./specs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "..");
const yard = resolve(out, "../../..");
const require = createRequire(join(yard, "packages/client/package.json"));
const { chromium } = require("@playwright/test");
const art = process.env.YARD_ART_OUT ?? resolve(yard, "../art-runs/yard-noir/final/B");
const manifest = JSON.parse(readFileSync(join(art, "manifest.json"), "utf8"));
const only = process.argv.slice(2);
const screens = only.length ? SCREENS.filter((s) => only.includes(s.id)) : SCREENS;

const page = (spec) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Combat screen v2, additions · ${spec.id}</title><link rel="stylesheet" href="tools/screen.css"></head><body>
<script>window.ART=${JSON.stringify(pathToFileURL(art).href + "/")};window.CHARS=${JSON.stringify(manifest.characters)};window.SPEC=${JSON.stringify(spec)};</script>
<script src="tools/glyphs.js"></script><script src="tools/screen.js"></script></body></html>`;

const browser = await chromium.launch();
for (const spec of screens) {
  writeFileSync(join(out, `${spec.id}.html`), page(spec));
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("requestfailed", (r) => errors.push("failed " + r.url()));
    await p.goto(pathToFileURL(join(out, `${spec.id}.html`)).href);
    await p.waitForSelector("body[data-ready]", { timeout: 10000 }).catch(() => errors.push("never ready"));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: join(out, `${spec.id}-${w}x${h}.png`) });
    if (w === 1440) {
      // The colour measure (ui-v2 section 10): the same page with every painting, sprite, card picture and face flat grey.
      await p.goto(pathToFileURL(join(out, `${spec.id}.html`)).href + "?measure=1");
      await p.waitForSelector("body[data-ready]");
      await p.waitForTimeout(100);
      await p.screenshot({ path: join(out, `${spec.id}-measure.png`) });
    }
    if (errors.length) console.log(spec.id, w, errors);
    await p.close();
  }
  console.log("built", spec.id);
}
await browser.close();
