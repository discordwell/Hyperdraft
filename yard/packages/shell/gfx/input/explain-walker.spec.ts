// The explanation walker's own reading (gfx/explain.ts `rightClickHolds`), on a hand-made page that keeps the rules: a
// right click on a word holds its explanation, a press inside the held explanation is the chain's (a click there opens
// the wiki, rule 4), and a press anywhere else closes the chain and is swallowed (rule 5). The held explanation is drawn
// over the place where nothing is that the walk finds before anything is open. Regression (harness-words, 2026-12-20):
// the walk clicked that place with the explanation open, so it clicked inside it, opened the wiki, and called a page
// that keeps the rules one whose click outside left the chain open and did more than close it (bench-wiki's intro and
// reward, by the mouse and by a finger).

import { expect, test } from "@playwright/test";
import { emptyPoint, faultLines, rightClickHolds } from "../explain.ts";

test.use({ viewport: { width: 1000, height: 700 } });

/** The page; `swallow` false: the press that closes the chain also reaches what it lands on (a page that breaks rule 5). */
const pageWith = (swallow: boolean) => `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;font:16px sans-serif">
  <p style="position:absolute;left:40px;top:40px;margin:0">Play to gain <span data-term="block" data-tip="Block">Block</span> each turn.</p>
  <script>
    let rev = 0;
    window.__yard = { revision: () => rev, settled: async () => {} };
    const chainOpen = () => document.querySelector("[data-explain]") !== null;
    // A click that reaches the page acts: the run moves on.
    document.addEventListener("click", () => rev++);
    document.addEventListener("contextmenu", (e) => {
      const word = e.target.closest("[data-term]");
      if (word === null) return;
      e.preventDefault();
      document.querySelector("[data-explain]")?.remove();
      // Drawn over the middle of the page, where the walk finds nothing before it opens.
      document.body.insertAdjacentHTML("beforeend", '<div data-explain="1" data-pinned="true" data-tip-open="Block" style="position:fixed;left:250px;top:150px;width:300px;height:200px;background:#eee;outline:2px solid #000"><span data-held-mark>held</span> Block stops damage.</div>');
    });
    document.addEventListener("pointerdown", (e) => {
      if (!chainOpen()) return;
      if (e.target.closest("[data-explain]") !== null) return;
      document.querySelector("[data-explain]").remove();
      if (e.button === 2 || !${swallow}) return;
      e.preventDefault();
      e.stopPropagation();
      window.addEventListener("click", (c) => c.stopPropagation(), { capture: true, once: true });
    }, true);
    document.addEventListener("click", (e) => {
      const box = e.target.closest("[data-explain]");
      if (box === null) return;
      e.stopPropagation();
      box.remove();
      document.body.insertAdjacentHTML("beforeend", '<div data-region="wiki"><div data-wiki-page="t:block">Block</div></div>');
    }, true);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      document.querySelector("[data-explain]")?.remove();
      document.querySelector("[data-region=wiki]")?.remove();
    });
  </script>
</body>`;

test("a click outside a held explanation drawn over the place found before it opened closes it and does nothing else", async ({ page }) => {
  await page.setContent(pageWith(true));
  const before = await emptyPoint(page);
  // The page as built: the place the walk rests on before anything opens is under the explanation once it is held.
  expect(before !== null && before.x >= 250 && before.x <= 550 && before.y >= 150 && before.y <= 350).toBe(true);
  expect(faultLines(await rightClickHolds(page))).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as { __yard: { revision(): number } }).__yard.revision())).toBe(0);
});

test("a click outside that also acts is still a fault", async ({ page }) => {
  await page.setContent(pageWith(false));
  expect(faultLines(await rightClickHolds(page)).some((l) => /did more than close/.test(l))).toBe(true);
});
