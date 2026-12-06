// Writes every mock page, photographs it at 1440x900 and 1024x768, counts its words,
// photographs it again with the art hidden for the colour measure, and draws the glyph sheet.
// Run from anywhere: node art-runs/yard-noir/review/ui-v2/final/tools/build.mjs [id ...]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { SCREENS } from "./specs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "..");
const repo = resolve(out, "../../../../..");
const require = createRequire(join(repo, "yard/packages/client/package.json"));
const { chromium } = require("@playwright/test");

const manifest = JSON.parse(readFileSync(join(repo, "art-runs/yard-noir/final/B/manifest.json"), "utf8"));
const only = process.argv.slice(2);
const screens = only.length ? SCREENS.filter((s) => only.includes(s.id)) : SCREENS;

const page = (spec) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Combat screen v2 · ${spec.id}</title><link rel="stylesheet" href="tools/screen.css"></head><body>
<script>window.CHARS=${JSON.stringify(manifest.characters)};window.SPEC=${JSON.stringify(spec)};</script>
<script src="tools/glyphs.js"></script><script src="tools/screen.js"></script></body></html>`;

const countWords = () => {
  const out = { screen: [], cards: [], line: [], tip: [] };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const p = w.currentNode.parentElement;
    if (!p || p.closest("svg") || p.closest("script")) continue;
    const cs = getComputedStyle(p);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const toks = w.currentNode.textContent.split(/\s+/).filter((t) => /\p{L}/u.test(t));
    if (!toks.length || p.closest("[data-rules]")) continue;
    const b = p.closest(".tip") ? "tip" : p.closest(".line") ? "line" : p.closest("[data-cardword]") ? "cards" : "screen";
    out[b].push(...toks);
  }
  return out;
};

const browser = await chromium.launch();
const words = {};
const sizes = [[1440, 900], [1024, 768]];
mkdirSync(join(out, "measure"), { recursive: true });
for (const spec of screens) {
  writeFileSync(join(out, `${spec.id}.html`), page(spec));
  for (const [w, h] of sizes) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("requestfailed", (r) => errors.push("failed " + r.url()));
    await p.goto(pathToFileURL(join(out, `${spec.id}.html`)).href);
    await p.waitForSelector("body[data-ready]");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: join(out, `${spec.id}-${w}x${h}.png`) });
    if (w === 1440) {
      const c = await p.evaluate(countWords);
      words[spec.id] = { screen: c.screen.length, cards: c.cards.length, total: c.screen.length + c.cards.length, line: c.line.length, tip: c.tip.length, screenWords: c.screen, cardWords: c.cards };
      await p.goto(pathToFileURL(join(out, `${spec.id}.html`)).href + "?measure=1");
      await p.waitForSelector("body[data-ready]");
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: join(out, "measure", `${spec.id}.png`) });
    }
    if (errors.length) console.log(spec.id, w, errors);
    await p.close();
  }
  console.log(spec.id, words[spec.id] ? `${words[spec.id].screen}+${words[spec.id].cards} words` : "");
}

// the glyph sheet
if (!only.length) {
  const G = readFileSync(join(here, "glyphs.js"), "utf8");
  const sheet = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="tools/screen.css"><style>
  body{background:#253140;padding:22px;overflow:auto} h1{font:400 34px "League Gothic";color:#F3ECDA;margin-bottom:14px}
  .grid{display:grid;grid-template-columns:repeat(10,1fr);gap:10px} .c{background:#3E5268;border-radius:8px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#F3ECDA;--cut:#3E5268}
  .c .big{width:52px;height:52px} .c .sm{width:18px;height:18px} .c span{font:400 16px "League Gothic";letter-spacing:.03em}
  </style></head><body><h1>THE GLYPHS · ${"{N}"} · AT 52 AND 18 PIXELS</h1><div class="grid" id="grid"></div>
  <script src="tools/glyphs.js"></script><script>
  const defs=Object.entries(GLYPHS).map(([k,v])=>'<symbol id="g-'+k+'" viewBox="0 0 24 24" fill="currentColor">'+v+'</symbol>').join('');
  document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute">'+defs+'</svg>');
  const g=(k,c)=>'<svg class="g '+c+'" viewBox="0 0 24 24"><use class="sh" href="#g-'+k+'"/><use href="#g-'+k+'"/></svg>';
  document.querySelector('h1').textContent=document.querySelector('h1').textContent.replace('{N}',GLYPH_NAMES.length);
  document.getElementById('grid').innerHTML=GLYPH_NAMES.map(k=>'<div class="c">'+g(k,'big')+g(k,'sm')+'<span>'+k+'</span></div>').join('');
  document.body.dataset.ready=1;</script></body></html>`;
  writeFileSync(join(out, "symbols.html"), sheet);
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(pathToFileURL(join(out, "symbols.html")).href);
  await p.waitForSelector("body[data-ready]");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, "symbols.png"), fullPage: true });
  await p.close();
}

await browser.close();
const prev = (() => { try { return JSON.parse(readFileSync(join(out, "words.json"), "utf8")); } catch { return {}; } })();
writeFileSync(join(out, "words.json"), JSON.stringify({ ...prev, ...words }, null, 1));
