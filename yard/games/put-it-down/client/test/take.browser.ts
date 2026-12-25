// A key taken while one's own throw still plays is played where it is let go, by mouse on a desk and by finger on a phone. In a real
// browser, for what stands in the way is the page itself: the hand draws a key again as soon as it can be played, and the press was on
// what it drew before (a stranger, twice, 12-24). On any page of the game, from yard/:
//   node games/put-it-down/client/test/take.browser.ts --url http://127.0.0.1:5301/ [--by mouse|finger]

import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, by: { type: "string" } } });
type Win = { __yard: ShellHooks };
type At = { readonly x: number; readonly y: number };

const browser = await launch();
let faults = 0;
for (const by of ["mouse", "finger"] as const) {
  if (o.by !== undefined && o.by !== by) continue;
  const finger = by === "finger", size = finger ? { width: 844, height: 390 } : { width: 1440, height: 800 };
  const page = await (await browser.newContext({ viewport: size, ...(finger ? { hasTouch: true, isMobile: true } : {}) })).newPage(), cdp = await page.context().newCDPSession(page);
  page.on("pageerror", (e) => void (faults++, console.log("FAULT page error", e.message)));

  const middles = (selector: string) => page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(s)].map((e) => ((r) => ({ uid: e.dataset["handCard"] ?? "", name: e.textContent ?? "", x: r.x + r.width / 2, y: r.y + r.height / 2 }))(e.getBoundingClientRect())), selector);
  const keys = () => middles("[data-hand-card]");
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: At) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at.x, y: at.y, id: 1 }] });
  const drag = async (from: At, to: At): Promise<void> => {
    if (!finger) {
      await page.mouse.move(from.x, from.y, { steps: 3 });
      await page.mouse.down();
      await page.mouse.move(to.x, to.y, { steps: 9 });
      await page.waitForTimeout(150);
      return page.mouse.up();
    }
    await touch("touchStart", from);
    for (let i = 1; i <= 9; i++) await touch("touchMove", { x: from.x + ((to.x - from.x) * i) / 9, y: from.y + ((to.y - from.y) * i) / 9 }), await page.waitForTimeout(16);
    await page.waitForTimeout(150);
    await touch("touchEnd");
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
    const had = await keys(), key = had.find((k) => k.name.includes("Double"))!, [grip] = await middles('[data-end="1"]'), [lid] = await middles("[data-grand]");
    // The blue one's hands, pulled down: the lid tips and they slide, for some seconds.
    await drag(grip!, { x: grip!.x, y: grip!.y + (finger ? 96 : 110) });
    await page.waitForTimeout(after);
    const played = await page.evaluate(() => document.querySelector("[data-busy]")?.getAttribute("data-busy") === "true");
    if (!played) (faults++, console.log(`FAULT nothing plays ${after} ms after the throw, so this asks nothing`));
    await drag(key, { x: lid!.x, y: lid!.y - 10 });
    await page.waitForTimeout(1500);
    const left = await keys(), gone = !left.some((k) => k.uid === key.uid);
    if (!gone) faults++;
    console.log(`${gone ? "ok   " : "FAULT"} by ${by}, taken ${after} ms after the throw: ${had.length} keys, then ${left.length}`);
  }
  await page.close();
}
await browser.close();
process.exit(faults === 0 ? 0 : 1);
