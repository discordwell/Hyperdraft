// A finger drags a card (ui/drag.ts, ui/card/Card.tsx, theme/touch.ts; the YARD kit's touch rules, DESIGN 1.1 rule 3).
// On a fight of the game served, at a tablet's size with a touch screen: a card a legal action drags is pressed, moved
// to its target and lifted, and the drop lays it; the page neither scrolls nor zooms under the drag, nor under a pinch
// or a swipe on the table, while a drawer's list still scrolls under a finger. A drag the browser takes away (a cancelled
// touch) springs the card back and plays nothing.
// Every card a legal action drags takes no pan of the browser's (`touch-action: none`), and the page only its own
// scroll's (`pan-x pan-y`): WebKit's touches cannot be sent for real, so there its rule is read; Chromium's are real
// touches through the DevTools protocol (gfx/input/finger.ts). The store's rules are test/drag-touch.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, centre, fightWhere, finger, moveOn, opened, openTip, revision, view } from "./finger.ts";
import { holding } from "../holding.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page drags nothing");

type Drag = { readonly key: string; readonly from: string; readonly to: string };

/** A fight whose hand holds a card a legal action drags, and that drag. */
const draggable = (): Drag | null => {
  const y = (window as unknown as Win).__yard;
  for (const l of y.legal()) {
    const g = y.gesture(l.key);
    if (g?.kind === "drag" && document.querySelector(g.from) !== null && document.querySelector(g.to) !== null) return { key: l.key, from: g.from, to: g.to };
  }
  return null;
};

/** The page's fingers moved from `a` to `b` in steps, as a hand does. */
async function slide(f: Awaited<ReturnType<typeof finger>>, a: Point, b: Point, steps = 12): Promise<void> {
  for (let i = 1; i <= steps; i++) await f.move({ x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps });
}
/** A card brought from `a` over `b`: the finger goes there, and on to where the card's own middle lies over it, which decides. */
async function bring(page: Page, f: Awaited<ReturnType<typeof finger>>, a: Point, b: Point): Promise<void> {
  await slide(f, a, b);
  await f.move(await holding(page, b));
}

test("every card a legal action drags takes no pan of the browser's, and the page only its own scroll's", async ({ page }) => {
  await opened(page);
  await fightWhere(page, draggable);
  const read = await page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    // A box round the card that takes no pan takes the card's too.
    const allowed = (el: HTMLElement): string => {
      for (let at: HTMLElement | null = el; at !== null; at = at.parentElement) if (getComputedStyle(at).touchAction === "none") return "none";
      return getComputedStyle(el).touchAction;
    };
    const sources = y
      .legal()
      .map((l) => y.gesture(l.key))
      .flatMap((g) => (g?.kind === "drag" ? [...document.querySelectorAll<HTMLElement>(g.from)] : []));
    return { page: getComputedStyle(document.documentElement).touchAction, body: getComputedStyle(document.body).touchAction, overscroll: getComputedStyle(document.documentElement).overscrollBehaviorY, sources: sources.map((el) => [el.getAttribute("data-card-uid"), allowed(el)]) };
  });
  expect(read.sources.length, "a card a legal action drags").toBeGreaterThan(0);
  for (const [uid, action] of read.sources) expect(action, `card ${uid}'s touch-action`).toBe("none");
  expect(read.page).toBe("pan-x pan-y");
  expect(read.body).toBe("pan-x pan-y");
  expect(read.overscroll).toBe("none");
});

test("a finger's drag lays the card, and the page neither scrolls nor zooms under it", async ({ page, browserName }) => {
  await opened(page);
  const drag = await fightWhere(page, draggable);
  const f = await finger(page, browserName);
  const before = await revision(page);
  const still = await view(page);
  const from = await centre(page, drag.from);
  const to = await centre(page, drag.to);
  await f.down(from);
  await bring(page, f, from, to);
  await expect(page.locator("[data-drag-ghost]"), "the card lifted under the finger").toHaveCount(1);
  expect(await view(page)).toEqual(still);
  await f.up();
  await expect.poll(() => revision(page), { message: `${drag.key} laid by the drop`, timeout: ACT_MS }).toBeGreaterThan(before);
  expect(await view(page)).toEqual(still);
});

