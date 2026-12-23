// What is pressed to get past the panels over a page. Regression (2026-12-23): the last picture before Last Train's first
// stop asks which card to take, and its LEAVE THEM was pressed as a way on. The page was an act ahead of the rules from
// then on, and was called one that plays another run than they do.

import { expect, it } from "vitest";
import { pastPanels } from "../../../loops/whole.ts";
import { launch } from "../../../packages/shell/gfx/browser.ts";

it("goes on past the pictures and leaves the one that asks for an act", async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`<body data-page-over="scene:1"><button data-move-on>CONTINUE</button><script>
      window.__yard = { idle: () => true };
      window.acts = 0;
      document.querySelector("button").onclick = () => {
        document.body.dataset.pageOver = "scene:2";
        document.body.innerHTML = '<button data-move-on data-action-key="leave" onclick="acts++; delete document.body.dataset.pageOver">LEAVE THEM</button>';
      };
    </script></body>`);
    await pastPanels(page);
    expect(await page.evaluate(() => [document.body.getAttribute("data-page-over"), (window as unknown as { acts: number }).acts])).toEqual(["scene:2", 0]);
  } finally {
    await browser.close();
  }
}, 60_000);
