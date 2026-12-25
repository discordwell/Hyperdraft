// A card a click of the mouse takes up goes on with the mouse, no button held (ui/drag.ts `carry`, ui/hand/Hand.tsx), in both
// browsers, on a fight of the game served with the shared hand. The owner's wish for every hand, 2026-12-24. Its rules on a
// page with no browser are test/hand-carry.test.tsx. And the page's own controls while a card is up, by mouse and by finger
// (ui/hand/page-controls.ts). Regression (a player's look, 2026-12-24): with a card up, a click on RULES played it.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point } from "./finger.ts";
import { cardsUp, fightWhere, finger, handOfPresses, opened, pressable, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");
test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });

/** Two cards of the shared hand that can be picked up, each at a point of it in sight; null where the fight has none, or one is up already. */
const two = (): readonly Point[] | null => {
  if (document.querySelector("[data-up]") !== null) return null;
  const all = [...document.querySelectorAll<HTMLElement>("[data-hand-card]:not([data-cant])")].flatMap((card) => {
    const r = card.getBoundingClientRect(), at = { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height * 0.6 };
    return card.querySelector('[data-control="aim"]') !== null && document.elementFromPoint(at.x, at.y)?.closest("[data-hand-card]") === card ? [at] : [];
  });
  return all.length < 2 ? null : all.slice(0, 2);
};

async function fight(page: Page): Promise<readonly [Point, Point]> {
  await opened(page);
  const at = await fightWhere(page, two, handOfPresses).catch(() => null);
  test.skip(at === null, "no fight of the game's has two cards of the shared hand to pick up");
  await pressable(page);
  return at as readonly [Point, Point];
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
const still = (page: Page) => page.evaluate(() => (window as unknown as { __yard: { settled(): Promise<void> } }).__yard.settled());

test("goes with the mouse to a place, which lights, and the next click plays it there", async ({ page }) => {
  const [at] = await fight(page), before = await revision(page);
  await page.mouse.move(at.x, at.y, { steps: 3 });
  await page.mouse.click(at.x, at.y);
  await expect.poll(async () => (await cardsUp(page)).length).toBe(1);
  const on = await place(page);
  await page.mouse.move(on.x, on.y, { steps: 12 });
  await expect.poll(async () => (await air(page)).lit).toEqual([on.id]);
  const now = await air(page);
  if (now.card !== null) expect(Math.hypot(now.card.x - on.x, now.card.y - on.y), "it is held by its own middle").toBeLessThan(40);
  else expect(now.arrow, "or its arrow goes there").toBe(true);
  expect(await revision(page), "nothing is played by going there").toBe(before);
  await page.mouse.click(on.x, on.y);
  await expect.poll(() => revision(page)).toBeGreaterThan(before);
  await still(page);
  expect([await cardsUp(page), (await air(page)).card]).toEqual([[], null]);
});

test("goes home by Escape, by the other button, which opens nothing, and by a click on its own place", async ({ page }) => {
  const [at] = await fight(page), before = await revision(page);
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

test("two quick clicks on one card play nothing, and a click on another card takes that one up in its stead", async ({ page }) => {
  const [at, next] = await fight(page), before = await revision(page);
  await page.mouse.move(at.x, at.y, { steps: 3 });
  // Where a raised card stands over the table, as well as in the row.
  const head = await page.evaluate(() => {
    const r = document.querySelector("[data-raised]")?.getBoundingClientRect();
    return r === undefined ? null : { x: r.x + r.width / 2, y: r.y + 14 };
  });
  for (const p of head === null ? [at] : [at, head]) {
    await page.mouse.move(at.x, at.y, { steps: 3 });
    await page.mouse.move(p.x, p.y, { steps: 3 });
    await page.mouse.dblclick(p.x, p.y);
    await page.waitForTimeout(400);
    expect([await revision(page), await cardsUp(page)]).toEqual([before, []]);
  }
  await page.mouse.click(at.x, at.y);
  const first = await cardsUp(page);
  await page.mouse.move(next.x, next.y, { steps: 6 });
  await page.mouse.click(next.x, next.y);
  await expect.poll(async () => (await cardsUp(page)).length === 1 && (await cardsUp(page))[0] !== first[0]).toBe(true);
  expect(await revision(page)).toBe(before);
});

// Regression (2026-12-24): for the time the row closes up, a press between two cards met nothing. Here the card is held on its way.
test("a press on a place whose card is still on its way there is that card's", async ({ page }) => {
  const [at] = await fight(page);
  const uid = await page.evaluate(({ x, y }) => {
    const card = document.elementFromPoint(x, y)!.closest<HTMLElement>("[data-hand-card]")!;
    // There at once: a row that glides would still be on its way as the point is looked at.
    for (const other of document.querySelectorAll<HTMLElement>("[data-hand-card]")) Object.assign(other.style, { transition: "none", translate: "0 400px" });
    return card.dataset["handCard"]!;
  }, at);
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-hand-card]") ?? null, at)).toBeNull();
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  // It arrives under the press.
  await page.evaluate(() => document.querySelectorAll<HTMLElement>("[data-hand-card]").forEach((c) => (c.style.translate = "")));
  await page.mouse.up();
  await expect.poll(() => cardsUp(page)).toEqual([uid]);
});

test.describe("by finger", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 1024, height: 768 } });
  // Regression (a game by finger, 2026-12-24): the row slid on between a finger's coming down and its lifting, and the neighbour
  // of the card it was on was picked up, and then played. The browser gives a tap's click to what stands there as it lifts
  // (ui/kept-click.ts). The place under the cards says nothing of it: here the neighbour lies on that place too.
  test("a tap on a card whose neighbour has come under the finger before it lifts is that card's", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "no real touch");
    const [at, next] = await fight(page), f = await finger(page, browserName);
    const uid = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)!.closest<HTMLElement>("[data-hand-card]")!.dataset["handCard"]!, at);
    await f.down(at);
    const there = await page.evaluate(({ at, next }) => {
      const card = (p: { x: number; y: number }) => document.elementFromPoint(p.x, p.y)!.closest<HTMLElement>("[data-hand-card]")!, [own, other] = [card(at), card(next)];
      Object.assign(own.style, { transition: "none", translate: "0 400px" });
      Object.assign(other.style, { transition: "none", translate: `${at.x - next.x}px 0` });
      return document.elementFromPoint(at.x, at.y)?.closest<HTMLElement>("[data-hand-card]")?.dataset["handCard"] ?? null;
    }, { at, next });
    expect([null, uid], "another card stands under the finger").not.toContain(there);
    await f.up();
    await expect.poll(() => cardsUp(page)).toEqual([uid]);
  });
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

