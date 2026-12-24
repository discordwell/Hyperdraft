// Two fingers on the glass at once: each one's tap is a click of its own (src/ui/each-finger.ts), by the browser's own
// touches, on a small page of the spec's own. In Chromium alone: WebKit takes no real touch from Playwright (finger.ts).

import { join } from "node:path";
import type { CDPSession, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

let code = "";
test.beforeAll(async () => {
  const entry = join(import.meta.dirname, "../../src/ui/each-finger.ts");
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry, formats: ["iife"], name: "each", fileName: () => "each.js" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

const HTML = `<!doctype html><meta name="viewport" content="width=device-width"><style>
  body { margin: 0; height: 300px; touch-action: manipulation } button { position: absolute; top: 20px; width: 120px; height: 80px }
</style><button id="one" style="left: 20px">One</button><button id="two" style="left: 220px">Two</button>`;
const ONE = { x: 80, y: 60, id: 1 }, TWO = { x: 280, y: 60, id: 2 }, PLACE = { x: 80, y: 200, id: 2 };
type Win = { each: typeof import("../../src/ui/each-finger.ts"); seen: string[] };

async function open(page: Page, installed: boolean): Promise<{ readonly cdp: CDPSession; readonly seen: () => Promise<string[]> }> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: `${code}window.each = each;` });
  await page.evaluate((installed) => {
    const w = window as unknown as Win;
    w.seen = [];
    if (installed) w.each.tapEach(() => void w.seen.push("read nothing"));
    document.addEventListener("click", (e) => void w.seen.push((e.target as Element).id || "page"));
  }, installed);
  return {
    cdp: await page.context().newCDPSession(page),
    seen: async () => {
      await page.waitForTimeout(400);
      return page.evaluate(() => (window as unknown as Win).seen.splice(0));
    },
  };
}
/** On `touchStart` every finger that lies there, on `touchEnd` the one that lifts. */
const touch = (cdp: CDPSession, type: "touchStart" | "touchEnd", ...touchPoints: (typeof ONE)[]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });

test.beforeEach(({ browserName }) => test.skip(browserName !== "chromium", "no real touch"));

/** Both come down, ONE first, and lift in `order`. */
async function both(cdp: CDPSession, order: readonly (typeof ONE)[], second = TWO): Promise<void> {
  await touch(cdp, "touchStart", ONE);
  await touch(cdp, "touchStart", ONE, second);
  for (const finger of order) await touch(cdp, "touchEnd", finger);
}

test("two taps that lie on the glass together are two clicks, in the order they lift", async ({ page }) => {
  const { cdp, seen } = await open(page, true);
  await both(cdp, [ONE, TWO]);
  expect(await seen()).toEqual(["one", "two"]);
  await both(cdp, [TWO, ONE]);
  expect(await seen()).toEqual(["two", "one"]);
  await touch(cdp, "touchStart", ONE);
  await touch(cdp, "touchEnd", ONE);
  expect(await seen(), "one finger alone is the browser's").toEqual(["one"]);
});

// Regression (by finger, 2026-12-24): a card tapped, and its place 35 ms later, before the first finger had left the card. The
// place takes a tap only once the card is up. It opened its own words, nothing was played, and the next tap only shut them.
test("what the first tap brings under the second finger is what that one taps, and its words stay shut", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => void errors.push(e.message));
  const { cdp, seen } = await open(page, true);
  await page.evaluate(() => void document.getElementById("one")!.addEventListener("click", () => {
    const place = Object.assign(document.createElement("button"), { id: "place" });
    Object.assign(place.style, { left: "20px", top: "160px" });
    document.body.append(place);
  }));
  await both(cdp, [ONE, PLACE], PLACE);
  expect([await seen(), errors]).toEqual([["one", "read nothing", "place"], []]);
});

// Where this fails, the browser makes those clicks itself, and src/ui/each-finger.ts may go.
test("the browser alone makes neither", async ({ page }) => {
  const { cdp, seen } = await open(page, false);
  await both(cdp, [ONE, TWO]);
  expect(await seen(), "the first lifts first").toEqual([]);
  await both(cdp, [TWO, ONE]);
  expect(await seen(), "the second does").toEqual([]);
});

test("a tap whose click a busy page has not heard yet comes before the next finger's press, once", async ({ page }) => {
  const { cdp, seen } = await open(page, true);
  await page.evaluate(() => {
    const w = window as unknown as Win;
    addEventListener("pointerdown", (e) => void w.seen.push(`down ${(e.target as Element).id}`));
    // The page is busy as the first finger lifts, so the second is down before the first's click is heard.
    document.getElementById("one")!.addEventListener("pointerup", () => { for (const end = performance.now() + 300; performance.now() < end; ); });
  });
  await touch(cdp, "touchStart", ONE);
  void touch(cdp, "touchEnd", ONE);
  await page.waitForTimeout(60);
  void touch(cdp, "touchStart", TWO);
  await page.waitForTimeout(60);
  await touch(cdp, "touchEnd", TWO);
  expect((await seen()).filter((s) => s !== "down one")).toEqual(["one", "down two", "two"]);
});
