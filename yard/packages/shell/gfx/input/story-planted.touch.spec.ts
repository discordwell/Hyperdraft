// The opening story before the script (src/app/early-story.ts; as asked for every game by the Mac, 2026-12-24: "the page
// before the script goes on past START to the story's first words and its picture"), in both browsers, on a small game of this
// test's own (story-game.tsx) built as a build does it: its page, the story's file, the game's whole script, and each of its
// files held back for as long as the test likes. What the real games' stories look like as the script comes: story-ways.ts.
// Why each of these is kept: test/KEEP.md.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Plugin } from "vite";
import { build, runnerImport } from "vite";

// WebKit does not say that a page's letters are there while its script is held, and a picture of it would wait for that.
process.env["PW_TEST_SCREENSHOT_NO_FONTS_READY"] = "1";

const HERE = import.meta.dirname, SHELL = join(HERE, "../..");
const GAMES = join(SHELL, "../../games");
/** Three pictures there are: the covers of games, each a file of its own. */
const COVERS = readdirSync(GAMES).map((id) => join(GAMES, id, "cover.webp")).filter(existsSync);
const FILES = Object.fromEntries(["one", "two", "three"].map((name, n) => [name, COVERS[n]!]));

/** The files the game's script comes in besides its first, each a good part of what a slow line brings in a second. */
const PARTS = ["part-1.js", "part-2.js", "part-3.js", "part-4.js", "part-5.js"] as const;