/** The point of the open table that is furthest from the card's other places: a game's train or board may stand in the middle of the page. */
const openTable = (page: Page): Promise<Point> =>
  page.evaluate(() => {
    const rects = (what: string) => [...document.querySelectorAll<HTMLElement>(what)].map((e) => e.getBoundingClientRect());
    const [table, others] = [rects('[data-spot][data-control="play-here"]')[0]!, rects('[data-spot][data-control="aim-at"]')];
    const off = (x: number, y: number): number => Math.min(Infinity, ...others.map((r) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom))));
    const all = Array.from({ length: 11 * 7 }, (_, i) => ({ x: table.left + (table.width * ((i % 11) + 1)) / 12, y: table.top + (table.height * (Math.floor(i / 11) + 1)) / 8 }));
    return all.filter((at) => document.elementFromPoint(at.x, at.y)?.closest('[data-control="play-here"]') != null).reduce((far, at) => (off(at.x, at.y) > off(far.x, far.y) ? at : far));
  });

// From the Beast's own hand (2026-12-24): the card that goes with the mouse lay over END TURN and what it says the turn costs.
test("a card that goes with the mouse is seen through over a control of the page, and whole over the table", async ({ page }) => {
  await fight(page);
  test.skip(!(await forTheTable(page, async (at) => (await page.mouse.move(at.x, at.y, { steps: 4 }), page.mouse.click(at.x, at.y)))), "no card of this hand is played on the open table");
  const seen = () => page.evaluate(() => Number(getComputedStyle(document.querySelector("[data-drag-ghost]")!).opacity)), all = await controls(page);
  const table = await openTable(page);
  await page.mouse.move(table.x, table.y, { steps: 4 });
  await expect.poll(seen, "over the table").toBe(1);
  for (const c of all) {
    await page.mouse.move(c.x, c.y, { steps: 4 });
    await expect.poll(seen, c.name).toBeLessThan(0.5);
  }
});

// From another game's own hand (2026-12-24): what explains itself hears a click before the hand does (ui/Tip.tsx, on the way down), so
// a click on a foe with a card in the air opened his page of the wiki over the fight, and the card went home for that.
test("a click on what explains itself, with a card that goes with the mouse, is the card's and opens no page", async ({ page }) => {
  // Sixteen clicks and the cards taken up for them: on a busy machine that is longer than a test has.
  test.slow();
  const at = await fight(page);
  for (const card of at) {
    await page.mouse.move(card.x, card.y, { steps: 4 });
    await page.mouse.click(card.x, card.y);
    await expect.poll(async () => (await cardsUp(page)).length).toBe(1);
    const said = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-tip]")].flatMap((e) => {
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        const meets = document.elementFromPoint(x, y)?.closest("[data-tip]") === e, own = e.closest("button, a[href], [role=button], [data-control], [data-action-key], [data-hand], [data-hand-card], [data-place-of], [data-raised], [data-spot]") !== null;
        return meets && !own ? [{ x, y, says: e.dataset["tip"]! }] : [];
      }),
    );
    for (const on of said.slice(0, 8)) {
      if ((await cardsUp(page)).length === 0) {
        await page.mouse.move(card.x, card.y, { steps: 4 });
        await page.mouse.click(card.x, card.y);
      }
      const before = await revision(page);
      await page.mouse.move(on.x, on.y, { steps: 4 });
      await page.mouse.click(on.x, on.y);
      await page.waitForTimeout(300);
      expect([on.says, await page.evaluate(() => document.body.getAttribute("data-page-over") ?? ""), await page.locator("[role=dialog]").count()]).toEqual([on.says, "", 0]);
      if ((await revision(page)) !== before) return;
    }
    if ((await cardsUp(page)).length > 0) await page.keyboard.press("Escape");
  }
});
