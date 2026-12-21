// A list's scroll-more control on a phone (ui/ScrollMore.tsx `PHONE_STRIP`) stands whole inside its strip and the
// window, a tap's size; and at rest no control in a drawer's list stands cut at its foot (`footRoom`): each shows a
// tap's height or its whole, or none of it. On the pages and drawers that scroll (the settings, the deck drawer, the
// study), at the four phone sizes, in both browsers.
// Regression (shell-mend, 2026-12-20; the phone verifiers): a 44 px button in a 44 px strip with a hairline on top
// reached a pixel below the window at every phone size (WebKit's settings and deck drawers, 603,387 64x44 at 932x430;
// 800x360 in Chromium); and the settings' Names buttons showed 37 px above the strip at 932x430, Motion's last 14 px
// at 750x340.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no list");

/** The controls a list with a scroll-more strip cuts at its foot at rest: under a tap of each in sight, more than none. */
const cut = (page: Page, where: string) =>
  page.evaluate((w) => {
    const out: string[] = [];
    for (const strip of document.querySelectorAll<HTMLElement>("[data-scroll-more]")) {
      // A drawer's list (ui/Drawer.tsx asks ScrollMore's `foot`).
      if (strip.closest("[inert]") !== null || strip.closest('[role="dialog"]') === null) continue;
      // The list is the strip's previous sibling in its column (ScrollMore's contract).
      const list = strip.previousElementSibling as HTMLElement | null;
      if (list === null || list.scrollTop !== 0) continue;
      const foot = list.getBoundingClientRect().bottom;
      for (const c of list.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [role="button"], [data-control], [data-tip]')) {
        const r = c.getBoundingClientRect();
        if (r.height < 1) continue;
        const seen = Math.min(r.bottom, foot) - r.top;
        if (seen > 0.5 && r.bottom > foot + 0.5 && seen < Math.min(44, r.height) - 0.5) out.push(`${w}: ${c.getAttribute("data-tip") ?? c.textContent?.trim()} shows ${seen.toFixed(1)} of ${r.height} px above the strip`);
      }
    }
    return out;
  }, where);

/** Each scroll-more control drawn, by where it stands: its box against the window's. */
const controls = (page: Page, where: string) =>
  page.evaluate((w) =>
    [...document.querySelectorAll<HTMLElement>('[data-control="scroll-more"]')]
      .filter((b) => b.closest("[inert]") === null)
      .map((b) => {
        const r = b.getBoundingClientRect();
        return { where: w, top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width, win: { w: innerWidth, h: innerHeight } };
      }),
  where);

for (const size of [
  { width: 750, height: 340 },
  { width: 800, height: 360 },
  { width: 844, height: 390 },
  { width: 932, height: 430 },
]) {
  test.describe(`at ${size.width}x${size.height}`, () => {
    test.use({ viewport: size });
    test("every scroll-more control stands whole in the window, a tap's size", async ({ page }) => {
      await opened(page);
      const seen: Awaited<ReturnType<typeof controls>> = [];
      const cuts: string[] = [];
      // The title's settings.
      const settings = await page.evaluate(() => [...document.querySelectorAll('[data-control="settings"]')].some((b) => b.closest("[inert]") === null && b.getClientRects().length > 0));
      if (settings) {
        await page.locator('[data-control="settings"]:not([inert] *)').first().click();
        await page.waitForTimeout(300);
        seen.push(...(await controls(page, "settings")));
        cuts.push(...(await cut(page, "settings")));
      }
      // The frames that scroll: a drawer open on a fight, the study.
      const ids = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.tags.some((t) => /^drawer/.test(t)) || f.id === "study").map((f) => f.id));
      for (const id of ids) {
        await page.evaluate((i) => {
          const w = window as unknown as Win;
          const fr = w.__yard.frames().find((x) => x.id === i)!;
          return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
        }, id);
        await page.evaluate(() => (window as unknown as Win).__yard.settled());
        seen.push(...(await controls(page, id)));
        cuts.push(...(await cut(page, id)));
      }
      test.skip(seen.length === 0, "nothing scrolls at this size");
      const faults = seen.filter((c) => c.top < 0 || c.left < 0 || c.bottom > c.win.h || c.right > c.win.w || c.h < 44 || c.w < 44).map((c) => `${c.where}: ${Math.round(c.left)},${Math.round(c.top)} ${c.w}x${c.h} in ${c.win.w}x${c.win.h} (bottom ${c.bottom})`);
      expect(faults).toEqual([]);
      expect(cuts, "no control cut at a list's foot at rest").toEqual([]);
    });
  });
}
