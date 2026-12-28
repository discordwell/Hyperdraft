// The speaker of a page that has no corner (ui/Sound.tsx `SoundLayer`), by a finger on a phone, on the game served: the first page
// of its story, for a game that draws none there itself.

import { expect, test } from "@playwright/test";
import { begin } from "../drive.ts";
import { centre, finger, opened, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");
test.use({ viewport: { width: 844, height: 390 } });

const SPEAKER = '[data-region="sound"] [data-control="sound"]';
const OTHER = '[data-control="stands-there"]';

// Regression (players by hand, 2026-12-27): it lay on the Tutorial's SKIP in two games and on a tab of a shop's page in a third,
// and a finger there switched the sound. A page may put a button of its own there at any time.
test("the speaker steps aside for whatever else is pressed at its place, and comes back", async ({ page, browserName }) => {
  await opened(page);
  await begin(page);
  test.skip(!(await page.locator(SPEAKER).isVisible()), "the page after the title has a speaker of its own");
  const f = await finger(page, browserName), stood = (await page.locator(SPEAKER).boundingBox())!;
  await page.evaluate((at) => {
    const b = document.createElement("button");
    b.dataset["control"] = "stands-there";
    b.textContent = "SKIP";
    b.style.cssText = `position: fixed; left: ${at.x - 20}px; top: ${at.y}px; width: ${at.width + 20}px; height: ${at.height}px; z-index: 40;`;
    b.addEventListener("click", (e) => (e.stopPropagation(), b.setAttribute("data-pressed", "")));
    document.querySelector("[data-region=app]")!.append(b);
  }, stood);
  const right = async (): Promise<number> => ((r) => r.x + r.width)((await page.locator(SPEAKER).boundingBox())!);
  await expect.poll(right).toBeLessThanOrEqual((await page.locator(OTHER).boundingBox())!.x);
  await tap(f, await centre(page, OTHER));
  await expect(page.locator(OTHER)).toHaveAttribute("data-pressed", "");
  await page.locator(OTHER).evaluate((b) => b.remove());
  await expect.poll(right).toBeCloseTo(stood.x + stood.width, 0);
});
