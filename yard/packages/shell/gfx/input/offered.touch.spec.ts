// The offered cards beside the open map on a phone (ui/Offered.tsx), by finger: each stands whole at the page's short side,
// high enough for a finger, clear of the map, and a tap on one says what it does and takes nothing.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { pageFrames } from "../frames.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");
test.use({ viewport: { width: 750, height: 340 } });
test.slow();

const over = (page: Page) => page.evaluate(() => document.body.dataset["pageOver"] ?? null);
const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());

test("the cards a page offers stand small beside the open map, each a finger high, and a tap says what one does", async ({ page }) => {
  await page.goto("index.html?hooks=1&motion=off&nowebgl=1");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  let seen = 0;
  const done = new Set<string>();
  for (const f of await pageFrames(page)) {
    const kind = f.tags.find((t) => t.startsWith("page:"));
    if (f.save === null || kind === undefined || !/reward|service|fence|shop/.test(kind) || done.has(kind) || f.tags.some((t) => /^(moment|drawer|intro|scene|staging)/.test(t))) continue;
    await page.evaluate(async (s) => {
      const { __yard } = window as unknown as Win;
      await __yard.loadSave(s as never);
      await __yard.settled();
    }, f.save);
    const map = page.locator('[data-region="corner"] [data-control="map"]');
    if ((await over(page)) !== null || (await map.count()) === 0) continue;
    const at = await revision(page);
    await map.tap();
    await page.waitForTimeout(450);
    const small = page.locator('[role="listitem"] [data-card]');
    if ((await small.count()) > 0) {
      done.add(kind);
      seen++;
      const boxes = await small.evaluateAll((all) => all.map((e) => {
        const r = e.getBoundingClientRect(), on = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { name: e.getAttribute("data-card"), whole: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, high: r.height >= 43.5, clear: on === e || e.contains(on) };
      }));
      expect(boxes, kind).toEqual(boxes.map((b) => ({ name: b.name, whole: true, high: true, clear: true })));
      await small.first().tap();
      await expect(page.locator('[role="tooltip"]').first(), kind).toContainText(boxes[0]!.name!.replace(/\+$/, ""), { ignoreCase: true });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(450);
    }
    for (let i = 0; i < 2 && (await over(page)) !== null; i++) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(450);
    }
    expect([await over(page), await revision(page)], kind).toEqual([null, at]);
  }
  test.skip(seen === 0, "the game has no such page on a phone, or its map leaves the page's own cards in sight");
});
