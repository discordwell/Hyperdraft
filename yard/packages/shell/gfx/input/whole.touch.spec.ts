// A page comes whole (src/app/whole.ts; as asked for every game, the Mac, 2026-12-24: "Nothing is shown half"), in both
// browsers, on a page of this test's own (whole-page.ts): the page he leaves stands on the glass until the picture of the
// next one is here, and takes no press meanwhile. What counts as missing, and for how long, is test/whole.test.ts. Why each of
// these is kept: test/KEEP.md.

import { join } from "node:path";
import type { Page, Route } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";
import { FILLS, PALE } from "../../src/ui/press-fill.ts";

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, "whole-page.ts"), formats: ["iife"], name: "Whole" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});
test.use({ viewport: { width: 750, height: 340 }, deviceScaleFactor: 1 });

type Win = { Whole: typeof import("./whole-page.ts") };
const GREEN = `<svg xmlns="http://www.w3.org/2000/svg" width="75" height="34"><rect width="75" height="34" fill="rgb(0,200,0)"/></svg>`;

/** The page on its title, or on the one that stands before its script (`early`), and the picture of the next one held back until `come`. */
async function up(page: Page, early = false): Promise<{ readonly come: () => Promise<void>; readonly asked: () => readonly string[] }> {
  const held: Route[] = [], asked: string[] = [];
  let comes = false;
  const give = (r: Route) => r.fulfill({ contentType: "image/svg+xml", headers: { "access-control-allow-origin": "*", "cache-control": "max-age=600" }, body: GREEN });
  await page.route("http://pictures.test/**", async (r) => {
    asked.push(new URL(r.request().url()).pathname.slice(1, -4));
    if (comes) await give(r);
    else held.push(r);
  });
  // An address of its own, for a page that keeps things in its browser.
  await page.route("http://game.test/", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>One page after another</title><body>` }));
  await page.goto("http://game.test/");
  await page.addScriptTag({ content: `${code}\nwindow.Whole = Whole;` });
  await page.evaluate((early) => (window as unknown as Win).Whole[early ? "putUpEarly" : "putUp"](), early);
  return { asked: () => asked, come: async () => ((comes = true), void (await Promise.all(held.splice(0).map(give)))) };
}
const go = (page: Page, to: string) => page.evaluate((to) => (window as unknown as Win).Whole.go(to), to);
const now = (page: Page) => page.evaluate(() => (window as unknown as Win).Whole.now());
/** The colour on the glass at a place: what he sees, whatever the page holds by now. */
async function glass(page: Page, x: number, y: number): Promise<readonly number[]> {
  const png = (await page.screenshot({ clip: { x, y, width: 4, height: 4 } })).toString("base64");
  return page.evaluate(async (png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d")!;
    c.drawImage(img, 0, 0);
    return [...c.getImageData(1, 1, 1, 1).data];
  }, png);
}
/** Both ends of the button, which is all but white from 20 to 420 with nothing green behind it, by the glass's green: bright where what it leads to has come, pale where that is on its way. */
const ends = async (page: Page) => [(await glass(page, 24, 30))[1]!, (await glass(page, 412, 30))[1]!] as const;
const BRIGHT = 250, PALER = Math.round((BRIGHT * PALE) / 100);
/** What stands on it in the middle of the page. */
async function seen(page: Page): Promise<string> {
  const [r, g, b] = await glass(page, 400, 200);
  return r! > 120 ? "the title" : g! > 120 ? "the picture" : b! > 120 ? "the bare page" : `${r} ${g} ${b}`;
}

for (const [to, how] of [["shows", "is an image of it"], ["comes", "comes in with a move"], ["lies", "its sheet lays in it"]] as const)
  test(`the page he leaves stands until the next one's picture is here: one that ${how}`, async ({ page }) => {
    const { come, asked } = await up(page);
    await go(page, to);
    await expect.poll(async () => (await now(page)).waits).toBe(true);
    await page.waitForTimeout(700);
    // The next page is there under it and has asked for its picture. Nothing on it moves, and a press goes nowhere.
    expect([await now(page), asked()]).toEqual([{ page: to, waits: true, turning: "comes", presses: 0, turned: 2, moves: 0 }, [to]]);
    await page.touchscreen.tap(80, 50);
    expect([await seen(page), (await now(page)).presses]).toEqual(["the title", 0]);
    await come();
    await expect.poll(async () => (await now(page)).turning).toBeNull();
    await expect.poll(() => seen(page)).toBe("the picture");
    await page.touchscreen.tap(80, 50);
    await expect.poll(async () => await now(page)).toMatchObject({ waits: false, presses: 1, turned: 2 });
  });

test("a picture drawn for later, clear or under what he reads first, holds nothing up", async ({ page }) => {
  await up(page);
  for (const to of ["before", "under"]) {
    await go(page, to);
    await expect.poll(async () => (await now(page)).turning, { timeout: 2000 }).toBeNull();
    expect([to, (await now(page)).page, await seen(page)]).toEqual([to, to, "the bare page"]);
  }
});

