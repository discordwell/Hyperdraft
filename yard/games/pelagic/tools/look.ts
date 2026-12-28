// The page at one kept moment, pressed and photographed. From yard/:
//
//   node --experimental-strip-types games/pelagic/tools/look.ts URL SAVE.json|- 1500x811|844x390f OUT.jpg "tap X,Y" "drag X,Y X,Y" ...
//
// URL is a built page (`pnpm yard shelf-build --game pelagic --out DIR`, served by anything). SAVE is a player's kept moment
// (yard/tools/hands; its storage under `kept` or by itself), a save as the page's `loadSave` takes it, or a bare state of the
// rules' tests; - is a page nobody has opened. `f` after the size is a phone and its finger.
// Orders, in the page's own px: tap X,Y | drag X,Y X,Y (OUT-held.jpg before it is let go) | point X,Y | key K | wait MS |
// shot (OUT-1.jpg, OUT-2.jpg ...) | film N MS | js CODE. The end of it is OUT.jpg.

import { readFileSync } from "node:fs";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const [url, save, size, out, ...orders] = process.argv.slice(2) as [string, string, string, string, ...string[]];
const phone = size.endsWith("f"), [w, h] = size.replace("f", "").split("x").map(Number) as [number, number];
const browser = await launch();
const context = await browser.newContext({ viewport: { width: w, height: h }, ...(phone ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) });
const page = await context.newPage();
page.on("pageerror", (e: Error) => console.log("ERROR", e.message.split("\n")[0]));

/** What `loadSave` takes, out of whichever of the four was given. */
function stateIn(told: any): unknown {
  const all = told.kept ?? told, slot = all["yard.pelagic.save"];
  if (slot !== undefined) return (typeof slot === "string" ? JSON.parse(slot) : slot).state;
  return "inner" in all ? all : { inner: all, draft: { orders: [], spend: [] }, spending: false };
}

await page.goto(`${url.replace(/\/$/, "")}/?hooks=1`);
await page.waitForFunction(() => (globalThis as any).__yard?.loadSave !== undefined, null, { timeout: 90_000 });
if (save !== "-") await page.evaluate((x: unknown) => (globalThis as any).__yard.loadSave(x), stateIn(JSON.parse(readFileSync(save, "utf8"))));
await page.waitForTimeout(2600);

const named = (tail: string): string => out.replace(/\.jpg$/, `-${tail}.jpg`);
const shot = (path: string): Promise<unknown> => page.screenshot({ path, type: "jpeg", quality: 85 });
let shots = 0;
for (const order of orders) {
  const [verb, a = "", b = ""] = order.split(" "), [x, y] = a.split(",").map(Number) as [number, number];
  if (verb === "tap") await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  else if (verb === "point") await page.mouse.move(x, y, { steps: 5 });
  else if (verb === "key") await page.keyboard.press(a);
  else if (verb === "wait") await page.waitForTimeout(x);
  else if (verb === "shot") await shot(named(`${++shots}`));
  else if (verb === "js") console.log(JSON.stringify(await page.evaluate(order.slice(3))));
  else if (verb === "film") {
    for (let i = 0; i < x; i++) {
      await shot(named(`film-${String(i).padStart(2, "0")}`));
      await page.waitForTimeout(Number(b));
    }
  } else if (verb === "drag") {
    const [x2, y2] = b.split(",").map(Number) as [number, number];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move((x + x2) / 2, (y + y2) / 2, { steps: 6 });
    await page.mouse.move(x2, y2, { steps: 6 });
    await page.waitForTimeout(500);
    await shot(named("held"));
    await page.mouse.up();
  } else throw new Error(`no order "${order}"`);
  await page.waitForTimeout(700);
}
await shot(out);
await browser.close();
