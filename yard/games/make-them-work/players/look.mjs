// Pictures of any page of the game in seconds, a film of what one press does, and whether names lie on each other on the city plans.
//   node games/make-them-work/players/look.mjs STATES.json 1440x800@1 OUT/ [--only 2-fight-,3-gear-] [--wait 700]
//   node games/make-them-work/players/look.mjs STATES.json 844x390@2 OUT/ --only 4-fight-boss --press OVERTIME --film 0:9000:500
//   node games/make-them-work/players/look.mjs CITIES.json 1440x800@1 OUT/ --names
// STATES.json is what players/states.ts writes; CITIES.json what players/cities.ts does. The page server is the shell's own vite:
//   cd packages/shell && YARD_GAME=make-them-work VITE_YARD_GAME=make-them-work node node_modules/vite/bin/vite.js --port 53521 --strictPort
// It goes stale when a new card, name or person is added: start it again then.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";

const { chromium } = createRequire(new URL("../../../packages/client/package.json", import.meta.url))("@playwright/test");
const { positionals, values } = parseArgs({ allowPositionals: true, options: { only: { type: "string" }, wait: { type: "string", default: "700" }, press: { type: "string" }, film: { type: "string" }, names: { type: "boolean" }, at: { type: "string", default: "http://127.0.0.1:53521/" } } });
const [from, size, out] = positionals, [w, h, dpr] = size.split(/[x@]/).map(Number), all = JSON.parse(readFileSync(from, "utf8"));
const ids = Object.keys(all).filter((id) => values.only === undefined || values.only.split(",").includes(id));
mkdirSync(out, { recursive: true });

// Without a graphics card these two flags make it some fifteen times as fast, and this game loses nothing by them.
const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-software-rasterizer"] });
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr ?? 1, hasTouch: h < 500 })).newPage();
page.on("pageerror", (e) => console.log("THREW", String(e).slice(0, 300)));
await page.goto(`${values.at}?hooks=1`);
await page.waitForFunction(() => window.__yard, null, { timeout: 20_000 });
await page.evaluate(() => window.__yard.ready());

/** Each sign and each name on a plan, and which of them lie on one another or over the page's edge. */
const lying = () => {
  const box = (e, n) => ((q) => ({ n, l: q.left, t: q.top, r: q.right, b: q.bottom }))(e.getBoundingClientRect());
  const signs = [...document.querySelectorAll('[data-control^="go"],[data-control^="plot"],[role="img"][aria-label]')]
    .filter((e) => e.closest('[data-region="run"]') !== null && e.tagName !== "CANVAS" && e.getBoundingClientRect().width > 30 && e.getBoundingClientRect().width < 100)
    .map((e) => box(e, `SIGN ${(e.getAttribute("aria-label") ?? "").slice(0, 24)}`));
  const names = [...document.querySelectorAll('span[aria-hidden="true"] > span')].filter((e) => /\d+:\d\d/.test(e.parentElement.innerText) && e.parentElement.style.position === "absolute").map((e) => box(e, e.innerText));
  const both = [...signs, ...names], found = [], low = innerHeight < 500 ? 40 : 34;
  both.forEach((a, i) => both.slice(i + 1).forEach((c) => {
    const x = Math.min(a.r, c.r) - Math.max(a.l, c.l), y = Math.min(a.b, c.b) - Math.max(a.t, c.t);
    const one = signs.includes(a) && signs.includes(c) && (a.n.startsWith(c.n) || c.n.startsWith(a.n) || (/night bus/.test(a.n + c.n) && x < 4));
    if (x > 1 && y > 1 && !one) found.push(`${a.n} / ${c.n} ${x.toFixed(0)}x${y.toFixed(0)}`);
  }));
  for (const a of both) if (a.b > low + 12 && (a.b > innerHeight || a.r > innerWidth || a.t < low)) found.push(`OUT ${a.n}`);
  return { of: names.length, found };
};

let bad = 0;
for (const id of ids) {
  await page.evaluate((s) => window.__yard.loadSave(s), all[id]);
  await page.waitForTimeout(Number(values.press === undefined ? values.wait : 6000));
  // An act opens on its street, and the plan comes after it. Regression (2026-12-29): no plan was on the page, and "0 of 60 with a name on something" was said of none.
  const on = page.locator('[data-region="begins"] [data-control="home"]');
  if (await on.count() > 0) await on.click(), await page.waitForTimeout(Number(values.wait));
  if (values.names === true) {
    const { of, found } = await page.evaluate(lying);
    if (of === 0) found.push("no name on the page");
    if (found.length > 0) bad++, console.log(id, of, found.slice(0, 3).join(" | "));
    if (found.length === 0 && of > 0) continue;
  }
  if (values.press === undefined) { await page.screenshot({ path: `${out}/${id}.png` }); continue; }
  await page.getByText(values.press, { exact: true }).first().click();
  const [first, last, step] = (values.film ?? "0:6000:500").split(":").map(Number), began = Date.now();
  for (let t = first; t <= last; t += step) {
    await page.waitForTimeout(Math.max(0, t - (Date.now() - began)));
    await page.screenshot({ path: `${out}/${id}-${String(Date.now() - began).padStart(5, "0")}.jpg`, type: "jpeg", quality: 80 });
  }
}
if (values.names === true) console.log(`${bad} of ${ids.length} plans with a name on something`);
await browser.close();