test("a pinch or a swipe on the table neither zooms nor scrolls the page", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium's touches are the browser's own: WebKit's rule is read above");
  await opened(page);
  await fightWhere(page, draggable);
  const f = await finger(page, browserName);
  const still = await view(page);
  const table = await page.evaluate(() => ({ x: innerWidth / 2, y: innerHeight * 0.3 }));
  await f.pinch({ x: table.x - 30, y: table.y - 30 }, { x: table.x + 30, y: table.y + 30 }, 120);
  await page.waitForTimeout(300);
  expect(await view(page), "after a pinch").toEqual(still);
  await f.down(table);
  await slide(f, table, { x: table.x, y: table.y + 300 });
  await f.up();
  await page.waitForTimeout(300);
  expect(await view(page), "after a swipe down").toEqual(still);
  await f.down({ x: table.x, y: table.y + 300 });
  await slide(f, { x: table.x, y: table.y + 300 }, { x: table.x - 300, y: table.y });
  await f.up();
  await page.waitForTimeout(300);
  expect(await view(page), "after a swipe across").toEqual(still);
});

test("a drag the browser takes away springs the card back and plays nothing", async ({ page, browserName }) => {
  await opened(page);
  const drag = await fightWhere(page, draggable);
  const f = await finger(page, browserName);
  const before = await revision(page);
  const from = await centre(page, drag.from);
  const to = await centre(page, drag.to);
  await f.down(from);
  await slide(f, from, to);
  await expect(page.locator("[data-drag-ghost]")).toHaveCount(1);
  await f.cancel();
  await expect(page.locator("[data-drag-ghost]"), "no card left on the finger").toHaveCount(0);
  await page.waitForTimeout(400);
  expect(await revision(page), "nothing played").toBe(before);
  // The next drag works as the first.
  await f.down(from);
  await bring(page, f, from, to);
  await f.up();
  await expect.poll(() => revision(page), { message: `${drag.key} laid by the next drag`, timeout: ACT_MS }).toBeGreaterThan(before);
});

// Regression (DESIGN 1.1 rule 2; the YARD kit's shell-touch verify r1, 2026-12-19): a finger that lifted a card 8 px
// (past the drag's 6, inside the tooltips' 10 px slop) and rested there opened the card's words over the lifted card;
// after the card sprang back they stayed pinned, and the next tap on END TURN only closed them.
test("a card lifted and held opens no words, and after it springs back the next tap is the player's", async ({ page, browserName }) => {
  await opened(page);
  const drag = await fightWhere(page, draggable);
  const f = await finger(page, browserName);
  const before = await revision(page);
  const from = await centre(page, drag.from);
  const lift = { x: from.x, y: from.y - 8 };
  await f.down(from);
  await f.move({ x: from.x, y: from.y - 4 });
  await f.move(lift);
  await expect(page.locator("[data-drag-ghost]"), "the card lifted 8 px in").toHaveCount(1);
  await page.waitForTimeout(700);
  expect(await openTip(page), "words over the lifted card").toBeNull();
  // Let go where it was lifted, over its own hand: nothing takes it, and it springs back.
  await f.up();
  await expect(page.locator("[data-drag-ghost]"), "no card left on the finger").toHaveCount(0);
  await page.waitForTimeout(400);
  expect(await openTip(page), "words left open after the card sprang back").toBeNull();
  expect(await revision(page), "nothing played").toBe(before);
  const end = await moveOn(page);
  test.skip(end === null, "no control that moves on beside this fight's hand");
  await f.down(end!);
  await f.up();
  await expect.poll(() => revision(page), { message: "the next tap, on the control that moves on, presses it", timeout: ACT_MS }).toBeGreaterThan(before);
});

test("a drawer's list still scrolls by a finger, and the page under it does not", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium's touches are the browser's own: WebKit's rule is read above");
  await opened(page);
  // The scripted frames' drawers, opened in turn, until one holds a list longer than it shows.
  const drawers = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.tags.some((t) => t.startsWith("drawer:"))));
  let list: Point | null = null;
  for (const d of drawers) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), d.save);
    await page.evaluate((t) => (window as unknown as Win).__yard.place(t), d.tags);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    list = await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('[data-region^="drawer-"] *')) {
        const s = getComputedStyle(el);
        if ((s.overflowY === "auto" || s.overflowY === "scroll") && el.scrollHeight > el.clientHeight + 40) {
          el.setAttribute("data-spec-list", "");
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }
      }
      return null;
    });
    if (list !== null) break;
  }
  test.skip(list === null, "no drawer of this game's frames holds a list longer than it shows");
  const f = await finger(page, browserName);
  const still = await view(page);
  await f.down({ x: list!.x, y: list!.y + 120 });
  await slide(f, { x: list!.x, y: list!.y + 120 }, { x: list!.x, y: list!.y - 120 }, 16);
  await f.up();
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-spec-list]")!.scrollTop), { message: "the list scrolled under the finger" }).toBeGreaterThan(0);
  expect(await view(page)).toEqual(still);
});

