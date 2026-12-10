// A text run's contrast (gfx/facts.ts, `screen.text-contrast`) is read off what is seen of it. Regression (the HH
// check, 2026-12-09): in the second game's deck drawer at 1440 and 2560, the last row's cards stood half below the
// drawer's scrolling edge, and a "1" of a card's face, its top 4 px in view, was sampled over its whole box, most of it
// the drawer's dark frame in the run's own ink: it read 1:1 and failed the gate, where the player saw a card cut by a
// list that scrolls. A run cut by a scroller is read on its part in view; the same run in full view reads as before.

import { expect, test } from "@playwright/test";
import type { PageRead } from "../facts.ts";
import { collectFacts } from "../facts.ts";

/** The floor `screen.text-contrast` holds a run to (harness/targets.ts `screen.contrast-floor`). */
const FLOOR = 2.5;
const INK = "rgb(42, 52, 104)";

/** A scrolling list of cards over a frame in the run's own ink; the last card's "1" stands `below` px past the edge. */
function drawer(below: number): string {
  const card = (top: number, words: string) =>
    `<div style="position:absolute;left:20px;top:${top}px;width:140px;height:100px;background:#eef1f6;border-radius:6px"><span style="position:absolute;left:60px;top:40px;font:16px/19px sans-serif;color:${INK}">${words}</span></div>`;
  // The scroller's box ends at 200; the last card's "1" stands at 200 - 19 + below.
  return `<!doctype html><html><body style="margin:0;background:${INK}"><div data-region="drawer" style="position:absolute;left:0;top:0;width:180px;height:200px;overflow-y:auto;background:#243058">${card(10, "5")}${card(200 - 19 + below - 40, "1")}</div></body></html>`;
}

async function read(page: import("@playwright/test").Page, html: string): Promise<PageRead> {
  await page.setViewportSize({ width: 400, height: 300 });
  await page.setContent(html);
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(collectFacts, { png });
}

const run = (f: PageRead, words: string) => f.text.find((t) => t.text === words)!;

test("a run cut by a scrolling edge is read on its part in view, never as its own ink against itself", async ({ page }) => {
  // In full view, the "1" reads against its card.
  const whole = run(await read(page, drawer(0)), "1");
  expect(whole.clip).toBe("none");
  expect(whole.contrast!).toBeGreaterThan(FLOOR);
  // Its top 4 px in view, the rest under the drawer's edge and the frame below it in the run's ink.
  const cut = run(await read(page, drawer(15)), "1");
  expect(cut.clip).toBe("ancestor");
  if (cut.contrast !== null) expect(cut.contrast, "the run's part in view").toBeGreaterThan(FLOOR);
  // The card in full view still reads.
  expect(run(await read(page, drawer(15)), "5").contrast!).toBeGreaterThan(FLOOR);
});
