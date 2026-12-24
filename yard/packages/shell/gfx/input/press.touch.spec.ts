// A press answered where it is made: the control goes down and stays so until what it began is there (src/ui/pressed.ts),
// and what takes none gives to both sides once and says why (src/ui/refused.ts). In both browsers, on a small page of the
// spec's own, by a mouse and by a finger.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

let code = "";
test.beforeAll(async () => {
  for (const name of ["pressed", "refused"]) {
    const entry = join(import.meta.dirname, `../../src/ui/${name}.ts`);
    const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry, formats: ["iife"], name, fileName: () => `${name}.js` } } });
    const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
    code += `${out.output.find((o) => o.type === "chunk")!.code!}\n`;
  }
});

/** A control; a ware too dear, a word in it; one that refuses in its own way; a card of the hand that can go nowhere; a list that scrolls. */
const HTML = `<!doctype html><meta name="viewport" content="width=device-width"><style>
  body { margin: 0; height: 3000px } button, [data-why-not], [data-hand-card] { position: absolute; width: 120px; height: 80px; padding: 0 }
  @keyframes yard-refused { 25% { translate: -3px 0 } 75% { translate: 3px 0 } } [data-refused] { animation: yard-refused 120ms linear }
</style>
<button id="go" style="left: 20px; top: 20px">Go</button>
<div id="dear" data-why-not="9 short" style="left: 160px; top: 20px"><button disabled style="left: 0; top: 0"><span id="word">Block</span></button></div>
<button id="own" disabled data-why-not="3 short" style="left: 20px; top: 130px">Own</button>
<div data-hand-card="4" style="left: 160px; top: 130px"><button id="card" aria-disabled="true" style="left: 0; top: 0">Card</button></div>`;

type Win = { Press: typeof import("../../src/ui/pressed.ts") & typeof import("../../src/ui/refused.ts"); work: boolean; seen: string[] };

async function open(page: Page): Promise<() => Promise<string[]>> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: `${code}window.Press = { ...pressed, ...refused };` });
  await page.evaluate(() => {
    const w = window as unknown as Win;
    w.work = false;
    w.seen = [];
    w.Press.watchPressed(() => w.work);
    w.Press.watchRefused({ moves: () => true, say: (why, at, finger) => void w.seen.push(`${why} at ${Math.round(at.x)},${Math.round(at.y)}${finger ? " by finger" : ""}`) });
    document.addEventListener("animationstart", (e) => void w.seen.push(`shakes ${(e.target as Element).closest("[id]")?.id}`));
    document.getElementById("own")!.addEventListener(w.Press.REFUSES, (e) => {
      e.preventDefault();
      w.seen.push(`own way, ${(e as CustomEvent<{ why: string }>).detail.why}`);
    });
  });
  return async () => {
    await page.waitForTimeout(80);
    return page.evaluate(() => (window as unknown as Win).seen.splice(0));
  };
}
const down = (page: Page) => page.evaluate(() => document.getElementById("go")!.hasAttribute("data-down"));

// Regression (a player's films of ten games, 2026-12-23): START came back up at once and stood there until the run came.
test("a control pressed stays down until what it began is there", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const w = window as unknown as Win;
    document.getElementById("go")!.addEventListener("click", () => void (w.work = true));
  });
  await page.mouse.click(60, 60);
  await page.waitForTimeout(300);
  expect(await down(page)).toBe(true);
  await page.evaluate(() => void ((window as unknown as Win).work = false));
  await expect.poll(() => down(page)).toBe(false);
});

test("a press that leads nowhere lets its control up again: the mouse's at once, a finger's and a key's once it is seen", async ({ page }) => {
  await open(page);
  const held = () =>
    page.evaluate(
      () =>
        new Promise<number>((done) => {
          const go = document.getElementById("go")!;
          let from = 0;
          new MutationObserver((_, o) => (go.hasAttribute("data-down") ? void (from = performance.now()) : (o.disconnect(), done(performance.now() - from)))).observe(go, { attributes: true, attributeFilter: ["data-down"] });
        }),
    );
  let was = held();
  await page.mouse.click(60, 60);
  expect(await was).toBeLessThan(90);
  was = held();
  await page.touchscreen.tap(60, 60);
  expect(await was).toBeGreaterThanOrEqual(90);
  await page.focus("#go");
  was = held();
  await page.keyboard.press("Enter");
  expect(await was).toBeGreaterThanOrEqual(90);
});

test("a thing too dear gives to both sides once and says why where it is pressed, on a word of it too", async ({ page }) => {
  const seen = await open(page);
  await page.mouse.click(230, 90);
  expect((await seen()).sort()).toEqual(["9 short at 230,90", "shakes dear"]);
  const word = (await page.locator("#word").boundingBox())!;
  await page.mouse.click(word.x + 4, word.y + 4);
  expect(await seen()).toHaveLength(2);
  // What a game refuses in its own way is told, and nothing of the page's own is done.
  await page.mouse.click(60, 160);
  expect(await seen()).toEqual(["own way, 3 short"]);
  await page.mouse.click(60, 60);
  expect(await seen()).toEqual([]);
});

// A raised card is drawn over its row, and its control lies under it unseen (ui/hand/Hand.tsx).
test("a card of the hand that can go nowhere shakes where it is seen: its raised picture, pressed there or in its row", async ({ page }) => {
  const seen = await open(page);
  await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `<div data-raised="4" id="raised" aria-disabled="true" style="position: absolute; left: 320px; top: 100px; width: 60px; height: 160px"></div>`));
  await page.mouse.click(350, 180);
  expect(await seen()).toEqual(["shakes raised"]);
  await page.mouse.click(200, 160);
  expect(await seen()).toEqual(["shakes raised"]);
  await page.touchscreen.tap(350, 180);
  expect(await seen()).toEqual([]);
});

test("a finger's tap is answered as it lifts, one that scrolls the page is not, and a card of the hand is only read", async ({ page }) => {
  const seen = await open(page);
  await page.touchscreen.tap(230, 90);
  expect((await seen()).sort()).toEqual(["9 short at 230,90 by finger", "shakes dear"]);
  await page.touchscreen.tap(200, 160);
  expect(await seen()).toEqual([]);
  // The mouse's press on such a card is one refused.
  await page.mouse.click(200, 160);
  expect(await seen()).toEqual(["shakes card"]);
  await page.evaluate(() => {
    const dear = document.getElementById("dear")!, at = (type: string, y: number) => dear.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: type === "pointermove" ? -1 : 0, clientX: 230, clientY: y }));
    at("pointerdown", 90);
    at("pointermove", 60);
    at("pointerup", 40);
    at("pointerdown", 90);
    at("pointercancel", 90);
    at("pointerup", 90);
  });
  expect(await seen()).toEqual([]);
});
