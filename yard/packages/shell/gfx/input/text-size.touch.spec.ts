// How large a player has the words (theme/text.ts), on a built game held sideways: at Largest every word the shell writes on the
// run bar, in the wiki's shelf, on its line and on the page of plans is larger than at Normal, and each name of the shelf stands
// whole on it. A card's words go by the card, and a game's own pieces by the game.
// Regression (a stranger on a phone, 2026-12-24): UNDO, the names in the wiki's side rail and the whole page of plans stayed small.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { TextSize } from "../../src/theme/text.ts";
import type { Win } from "./finger.ts";
import { fightWhere, opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");
test.beforeEach(() => test.setTimeout(150_000));

type Word = { readonly on: string; readonly says: string; readonly px: number };

/** Every word in sight under `at`, with its size, also on a page in a frame. */
const wordsOf = (page: Page, at: string): Promise<readonly Word[]> =>
  page.evaluate((at) => {
    const all: { on: string; says: string; px: number }[] = [];
    const read = (root: Element, on: string): void => {
      const doc = root.ownerDocument, walk = doc.createTreeWalker(root, 4);
      for (let t = walk.nextNode(); t !== null; t = walk.nextNode()) {
        const el = t.parentElement!, r = el.getBoundingClientRect(), says = t.textContent!.trim();
        if (says !== "" && r.width > 2 && r.top < doc.defaultView!.innerHeight && el.closest("script, style, svg, .card") === null && el.checkVisibility({ visibilityProperty: true })) all.push({ on, says, px: Number.parseFloat(getComputedStyle(el).fontSize) });
      }
    };
    for (const root of document.querySelectorAll(at)) {
      const inside = root instanceof HTMLIFrameElement ? root.contentDocument?.body : root;
      if (inside !== undefined && inside !== null) read(inside, at);
    }
    return all;
  }, at);

/** The size chosen as a player does, in the settings. */
async function choose(page: Page, text: TextSize): Promise<void> {
  const press = (at: string) => page.locator(at).filter({ visible: true }).first().tap();
  await press('[data-control="settings"]');
  await press(`[data-setting="text-${text}"]`);
  await expect(page.locator(`[data-setting="text-${text}"]`).first()).toHaveAttribute("aria-checked", "true");
  await press('[data-control="drawer-close"]');
}

/** What is no larger at `text`, though it is said at both sizes. */
const still = (was: readonly Word[], now: readonly Word[]): readonly string[] =>
  now.flatMap((w) => {
    const before = was.find((o) => o.on === w.on && o.says === w.says);
    return before !== undefined && w.px < before.px * 1.05 ? [`${w.says}: ${before.px} and ${w.px} px`] : [];
  });

for (const [width, height] of [[844, 390], [800, 360]] as const)
  test.describe(`a phone held sideways, ${width} by ${height}`, () => {
    test.use({ viewport: { width, height } });

    test("with the text at Largest every word on the run bar, in the wiki's shelf and on the page of plans is larger, and none is cut", async ({ page }) => {
      const at: Record<string, readonly Word[]> = {};
      for (const text of ["normal", "largest"] as const) {
        await opened(page);
        await choose(page, text);
        await fightWhere(page, () => (document.querySelector('[data-control="undo"]') === null ? null : true)).catch(() => null);
        at[`bar ${text}`] = await wordsOf(page, '[data-control="undo"]');
        await page.locator('[data-control="rules"]').filter({ visible: true }).first().tap();
        const shelf = page.locator(".wk-rail");
        test.skip((await shelf.waitFor({ timeout: 8000 }).then(() => true, () => false)) === false, "the game's wiki has no frame of the shell's");
        at[`wiki ${text}`] = [...(await wordsOf(page, ".wk-rail")), ...(await wordsOf(page, ".wk-line"))];
        const names = await page.locator(".wk-tab b").evaluateAll((all) =>
          all.map((b) => {
            const own = b.getBoundingClientRect(), shelf = b.closest(".wk-tabs")!.getBoundingClientRect(), tab = b.closest(".wk-tab")!.getBoundingClientRect();
            return { says: b.textContent, whole: own.left >= shelf.left - 1 && own.right <= shelf.right + 1 && own.top >= tab.top - 1 && own.bottom <= tab.bottom + 1 && b.scrollWidth <= b.clientWidth + 1 };
          }),
        );
        expect(names.filter((n) => !n.whole)).toEqual([]);
        const plan = page.locator('.wk-tab[data-wk-to="/plan"]');
        if ((await plan.count()) > 0) {
          await plan.first().tap();
          await page.waitForFunction(() => (document.querySelector("iframe") as HTMLIFrameElement | null)?.contentDocument?.querySelector(".pl") != null);
          await page.waitForTimeout(500);
          at[`plan ${text}`] = await wordsOf(page, "iframe");
        }
      }
      for (const of of ["bar", "wiki", "plan"]) {
        const [was, now] = [at[`${of} normal`] ?? [], at[`${of} largest`] ?? []];
        expect({ of, still: still(was, now) }).toEqual({ of, still: [] });
        if (of === "wiki") expect(now.length).toBeGreaterThan(4);
      }
    });
  });
