// A card a click of the mouse takes up goes on with the mouse, no button held (ui/drag.ts `carry`; the owner's wish for every
// hand, 2026-12-24), and the page's own controls while a card is up, on a fight of the game served with the shared hand, in
// both browsers. The rules one by one are test/hand-carry.test.tsx.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point } from "./finger.ts";
import { cardsUp, fightWhere, finger, handOfPresses, opened, revision, tap } from "./finger.ts";

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page has no fight");
test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });

/** A card of the shared hand that can be picked up, at a point of it in sight; null where the fight has none, or one is up already. */
const free = (): Point | null => {
  if (document.querySelector("[data-up]") !== null) return null;
  for (const card of document.querySelectorAll<HTMLElement>("[data-hand-card]:not([data-cant])")) {
    const r = card.getBoundingClientRect(), at = { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height * 0.6 };
    if (card.querySelector('[data-control="aim"]') !== null && document.elementFromPoint(at.x, at.y)?.closest("[data-hand-card]") === card) return at;
  }
  return null;
};

async function fight(page: Page): Promise<Point> {
  await opened(page);
  const at = await fightWhere(page, free, handOfPresses).catch(() => null);
  test.skip(at === null, "no fight of the game's has a card of the shared hand to pick up");
  return at!;
}

/** What is in the air, and the place of the card's that is lit. */
const air = (page: Page) =>
  page.evaluate(() => {
    const ghost = document.querySelector<HTMLElement>("[data-drag-ghost]")?.getBoundingClientRect(), arrow = document.querySelector("[data-arrow]") !== null;
    const lit = [...document.querySelectorAll<HTMLElement>("[data-spot]")].filter((e) => getComputedStyle(e).borderStyle === "solid").map((e) => e.dataset["spot"]!);
    return { card: ghost === undefined ? null : { x: ghost.x + ghost.width / 2, y: ghost.y + ghost.height / 2 }, arrow, lit };
  });
/** The middle of the held card's first place that is no open table, or of the table where it has no other. */
const place = (page: Page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLElement>("[data-spot]")], on = all.find((e) => e.dataset["control"] === "aim-at") ?? all[0]!;
    const r = on.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: on.dataset["spot"]! };
  });

test("goes with the mouse to a place, which lights, and the next click plays it there", async ({ page }) => {
  const at = await fight(page), before = await revision(page);
  await page.mouse.move(at.x, at.y, { steps: 3 });
  await page.mouse.click(at.x, at.y);
  await expect.poll(async () => (await cardsUp(page)).length).toBe(1);
  const on = await place(page);
  // A game may draw its places itself, and light them in its own way.
  const ringed = await page.evaluate(() => [...document.querySelectorAll("[data-spot]")].every((e) => getComputedStyle(e).borderStyle === "dashed"));
  await page.mouse.move(on.x, on.y, { steps: 12 });
  if (ringed) await expect.poll(async () => (await air(page)).lit).toEqual([on.id]);
  const now = await air(page);
  if (now.card !== null) expect(Math.hypot(now.card.x - on.x, now.card.y - on.y), "it is held by its own middle").toBeLessThan(40);
  else expect(now.arrow, "or its arrow goes there").toBe(true);
  expect(await revision(page), "nothing is played by going there").toBe(before);
  await page.mouse.click(on.x, on.y);
  await expect.poll(() => revision(page)).toBeGreaterThan(before);
  await expect.poll(async () => [await cardsUp(page), (await air(page)).card]).toEqual([[], null]);
});

test("goes home by Escape, by the other button, which opens nothing, and by a click on its own place", async ({ page }) => {
  const at = await fight(page), before = await revision(page);
  const ways: readonly (readonly [string, (on: Point) => Promise<void>])[] = [
    ["Escape", () => page.keyboard.press("Escape")],
    ["the other button", (on) => page.mouse.click(on.x, on.y, { button: "right" })],
    ["its own place", () => page.mouse.click(at.x, at.y)],
  ];
  for (const [what, back] of ways) {
    await page.mouse.move(at.x, at.y, { steps: 3 });
    await page.mouse.click(at.x, at.y);
    await expect.poll(async () => (await cardsUp(page)).length, what).toBe(1);
    const on = await place(page);
    await page.mouse.move(on.x, on.y, { steps: 5 });
    await back(on);
    await expect.poll(() => cardsUp(page), what).toEqual([]);
    await page.waitForTimeout(400);
    expect([what, (await air(page)).card, await page.locator("[data-tip-open]").count(), await revision(page)]).toEqual([what, null, 0, before]);
  }
});

/** A card of the shared hand that is played on the open table, at a point of it in sight; the open table's place covers the page while it is up. */
const forTheTable = async (page: Page, press: (at: Point) => Promise<void>): Promise<boolean> => {
  for (const at of await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-hand-card]:not([data-cant])")].map((card) => {
    const r = card.getBoundingClientRect();
    return { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height * 0.6 };
  }))) {
    await press(at);
    await expect.poll(async () => (await cardsUp(page)).length).toBe(1);
    if ((await page.locator('[data-spot][data-control="play-here"]').count()) > 0) return true;
    await press(at);
    await expect.poll(async () => (await cardsUp(page)).length).toBe(0);
  }
  return false;
};
/** The page's own controls in sight, each at its middle, with what a press there meets now. */
const controls = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-control="settings"], [data-control="end-turn"], [data-control^="open-"]')].map((e) => {
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      return { name: e.dataset["control"]!, x, y, meets: document.elementFromPoint(x, y)?.closest("[data-control]")?.getAttribute("data-control") ?? null };
    }),
  );

// A player's look, 2026-12-24: with a card up, a click on RULES played it.
for (const by of ["mouse", "finger"] as const)
  test.describe(`a control of the page with a card up, by ${by}`, () => {
    test.use(by === "mouse" ? {} : { hasTouch: true, isMobile: true, viewport: { width: 1024, height: 768 } });
    test("is pressed and does its work, and the card is laid back and not played", async ({ page, browserName }) => {
      await fight(page);
      const f = by === "finger" ? await finger(page, browserName) : null;
      const press = async (at: Point) => (f !== null ? tap(f, at) : (await page.mouse.move(at.x, at.y, { steps: 4 }), page.mouse.click(at.x, at.y)));
      test.skip(!(await forTheTable(page, press)), "no card of this hand is played on the open table");
      const all = await controls(page), before = await revision(page), hand = await page.locator("[data-hand-card]").count();
      expect(all.map((c) => c.meets), "each is free, whatever lies over the page").toEqual(all.map((c) => c.name));
      await press(all.find((c) => c.name === "settings")!);
      await expect.poll(() => page.evaluate(() => document.body.getAttribute("data-page-over"))).toBe("drawer:settings");
      expect([await cardsUp(page), await revision(page), await page.locator("[data-hand-card]").count()]).toEqual([[], before, hand]);
    });
  });
