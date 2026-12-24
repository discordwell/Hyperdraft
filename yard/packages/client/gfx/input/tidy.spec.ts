// The client's leftover faults, found by the earlier looks (tidy, 2026-12-06), each held where it was found: a card
// reward's offers stand on the screen's middle; a window of ten keeps to the left column's room, the rest as "+N" that
// opens the whole window; the office's plaques press their things; Study says when it scrolls. The coach's notes are
// notes.spec.ts's, END TURN during a choice the frame checks' (checks.ts `choice`).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { frameObs, frameWhere, loadFrame, loadState, officeWithDaysOff } from "./frames.ts";

async function ready(page: Page, size: { readonly width: number; readonly height: number }): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  return errors;
}

const threeCards = (o: Observation) => o.screen.view === "reward" && o.screen.choice.choice === "card" && o.screen.choice.options.length === 3;

for (const size of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1280, height: 800 }]) {
  test(`a card reward's three offers stand on the screen's middle at ${size.width} by ${size.height}`, async ({ page }) => {
    // Regression: the receipt's column pushed them 156 design px right of it (208 px at 1920 by 1080); the tidy look
    // (2026-12-06): at 1280 by 800 the receipt's least width still held them 53 px right.
    const errors = await ready(page, size);
    await loadFrame(page, [frameObs(["screen:reward"], threeCards).id]);
    await waitIdle(page);
    const boxes = await page.locator("[data-offer]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right })));
    expect(boxes).toHaveLength(3);
    const mid = (Math.min(...boxes.map((b) => b.l)) + Math.max(...boxes.map((b) => b.r))) / 2;
    expect(Math.abs(mid - size.width / 2), `the offers' middle at ${mid.toFixed(0)}`).toBeLessThanOrEqual(4);
    // And the receipt stays clear of them.
    const receipt = (await page.locator(".reward-receipt").boundingBox())!;
    expect(receipt.x + receipt.width).toBeLessThanOrEqual(Math.min(...boxes.map((b) => b.l)));
    await page.screenshot({ path: new URL(`../../shots/tidy/reward-${size.width}x${size.height}.png`, import.meta.url).pathname });
    expect(errors).toEqual([]);
  });
}

test("at 1280 by 800 a reward with its receipt stands on the middle, the receipt whole beside it", async ({ page }) => {
  // The tidy look (2026-12-06): the receipt's column, held at 240, kept the offers 53 px right of centre at 1280.
  const errors = await ready(page, { width: 1280, height: 800 });
  await page.evaluate(() => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ example: "wine-cellar", at: "end" }));
  await hooks(page, (y) => y.settle());
  await expect(page.locator("[data-region=receipt]")).toBeVisible();
  const boxes = await page.locator("[data-offer]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ l: r.left, r: r.right })));
  const mid = (Math.min(...boxes.map((b) => b.l)) + Math.max(...boxes.map((b) => b.r))) / 2;
  expect(Math.abs(mid - 640), `the offers' middle at ${mid.toFixed(0)}`).toBeLessThanOrEqual(4);
  const receipt = page.locator(".reward-receipt");
  const r = (await receipt.boundingBox())!;
  expect(r.x + r.width).toBeLessThanOrEqual(Math.min(...boxes.map((b) => b.l)));
  expect(await receipt.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), "the receipt's words fit its width").toBe(true);
  await page.screenshot({ path: new URL("../../shots/tidy/reward-receipt-1280x800.png", import.meta.url).pathname });
  expect(errors).toEqual([]);
});

