// Presses every open stop of the act's chart as a hand does, in Chrome: a mouse, a finger and the keys, on real maps of
// all three acts from several seeds, and holds that each press takes her to that stop, once, however quickly it is pressed
// again. Then a stop further on is marked by two quick presses as by one, and the mark taken off by a later one; what a
// finger marked is named on the chart; and a stop rested on (or held by a finger) says its words. With Ezra aboard a press
// on a stop's picture is the stop's, whatever name stands beside it, and one on a name opens its page. From yard/:
//
//   pnpm yard play --game last-train --port 4931                       build and serve; it stays up
//   node games/last-train/tools/chart-press.ts --url http://127.0.0.1:4931/index.html
//
// It draws with the machine's own Chrome (Playwright's "chrome" channel); on a machine with no graphics card add
// --software. --seeds 3,14 --rows 0,5,11 say which maps, and how many of an act's stops are taken; --hands finger, which
// hands press. It exits 1 at any press that did something else, or when the page raised an error.

import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import type { ShellHooks } from "../../../packages/shell/src/page.ts";
import { AGAIN_MS } from "../../../packages/shell/src/ui/again.ts";
import { TRAIN } from "../mechanics/types.ts";
import { onChart } from "../test/helpers/on-chart.ts";

type Page = Awaited<ReturnType<Awaited<ReturnType<typeof launch>>["newPage"]>>;
type Seen = { readonly at: string | null; readonly taken: number; readonly open: readonly string[] };

const { values: o } = parseArgs({
  options: { url: { type: "string", default: "http://127.0.0.1:4840/index.html" }, seeds: { type: "string", default: "3,14,25" }, rows: { type: "string", default: "1,5,11" }, hands: { type: "string", default: "mouse,keys,finger" }, software: { type: "boolean", default: false } },
});
const list = (x: string): number[] => x.split(",").map(Number);
const HANDS = [
  { hand: "mouse", w: 1728, h: 934 },
  { hand: "keys", w: 1024, h: 768 },
  { hand: "finger", w: 844, h: 390 },
  { hand: "finger", w: 712, h: 300 },
] as const;

/** A map she stands on with Ezra aboard, who tells her what the Unknowns are. */
const told = (rows: number, x: { readonly act: 1 | 2 | 3; readonly seed: number }): unknown => {
  const s = onChart(rows, x);
  return { inner: { ...s, run: { ...s.run, mech: { ...s.run.mech, [TRAIN]: { ...(s.run.mech![TRAIN] as object), riders: ["ezra"] } } } }, seam: [] };
};

const browser = await launch(o.software ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [], { channel: "chrome" });
const wrong: string[] = [];
let presses = 0;
let names = 0;

const load = (page: Page, save: unknown): Promise<void> => page.evaluate((s) => (window as unknown as { __yard: ShellHooks }).__yard.loadSave(s as never), save as never) as Promise<void>;
/** Where the run stands, how many stops it has taken, and the stops open on the page. */
const seen = (page: Page): Promise<Seen> =>
  page.evaluate(() => {
    const obs = (window as unknown as { __yard: ShellHooks }).__yard.observation() as { readonly inner?: { readonly run: { readonly map?: { readonly at: string | null; readonly stops: readonly { readonly been?: string }[] } } } } | null;
    const map = obs?.inner?.run.map;
    const open = [...document.querySelectorAll('[data-region="map"] [data-stop-state="open"]')].map((el) => el.getAttribute("data-stop")!);
    return { at: map?.at ?? null, taken: map?.stops.filter((s) => s.been === "taken").length ?? 0, open };
  });
const middle = async (page: Page, css: string): Promise<{ readonly x: number; readonly y: number }> => {
  const r = (await page.locator(css).first().boundingBox({ timeout: 5000 }))!;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};

