// A finger that lifts a card of a page that lies in a frame (src/app/sideways.ts): the card is drawn anew as it is lifted, and the
// page hears the finger to its end all the same (src/theme/touch.ts `keepFinger`). By the browser's own touches, on a small page of
// the spec's own, and in Chromium alone: WebKit takes none from Playwright (finger.ts).

import { expect, test } from "@playwright/test";
import { finger } from "./finger.ts";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = await bundled("../../src/theme/touch.ts", "Touch")));

const CARD = `<!doctype html><style>
  html, body { margin: 0; touch-action: pan-x pan-y } #card { position: absolute; left: 40px; top: 40px; width: 80px; height: 80px; touch-action: none }
</style><div id="card"></div>`;
type Win = { Touch: typeof import("../../src/theme/touch.ts"); heard: string[] };

test("a finger is heard to its end though the card it came down on has left the page", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "no touch of the browser's own");
  await page.setContent(`<!doctype html><style>body { margin: 0 } iframe { border: 0; width: 600px; height: 400px }</style><iframe></iframe>`);
  const frame = page.frames()[1]!;
  await frame.setContent(CARD);
  await frame.addScriptTag({ content: code });
  await frame.evaluate(() => {
    const w = window as unknown as Win;
    w.Touch.installTouchPage();
    w.heard = [];
    addEventListener("pointermove", (e) => {
      w.heard.push(`to ${Math.round(e.clientX)}`);
      document.getElementById("card")?.remove();
    });
    addEventListener("pointerup", (e) => w.heard.push(`up at ${Math.round(e.clientX)}`));
  });
  const f = await finger(page, browserName);
  await f.down({ x: 80, y: 80 });
  for (const x of [120, 160, 220]) await f.move({ x, y: 80 });
  await f.up();
  await expect.poll(() => frame.evaluate(() => (window as unknown as Win).heard)).toEqual(["to 120", "to 160", "to 220", "up at 220"]);
});
