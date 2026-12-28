// The page a run is planned from, which the build writes beside a game that has one (packages/wiki src/plan): what stands
// over a list, how many of those found a run meets by the end of each act and how often at least one, is of the words he
// searched last and of the way he set last, and agrees with the rows under it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { SUBPATH } from "../serve.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served");

/** What stands over the list he has open, and the chances of the rows shown in it, column by column. */
const read = (page: Page) =>
  page.evaluate(() => {
    const list = document.querySelector(".pl-view:not([hidden])")!;
    const met = list.querySelector<HTMLElement>(".pl-met")!;
    const share = (e: Element): number => Number(e.textContent!.replace(/[<>%]/g, "")) / 100;
    const cells = (of: string): Element[] => [...met.querySelectorAll(`[data-met=${of}] td`)];
    // One that is only ever sold is never his to take, and its row says how often he sees it.
    const rows = [...list.querySelectorAll(".pl-list:first-of-type > .pl-row:not([hidden], [data-sale])")].map((r) => [...r.querySelectorAll("[data-end]")].map(share)).filter((r) => r.length > 0);
    return {
      old: met.dataset["old"] !== undefined,
      shown: getComputedStyle(met).visibility === "visible",
      says: met.querySelector("[data-met=mean] th")!.textContent,
      n: cells("mean").map((e) => Number(e.textContent!.replace("<", ""))),
      any: cells("any").map(share),
      rows,
    };
  });
async function settled(page: Page): Promise<Awaited<ReturnType<typeof read>>> {
  await expect.poll(async () => (await read(page)).old, { timeout: 30_000 }).toBe(false);
  return read(page);
}
/** A row's chance is written to half a point at the worst, a mean to a twentieth, or to a half from ten on. */
function agrees({ says, n, any, rows }: Awaited<ReturnType<typeof read>>): void {
  expect(says).toBe("Yours to take, on average");
  n.forEach((mean, act) => {
    const chances = rows.map((r) => r[act]!);
    const all = chances.reduce((a, b) => a + b, 0);
    expect(Math.abs(mean - all), `act ${act + 1}: ${mean} of ${rows.length}, whose chances add up to ${all.toFixed(2)}`).toBeLessThanOrEqual(0.005 * rows.length + (mean >= 10 ? 0.51 : 0.06));
    expect(any[act]!, `act ${act + 1}: at least one`).toBeGreaterThanOrEqual(Math.max(...chances) - 0.02);
    expect(any[act]!, `act ${act + 1}: at least one`).toBeLessThanOrEqual(Math.min(1, all + 0.005 * rows.length) + 0.01);
  });
}

test("what stands over a list is of what he has found in it, along the way he has set", async ({ page }) => {
  const got = await page.goto(`${SUBPATH}plan.html`);
  test.skip(got?.ok() !== true, "the game has no page to plan a run from");
  const list = await page.evaluate(() => document.querySelector(".pl-met")?.closest<HTMLElement>(".pl-view")!.dataset["view"] ?? null);
  test.skip(list === null, "no list of this game has two things a stop offers");
  await page.locator(`[data-tab="${list}"]`).click();
  const whole = await settled(page);
  expect(whole.shown).toBe(true);
  agrees(whole);

  // A word that several of them share, as he would search it: the commonest of four letters and more in what is offered.
  const word = await page.evaluate(() => {
    const said = [...document.querySelectorAll<HTMLElement>(".pl-view:not([hidden]) .pl-list:first-of-type > .pl-row")].filter((r) => r.querySelector("[data-end]") !== null && r.dataset["sale"] === undefined).map((r) => new Set(r.dataset["find"]!.match(/[a-z]{4,}/g)));
    const by = new Map<string, number>();
    for (const words of said) for (const w of words) by.set(w, (by.get(w) ?? 0) + 1);
    return [...by].filter(([, n]) => n > 1 && n < said.length / 2).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  });
  expect(word, "a word two of them share").not.toBeNull();
  const find = page.locator(".pl-view:not([hidden]) .pl-find input[type=search]");
  await find.fill(word!);
  const some = await settled(page);
  expect(some.rows.length).toBeLessThan(whole.rows.length);
  agrees(some);
  expect(some.n.at(-1)!).toBeLessThan(whole.n.at(-1)!);

  // The same words along another way; then nothing found, and nothing is counted.
  const ways = page.locator("[data-way]");
  if ((await ways.count()) > 1) {
    await page.locator('[data-tab="way"]').click();
    await ways.nth(1).click();
    await page.locator(`[data-tab="${list}"]`).click();
    const other = await settled(page);
    expect(other.rows).not.toEqual(some.rows);
    agrees(other);
  }
  await find.fill("zzzz");
  await expect.poll(async () => (await read(page)).rows).toEqual([]);
  await expect(page.locator(".pl-view:not([hidden]) .pl-met")).toBeHidden();
});

// Regression (a player by hand, 2026-12-28): the bar over it has a strip more on every view but the first, and from there, rolled down, the next one opened with its first line under it.
test("each view opens at its first line, whatever was rolled down before it", async ({ page }) => {
  const got = await page.goto(`${SUBPATH}plan.html?in`);
  test.skip(got?.ok() !== true, "the game has no page to plan a run from");
  const [first, ...others] = await page.locator("[data-tab]").evaluateAll((all) => all.map((t) => (t as HTMLElement).dataset["tab"]!));
  for (const to of others) {
    await page.locator(`[data-tab="${first}"]`).click();
    await page.evaluate(() => scrollTo(0, 300));
    await page.locator(`[data-tab="${to}"]`).click();
    const { bar, view } = await page.evaluate(() => ({ bar: document.querySelector(".pl-top")!.getBoundingClientRect().bottom, view: document.querySelector(".pl-view:not([hidden])")!.getBoundingClientRect().top }));
    expect(view, to).toBeGreaterThanOrEqual(bar);
  }
});

test("a press on the map moves the ring at once, and the chances of the new way follow", async ({ page }) => {
  const got = await page.goto(`${SUBPATH}plan.html`);
  test.skip(got?.ok() !== true, "the game has no page to plan a run from");
  await page.evaluate(() => document.querySelector<HTMLElement>("[data-pick]")!.click());
  await expect.poll(() => page.locator(".pl-bars:not([data-old]) li").count()).toBeGreaterThan(0);
  // Read inside the press's own turn, before the page could draw anything or work anything out.
  const pressed = await page.evaluate(() => {
    const ringed = (): string => [...document.querySelectorAll<HTMLElement>('.pl-cell[aria-pressed="true"]')].map((c) => `${c.dataset["act"]}.${c.dataset["stop"]} ${c.dataset["at"]}`).join();
    const before = ringed();
    document.querySelector<HTMLElement>('.pl-cell[data-at][aria-pressed="false"]')!.click();
    return { moved: ringed() !== before, waits: document.querySelector<HTMLElement>(".pl-bars")!.dataset["old"] !== undefined };
  });
  expect(pressed).toEqual({ moved: true, waits: true });
  await expect(page.locator(".pl-bars[data-old]")).toHaveCount(0);
  const { bars, stops } = await page.evaluate(() => ({ bars: document.querySelectorAll(".pl-bars li").length, stops: document.querySelectorAll('.pl-cell[aria-pressed="true"]').length }));
  expect(bars, "a bar for each stop of the way he set").toBe(stops);
});