for (const { hand, w, h } of HANDS.filter((x) => o.hands.split(",").includes(x.hand))) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, ...(hand === "finger" ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
  const page = await context.newPage();
  page.on("pageerror", (e) => wrong.push(`${hand}: the page raised ${e.message}`));
  const opened = async (): Promise<void> => {
    await page.goto(`${o.url}?hooks=1`);
    await page.waitForFunction(() => (window as unknown as { __yard?: ShellHooks }).__yard !== undefined);
    await page.evaluate(() => (window as unknown as { __yard: ShellHooks }).__yard.ready());
  };
  await opened();
  /** Presses a stop as this hand does, twice in a row. */
  const twice = async (stop: string): Promise<void> => {
    if (hand === "keys") {
      await page.keyboard.press("ArrowLeft");
      const on = (): Promise<string | null> => page.evaluate(() => document.activeElement?.getAttribute("data-stop") ?? null);
      for (const turn of ["ArrowUp", "ArrowDown"]) for (let i = 0; i < 5 && (await on()) !== stop; i++) await page.keyboard.press(turn);
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      return;
    }
    const at = await middle(page, `[data-control="stop-${stop}"]`);
    for (let i = 0; i < 2; i++) await (hand === "mouse" ? page.mouse.click(at.x, at.y) : page.touchscreen.tap(at.x, at.y));
  };
  for (const act of [1, 2, 3] as const)
    for (const seed of list(o.seeds))
      for (const rows of list(o.rows)) {
        const save = { inner: onChart(rows, { act, seed }), seam: [] };
        const where = `${hand}, ${w} by ${h}, act ${act}, seed ${seed}, ${rows} taken`;
        await load(page, save);
        await page.waitForSelector('[data-region="map"] [data-stop-state="open"]');
        const { open, taken } = await seen(page);
        for (const stop of open) {
          await load(page, save);
          await page.waitForSelector(`[data-control="stop-${stop}"]`);
          if (hand === "mouse") await page.mouse.move(5, h - 5);
          await twice(stop);
          presses++;
          await page.waitForTimeout(60);
          const now = await seen(page);
          // The stop she stands at counts among those taken.
          if (now.at !== stop || now.taken !== taken + 1) wrong.push(`${where}: ${stop} was pressed, and she stands at ${now.at} with ${now.taken} taken, ${taken} before`);
        }
      }
  // Marked and taken off, and its words read.
  const save = { inner: onChart(3, { act: 1, seed: list(o.seeds)[0]! }), seam: [] };
  const plot = '[data-region="map"] [data-control^="plot-"]';
  await load(page, save);
  await page.waitForSelector(plot);
  const at = await middle(page, plot);
  const marked: (string | null)[] = [];
  const isMarked = (): Promise<string | null> => page.locator(plot).first().getAttribute("aria-pressed");
  const press = async (): Promise<void> => {
    if (hand === "keys") await page.keyboard.press("Enter");
    else await (hand === "mouse" ? page.mouse.click(at.x, at.y) : page.touchscreen.tap(at.x, at.y));
  };
  if (hand === "keys") await page.locator(plot).first().focus();
  // Two quick presses are one: the second took the mark off again, and a double press seemed to do nothing. A busy machine
  // may deliver the two too far apart to be quick: then the mark is off by rights, and they are made again.
  await page.evaluate(() => {
    const at: number[] = [];
    Object.assign(window, { pressedAt: at });
    document.addEventListener("click", (e) => at.push(e.timeStamp), true);
  });
  for (let i = 0; i < 12; i++) {
    await press();
    await press();
    await page.waitForTimeout(500);
    const apart = await page.evaluate(() => {
      const [a, b] = (window as unknown as { pressedAt: number[] }).pressedAt.slice(-2);
      return b! - a!;
    });
    if (apart < AGAIN_MS) break;
  }
  marked.push(await isMarked());
  const named = await page.locator('[data-region="stop-asked"]').count();
  if (named !== (hand === "finger" ? 1 : 0)) wrong.push(`${hand}, ${w} by ${h}: a stop marked is named ${named} times on the chart`);
  await press();
  await page.waitForTimeout(500);
  marked.push(await isMarked());
  if (marked.join() !== "true,false") wrong.push(`${hand}, ${w} by ${h}: a stop pressed twice at once, then once more, was marked ${marked.join(", ")}`);
  if (hand === "finger") {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x, y: at.y }] });
    await page.waitForTimeout(900);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else if (hand === "mouse") {
    await page.mouse.move(5, h - 5);
    await page.mouse.move(at.x, at.y, { steps: 4 });
    await page.waitForTimeout(600);
  }
  const words = await page.locator('[role="tooltip"]').allInnerTexts();
  if (!words.some((x) => /foes|water|shop|unknown|wreck|pick-up/i.test(x))) wrong.push(`${hand}, ${w} by ${h}: a stop rested on said ${JSON.stringify(words)}`);
  // Regression (a player's look at a phone, 2026-12-24): a tap on the top of a fight opened the page of the Unknown beside
  // it, whose name was given a finger's room right over the fight.
  // On a page opened again: the words of the stop held above lie over the chart until the next press.
  await opened();
  if (hand !== "keys")
    for (const act of [1, 2, 3] as const)
      for (const seed of list(o.seeds))
        for (const rows of list(o.rows)) {
          await load(page, told(rows, { act, seed }));
          await page.waitForSelector('[data-region="map"] [data-stop-state="open"]');
          const got = await page.evaluate(() => {
            // A press is snapped to whole pixels: a pixel round a slip may be the slip's.
            const on = (el: Element | null, x: number, y: number): boolean => { const r = el!.getBoundingClientRect(); return x > r.x - 1 && x < r.right + 1 && y > r.y - 1 && y < r.bottom + 1; };
            const takes = (x: number, y: number): Element | null => document.elementFromPoint(x, y)?.closest("[data-known]") ?? null;
            const lost: string[] = [];
            for (const stop of document.querySelectorAll('[data-region="map"] [data-stop]')) {
              const r = stop.getBoundingClientRect();
              for (let i = 0; i < 24; i++) {
                const [x, y] = [r.x + (r.width / 2) * (1 + 0.8 * Math.cos((i * Math.PI) / 12)), r.y + (r.height / 2) * (1 + 0.8 * Math.sin((i * Math.PI) / 12))];
                const name = takes(x, y);
                if (name !== null && !on(name.querySelector("[data-slip]"), x, y)) lost.push(`${name.textContent} takes a press on the picture of ${stop.getAttribute("data-stop")}`);
              }
            }
            const slips = [...document.querySelectorAll("[data-known]")].map((el) => ({ el, r: el.querySelector("[data-slip]")!.getBoundingClientRect() }));
            for (const { el, r } of slips) if (takes(r.x + r.width / 2, r.y + r.height / 2) !== el) lost.push(`${el.textContent} does not take a press on itself`);
            return { lost: [...new Set(lost)], names: slips.length };
          });
          names += got.names;
          for (const x of got.lost) wrong.push(`${hand}, ${w} by ${h}, act ${act}, seed ${seed}, ${rows} taken: ${x}`);
          if (got.names === 0) continue;
          const slip = await middle(page, "[data-known] [data-slip]");
          const name = await page.locator("[data-known]").first().getAttribute("data-tip");
          await (hand === "mouse" ? page.mouse.click(slip.x, slip.y) : page.touchscreen.tap(slip.x, slip.y));
          const headed = page.locator('[data-region="wiki"] h1', { hasText: name! });
          if (!(await headed.first().waitFor({ timeout: 8000 }).then(() => true, () => false))) wrong.push(`${hand}, ${w} by ${h}, act ${act}, seed ${seed}, ${rows} taken: ${name} pressed did not open its page`);
          await page.keyboard.press("Escape");
          await page.waitForSelector('[data-region="wiki"]', { state: "detached" });
        }
  await context.close();
}
await browser.close();
console.log(`${presses} stops pressed twice each, by ${o.hands}; ${names} names beside stops`);
for (const x of wrong) console.log(x);
process.exit(wrong.length === 0 ? 0 : 1);
