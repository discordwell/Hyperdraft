// A finger that drags a card, and one that scrolls a list, on the game served (ui/drag.ts, theme/touch.ts): what the browser
// itself does with a real touch. WebKit's touches cannot be sent for real, so there its rule is read alone.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { holding } from "../holding.ts";
import type { Finger, Point, Win } from "./finger.ts";
import { ACT_MS, fightWhere, finger, opened, revision, view } from "./finger.ts";

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page drags nothing");

const slide = async (f: Finger, a: Point, b: Point): Promise<void> => {
  for (let i = 1; i <= 14; i++) await f.move({ x: a.x + ((b.x - a.x) * i) / 14, y: a.y + ((b.y - a.y) * i) / 14 });
};

test("the browser pans nothing from a card that can be dragged, and only scrolls the page it is on", async ({ page }) => {
  await opened(page);
  const sources = await fightWhere(page, () => {
    const y = (window as unknown as Win).__yard;
    // A box round the card that takes no pan takes the card's too.
    const allowed = (el: Element): string => { for (let at: Element | null = el; at !== null; at = at.parentElement) if (getComputedStyle(at).touchAction === "none") return "none"; return "a pan"; };
    const drawn = y.legal().map((l) => y.gesture(l.key)).flatMap((g) => (g?.kind === "drag" ? [...document.querySelectorAll(g.from)] : []));
    return drawn.length === 0 ? null : drawn.map(allowed);
  });
  expect([...new Set(sources)]).toEqual(["none"]);
  expect(await page.evaluate(() => [document.documentElement, document.body].map((el) => getComputedStyle(el).touchAction))).toEqual(["pan-x pan-y", "pan-x pan-y"]);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY), "a pull down loads nothing anew").toBe("none");
});

test("a drawer's list scrolls by a finger, and the page under it does not", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium's touches are the browser's own");
  await opened(page);
  /** The first list on the drawer's page that is longer than it shows, marked. */
  const longer = (page: Page) =>
    page.evaluate(() => {
      const el = [...document.querySelectorAll<HTMLElement>('[data-region^="drawer-"] *')].find((el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 40), r = el?.getBoundingClientRect();
      el?.setAttribute("data-spec-list", "");
      return r === undefined ? null : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
  let list: Point | null = null;
  for (const d of await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.tags.some((t) => t.startsWith("drawer:"))))) {
    await page.evaluate(async ({ save, tags }) => {
      const y = (window as unknown as Win).__yard;
      await y.loadSave(save);
      await y.place(tags);
      await y.settled();
    }, d);
    if ((list = await longer(page)) !== null) break;
  }
  test.skip(list === null, "no drawer of this game's frames holds a list longer than it shows");
  const f = await finger(page, browserName), still = await view(page), [low, high] = [{ x: list!.x, y: list!.y + 120 }, { x: list!.x, y: list!.y - 120 }];
  await f.down(low);
  await slide(f, low, high);
  await f.up();
  await expect.poll(() => page.evaluate(() => document.querySelector("[data-spec-list]")!.scrollTop)).toBeGreaterThan(0);
  expect(await view(page)).toEqual(still);
});

test.describe("on a phone, from a hand wider than its row", () => {
  test.use({ viewport: { width: 750, height: 340 } });

  // The Beast's phone run, 2026-12-22: the browser took such a drag for a scroll of the row, and the card sprang back however
  // often it was tried.
  test("a card drawn along the row is played on its target", async ({ page, browserName }) => {
    await opened(page);
    const drag = await fightWhere(page, () => {
      const y = (window as unknown as Win).__yard, mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      const row = [...document.querySelectorAll<HTMLElement>('[data-zone="hand"], [data-zone="hand"] *')].find((el) => el.scrollWidth - el.clientWidth > 1 && /auto|scroll/.test(getComputedStyle(el).overflowX));
      if (row === undefined) return null;
      row.scrollLeft = 0;
      for (const l of y.legal()) {
        const g = y.gesture(l.key), card = g?.kind === "drag" ? document.querySelector(g.from) : null, target = g?.kind === "drag" ? document.querySelector(g.to) : null;
        if (card === null || target === null || !row.contains(card) || card.getBoundingClientRect().right > row.getBoundingClientRect().right) continue;
        const [start, end] = [mid(card.getBoundingClientRect()), mid(target.getBoundingClientRect())];
        if (Math.abs(end.x - start.x) > 1.2 * Math.abs(end.y - start.y)) return { start, end };
      }
      return null;
    }).catch(() => null);
    test.skip(drag === null, "no scripted frame's hand is wider than its row on a phone");
    const f = await finger(page, browserName), before = await revision(page);
    await f.down(drag!.start);
    await slide(f, drag!.start, drag!.end);
    await f.move(await holding(page, drag!.end));
    await f.up();
    await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(before);
  });
});
