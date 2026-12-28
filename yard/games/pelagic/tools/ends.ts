// The end of a boss, picture by picture by the page's own clock (harness/film/slow.js), and the page after it. From yard/:
//
//   node --experimental-strip-types games/pelagic/tools/ends.ts URL boss-2,boss-2b 1500x811|844x390f OUTDIR [MS] [EVERY]
//
// It makes the moment before the last blow itself: 2 health left, Nip in the hand. Keys as in content/keys.ts FIGHTS; a plain
// hunt's too. Leaves KEY-NNNNN.jpg (ms after the blow) and KEY-sheet.jpg (needs ImageMagick's montage).

import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { Water } from "../test/helpers/water.ts";

const [url, keys, size, dir, ms = "4000", every = "250"] = process.argv.slice(2) as [string, string, string, string, string?, string?];
const phone = size.endsWith("f"), [w, h] = size.replace("f", "").split("x").map(Number) as [number, number];
mkdirSync(dir, { recursive: true });
const browser = await launch();
for (const key of keys.split(",")) {
  const water = new Water({ hunt: key, hand: ["nip", "scraps"], floor: ["rockfish", "goatfish"], health: 2 });
  water.s.mana = { glow: 1, drift: 1, heat: 1, any: 3 };
  const context = await browser.newContext({ viewport: { width: w, height: h }, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  await context.addInitScript({ path: new URL("../../../harness/film/slow.js", import.meta.url).pathname });
  const page = await context.newPage();
  page.on("pageerror", (e: Error) => console.log("ERROR", key, e.message.split("\n")[0]));
  await page.goto(`${url.replace(/\/$/, "")}/?hooks=1`);
  await page.waitForFunction(() => (globalThis as any).__yard?.loadSave !== undefined, null, { timeout: 90_000 });
  const save: any = { inner: water.state, draft: { orders: [], spend: [] }, spending: false };
  await page.evaluate((x: any) => (globalThis as any).__yard.loadSave(x), save);
  await page.waitForTimeout(3500);
  const [from, to] = await page.evaluate((right: number) => {
    const middle = (r: { x: number; y: number; width: number; height: number }, down: number): [number, number] => [r.x + r.width / 2, r.y + r.height * down];
    const doc = (globalThis as any).document, boxes = [...doc.querySelectorAll("[data-figure-of]")].map((e: any) => e.getBoundingClientRect());
    const hunter = boxes.filter((r) => r.x + r.width / 2 > right).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return [middle(doc.querySelector("[data-hand-card]").getBoundingClientRect(), 1 / 3), hunter === undefined ? [right * 1.2, 300] : middle(hunter, 1 / 2)] as [[number, number], [number, number]];
  }, w * 0.6);
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 5 });
  await page.mouse.move(...to, { steps: 5 });
  await page.waitForTimeout(500);
  await page.evaluate(() => (globalThis as any).__filmClock.hold(performance.timeOrigin + performance.now()));
  await page.mouse.up();
  const began = await page.evaluate(() => performance.timeOrigin + performance.now()), files: string[] = [];
  // The page is given its time in small steps, as a screen would.
  for (let t = 0; t <= Number(ms); t += 50) {
    await page.evaluate((at: number) => (globalThis as any).__filmClock.to(at), began + t);
    if (t % Number(every) !== 0) continue;
    files.push(`${dir}/${key}-${String(t).padStart(5, "0")}.jpg`);
    await page.screenshot({ path: files.at(-1)!, type: "jpeg", quality: 82 });
  }
  execFileSync("montage", [...files, "-tile", "4x", "-geometry", "480x+3+3", `${dir}/${key}-sheet.jpg`]);
  console.log(key, files.length, "pictures");
  await context.close();
}
await browser.close();
