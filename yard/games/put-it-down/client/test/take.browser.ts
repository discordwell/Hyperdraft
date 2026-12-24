// A key taken by mouse while one's own throw still plays is played where it is let go. In a real browser, for what stands in
// the way is the page itself: the hand draws a key again as soon as it can be played, and the press was on what it drew
// before (a stranger, twice, 12-24). On any page of the game, from yard/:
//   node games/put-it-down/client/test/take.browser.ts --url http://127.0.0.1:5301/

import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" } } });
type Win = { __yard: ShellHooks };

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 800 } })).newPage();
let faults = 0;
page.on("pageerror", (e) => void (faults++, console.log("FAULT page error", e.message)));

const keys = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-hand-card]")].map((e) => ((r) => ({ uid: e.dataset["handCard"]!, name: e.textContent ?? "", x: r.x + r.width / 2, y: r.y + r.height / 2 }))(e.getBoundingClientRect())));
const drag = async (from: { x: number; y: number }, to: { x: number; y: number }): Promise<void> => {
  await page.mouse.move(from.x, from.y, { steps: 3 });
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 9 });
  await page.waitForTimeout(150);
  await page.mouse.up();
};

for (const after of [60, 250, 900]) {
  await page.goto(`${o.url}?hooks=1&start=rules&seed=3`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
  await page.evaluate(async () => {
    const y = (window as unknown as Win).__yard;
    await y.ready();
    await y.act(y.legal()[0]!.key);
    await y.settled();
  });
  await page.waitForTimeout(1500);
  const had = await keys(), key = had.find((k) => k.name.includes("Double"))!;
  // The blue one's hands, pulled down: the lid tips and they slide, for some seconds.
  await drag({ x: 1028, y: 247 }, { x: 1028, y: 357 });
  await page.waitForTimeout(after);
  const played = await page.evaluate(() => document.querySelector("[data-busy]")?.getAttribute("data-busy") === "true");
  if (!played) (faults++, console.log(`FAULT nothing plays ${after} ms after the throw, so this asks nothing`));
  await drag(key, { x: 700, y: 300 });
  await page.waitForTimeout(1500);
  const left = await keys(), gone = !left.some((k) => k.uid === key.uid);
  if (!gone) faults++;
  console.log(`${gone ? "ok   " : "FAULT"} taken ${after} ms after the throw: ${had.length} keys, then ${left.length}`);
}
await browser.close();
process.exit(faults === 0 ? 0 : 1);
