// A tab left open while a newer build goes live (src/app/newest.ts), as a player has it: one press that begins a run, and it is
// the newer build's. Regression (the owner's evening, 2026-12-23): he had asked for a rule, had it on the site thirty-five
// minutes later, began a run in the tab he had open, and played the game without it. Where it stays with the older build (no
// line, a run to go on with) is in test/newest.test.ts.
//
// The build served is the newer one. The older is the same page with its files in a folder of their own and its first script by
// another name, as one built from other sources has: a page knows its build by that name.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Difficulty } from "../../src/game.ts";

/** What stands on a title and nowhere else: the first press on the way to a run (src/app/starts.ts). */
const TITLE = '[data-control="new-regular"][data-move-on="start"], [data-control="new-run"]';
/** The presses that lead to a run on a difficulty, the last of which begins it: one on a title that starts its runs, three on one with a new-run page behind it. */
async function waysTo(page: Page, difficulty: Difficulty): Promise<readonly string[]> {
  const own = `[data-control="new-${difficulty}"]`;
  return (await page.locator(own).count()) > 0 ? [own] : ['[data-control="new-run"]', `[data-setting="difficulty-${difficulty}"]`, '[data-control="start"]'];
}
const OLDER = "aaaaaaaa";
const NEWER = "bbbbbbbb";

type Site = {
  /** The build that stands at the page's address. */
  live: "older" | "newer";
  /** How often a page has asked which build that is. */
  asks: number;
  /** Scripts wait for this. */
  held?: Promise<void>;
};

/** Opens the older build, and gives what stands there from then on. */
async function opened(page: Page): Promise<Site> {
  const site: Site = { live: "older", asks: 0 };
  const script = /<(?:script type="module"[^>]* src|link [^>]*data-early-script href)="\.\/([^"]+)"/.exec(await (await page.request.get("index.html")).text())![1]!;
  const name = script.replace("assets/", ""), was = (text: string): string => text.replaceAll(name, `was-${name}`);
  await page.route(/\/index\.html$/, async (r) => {
    const body = await (await page.request.get("index.html")).text();
    await r.fulfill({ contentType: "text/html; charset=utf-8", body: site.live === "older" ? was(body.replaceAll("./assets/", "./older/")) : body });
  });
  await page.route(/\/older\//, async (r) => {
    const response = await page.request.get(r.request().url().replace("/older/", "/assets/").replace("/was-", "/"));
    await r.fulfill(r.request().url().endsWith(".js") ? { response, body: was(await response.text()) } : { response });
  });
  await page.route(/\/assets\/[^/]+\.js$/, async (r) => {
    await site.held;
    await r.continue();
  });
  await page.route("**/build.json", async (r) => {
    await r.fulfill({ json: site.live === "older" ? { commit: OLDER, page: `older/was-${name}` } : { commit: NEWER, page: script } });
    site.asks++;
  });
  await page.goto("index.html");
  await expect(page.locator(TITLE).first()).toBeVisible();
  await expect(page).toHaveTitle(new RegExp(OLDER));
  // It asks again as it is shown. On a slow machine the test's newer build was up by then, and the title went for it under the first press.
  const quiet = async (): Promise<boolean> => {
    const was = site.asks;
    await page.waitForTimeout(1500);
    return was === site.asks;
  };
  await expect.poll(quiet, { timeout: 20_000 }).toBe(true);
  await page.evaluate(() => Object.assign(globalThis, { was: true }));
  return site;
}

/** Whether the page is the one that was opened (null: one gives way to the other this moment). */
const same = (page: Page): Promise<boolean | null> => page.evaluate(() => "was" in globalThis).catch(() => null);

/** The run the page has saved: its difficulty and the commit its record names. */
const begun = (page: Page): Promise<{ readonly hard: boolean; readonly commit: string | null } | null> =>
  page.evaluate(() => {
    const save = Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".save"));
    if (save === undefined) return null;
    const { run, rec } = JSON.parse(localStorage.getItem(save)!) as { run: { difficulty: string }; rec: { lines: [{ build: { commit: string | null } }] } };
    return { hard: run.difficulty === "hard", commit: rec.lines[0].build.commit };
  }).catch(() => null);

const back = (page: Page) => page.evaluate(() => void dispatchEvent(new Event("focus")));

/** Presses these one after another, longer apart than the two presses of a double click. */
async function press(page: Page, ...controls: readonly string[]): Promise<void> {
  for (const c of controls) {
    await page.locator(c).click();
    await page.waitForTimeout(400);
  }
}

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served");

test("a run begun in a tab left open is on the build that is live now, as he asked for it: that page stands with his choice pressed until its script is here", async ({ page }) => {
  const site = await opened(page), asked = site.asks;
  let come = (): void => {};
  const ways = await waysTo(page, "hard"), last = ways.at(-1)!;
  site.held = new Promise<void>((on) => (come = on));
  site.live = "newer";
  await back(page);
  await expect.poll(() => site.asks).toBeGreaterThan(asked);
  await press(page, ...ways);
  await expect.poll(() => same(page)).toBe(false);
  if ((await page.locator("[data-early]").count()) > 0) {
    await expect(page.locator(last)).toHaveAttribute("data-kept-press", "");
    if (ways.length > 1) await expect(page.locator(ways[1]!)).toHaveAttribute("aria-checked", "true");
  }
  come();
  await expect.poll(() => begun(page)).toEqual({ hard: true, commit: NEWER });
  // He stands in the run, and a reload of his own asks for no other.
  await expect(page.locator(TITLE)).toHaveCount(0);
  await page.reload();
  await expect(page.locator(TITLE).first()).toBeVisible();
});

test("the title left open is the newer build's as he comes back to it", async ({ page }) => {
  // It has the newer build whole before it goes: eight files, a second each where the processor draws the page.
  test.setTimeout(90_000);
  const site = await opened(page);
  await back(page);
  await page.waitForTimeout(500);
  expect(await same(page)).toBe(true);
  site.live = "newer";
  await back(page);
  await expect.poll(() => same(page), { timeout: 45_000 }).toBe(false);
  await expect(page).toHaveTitle(new RegExp(NEWER));
  await expect(page.locator(TITLE).first()).toBeVisible();
});