/** The page as a build writes it, its two scripts, the game's and the story's, and the sounds of its buttons. */
let page_ = "", game = "", story = "", sounds: Uint8Array;
test.beforeAll(async () => {
  test.setTimeout(120_000);
  const named: Plugin = { name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? join(HERE, "story-game.tsx") : null) };
  const define = { "process.env.NODE_ENV": `"production"`, "import.meta.env.VITE_YARD_GAME": `"tiny"`, "import.meta.env.VITE_YARD_RUNLOG": `"off"` };
  const made = await build({ root: SHELL, configFile: false, logLevel: "error", plugins: [named], define, build: { write: false, rolldownOptions: { input: join(SHELL, "src/main.tsx"), output: { codeSplitting: false } } } } as never);
  game = ([made].flat() as { readonly output: readonly { readonly type: string; readonly code?: string }[] }[])[0]!.output.find((o) => o.type === "chunk")!.code!;
  (globalThis as { storyFiles?: unknown }).storyFiles = FILES;
  const { module } = await runnerImport<typeof import("./story-draws.ts")>(join(HERE, "story-draws.ts"), { root: SHELL, configFile: false, logLevel: "error" });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tiny</title>${PARTS.map((f) => `<link rel="modulepreload" crossorigin href="./assets/${f}">`).join("")}</head><body data-page-kind="title"><div id="root"></div><script type="module" crossorigin src="./assets/game.js"></script></body></html>`;
  ({ html: page_, story, sounds } = await module.drawn(html));
});
test.use({ viewport: { width: 750, height: 340 }, deviceScaleFactor: 1 });

/** A run is named by the browser (`crypto.randomUUID`), which only a page at such an address may ask for. */
const AT = "https://story.test/";
const REGULAR = '[data-control="new-regular"]', HARD = '[data-control="new-hard"]', CONTINUE = '[data-control="intro-continue"]', SKIP = '[data-control="intro-skip"]';
type File = "game.js" | "story.js" | "press.wav" | "one.webp" | "two.webp" | "three.webp" | (typeof PARTS)[number];

/** Opens the page with these of its files held back until they are let come (`lets`), or lost. `keeps`: what the browser keeps already. `slow`: as over a line whose page took a second to come. */
async function open(page: Page, o: { readonly slow?: boolean; readonly held?: readonly File[]; readonly lost?: readonly File[]; readonly keeps?: Readonly<Record<string, string>> } = {}) {
  const asked: string[] = [], gates = new Map<string, () => void>(), waits = new Map((o.held ?? []).map((f) => [f as string, new Promise<void>((on) => gates.set(f, on))]));
  await page.route(`${AT}**`, async (r) => {
    const name = new URL(r.request().url()).pathname.split("/").at(-1)!;
    if (name === "") return r.fulfill({ contentType: "text/html", body: page_ });
    asked.push(name);
    await waits.get(name);
    if ((o.lost as readonly string[] | undefined)?.includes(name)) return r.abort();
    if (name.endsWith(".js")) return r.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: name === "game.js" ? game : name === "story.js" ? story : "export {};" });
    if (name === "press.wav") return r.fulfill({ contentType: "audio/wav", body: Buffer.from(sounds) });
    if (name.endsWith(".webp")) return r.fulfill({ contentType: "image/webp", headers: { "cache-control": "max-age=600" }, body: readFileSync(FILES[name.slice(0, -".webp".length)]!) });
    return r.fulfill({ status: 404 });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript((keeps) => {
    for (const [k, v] of Object.entries(keeps)) localStorage.setItem(k, v);
  }, o.keeps ?? {});
  if (o.slow === true)
    await page.addInitScript(() => {
      const read = performance.getEntriesByType.bind(performance), came = { requestStart: 5, responseStart: 355, responseEnd: 1100, encodedBodySize: 51_200, transferSize: 51_500 };
      performance.getEntriesByType = (type) => (type === "navigation" ? [came as unknown as PerformanceEntry] : read(type));
    });
  await page.goto(AT, { waitUntil: "commit" });
  await page.locator(REGULAR).last().waitFor();
  return { asked, errors, lets: (...files: File[]) => files.forEach((f) => gates.get(f)!()) };
}

/** The button of this name on the glass: the page before the script lies over the script's. */
const on = (page: Page, what: string) => page.locator(`:is([data-early]:not([inert] *), html:not(:has([data-early])) [data-region="app"]) ${what}`).last();
async function tap(page: Page, what: string, times = 1): Promise<void> {
  // The script may take the page over between a look and the next.
  let box: Awaited<ReturnType<ReturnType<typeof on>["boundingBox"]>> = null;
  await expect.poll(async () => (box = await on(page, what).boundingBox())).not.toBeNull();
  // Both at once: one after the other a slow machine makes two presses of them.
  await Promise.all(Array.from({ length: times }, () => page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2)));
}
/** What stands on the glass: the story's screen, or "title", or "the run"; its picture, the file or its small copy; which button is kept, and whether the script's page is it. */
const glass = (page: Page) =>
  page.evaluate(() => {
    const early = [...document.querySelectorAll("[data-early]")].filter((e) => e.closest("[inert]") === null).at(-1), top = early ?? document.querySelector('[data-region="app"]')!;
    const story = top.querySelector<HTMLElement>("[data-intro-screen]"), src = story?.querySelector("img")?.getAttribute("src") ?? null;
    return {
      on: story !== null ? Number(story.dataset["introScreen"]) : top.querySelector('[data-control="new-regular"]') !== null ? "title" : "the run",
      picture: src === null ? null : src.startsWith("data:") ? "its copy" : src.split("/").at(-1)!,
      kept: top.querySelector("[data-kept-press]")?.getAttribute("data-control") ?? null,
      by: early === undefined ? "the script" : "the page",
    };
  });
const ALL: readonly File[] = ["one.webp", "two.webp", "three.webp"];

test("a page of it comes once its picture is here, and until then the page before it stands with its button filling", async ({ page }) => {
  const { lets, asked, errors } = await open(page, { held: ["game.js", ...ALL] });
  // Its file and its first picture are asked for before he has pressed anything, and no other picture of it.
  await expect.poll(() => asked).toEqual(expect.arrayContaining(["story.js", "one.webp"]));
  expect(asked).not.toContain("two.webp");
  await tap(page, REGULAR);
  await page.waitForTimeout(600);
  expect(await glass(page)).toMatchObject({ on: "title", kept: "new-regular" });
  lets("one.webp");
  await expect.poll(() => glass(page)).toEqual({ on: 1, picture: "one.webp", kept: null, by: "the page" });
  // The next one's picture is asked for as he comes to read this one.
  await expect.poll(() => asked).toContain("two.webp");
  await page.waitForTimeout(600);
  await tap(page, CONTINUE);
  await page.waitForTimeout(600);
  expect(await glass(page)).toMatchObject({ on: 1, kept: "intro-continue" });
  lets("two.webp");
  await expect.poll(() => glass(page)).toEqual({ on: 2, picture: "two.webp", kept: null, by: "the page" });
  expect(errors).toEqual([]);
});

// Regressions, all measured on the owner's line (2026-12-25): with every file asked for at once the story's first page came after
// the script; with the whole of that page before the script the tutorial came 1 to 2.4 s later than without a story, and a run
// he skipped the story for up to 8 s.
test("on a slow line the script's files come beside the story until he presses for it, then behind what he comes to next, and all of them at once when he goes past it", async ({ page }) => {
  const { lets, asked } = await open(page, { slow: true, held: ["game.js", "story.js", ...ALL, ...PARTS] });
  const scripts = () => asked.filter((f) => f === "game.js" || f.startsWith("part-")).length, all = PARTS.length + 1;
  await expect.poll(() => asked).toEqual(expect.arrayContaining(["story.js", "one.webp"]));
  const first = scripts();
  expect([first > 1, first < all]).toEqual([true, true]);
  lets("part-1.js");
  await expect.poll(scripts).toBeGreaterThan(first);
  await tap(page, REGULAR);
  await page.waitForTimeout(300);
  const pressed = scripts();
  // One of them goes on coming: with nothing under way the next is asked for as his page is due by the line's own speed.
  lets("part-2.js");
  await page.waitForTimeout(600);
  expect([scripts(), asked.includes("two.webp")]).toEqual([pressed, false]);
  lets("story.js", "one.webp");
  await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
  await expect.poll(() => asked).toContain("two.webp");
  expect(scripts()).toBeLessThan(all);
  await page.waitForTimeout(600);
  await tap(page, SKIP);
  await expect.poll(scripts).toBe(all);
  lets("two.webp", "game.js", "part-3.js", "part-4.js", "part-5.js");
  await expect.poll(() => glass(page)).toMatchObject({ on: "the run" });
  expect(asked).not.toContain("three.webp");
});

test("a page whose picture does not come stands after five seconds in its small copy, never in an empty box, and the picture takes its place when it comes", async ({ page }) => {
  const { lets } = await open(page, { held: ["game.js", ...ALL] });
  await page.waitForTimeout(500);
  const from = Date.now();
  await tap(page, REGULAR);
  await page.waitForTimeout(4000);
  expect(await glass(page)).toMatchObject({ on: "title", kept: "new-regular" });
  await expect.poll(() => glass(page)).toEqual({ on: 1, picture: "its copy", kept: null, by: "the page" });
  expect(Date.now() - from).toBeLessThan(6500);
  expect(await on(page, "[data-intro-screen] img").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  lets("one.webp");
  await expect.poll(() => glass(page)).toMatchObject({ on: 1, picture: "one.webp" });
});

test("the script takes it over on the page he is on: its moves go on, the keyboard stays on its button, and CONTINUE leads on", async ({ page }) => {
  const { lets, errors } = await open(page, { held: ["game.js"] });
  await tap(page, REGULAR);
  await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
  await page.waitForTimeout(600);
  await tap(page, CONTINUE);
  await expect.poll(() => glass(page)).toMatchObject({ on: 2, by: "the page" });
  await page.waitForTimeout(1500);
  // By the clock the moves go by: a machine under load draws some frames late.
  const sways = () => page.evaluate(() => ({ at: Number(document.timeline.currentTime), move: Number(document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "story-sways").at(-1)?.currentTime) }));
  // Of a plate of one colour.
  const plate = async () => ((r) => page.screenshot({ clip: { x: r!.x + 6, y: r!.y + 6, width: 8, height: 8 } }))(await on(page, "[data-steps]").boundingBox());
  const stood = await plate(), was = await sways();
  lets("game.js");
  await expect.poll(() => glass(page)).toEqual({ on: 2, picture: "two.webp", kept: null, by: "the script" });
  const is = await sways();
  // It has gone on by as long as has gone by. Regression (2026-12-25): on a busy machine it went back by a sixth of a second, as long as the script's page took to be painted.
  expect(Math.abs(is.move - was.move - (is.at - was.at))).toBeLessThan(5);
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-control"))).toBe("intro-continue");
  // The page of the run is drawn under it by and by, strip by strip (src/app/Under.tsx), and nothing of that comes over it.
  await page.waitForFunction(() => document.querySelector("[data-curtain]")?.closest('[style*="clip:"]') === null);
  expect((await plate()).equals(stood)).toBe(true);
  await tap(page, CONTINUE);
  await expect.poll(() => glass(page)).toMatchObject({ on: 3, by: "the script" });
  await page.waitForTimeout(600);
  await tap(page, CONTINUE);
  await expect.poll(() => glass(page)).toMatchObject({ on: "the run" });
  expect(errors).toEqual([]);
});

test("in a window of a size between those it was drawn at a thing the game lays out in steps does not jump as the script comes: the page stands until he goes on", async ({ page }) => {
  await page.setViewportSize({ width: 797, height: 352 });
  const { lets } = await open(page, { held: ["game.js"] });
  await tap(page, REGULAR);
  await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
  const steps = () => page.evaluate(() => [...document.querySelectorAll("[data-steps]")].map((e) => Math.round(e.getBoundingClientRect().left)));
  const [stood] = await steps();
  lets("game.js");
  await expect.poll(async () => (await steps()).length).toBe(2);
  await page.waitForTimeout(1200);
  // It would have: the script's own has it elsewhere, under this one.
  expect(Math.abs((await steps())[0]! - (await steps())[1]!)).toBeGreaterThan(2);
  expect(await steps()).toContain(stood);
  expect(await glass(page)).toMatchObject({ on: 1, by: "the page" });
  await tap(page, CONTINUE);
  await expect.poll(() => glass(page)).toMatchObject({ on: 2, by: "the script" });
  expect(await steps()).toHaveLength(1);
});

test("two quick presses turn one page, on the page before the script and as the script takes it over", async ({ page }) => {
  const { lets } = await open(page, { held: ["game.js"] });
  await page.waitForTimeout(700);
  await tap(page, REGULAR, 2);
  await page.waitForTimeout(900);
  expect(await glass(page)).toMatchObject({ on: 1 });
  await tap(page, CONTINUE, 2);
  await page.waitForTimeout(900);
  expect(await glass(page)).toMatchObject({ on: 2 });
  lets("game.js");
  await expect.poll(() => glass(page)).toMatchObject({ on: 2, by: "the script" });
});

// Regression (the leads of two games on a slow line, 2026-12-25): the first press of a visit made no sound in any game.
test("a press is heard at once by the game's own sound for it, before the script as after, and one made before that was here is never heard late", async ({ page }) => {
  await page.addInitScript(() => {
    const heard: string[] = ((globalThis as { heard?: string[] }).heard = []), starts = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...at) {
      heard.push(document.querySelector("body[data-early], body [data-early]") !== null ? "the page" : "the script");
      starts.apply(this, at);
    };
  });
  const heard = () => page.evaluate(() => (globalThis as { heard?: string[] }).heard);
  const { lets } = await open(page, { held: ["game.js", "press.wav", "two.webp"] });
  await tap(page, REGULAR);
  await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
  lets("press.wav");
  await page.waitForTimeout(900);
  expect(await heard()).toEqual([]);
  await tap(page, CONTINUE);
  await expect.poll(heard).toEqual(["the page"]);
  // The script is here, and waits for the page he has pressed for.
  lets("game.js");
  await page.waitForTimeout(900);
  await tap(page, SKIP);
  await expect.poll(() => glass(page)).toMatchObject({ on: "the run", by: "the script" });
  await page.waitForTimeout(900);
  expect(await heard()).toEqual(["the page", "the page"]);
  await tap(page, '[data-control="settings"]');
  await expect.poll(heard).toEqual(["the page", "the page", "the script"]);
});

for (const [what, by] of [["SKIP", SKIP], ["Escape", null]] as const)
  test(`${what} is kept until the run is there, and the run is on the difficulty he pressed`, async ({ page }) => {
    const { lets } = await open(page, { held: ["game.js"] });
    await tap(page, HARD);
    await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
    await page.waitForTimeout(600);
    if (by === null) await page.keyboard.press("Escape");
    else await tap(page, by);
    await page.waitForTimeout(400);
    expect(await glass(page)).toEqual({ on: 1, picture: "one.webp", kept: "intro-skip", by: "the page" });
    lets("game.js");
    await expect.poll(() => glass(page)).toMatchObject({ on: "the run", by: "the script" });
    expect(await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith(".save")).map(([, v]) => (JSON.parse(v) as { run?: { difficulty?: string } }).run?.difficulty))).toEqual(["hard"]);
  });

// Regression (seen while the press's sound was made, 2026-12-25): SKIP stood for as long as the picture of the page he had pressed for took.
test("SKIP leads into the run at once where the script is here and waits for the page he pressed for before", async ({ page }) => {
  const { lets } = await open(page, { held: ["game.js", "two.webp"] });
  await tap(page, REGULAR);
  await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
  await page.waitForTimeout(600);
  await tap(page, CONTINUE);
  lets("game.js");
  await page.waitForTimeout(900);
  expect(await glass(page)).toMatchObject({ on: 1, by: "the page" });
  await tap(page, SKIP);
  await expect.poll(() => glass(page), { timeout: 2500 }).toMatchObject({ on: "the run", by: "the script" });
});

test("the last CONTINUE is kept too, and leads into the run", async ({ page }) => {
  const { lets } = await open(page, { held: ["game.js"] });
  await tap(page, REGULAR);
  for (const n of [1, 2, 3]) {
    await expect.poll(() => glass(page)).toMatchObject({ on: n });
    await page.waitForTimeout(600);
    await tap(page, CONTINUE);
  }
  await expect.poll(() => glass(page)).toMatchObject({ on: 3, kept: "intro-continue", by: "the page" });
  lets("game.js");
  await expect.poll(() => glass(page)).toMatchObject({ on: "the run", by: "the script" });
});

test("a story whose file is lost waits for the script as it always did, and is told whole", async ({ page }) => {
  const { lets } = await open(page, { held: ["game.js"], lost: ["story.js"] });
  await tap(page, REGULAR);
  await page.waitForTimeout(800);
  expect(await glass(page)).toMatchObject({ on: "title", kept: "new-regular" });
  lets("game.js");
  await expect.poll(() => glass(page)).toMatchObject({ on: 1, by: "the script" });
});

test("who has begun a run before is told no story, and its file is not asked for", async ({ page }) => {
  const first = await open(page);
  await tap(page, REGULAR);
  await expect.poll(() => glass(page)).toMatchObject({ on: 1 });
  await page.waitForTimeout(600);
  await expect.poll(() => glass(page)).toMatchObject({ by: "the script" });
  await tap(page, SKIP);
  await expect.poll(() => glass(page)).toMatchObject({ on: "the run" });
  first.asked.length = 0;
  await page.reload();
  await expect.poll(() => glass(page)).toMatchObject({ on: "title", by: "the script" });
  expect(first.asked).not.toContain("story.js");
});
