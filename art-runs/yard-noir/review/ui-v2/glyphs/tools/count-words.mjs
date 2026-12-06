// Counts the words on today's encounter screen at the five moments of shots/skin-b/ (B-encounter, -big-sal, -boss,
// -rain, -crowded at 1440 by 900), from the built client in yard/packages/client/dist, reached the way
// e2e/skins.spec.ts reaches them. Every visible text node counts except a hand card's own rules text
// ([data-fit-text]). A word is a token with a letter in it; a number is a token of digits (with "/" "x" "%" "+" "-").
// Writes today-words.json beside this folder: per moment, the totals and every string with its region.
//
//   node art-runs/yard-noir/review/ui-v2/glyphs/tools/count-words.mjs [port]

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../../../../..");
const CLIENT = resolve(ROOT, "yard/packages/client");
const require = createRequire(resolve(CLIENT, "package.json"));
const { chromium } = require("@playwright/test");

const PORT = Number(process.argv[2] ?? 4873);
const BASE = `http://127.0.0.1:${PORT}/play/yard-noir/`;

const server = spawn(process.execPath, [resolve(CLIENT, "e2e/serve.ts"), String(PORT)], { stdio: ["ignore", "pipe", "inherit"] });
await new Promise((ok) => server.stdout.once("data", ok));

const hooks = (page, src) => page.evaluate(`(${src})(window.__yard)`);

async function open(page) {
  await page.goto(`${BASE}index.html?hooks=1&skin=B`);
  await hooks(page, "(y) => y.ready()");
}
async function example(page, id, at) {
  await open(page);
  await hooks(page, `(y) => y.setSpeed("instant")`);
  await page.evaluate(([e, a]) => window.__yard.load({ example: e, at: a }), [id, at]);
}

const MOMENTS = {
  "B-encounter": async (p) => {
    await open(p);
    await hooks(p, `(y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } })`);
    await hooks(p, "(y) => y.settle()");
  },
  "B-encounter-big-sal": (p) => example(p, "client-marked-goon", "end"),
  "B-encounter-boss": (p) => example(p, "the-boss", "start"),
  "B-encounter-rain": (p) => example(p, "client-pier-nine", "start"),
  "B-encounter-crowded": async (p) => {
    await open(p);
    await hooks(p, "(y) => y.load({ cellar: { shuffles: 1, emptyTurns: 2 } })");
  },
};

/** In the page: every visible text node, its text, the nearest data-region (or a named part) and whether it sits on a hand card. */
function harvest() {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const visible = (el) => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
  };
  const where = (el) => {
    const card = el.closest("[data-card]");
    const region = el.closest("[data-region]")?.getAttribute("data-region");
    const part =
      el.closest("[data-bubble]") ? "intent bubble" :
      el.closest("[data-enemy-uid]") ? "enemy plate" :
      el.closest("[data-step], [data-step-key]") ? "step" :
      null;
    return { card: card !== null, region: part ?? region ?? (el.closest("header, nav") ? "run bar" : "other") };
  };
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.replace(/\s+/g, " ").trim();
    if (t === "") continue;
    const el = n.parentElement;
    if (!el || !visible(el)) continue;
    if (el.closest("[data-fit-text]")) continue; // a card's own rules text
    if (el.closest("script, style, title")) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // A painted label drawn twice (a shadow copy under the face, as the energy burst's numerals are) is read once.
    if (out.some((o) => o.text === t && Math.abs(o.x - r.x) <= 6 && Math.abs(o.y - r.y) <= 6 && Math.abs(o.w - r.width) <= 2)) continue;
    out.push({ text: t, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), ...where(el) });
  }
  return out;
}

const tokens = (s) => s.split(/[\s·]+/).filter((t) => t !== "" && /[\p{L}\p{N}]/u.test(t));
const isWord = (t) => /\p{L}/u.test(t.replace(/^\d+x\d+$/, ""));

const browser = await chromium.launch();
const OBS = {};
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const result = {};
for (const [name, go] of Object.entries(MOMENTS)) {
  await go(page);
  await page.waitForTimeout(700);
  const nodes = await page.evaluate(harvest);
  const tally = { screenWords: 0, screenNumbers: 0, cardWords: 0, cardNumbers: 0 };
  for (const n of nodes) {
    for (const t of tokens(n.text)) {
      const w = isWord(t);
      if (n.card) tally[w ? "cardWords" : "cardNumbers"]++;
      else tally[w ? "screenWords" : "screenNumbers"]++;
    }
  }
  result[name] = { ...tally, nodes };
  OBS[name] = await page.evaluate(() => window.__yard.observation());
  await page.screenshot({ path: resolve(HERE, `../client-today-${name}.png`) });
  console.log(name, JSON.stringify(tally));
}
await browser.close();
server.kill();
writeFileSync(resolve(HERE, "../today-words.json"), JSON.stringify(result, null, 1));
writeFileSync(resolve(HERE, "today-observations.json"), JSON.stringify(OBS, null, 1));
