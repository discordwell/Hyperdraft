// The explanation grammar by the mouse (the kit's GRAMMAR.md, its seven rules; ui/Tip.tsx, ui/Words.tsx), on the game served:
// the walker (gfx/explain.ts) over a fight, a card offered, and the foes' turn. By a finger: explain.touch.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { explainSpots, faultLines, hoverShows, keysHold, nestedToWiki, rightClickHolds } from "../explain.ts";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, busy, fightWhere, moveOn, opened, pressable, revision, skipPoint } from "./finger.ts";
import { ATTR } from "../../src/page.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");
// A 3D game drawn by the processor alone takes a minute over a page a real card draws at once.
test.beforeEach(() => test.setTimeout(150_000));

/** Whether the game gives its cards' upgrades: the kit's fixtures that do (game.ts `GameClient.upgradesOf`). */
const UPGRADES = process.env["YARD_GAME"] !== "stub";

const anyFight = (page: Page) => fightWhere(page, () => (document.querySelector('[data-card-zone="hand"]') !== null ? true : null));

/** Loads the scripted frames' reward pages, one after another, until one offers cards. */
async function rewardPage(page: Page): Promise<boolean> {
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:reward") && !f.tags.some((t) => /^(moment|drawer|intro|names|scene|staging)/.test(t))).map((f) => f.save));
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.locator("[data-pick]").count()) === 0) continue;
    await pressable(page);
    return true;
  }
  return false;
}

const chain = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-explain]")].map((e) => ({ depth: Number(e.getAttribute("data-explain")), title: e.getAttribute("data-tip-open"), held: e.getAttribute("data-pinned") === "true" })));
const centreOf = async (page: Page, sel: string): Promise<Point> => {
  const p = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, sel);
  if (p === null) throw new Error(`nothing on the page is ${sel}`);
  return p;
};

test("every word, thing and card on a fight keeps the rules: shown on a hover, held by a right click and by the keys, gone in, to the wiki", async ({ page }) => {
  test.setTimeout(240_000);
  await opened(page);
  await anyFight(page);
  // A client that passes no terms and names no pages (the stub's, the client template's) marks nothing on its fight: no
  // walk. The fixtures that mark are walked by name below (a trophy three deep, a word in a hand card).
  const spots = await explainSpots(page);
  test.skip(spots.thing + spots.word === 0, "nothing on this game's fight is marked: its client passes no terms and names no pages");
  const faults = [...(await hoverShows(page)), ...(await rightClickHolds(page)), ...(await nestedToWiki(page)), ...(await keysHold(page))];
  expect(faultLines(faults)).toEqual([]);
});

test("a right click on an offered card shows what it becomes, and a click still takes the card", async ({ page }) => {
  await opened(page);
  test.skip(!(await rewardPage(page)), "no scripted frame offers cards");
  const at = await centreOf(page, "[data-pick] .card-window, [data-pick]"), was = await revision(page);
  // A game may stand the better card beside the one pressed, in place of the held explanation (page.ts `ATTR.raisedOf`).
  const shown = page.locator(`[${ATTR.raisedOf}], [data-explain="1"]`);
  await page.mouse.click(at.x, at.y, { button: "right" });
  await expect(shown).toHaveCount(1);
  if (UPGRADES) await expect(page.locator(`[${ATTR.raisedOf}] [data-words="rules"], [data-explain="1"] :is([data-upgrade], [data-upgrades-none])`).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(shown).toHaveCount(0);
  await pressable(page);
  expect(await revision(page)).toBe(was);
  await page.mouse.click(at.x, at.y);
  await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(was);
});

// Regression (2026-12-20): during the foes' turn the right click that held an explanation skipped the turn, and swallowed the
// next click, so the first click in that explanation did nothing.
test("during the foes' turn a right click reads and skips nothing, and the next click counts", async ({ page }) => {
  await opened(page, "hooks=1&motion=light&frozen=1&nowebgl=1");
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  // The hero's own: a foe's words and plate may go as its turn comes.
  const at = await fightWhere(page, () => {
    for (const el of document.querySelectorAll('[data-held][data-tip], [data-plate-owner="hero"] [data-tip], [data-plate-owner="hero"][data-tip]')) {
      const r = el.getBoundingClientRect(), p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      if (document.querySelector("button[data-move-on][data-action-key]:not(:disabled)") !== null && document.elementFromPoint(p.x, p.y)?.closest("[data-tip]") === el) return p;
    }
    return null;
  }).catch(() => null);
  test.skip(at === null, "the fight shows nothing of the hero's with words of its own");
  const away = await skipPoint(page), end = (await moveOn(page))!;
  await page.mouse.click(end.x, end.y);
  await expect.poll(() => busy(page), { timeout: ACT_MS }).toBe("true");
  await page.mouse.move(at!.x, at!.y);
  await page.mouse.click(at!.x, at!.y, { button: "right" });
  await expect.poll(() => chain(page)).toEqual([{ depth: 1, title: expect.any(String) as unknown as string, held: true }]);
  // The clock is held, so the first skip ends nothing and the second does (store.ts `skip`): the right click was none, and the
  // click that shuts the explanation is not lost.
  await page.mouse.click(away.x, away.y);
  await expect.poll(() => chain(page)).toEqual([]);
  await page.mouse.click(away.x, away.y);
  await page.waitForTimeout(400);
  expect(await busy(page)).toBe("true");
  await page.mouse.click(away.x, away.y);
  await expect.poll(() => busy(page)).toBe("false");
});
