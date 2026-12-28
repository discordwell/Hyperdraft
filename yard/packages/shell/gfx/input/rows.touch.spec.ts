// The arrow under a list (src/ui/ScrollMore.tsx) under a finger, on a planted page (rows-page.tsx): a press goes on by whole rows,
// a second quick press goes on from where the first was heading, and a finger that begins there takes the list along. How a list is
// cut at its foot is test/scroll-more.test.ts's.

import { expect, test } from "@playwright/test";
import { finger } from "./finger.ts";
import { bundled } from "./part.ts";

type Win = { Rows: typeof import("./rows-page.tsx") };
let code = "";
test.beforeAll(async () => void (code = await bundled("rows-page.tsx", "Rows")));
test.use({ viewport: { width: 750, height: 340 } });

// Regression (somebody new on a phone, 2026-12-24): the second tap took the list no further than the first, or to the middle of a row.
for (const whole of [false, true])
  test(`two quick taps go two screens on, each to the top of a row${whole ? ", in a list of what is never cut" : ""}`, async ({ page }) => {
    await page.setContent("<!doctype html><meta name=viewport content='width=device-width'><style>body{margin:0;font:16px sans-serif}</style><body></body>");
    await page.addScriptTag({ content: code });
    await page.evaluate((w) => (window as unknown as Win).Rows.draw({ rows: 14, row: 84, gap: 12, whole: w }), whole);
    const arrow = page.locator('[data-control="scroll-more"]'), box = (await arrow.boundingBox())!, at = [box.x + box.width / 2, box.y + box.height / 2] as const;
    /** The first row whose top is in sight, how far under the list's top it stands, and how many rows are seen whole. */
    const seen = () =>
      page.evaluate(() => {
        const list = document.querySelector("[data-list]")!.getBoundingClientRect(), rows = [...document.querySelectorAll<HTMLElement>("[data-row]")].filter((_, i) => i % 2 === 0).map((e) => ({ n: Number(e.dataset["row"]), r: e.getBoundingClientRect() }));
        const first = rows.find(({ r }) => r.top >= list.top - 1)!;
        return { first: first.n, under: Math.round(first.r.top - list.top), whole: rows.filter(({ r }) => r.top >= list.top - 1 && r.bottom <= list.bottom + 1).length };
      });
    const rests = async () => {
      let was = "";
      for (let now = JSON.stringify(await seen()); now !== was; now = JSON.stringify(await seen())) {
        was = now;
        await page.waitForTimeout(200);
      }
      return seen();
    };
    const from = await rests();
    await page.touchscreen.tap(...at);
    const one = await rests();
    expect([one.first, one.under >= 0 && one.under <= 12], "the first row that was not whole stands at the top").toEqual([from.first + from.whole, true]);
    // Back to where it was, and twice in one go.
    await page.evaluate(() => document.querySelector("[data-list]")!.scrollTo({ top: 0 }));
    await rests();
    await page.touchscreen.tap(...at);
    await page.waitForTimeout(60);
    await page.touchscreen.tap(...at);
    const two = await rests();
    expect([two.first, two.under >= 0 && two.under <= 12], "and by the second tap the one after those").toEqual([one.first + one.whole, true]);
  });

// Regression (a game's list by finger, 844x390, 2026-12-28): a thumb that began on the strip under the list moved nothing.
test("a finger that begins on the strip under a list takes the list along", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "a real touch, which only Chromium takes from a test");
  await page.setContent("<!doctype html><meta name=viewport content='width=device-width'><style>body{margin:0;font:16px sans-serif}</style><body></body>");
  await page.addScriptTag({ content: code });
  await page.evaluate(() => (window as unknown as Win).Rows.draw({ rows: 14, row: 84, gap: 12, whole: false }));
  const strip = (await page.locator("[data-scroll-more]").boundingBox())!, at = () => page.evaluate(() => document.querySelector("[data-list]")!.scrollTop), hand = await finger(page, browserName);
  for (const x of [strip.x + 30, strip.x + strip.width / 2]) {
    const from = await at();
    await hand.down({ x, y: strip.y + 20 });
    for (let by = 10; by <= 100; by += 10) await hand.move({ x, y: strip.y + 20 - by });
    expect(await at(), `from x ${x}, the finger still down`).toBeGreaterThan(from + 70);
    await hand.up();
    await page.waitForTimeout(600);
  }
});
