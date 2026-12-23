// The window's asks in a browser (layout/screens.ts `boxOf`, app/App.tsx `framing`, `ASK_WORDS`): a phone already held on
// its side is never asked to turn. A desk-only game (the stub) at 844x390 and 932x430 asks for a bigger window
// (`[data-ask=small]`, no "turn", no "landscape"); a phone-form game (the bench, bench-wiki) draws the game there, with
// no ask. And a desk window held tall (600x1000, no finger) is asked in the desk's own words, never to turn the phone.
// Regression (the YARD kit, 2026-12-20, ADDENDUM-5: the hosted desk-only King Below said "Turn the device to landscape"
// at 844x390; shell-mend, 2026-12-20: a phone-form game in a 600x1000 desk window said "Turn the phone.").

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const game = process.env["YARD_GAME"] ?? "";
test.skip(game === "", "no game is served: the contract page has no ask");

/** The page, opened at the size the context gives, and the ask it draws (null: none) with the form drawn. */
async function asked(page: Page): Promise<{ readonly ask: string | null; readonly words: string; readonly form: string | null }> {
  await page.goto("index.html?hooks=1&motion=off");
  await page.waitForSelector("[data-ask], [data-region=app]");
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const a = document.querySelector("[data-ask]");
    return { ask: a?.getAttribute("data-ask") ?? null, words: a?.textContent ?? "", form: document.querySelector("[data-region=app]")?.getAttribute("data-form") ?? null };
  });
}

const deskOnly = game === "stub";

for (const size of [
  { width: 844, height: 390 },
  { width: 932, height: 430 },
]) {
  test.describe(`a phone on its side at ${size.width}x${size.height}`, () => {
    test.use({ viewport: size });
    test(deskOnly ? "a desk-only game asks for a bigger window, never a turn" : "a phone-form game draws the game, with no ask", async ({ page }) => {
      const a = await asked(page);
      if (deskOnly) {
        expect(a.ask).toBe("small");
        expect(a.words).not.toMatch(/\bturn\b|landscape/i);
      } else {
        expect(a.ask).toBeNull();
        expect(a.form).toBe("phone");
      }
    });
  });
}

test.describe("a desk window held tall", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1, viewport: { width: 600, height: 1000 } });
  test("is asked in the desk's shipped words, never to turn the phone", async ({ page }) => {
    const a = await asked(page);
    expect(a.ask).toBe("landscape");
    expect(a.words).toBe("Turn the device to landscape, or widen the window.");
  });
});
