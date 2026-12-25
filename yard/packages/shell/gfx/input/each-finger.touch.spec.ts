// Two fingers on the glass at once: each one's tap is a click of its own (src/ui/each-finger.ts), by the browser's own
// touches, on a small page of the spec's own. In Chromium alone: WebKit takes no two touches at once from Playwright (finger.ts).
// One tap after another is asked of both.

import type { CDPSession, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = await bundled("../../src/ui/each-finger.ts", "each")));

const HTML = `<!doctype html><meta name="viewport" content="width=device-width"><style>
  body { margin: 0; height: 300px; touch-action: manipulation } button { position: absolute; top: 20px; width: 120px; height: 80px }
</style><button id="one" style="left: 20px">One</button><button id="two" style="left: 220px">Two</button>`;
const ONE = { x: 80, y: 60, id: 1 }, TWO = { x: 280, y: 60, id: 2 }, PLACE = { x: 80, y: 200, id: 2 };
type Win = { each: typeof import("../../src/ui/each-finger.ts"); seen: string[] };

const thrown: string[] = [];
test.beforeEach(({ page }) => {
  thrown.length = 0;
  page.on("pageerror", (e) => thrown.push(e.message));
});
test.afterEach(() => expect(thrown, "the page throws nothing").toEqual([]));

/** `seen`: what heard a click since it was asked last, "told" for a press said to be a control's, and what a click says pressed it where that is no finger. */
async function open(page: Page, installed: boolean): Promise<{ readonly seen: () => Promise<string[]> }> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: code });
  await page.evaluate((installed) => {
    const w = window as unknown as Win;
    w.seen = [];
    if (installed) w.each.tapEach(() => void w.seen.push("told"));
    document.addEventListener("click", (e) => {
      const by = (e as PointerEvent).pointerType;
      w.seen.push((e.target as Element).id || "page", ...(installed && by === "mouse" ? [by] : []));
    });
  }, installed);
  return {
    seen: async () => {
      await page.waitForTimeout(400);
      return page.evaluate(() => (window as unknown as Win).seen.splice(0));
    },
  };
}
/** On `touchStart` every finger that lies there, on `touchEnd` the one that lifts. */
const touch = (cdp: CDPSession, type: "touchStart" | "touchEnd", ...touchPoints: (typeof ONE)[]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });

test.describe("two at once", () => {
  let cdp: CDPSession;
  test.beforeEach(async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "no two touches at once");
    cdp = await page.context().newCDPSession(page);
  });

  /** Both come down, ONE first, and lift in `order`. */
  async function both(order: readonly (typeof ONE)[], second = TWO): Promise<void> {
    await touch(cdp, "touchStart", ONE);
    await touch(cdp, "touchStart", ONE, second);
    for (const finger of order) await touch(cdp, "touchEnd", finger);
  }

  test("two taps that lie on the glass together are two clicks, in the order they lift", async ({ page }) => {
    const { seen } = await open(page, true);
    await both([ONE, TWO]);
    expect(await seen()).toEqual(["one", "two"]);
    await both([TWO, ONE]);
    expect(await seen()).toEqual(["two", "one"]);
    await touch(cdp, "touchStart", ONE);
    await touch(cdp, "touchEnd", ONE);
    expect(await seen(), "one finger alone is the browser's").toEqual(["one"]);
  });

  // Regression (by finger, 2026-12-24): a card tapped, and its place 35 ms later, before the first finger had left the card. The
  // place takes a tap only once the card is up. It opened its own words, nothing was played, and the next tap only shut them.
  test("what the first tap brings under the second finger is what that one taps, and its words stay shut", async ({ page }) => {
    const { seen } = await open(page, true);
    await page.evaluate(() => void document.getElementById("one")!.addEventListener("click", () => {
      const place = Object.assign(document.createElement("button"), { id: "place" });
      Object.assign(place.style, { left: "20px", top: "160px" });
      document.body.append(place);
    }));
    await both([ONE, PLACE], PLACE);
    expect(await seen()).toEqual(["one", "told", "place"]);
  });
});
