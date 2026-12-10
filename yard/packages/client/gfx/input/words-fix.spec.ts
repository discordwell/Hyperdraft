// The words build's fixes that live on screen (yard/notes/words-build.fix.md, 2026-12-09), each found by a looker:
// the log that shut a mouse player in, the shop keeper's empty quote marks, and the notes that lay across the case's
// tiles.

import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { loadFrame } from "./frames.ts";

const note = "[data-region=margin-note]";

// The screen look: the log opened at its bottom with its only ✕ 3,584 px up its own scroll, over the run bar's buttons
// and END TURN, and a press outside it did nothing (only Esc got out).
test("the log keeps its ✕ in sight at its bottom, and a press outside it closes it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, ["turn-start", "case:wine_cellar"]);
  await hooks(page, (y) => y.settle());
  await page.locator("[data-control=log]").click();
  const log = page.locator("[data-region=drawer-log]");
  await expect(log).toBeVisible();
  const close = log.getByRole("button", { name: "Close" });
  await expect(close).toBeInViewport();
  // Its body scrolls under the header; the header stays.
  await log.locator("[data-drawer-body]").evaluate((b) => b.scrollTo(0, b.scrollHeight));
  await expect(close).toBeInViewport();
  // A press on the fight beside it puts it away.
  await page.mouse.click(200, 450);
  await expect(log).toHaveCount(0);
  expect(errors).toEqual([]);
});

// The screen look: the pawnbroker's speech box printed two quote marks and nothing else, at both sizes.
test("the shop's keeper says nothing when the act gives him no line, and prints no empty quote", async ({ page }) => {
  const errors = watchErrors(page);
  for (const [w, h] of [[1440, 900], [1024, 768]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadFrame(page, ["screen:shop"]);
    await hooks(page, (y) => y.settle());
    await expect(page.locator("[data-host]")).toBeVisible();
    for (const t of await page.locator(".host-line").allTextContents()) expect(t.replace(/[“”\s]/g, ""), `${w}: a quote with no words`).not.toBe("");
  }
  expect(errors).toEqual([]);
});

// The screen look: "Fill the steps to close the case." lay across the boss's tiles 2 and 3, and "This one is optional."
// across the third: a note about one step skipped the band that holds it, and stood on the next steps.
test("a fight's notes stand off every tile of the case's band", async ({ page }) => {
  const errors = watchErrors(page);
  for (const [w, h] of [[1440, 900], [1024, 768]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    // As a run the player continues, with a new profile: every note untaught.
    await loadFrame(page, ["turn-start", "case:wine_cellar"], { save: true });
    await hooks(page, (y) => y.settle());
    await hooks(page, (y) => y.clock.freeze());
    await hooks(page, (y) => y.clock.advance(6400));
    for (let i = 0; i < 5; i++) {
      const n = page.locator(note);
      if ((await n.count()) === 0) break;
      const r = (await n.boundingBox())!;
      for (const tile of await page.locator("[data-step-key]").all()) {
        const t = await tile.boundingBox();
        if (t === null) continue;
        const crosses = r.x < t.x + t.width && t.x < r.x + r.width && r.y < t.y + t.height && t.y < r.y + r.height;
        expect(crosses, `${w}: «${await n.textContent()}» over a tile`).toBe(false);
      }
      await hooks(page, (y) => y.clock.advance(6100));
    }
  }
  expect(errors).toEqual([]);
});
