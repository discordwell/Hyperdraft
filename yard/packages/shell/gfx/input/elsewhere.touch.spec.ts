// A game's files from a second, faster place (scripts/roguelike/from-elsewhere.mjs; the Mac, 2026-12-24), in both browsers and on
// two ports: a small build of this test's own (elsewhere-page.ts), whose page is made as a game's is, gets all it needs from
// there, and goes on by itself where the place refuses, says nothing, lacks a file or goes away. With YARD_GAME, that game's
// build too: nothing it loads by itself may count on lying beside its page.

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { clientOf, readManifest } from "../../../core/node/manifest.ts";
import type { Elsewhere, Place, Way } from "./elsewhere-page.ts";
import { HOSTS, HUM, PROGRAM, SINGLE, WHOLE, place, plant } from "./elsewhere-page.ts";

test.skip(!existsSync(PROGRAM), "the site's scripts are not in this copy");
test.use({ viewport: { width: 750, height: 340 }, deviceScaleFactor: 1 });

type Said = Readonly<Record<string, unknown>>;
/** What the page says once all of it has come, read as it draws a frame: a page that draws none never says it. */
const said = (page: Page) => page.waitForFunction(() => (window as unknown as { __said?: Said }).__said, null, { timeout: 25_000 }).then((h) => h.jsonValue() as Promise<Said>);
const draw = (page: Page, name: string) => page.evaluate((n) => (window as unknown as { __draw: (n: string) => Promise<string> }).__draw(n), name);
const files = (p: Place) => [...new Set(p.asked.filter((f) => f.startsWith("assets/")))].sort();

let ends: (() => unknown)[] = [];
test.afterEach(async () => {
  for (const end of ends.splice(0).reverse()) await end();
});

/** The build in `dir` on two ports, its page naming the second. */
async function two(dir: string): Promise<{ readonly own: Place; readonly other: Place; readonly program: Elsewhere; readonly at: string }> {
  const program = (await import(PROGRAM)) as Elsewhere;
  const other = await place(dir, program.HEADERS);
  const second = program.secondFiles(dir, `http://${HOSTS.other}:${other.port}/`);
  const own = await place(dir, {}, () => second);
  ends.push(() => own.close(), () => other.close());
  return { own, other, program, at: `http://${HOSTS.own}:${own.port}/` };
}
async function small(way: Way = "template") {
  const dir = mkdtempSync(join(tmpdir(), "elsewhere-"));
  ends.push(() => rmSync(dir, { recursive: true, force: true }));
  plant(dir, way);
  return two(dir);
}

for (const way of ["template", "tag"] as const)
  test(`every file comes from the second place, and each does there what it does beside the page (${way})`, async ({ page, browserName }) => {
    const { own, other, at } = await small(way);
    await page.goto(at);
    expect(await said(page)).toEqual(WHOLE);
    // Safari's engine plays a loop once from a place that sends no parts of a file: a track comes from the page's own server there.
    expect(files(own)).toEqual(browserName === "webkit" ? [HUM] : []);
    expect(files(other)).toEqual(expect.arrayContaining([...Object.values(SINGLE), "assets/index-aaaaaaaa.js", "assets/later-aaaaaaaa.js", "assets/named-aaaaaaaa.gif", "assets/part-aaaaaaaa.js", "assets/tool-aaaaaaaa.json"]));
    expect(files(other)).not.toContain("assets/sheet-aaaaaaaa.css");
  });

test("where the second place refuses, all of it comes from the page's own server at once", async ({ page }) => {
  const { own, other, at, program } = await small();
  await other.answers("down");
  const began = Date.now();
  await page.goto(at);
  expect(await said(page)).toEqual(WHOLE);
  expect(Date.now() - began).toBeLessThan(program.PATIENCE_MS);
  expect(files(own)).toEqual(expect.arrayContaining([...Object.values(SINGLE), HUM, "assets/index-aaaaaaaa.js", "assets/later-aaaaaaaa.js", "assets/named-aaaaaaaa.gif", "assets/part-aaaaaaaa.js"]));
});

test("where it says nothing, after a few seconds, and the next page waits for it no more", async ({ page, context }) => {
  const { own, other, at, program } = await small();
  await other.answers("silent");
  await page.goto(at, { waitUntil: "commit" });
  // The page's own words are on the glass meanwhile: this too is read as a frame is drawn.
  await page.waitForFunction(() => document.querySelector("#sheet") !== null, null, { timeout: program.PATIENCE_MS - 500 });
  expect(await said(page)).toEqual(WHOLE);
  expect(files(own)).toContain("assets/index-aaaaaaaa.js");
  const next = await context.newPage(), began = Date.now();
  await next.goto(at, { waitUntil: "commit" });
  expect(await said(next)).toEqual(WHOLE);
  expect(Date.now() - began).toBeLessThan(program.PATIENCE_MS);
});

