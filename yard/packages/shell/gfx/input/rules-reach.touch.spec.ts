// The Rules control is one press away on every scripted frame of a game that gives its terms (ui/RunBar.tsx
// `RulesControl`): on each, a Rules control that no inert layer holds, drawn, and the first thing at its centre. On a
// phone held landscape and on the desk, in both browsers (the touch projects; the desk describe turns touch off).
// Regression (shell-mend, 2026-12-20; the owner: "I should be able to ask it to explain how a particular mechanic
// works"): on 6 of bench-wiki's 28 frames (the new-run page, the introduction's three pages, the fight's deck drawer, the
// ending) none was.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

/** The frames on which no Rules control is one press away, by id; null for a game that gives no terms. */
async function unreached(page: Page): Promise<string[] | null> {
  await opened(page);
  if ((await page.locator('[data-control="rules"]').count()) === 0) return null;
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().map((f) => ({ id: f.id, tags: f.tags })));
  const out: string[] = [];
  for (const f of frames) {
    await page.evaluate((id) => {
      const w = window as unknown as Win;
      const fr = w.__yard.frames().find((x) => x.id === id)!;
      return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
    }, f.id);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    const reached = await page.evaluate(() => {
      // A frame with the wiki open is in the rules already.
      if (document.querySelector("[data-region=wiki]") !== null) return true;
      return [...document.querySelectorAll('[data-control="rules"]')].some((el) => {
        if (el.closest("[inert]") !== null) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return false;
        const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return at !== null && (at === el || el.contains(at));
      });
    });
    if (!reached) out.push(f.id);
  }
  return out;
}

test.use({ viewport: { width: 844, height: 390 } });

test("on a phone, every frame has a Rules control one press away", async ({ page }) => {
  const out = await unreached(page);
  test.skip(out === null, "the game gives no terms");
  expect(out).toEqual([]);
});

test.describe("on the desk", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });
  test("every frame has a Rules control one press away", async ({ page }) => {
    const out = await unreached(page);
    test.skip(out === null, "the game gives no terms");
    expect(out).toEqual([]);
  });
});