for (const size of [{ width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
  test(`a window of ten keeps to the left column at ${size.width} by ${size.height}: the chips that fit, then +N, which opens the whole window`, async ({ page }) => {
    // Regression: ten chips wrapped to a third row and the draw and discard counters stood over them.
    const errors = await ready(page, size);
    await page.evaluate((s) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load(s), { example: "client-scry-twelve", at: 6 });
    await waitIdle(page);
    const obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "encounter") throw new Error("no fight");
    expect(obs.screen.window).toHaveLength(10);
    const win = page.locator("[data-region=window]");
    const w = (await win.boundingBox())!;
    const piles = (await page.locator("[data-region=piles]").boundingBox())!;
    const chips = await win.locator("[data-window-index], [data-control=window-more]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ top: r.top, bottom: r.bottom })));
    for (const c of chips) {
      expect(c.top, "a chip above the window's box").toBeGreaterThanOrEqual(w.y - 0.5);
      expect(c.bottom, "a chip under the pile counters").toBeLessThanOrEqual(Math.min(w.y + w.height, piles.y) + 0.5);
    }
    const shown = await win.locator("[data-window-index]").count();
    expect(shown, "the front card shows").toBeGreaterThanOrEqual(1);
    expect(shown).toBeLessThan(10);
    const more = win.locator("[data-control=window-more]");
    await expect(more).toHaveText(`+${10 - shown}`);
    // The first chips are the window's front cards, in order.
    expect(await win.locator("[data-window-index]").evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset["windowIndex"])))).toEqual([...Array(shown).keys()]);
    await page.screenshot({ path: new URL(`../../shots/tidy/window-ten-${size.width}x${size.height}.png`, import.meta.url).pathname });
    await more.click();
    await expect(page.locator("[data-region=drawer-draw]")).toBeVisible();
    for (const c of obs.screen.window) await expect(page.locator(`[data-card-uid="${c.uid}"]`).last()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("the office's plaques press their things: STUDY opens Study's look, DECK the deck, CASE FILE the file", async ({ page }) => {
  // Regression: the plaques hung below their things' boxes and let presses through to the painting.
  const errors = await ready(page, { width: 1440, height: 900 });
  await loadState(page, officeWithDaysOff(1), { save: true });
  await hooks(page, (y) => y.settle());
  await page.keyboard.press("Escape");
  const plaque = async (thing: string) => {
    const label = page.locator(`[data-thing="${thing}"] .hot-label`);
    const r = (await label.boundingBox())!;
    const box = (await page.locator(`[data-thing="${thing}"]`).boundingBox())!;
    // The plaque's middle, below the thing's box: a press there is the case this fault was.
    expect(r.y + r.height / 2, `${thing}'s plaque hangs below its box`).toBeGreaterThan(box.y + box.height);
    await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
  };
  await plaque("lamp_books");
  await expect(page.locator("[data-region=dayoff-look][data-look=study]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-region=dayoff-look]")).toHaveCount(0);
  await plaque("deck");
  await expect(page.locator("[data-region=drawer-deck]")).toBeVisible();
  await page.keyboard.press("Escape");
  await plaque("case_file");
  await expect(page.locator("[data-region=case-file]")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Study says when there is more below: a cue at the grid's foot until the last row shows", async ({ page }) => {
  // Regression: at 1280 by 900 (five to a row) twelve upgrades take three rows, and the third was cut with nothing to
  // say the grid scrolls.
  const errors = await ready(page, { width: 1280, height: 900 });
  await loadFrame(page, [frameObs(["screen:study"], (o) => o.screen.view === "study" && o.screen.upgrades.length >= 11).id]);
  await waitIdle(page);
  const grid = page.locator("[data-region=study] .study-grid");
  const fill = await grid.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
  expect(fill.scroll, "the grid is taller than its box").toBeGreaterThan(fill.client + 4);
  const cue = page.locator("[data-scroll-more=study]");
  await expect(cue).toBeVisible();
  const g = (await grid.boundingBox())!;
  const c = (await cue.boundingBox())!;
  expect(c.y, "the cue stands under the grid, over none of it").toBeGreaterThanOrEqual(g.y + g.height - 1);
  expect(c.y + c.height).toBeLessThanOrEqual(900);
  await page.screenshot({ path: new URL("../../shots/tidy/study-more-1280x900.png", import.meta.url).pathname });
  // Its chevron scrolls on; at the end the cue goes.
  const before = await grid.evaluate((el) => el.scrollTop);
  await cue.locator("button").click();
  await expect.poll(() => grid.evaluate((el) => el.scrollTop)).toBeGreaterThan(before);
  await grid.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await expect(cue).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }]) {
  test(`in Study a name beside a changed cost and the rarity's corner keeps 14 px or more at ${size.width} by ${size.height}`, async ({ page }) => {
    // Regression (the tidy look, 2026-12-06): two cost discs and the corner left The Long Con+ 11 px and Crime Scene+ 12
    // on one line, against 18 on the other cards. A name of two words wraps onto two lines first.
    const errors = await ready(page, size);
    const f = frameObs(["screen:study"], (o) => o.screen.view === "study" && o.screen.upgrades.length >= 6);
    const save = structuredClone(f.save);
    const plain = Object.values(save.run.deck).filter((c) => c.tier === 0);
    const swap = { [plain[0]!.uid]: "the_long_con", [plain[1]!.uid]: "crime_scene", [plain[2]!.uid]: "rumor_mill" } as Record<number, string>;
    save.run.deck = Object.fromEntries(Object.entries(save.run.deck).map(([k, c]) => [k, swap[c.uid] === undefined ? c : { ...c, card: swap[c.uid] }])) as typeof save.run.deck;
    await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, {}), save as unknown);
    await waitIdle(page);
    // What a card becomes stands large beside the list, for the one pointed at.
    const names: { readonly name: string | null; readonly px: number; readonly cut: boolean }[] = [];
    for (const uid of Object.keys(swap)) {
      await page.locator(`[data-region=study] .study-slot[data-card-uid="${uid}"]`).hover();
      const face = page.locator("[data-region=beside] [data-card]", { has: page.locator("[data-cost-changed=true]") }).last();
      await expect(face).toHaveAttribute("data-card", swap[Number(uid)]!);
      names.push(await face.locator("[data-card-name]").first().evaluate((n: HTMLElement) => ({ name: n.textContent, px: Number.parseFloat(getComputedStyle(n).fontSize) * (n.offsetWidth ? n.getBoundingClientRect().width / n.offsetWidth : 1), cut: n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1 })));
    }
    for (const n of names) {
      expect(n.px, `${n.name}+'s name`).toBeGreaterThanOrEqual(14);
      expect(n.cut, `${n.name}+'s name is cut`).toBe(false);
    }
    await page.screenshot({ path: new URL(`../../shots/tidy/study-names-${size.width}x${size.height}.png`, import.meta.url).pathname });
    expect(errors).toEqual([]);
  });
}