// Regression (the beast's phone run, 2026-12-22): in a hand wider than its row the browser was let to pan the row, so a card
// drawn from its left to a foe on the right, more along than up, was taken for a scroll in Chromium's real touches: the
// card sprang back however often it was tried. Now such a card's row slides under the finger by the drag's own code
// (ui/drag.ts `handRow`), and the card lifts once the finger leaves the row or the row has no more to show.
test.describe("on a phone, a hand wider than its row", () => {
  test.use({ viewport: { width: 750, height: 340 }, deviceScaleFactor: 2 });

  type Along = { readonly key: string; readonly from: string; readonly to: string; readonly start: Point; readonly end: Point };

  /** A card drawn whole at the row's start whose drag goes further along than up, in a hand whose row scrolls. */
  const along = (): Along | null => {
    const y = (window as unknown as Win).__yard;
    const row = [...document.querySelectorAll<HTMLElement>('[data-zone="hand"], [data-zone="hand"] *')].find((el) => el.scrollWidth - el.clientWidth > 1 && /auto|scroll/.test(getComputedStyle(el).overflowX));
    if (row === undefined) return null;
    row.setAttribute("data-spec-row", "");
    row.scrollLeft = 0;
    for (const l of y.legal()) {
      const g = y.gesture(l.key);
      if (g?.kind !== "drag") continue;
      const card = document.querySelector(g.from)?.getBoundingClientRect();
      const target = document.querySelector(g.to)?.getBoundingClientRect();
      if (card === undefined || target === undefined || !row.contains(document.querySelector(g.from))) continue;
      const start = { x: card.left + card.width / 2, y: card.top + card.height / 2 };
      const end = { x: target.left + target.width / 2, y: target.top + target.height / 2 };
      if (card.right <= row.getBoundingClientRect().right && Math.abs(end.x - start.x) > 1.2 * Math.abs(end.y - start.y)) return { key: l.key, from: g.from, to: g.to, start, end };
    }
    return null;
  };
  /** `along` in the first of the frames that draws one; null where no frame's hand is that wide. */
  const found = (page: Parameters<typeof fightWhere>[0]): Promise<Along | null> => fightWhere(page, along).catch(() => null);
  const slid = (page: Parameters<typeof fightWhere>[0]): Promise<number> => page.evaluate(() => document.querySelector("[data-spec-row]")!.scrollLeft);

  test("plays the card drawn along it to its target", async ({ page, browserName }) => {
    await opened(page);
    const drag = await found(page);
    test.skip(drag === null, "no scripted frame's hand is wider than its row on a phone");
    const kept = (s: string) => {
      for (let at = document.querySelector(s); at !== null; at = at.parentElement) if (getComputedStyle(at).touchAction === "none") return true;
      return false;
    };
    expect(await page.evaluate(kept, drag!.from), "the browser takes no pan from the card").toBe(true);
    const f = await finger(page, browserName);
    const before = await revision(page);
    await f.down(drag!.start);
    await bring(page, f, drag!.start, drag!.end);
    await expect(page.locator("[data-drag-ghost]"), "the card lifted under the finger").toHaveCount(1);
    await f.up();
    await expect.poll(() => revision(page), { message: `${drag!.key} played by the drop`, timeout: ACT_MS }).toBeGreaterThan(before);
  });

  test("slides under a finger that stays in it, and the release presses nothing", async ({ page, browserName }) => {
    await opened(page);
    const drag = await found(page);
    test.skip(drag === null, "no scripted frame's hand is wider than its row on a phone");
    const f = await finger(page, browserName);
    const before = await revision(page);
    const over = await page.evaluate(() => document.querySelector("[data-spec-row]")!.scrollWidth - document.querySelector("[data-spec-row]")!.clientWidth);
    await f.down(drag!.start);
    await slide(f, drag!.start, { x: drag!.start.x - 30, y: drag!.start.y });
    await expect.poll(() => slid(page), { message: "the row went with the finger, its last step a frame after it" }).toBeCloseTo(Math.min(30, over), 0);
    await expect(page.locator("[data-drag-ghost]"), "no card lifted").toHaveCount(0);
    await f.up();
    await page.waitForTimeout(400);
    expect(await revision(page), "nothing played").toBe(before);
    expect(await openTip(page), "no words opened").toBeNull();
  });
});