// "Until then the page before it stays, with its pressed button", "The pressed button fills from left to right" (the Mac,
// 2026-12-24). Regression: photographed as the script came, the title lost its button's light in one game, and in another the
// button beside it lit up; and the page that came under it, which a game's sheet reads, would have changed what stood on it.
test("the title before the script stays, the button he pressed filling, until the page it leads to is whole", async ({ page }) => {
  const { come, asked } = await up(page, true);
  expect(await ends(page)).toEqual([BRIGHT, BRIGHT]);
  await page.touchscreen.tap(200, 50);
  await expect.poll(async () => (await ends(page))[1]).toBe(PALER);
  await page.evaluate(() => (window as unknown as Win).Whole.takesOver("story"));
  await expect.poll(async () => (await now(page)).waits).toBe(true);
  await page.waitForTimeout(700);
  // The story stands under it and has asked for its picture. The title is as he left it, and his button has come some way.
  expect([(await now(page)).page, asked(), await seen(page), await page.locator("[data-loading]").count()]).toEqual(["story", ["story"], "the title", 1]);
  expect(await ends(page)).toEqual([BRIGHT, PALER]);
  await page.touchscreen.tap(200, 50);
  expect((await now(page)).presses).toBe(0);
  await come();
  await expect.poll(async () => (await now(page)).turning).toBeNull();
  await expect.poll(() => seen(page)).toBe("the picture");
  expect(await page.evaluate(() => [document.querySelectorAll("body").length, document.querySelectorAll("[data-early]").length])).toEqual([1, 0]);
  await page.touchscreen.tap(200, 50);
  await expect.poll(async () => await now(page)).toMatchObject({ waits: false, presses: 1 });
});

// Regression (the owner's line, 2026-12-24): on a page of the script the control he pressed stood sunk for seconds, as if
// nothing went on; and (every press of two games filmed on a slow line, 2026-12-25) once the browser had its picture of that
// page nothing on it filled, HARD after an end stood grey, and the other buttons were as lit as his.
for (const [to, how, on] of [["needs", "is alive until what the next one cannot be drawn without", "title"], ["shows", "stands until the picture on the next one", "shows"]] as const)
  test(`the page he leaves ${how} is here, the button he pressed filling and the other dim`, async ({ page }) => {
    const { come, asked } = await up(page);
    await page.evaluate((to) => (window as unknown as Win).Whole.leadsTo(to), to);
    await page.touchscreen.tap(200, 50);
    await expect.poll(async () => await now(page)).toMatchObject({ page: on, waits: true, presses: 1 });
    await expect.poll(async () => await ends(page), { timeout: 2000 }).toEqual([BRIGHT, PALER]);
    await expect.poll(async () => (await glass(page, 600, 30))[1]!, { timeout: 2000 }).toBeLessThan(PALER + 10);
    expect([asked(), await seen(page)]).toEqual([[to], "the title"]);
    await come();
    await expect.poll(async () => (await now(page)).turning).toBeNull();
    await expect.poll(() => seen(page)).toBe("the picture");
    expect(await page.locator(`[${FILLS}], [data-down]`).count()).toBe(0);
    expect(await ends(page)).toEqual([BRIGHT, BRIGHT]);
  });

// Regression (played by the makers of one game on a loaded machine, 2026-12-24: 3 of 3): a press that went down before the
// script took the page over and came up after it was lost, though the button had answered.
for (const by of ["mouse", "finger"] as const)
  test(`a press that is under way as the script stands is his press on the title (${by})`, async ({ page, browserName }) => {
    test.skip(by === "finger" && browserName !== "chromium", "only one of the browsers lets a test hold a finger down");
    const { come } = await up(page, true);
    const finger = by === "finger" ? await page.context().newCDPSession(page) : null;
    if (finger === null) await page.mouse.move(200, 50).then(() => page.mouse.down());
    else await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: 50 }] });
    await page.evaluate(() => (window as unknown as Win).Whole.takesOver("story"));
    await page.waitForTimeout(300);
    // His page stands until he lets go.
    expect([await seen(page), await page.locator("[data-early]").count()]).toEqual(["the title", 1]);
    if (finger === null) await page.mouse.up();
    else await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(async () => (await now(page)).page).toBe("story");
    await come();
    await expect.poll(() => seen(page)).toBe("the picture");
  });

test("a finger that rests on the title holds the script up for a moment and no longer", async ({ page }) => {
  await up(page, true);
  await page.mouse.move(400, 200);
  await page.mouse.down();
  await page.evaluate(() => (window as unknown as Win).Whole.takesOver("story"));
  await expect.poll(async () => page.locator("[data-early]").count(), { timeout: 4000 }).toBe(0);
  expect(await now(page)).toMatchObject({ page: "title", waits: false });
});
