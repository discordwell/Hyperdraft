// A fight opened while the line refuses every picture, on a phone in both browsers (art/use-coming.ts, art/again.ts):
// what stands in for each picture stands in its frame, never the browser's own torn one, and once the line is back every
// picture comes into its frame with nothing pressed. Regression (2026-12-23, the owner's line, whose gateway refuses new
// connections for seconds or minutes): five of the five cards of a hand showed a torn picture, and still did twelve
// seconds after the line was back.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { DEEP, opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");
test.use({ viewport: { width: 750, height: 340 } });

/** Of the images that show: how many the browser draws torn, and how many still stand in for their picture. */
const read = (page: Page): Promise<{ readonly torn: number; readonly coming: number }> =>
  page.evaluate(() => {
    const shown = [...document.images].filter((i) => i.getBoundingClientRect().width > 1 && i.getBoundingClientRect().height > 1);
    return { torn: shown.filter((i) => i.complete && i.naturalWidth === 0).length, coming: shown.filter((i) => i.hasAttribute("data-art-coming")).length };
  });

test("stands in its drawings while no picture comes, and draws every picture once the line is back", async ({ page }) => {
  test.setTimeout(120_000);
  const refused: string[] = [];
  let down = false;
  await page.route(/\.(webp|png|jpe?g|avif)(\?|$)/, (r) => {
    if (!down) return r.continue();
    refused.push(r.request().url());
    return r.abort("connectionrefused");
  });
  await opened(page, DEEP);
  down = true;
  await page.evaluate(async () => {
    const y = (window as unknown as Win).__yard;
    const fight = y.frames().find((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|scene|staging)/.test(t)));
    if (fight === undefined) throw new Error("no scripted frame draws a fight at rest");
    y.loadSave(fight.save!);
    await y.settled();
  });
  test.skip(refused.length === 0, "every picture of this game's fight was on the page before it opened");
  test.skip((await (await page.request.get(refused[0]!)).text()).startsWith("version https://git-lfs"), "this copy of the repository has the names of its pictures and not the pictures");
  await expect.poll(() => read(page), "each frame has its stand-in").toMatchObject({ torn: 0 });
  // Asked for again and refused again, more than once.
  await page.waitForTimeout(4000);
  const under = await read(page);
  expect(under.torn, "torn pictures while the line is down").toBe(0);
  expect(under.coming, "pictures stood in for while the line is down").toBeGreaterThan(0);
  down = false;
  await expect.poll(() => read(page), { message: "every picture is in its frame once the line is back", timeout: 40_000 }).toEqual({ torn: 0, coming: 0 });
});
