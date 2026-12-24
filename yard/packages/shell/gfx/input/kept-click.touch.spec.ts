// A mouse's press on a control is that control's, though what it shows is drawn anew between the button's going down and
// its coming up (src/ui/kept-click.ts). In both browsers, on a small page of the spec's own.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

let code = "";
test.beforeAll(async () => {
  const entry = join(import.meta.dirname, "../../src/ui/kept-click.ts");
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry, formats: ["iife"], name: "kept", fileName: () => "kept.js" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});

/** Two controls side by side, and a hand whose card stands in a control in its place; each shows a face. */
const HTML = `<!doctype html><meta name="viewport" content="width=device-width"><style>
  body { margin: 0; height: 600px } button, [data-place] { position: absolute; width: 120px; height: 80px; padding: 0 } button > span { display: block; height: 100% }
</style>
<button id="one" style="left: 20px; top: 20px"><span>One</span></button>
<button id="two" style="left: 160px; top: 20px"><span>Two</span></button>
<button id="off" disabled style="left: 300px; top: 20px"><span>Off</span></button>
<div data-zone="hand" style="position: absolute; left: 20px; top: 130px"><div id="card" data-place style="left: 0; top: 0"><button style="left: 0; top: 0"><span>Narrow</span></button></div></div>`;

const ONE = { x: 80, y: 60 }, TWO = { x: 220, y: 60 }, OFF = { x: 360, y: 60 }, CARD = { x: 80, y: 170 };
type Win = { kept: typeof import("../../src/ui/kept-click.ts"); seen: string[] };

async function open(page: Page): Promise<() => Promise<string[]>> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: `${code}window.kept = kept;` });
  await page.evaluate(() => {
    const w = window as unknown as Win;
    w.seen = [];
    w.kept.keepClicks();
    document.addEventListener("click", (e) => void w.seen.push(`${(e.target as Element).closest("[id]")?.id ?? "page"} by ${e.detail}`));
  });
  return async () => {
    await page.waitForTimeout(60);
    return page.evaluate(() => (window as unknown as Win).seen.splice(0));
  };
}

/** The mouse goes down at `from`, the page is changed under it, and it comes up at `to`. */
async function press(page: Page, from: { x: number; y: number }, change: () => void, to = from): Promise<void> {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.evaluate(change);
  if (to !== from) await page.mouse.move(to.x, to.y);
  await page.mouse.up();
}

// Regression (2026-12-23): a hand's narrow card is drawn whole once the pointer is on it, and a press that came with the
// pointer picked nothing up.
test("a press whose face is drawn anew under it is one click of its control", async ({ page }) => {
  const seen = await open(page);
  await press(page, ONE, () => void (document.getElementById("one")!.innerHTML = "<span>Larger</span>"));
  expect(await seen()).toEqual(["one by 1"]);
  await press(page, ONE, () => void document.getElementById("one")!.prepend(document.querySelector("#one > span")!));
  expect(await seen(), "a face only put in its place again").toEqual(["one by 1"]);
  await press(page, CARD, () => void (document.getElementById("card")!.innerHTML = '<button style="left: 0; top: 0"><span>Whole</span></button>'));
  expect(await seen(), "a card of the hand whose control is another by then").toEqual(["card by 1"]);
});

test("a press nothing was drawn under is the browser's own one click", async ({ page }) => {
  const seen = await open(page);
  await press(page, ONE, () => undefined);
  expect(await seen()).toEqual(["one by 1"]);
});

test("a press whose control has gone, one let go on another, and one on a control that is off click nothing", async ({ page }) => {
  const seen = await open(page);
  const named = async (): Promise<string[]> => (await seen()).filter((s) => !s.startsWith("page"));
  await press(page, ONE, () => void (document.getElementById("one")!.innerHTML = "<span>Larger</span>"), TWO);
  expect(await named(), "let go on another").toEqual([]);
  await press(page, OFF, () => void (document.getElementById("off")!.innerHTML = "<span>Still off</span>"));
  expect(await named(), "off").toEqual([]);
  await press(page, ONE, () => {
    const next = document.createElement("button");
    next.id = "next";
    next.style.cssText = "left: 20px; top: 20px";
    document.getElementById("one")!.replaceWith(next);
  });
  expect(await named(), "gone, with another in its place").toEqual([]);
});

// Regression (the Beast by finger, 2026-12-24): the row slid on between a finger's coming down and its lifting, and the
// neighbour of the card it was on was picked up.
test("a finger's tap on a card of the hand is that card's, though its neighbour stands there as it lifts", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "no real touch");
  const seen = await open(page);
  await page.evaluate(() => {
    document.querySelector('[data-zone="hand"]')!.innerHTML = ["a", "b"].map((id, i) => `<button id="${id}" data-hand-card="${id}" style="left: ${i * 130}px; top: 0"><span>${id}</span></button>`).join("");
  });
  const cdp = await page.context().newCDPSession(page), tap = async (between: () => void): Promise<void> => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [CARD] });
    await page.evaluate(between);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(200);
  };
  await tap(() => undefined);
  expect(await seen()).toEqual(["a by 1"]);
  await tap(() => {
    document.getElementById("a")!.style.left = "130px";
    document.getElementById("b")!.style.left = "0";
  });
  expect(await seen()).toEqual(["a by 1"]);
});
