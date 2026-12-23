// A player who presses on as soon as there is something to press, from the title through the story and into the first
// hunt, in a real browser: no turn from one page to the next holds a press up, and nothing of one is left on the page.
// Nor does the page that goes change before the browser has its picture. Regression (filmed 2026-12-23): as every run began,
// Maren leapt a fifth larger and stood so for a tenth of a second, moved by the rule for the page that comes.
// And from the map she swims to the stop that is pressed. Regression (2026-12-23): she faded with the page where she was, for
// what named her to the browser was said only after it had its picture.
// Each press goes to the element that stands under its middle, as a finger's does. On a page served by
// `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/turns.browser.ts [--url http://127.0.0.1:5301/] [--size 1728x934] [--most 600]
// `--most`: how many ms a press may wait for its button, drawing and all; a busy machine needs more.

import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, size: { type: "string", default: "1728x934" }, most: { type: "string", default: "600" } } });
const [width, height] = o.size.split("x").map(Number) as [number, number];

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
await page.goto(`${o.url}?hooks=1`);
await page.waitForSelector('[data-control="new-run"]', { timeout: 60_000 });
await page.waitForTimeout(3000);

// As the browser's picture is taken the page that goes has no move on it but what is left of the turn it came by: `bent` says
// whom it found with one.
await page.evaluate(() => {
  const bent: string[] = ((window as unknown as { bent: string[] }).bent = []);
  const start = document.startViewTransition.bind(document);
  let came = new Set<Animation>();
  const swims: string[] = ((window as unknown as { swims: string[] }).swims = []);
  document.startViewTransition = ((change: () => void) => {
    const turn = start(() => {
      const { goesFrom, goesTo } = document.documentElement.dataset;
      for (const a of document.getAnimations()) {
        const on = a.effect as KeyframeEffect;
        if (!came.has(a) && on.pseudoElement === null && /^pelagic-(words|from-below|from-above|stands-back)$/.test((a as CSSAnimation).animationName)) bent.push(`${goesFrom} to ${goesTo}: ${on.target?.outerHTML.slice(0, 60)}`);
      }
      change();
      came = new Set(document.getAnimations());
    });
    void turn.ready.then(() => swims.push(...document.getAnimations().flatMap((a) => ((a.effect as KeyframeEffect).pseudoElement === "::view-transition-group(pelagic-her)" ? [(a as CSSAnimation).animationName] : []))), () => undefined);
    return turn;
  }) as typeof document.startViewTransition;
});

const walk = ['[data-control="new-run"]', '[data-control="start"]', '[data-control="intro-continue"]', '[data-control="intro-continue"]', '[data-control="intro-continue"]', '[data-slope]:has([data-her]) [data-stop-been="next"]'];
const waited = await page.evaluate(async (walk) => {
  const out: (number | null)[] = [];
  for (const sel of walk) {
    const t = performance.now();
    let ms: number | null = null;
    while (ms === null && performance.now() - t < 10_000) {
      for (const e of document.querySelectorAll<HTMLElement>(sel)) {
        const r = e.getBoundingClientRect();
        const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        if (e.closest("[inert]") !== null || at === null || !e.contains(at)) continue;
        at.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
        ms = Math.round(performance.now() - t);
        break;
      }
      if (ms === null) await new Promise((done) => setTimeout(done, 8));
    }
    out.push(ms);
  }
  return out;
}, walk);
waited.forEach((ms, i) => {
  if (ms === null) fault(walk[i], "never took its press");
  else if (ms > Number(o.most)) fault(walk[i], `took its press after ${ms} ms`);
});
// As long as the last turn takes, which a busy machine draws out: only what stays is left.
await page.waitForTimeout(2500);
await page.waitForFunction(() => document.documentElement.dataset["turnFrom"] === undefined && document.querySelectorAll("[data-scene], [data-slope]").length === 0, null, { timeout: 12_000 }).catch(() => undefined);
await page.waitForTimeout(300);
const left = await page.evaluate(() => ({
  hunt: document.querySelector('[data-region="stage"] canvas') !== null,
  scenes: document.querySelectorAll("[data-scene], [data-slope]").length,
  turn: document.documentElement.dataset["turnFrom"] ?? null,
  pictures: document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition") === true).length,
}));
for (const b of await page.evaluate(() => (window as unknown as { bent: string[] }).bent)) fault("moved before its picture was taken", b);
if (!(await page.evaluate(() => (window as unknown as { swims: string[] }).swims)).includes("pelagic-she-goes")) fault("she did not swim to the stop");
if (!left.hunt) fault("the walk did not come to a hunt");
if (left.scenes > 0 || left.turn !== null || left.pictures > 0) fault("something of a turn is left", JSON.stringify(left));
console.log(`waited ${waited.join(", ")} ms; ${faults} faults`);
await browser.close();
process.exit(faults === 0 ? 0 : 1);
