// A press answered where it is made: the control goes down and stays so until what it began is there (src/ui/pressed.ts),
// and what takes none gives to both sides once and says why (src/ui/refused.ts). In both browsers, on a small page of the
// spec's own, by a mouse and by a finger.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = (await bundled("../../src/ui/pressed.ts", "pressed")) + (await bundled("../../src/ui/refused.ts", "refused"))));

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
