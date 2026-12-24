// A page comes whole (src/app/whole.ts; as asked for every game, the Mac, 2026-12-24: "Nothing is shown half"), in both
// browsers, on a page of this test's own (whole-page.ts): the page he leaves stands on the glass until the picture of the
// next one is here, and takes no press meanwhile. What counts as missing on a page with no browser is test/whole.test.ts.

import { join } from "node:path";
import type { Page, Route } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";
import { LONGEST_MS } from "../../src/app/whole.ts";

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, "whole-page.ts"), formats: ["iife"], name: "Whole" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});
test.use({ viewport: { width: 750, height: 340 }, deviceScaleFactor: 1 });

type Win = { Whole: typeof import("./whole-page.ts") };
const GREEN = `<svg xmlns="http://www.w3.org/2000/svg" width="75" height="34"><rect width="75" height="34" fill="rgb(0,200,0)"/></svg>`;

/** The page on its title, and the picture of the next one held back until `come`. */
async function up(page: Page, slow = true): Promise<{ readonly come: () => Promise<void>; readonly asked: () => readonly string[] }> {
  const held: Route[] = [], asked: string[] = [];
  let comes = false;
  const give = (r: Route) => r.fulfill({ contentType: "image/svg+xml", headers: { "access-control-allow-origin": "*", "cache-control": "max-age=600" }, body: GREEN });
  await page.route("http://pictures.test/**", async (r) => {
    asked.push(new URL(r.request().url()).pathname.slice(1, -4));
    if (comes) await give(r);
    else held.push(r);
  });
  await page.setContent("<!doctype html><title>One page after another</title>");
  await page.addScriptTag({ content: `${code}\nwindow.Whole = Whole;` });
  await page.evaluate((s) => (window as unknown as Win).Whole.putUp(s), slow);
  return { asked: () => asked, come: async () => ((comes = true), void (await Promise.all(held.splice(0).map(give)))) };
}
const go = (page: Page, to: string) => page.evaluate((to) => (window as unknown as Win).Whole.go(to), to);
const now = (page: Page) => page.evaluate(() => (window as unknown as Win).Whole.now());
/** The colour on the glass in the middle of the page: what he sees, whatever the page holds by now. */
async function seen(page: Page): Promise<string> {
  const png = (await page.screenshot({ clip: { x: 400, y: 200, width: 4, height: 4 } })).toString("base64");
  const [r, g, b] = await page.evaluate(async (png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = document.createElement("canvas").getContext("2d")!;
    c.drawImage(img, 0, 0);
    return [...c.getImageData(1, 1, 1, 1).data];
  }, png);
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

test("a page whose picture does not come is shown after five seconds all the same", async ({ page }) => {
  await up(page);
  const from = Date.now();
  await go(page, "shows");
  await expect.poll(async () => (await now(page)).waits).toBe(true);
  await expect.poll(async () => (await now(page)).turning, { timeout: LONGEST_MS * 2, intervals: [50] }).toBeNull();
  expect(Date.now() - from).toBeGreaterThan(LONGEST_MS - 300);
  expect(await seen(page)).toBe("the bare page");
});

test("a picture drawn for later, clear or under what he reads first, holds nothing up", async ({ page }) => {
  await up(page);
  for (const to of ["before", "under"]) {
    await go(page, to);
    await expect.poll(async () => (await now(page)).turning, { timeout: 2000 }).toBeNull();
    expect([to, (await now(page)).page, await seen(page)]).toEqual([to, to, "the bare page"]);
  }
});

test("what a page's sheet lays in it is not looked for on a line where everything comes at once", async ({ page }) => {
  await up(page, false);
  await go(page, "lies");
  await expect.poll(async () => (await now(page)).turning, { timeout: 2000 }).toBeNull();
  expect((await now(page)).page).toBe("lies");
});