test("one file that is not there comes from the page's own server, and the third says the place is gone", async ({ page, browserName }) => {
  const { own, other, at } = await small();
  // A worker's file is asked for by the worker, who says nothing of it; and what a worker from here asks for comes from here.
  const { fetched, worker, ...others } = SINGLE;
  await other.answers([fetched, worker]);
  await page.goto(at);
  expect(await said(page)).toEqual(WHOLE);
  expect(files(own)).toEqual([...(browserName === "webkit" ? [HUM] : []), fetched, worker, "assets/tool-aaaaaaaa.json"].sort());
  expect(await draw(page, "late-aaaaaaaa.gif")).toBe(WHOLE.drawn);
  expect(files(other)).toContain("assets/late-aaaaaaaa.gif");
  own.asked.length = other.asked.length = 0;
  await other.answers([fetched, ...Object.values(others)]);
  const next = await page.context().browser()!.newPage();
  ends.push(() => next.close());
  await next.goto(at);
  expect(await said(next)).toEqual(WHOLE);
  expect(await draw(next, "late-aaaaaaaa.gif")).toBe(WHOLE.drawn);
  expect(files(own)).toContain("assets/late-aaaaaaaa.gif");
  expect(files(other)).not.toContain("assets/late-aaaaaaaa.gif");
});

test("a place that goes away in the middle of a visit is not missed", async ({ page }) => {
  const { own, other, at } = await small();
  await page.goto(at);
  expect(await said(page)).toEqual(WHOLE);
  await other.answers("down");
  expect(await draw(page, "late-aaaaaaaa.gif")).toBe(WHOLE.drawn);
  expect(await draw(page, "late2-aaaaaaaa.gif")).toBe(WHOLE.drawn);
  expect(files(own)).toEqual(expect.arrayContaining(["assets/late-aaaaaaaa.gif", "assets/late2-aaaaaaaa.gif"]));
});

// Seen as one visit in ten of a slow machine whose second place lacked several files (2026-12-25): a browser tells of a failed
// sheet a little after it failed, and the link had been given the page's own address in between.
test("a later sheet comes from the page's own server too where the place is given up before the sheet's failure is told", async ({ page }) => {
  const { own, at } = await small();
  await page.goto(at);
  expect(await said(page)).toEqual(WHOLE);
  const heard = await page.evaluate((name) => new Promise<string>((on) => {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL(name, document.baseURI).href;
    sheet.onload = () => on("it came");
    sheet.onerror = () => on("it failed");
    document.head.append(sheet);
    dispatchEvent(new Event("vite:preloadError"));
    sheet.dispatchEvent(new Event("error"));
  }), SINGLE.sheetLater);
  expect(heard).toBe("it came");
  expect(files(own)).toContain(SINGLE.sheetLater);
});

const GAME = process.env["YARD_GAME"] ?? "";
test("a built game begins a run with every file from the second place", async ({ page, browserName }) => {
  test.skip(GAME === "", "YARD_GAME names a built game");
  test.setTimeout(180_000);
  const manifest = readManifest(GAME), client = clientOf(manifest);
  if (client === null || client.kind !== "shell") throw new Error(`${GAME}'s client is not one the shell draws`);
  const { own, at } = await two(join(manifest.root, client.dist));
  const wrong: string[] = [];
  page.on("pageerror", (e) => wrong.push(e.message));
  page.on("console", (m) => void (/CORS|cross-origin|taint|insecure/i.test(m.text()) && wrong.push(m.text())));
  await page.goto(at);
  await page.locator('[data-control="new-regular"], [data-control="new-run"], [data-control="start"]').first().click();
  await page.waitForFunction(() => {
    const { pageKind: kind, pageOver: over } = document.body.dataset;
    return document.querySelector('[data-region="app"]') !== null && !document.documentElement.hasAttribute("data-waits") && ((kind !== undefined && kind !== "title") || (over ?? "").startsWith("intro"));
  }, null, { timeout: 120_000 });
  await page.waitForTimeout(3000);
  expect(wrong).toEqual([]);
  expect(files(own).filter((f) => browserName !== "webkit" || !/\.(?:webm|ogg|mp3|m4a|wav)$/.test(f))).toEqual([]);
});
