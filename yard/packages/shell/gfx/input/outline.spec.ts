// The lines the page draws round a button under the pointer and round where the keys stand (src/theme/css.ts, touch.ts),
// by what the button says its edge is (page.ts `ATTR.outline`): on a small page of the spec's own in the shell's own sheet.
// Asked by a game's lead, 2026-12-23: a square stood round each round thing under the pointer, and the game switched it off
// in six places.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { skinCss } from "../../src/theme/css.ts";
import { tinySkin } from "../../test/fixture/game.tsx";

const HTML = `<!doctype html><style>${skinCss(tinySkin)} button { width: 90px; height: 90px; margin: 20px } i { display: block; width: 40px; height: 40px; border-radius: 50% }</style>
<button id="box">Box</button><button id="round" data-outline="round">Round</button><button id="own" data-outline="own">Own</button><button id="coin"><i data-outline="here"></i></button>`;

/** How wide the line round each is, and how round its corners. */
const lines = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll("button, i")].map((el) => {
        const { outlineStyle, outlineWidth, borderTopLeftRadius } = getComputedStyle(el);
        return [el.id || "in the coin", outlineStyle === "none" ? "none" : `${outlineWidth} ${borderTopLeftRadius === "50%" ? "round" : "square"}`];
      }),
    ),
  );
const NONE = { box: "none", round: "none", own: "none", coin: "none", "in the coin": "none" };

test("a line goes round a button by the edge it says it has", async ({ page }) => {
  await page.setContent(HTML);
  for (const [id, line] of [["box", { box: "2px square" }], ["round", { round: "2px round" }], ["own", {}], ["coin", {}]] as const) {
    await page.hover(`#${id}`);
    expect(await lines(page), `the pointer on ${id}`).toEqual({ ...NONE, ...line });
  }
  await page.mouse.move(700, 500);
  await page.evaluate(() => void (document.documentElement.dataset["input"] = "keys"));
  for (const line of [{ box: "3px square" }, { round: "3px round" }, { own: "3px square" }, { "in the coin": "3px round" }]) {
    await page.keyboard.press("Tab");
    expect(await lines(page), "the keys").toEqual({ ...NONE, ...line });
  }
});
