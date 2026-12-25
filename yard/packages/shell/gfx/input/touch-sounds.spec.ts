// The player's own hand on the page, heard (src/audio/touch.ts): what each touch is said to be, on a small page marked as
// a game's is, by a real mouse. The page is the spec's own: what is read is the marks, whatever game writes them.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { bundled } from "./part.ts";

/** A control and one shut; a hand of two cards, one that can go nowhere, and each as it is raised over its row; and a table that takes the card that is up. */
const HTML = `<!doctype html><style>button, [data-hand-card] { position: absolute; width: 90px; height: 60px; padding: 0 } [data-card-uid] { display: block; width: 100%; height: 100% }</style>
<div id="root"><button data-control="deck" style="left: 20px; top: 20px"><span>Deck</span></button>
<button data-action-key="endTurn" disabled style="left: 140px; top: 20px">End</button>
<div data-hand-card="1" style="left: 20px; top: 300px"><button style="left: 0; top: 0"><span data-card-uid="1" data-card-zone="hand">One</span></button></div>
<div data-hand-card="2" data-cant="true" style="left: 140px; top: 300px"><button aria-disabled="true" style="left: 0; top: 0"><span data-card-uid="2" data-card-zone="hand">Two</span></button></div>
<div data-raised="1" style="position: absolute; left: 500px; top: 200px; width: 120px; height: 160px"><span data-card-uid="-1" data-card-zone="peek">One</span></div>
<div data-raised="2" data-cant="true" aria-disabled="true" style="position: absolute; left: 640px; top: 200px; width: 120px; height: 160px"><span data-card-uid="-1" data-card-zone="peek">Two</span></div>
<button data-action-key="play:1" style="left: 260px; top: 160px">Foe</button></div>`;

let code = "";
test.beforeAll(async () => void (code = (await bundled("../../src/audio/touch.ts", "Hand")) + (await bundled("../../src/ui/refused.ts", "refused"))));

type Said = { said: string[]; busy: boolean; step: number; drag: { uid: number; from: string } | null; back: { uid: number; from: string; id: number; refused: boolean } | null; moved: () => void };
type Win = { game: Said; Hand: typeof import("../../src/audio/touch.ts") };

async function open(page: Page): Promise<() => Promise<string[]>> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: `${code} refused.watchRefused({ moves: () => false, say: () => {} });` });
  await page.evaluate(() => {
    const w = window as unknown as Win;
    const heard = new Set<() => void>();
    const game: Said = { said: [], busy: false, step: 0, drag: null, back: null, moved: () => heard.forEach((f) => f()) };
    w.game = game;
    w.Hand.watchTouch(document, { subscribe: (f) => (heard.add(f), () => void heard.delete(f)), get: () => game.drag, getBack: () => game.back }, () => game.busy, () => game.step, (what, on) => void game.said.push(`${what} ${on.kind} ${on.id}${on.zone === undefined ? "" : ` in ${on.zone}`}`));
    // The game: a press on a card picks it up or puts it back; the foe takes the card that is up.
    const one = document.querySelector('[data-hand-card="1"] button')!;
    one.addEventListener("click", () => (one.hasAttribute("data-selected") ? one.removeAttribute("data-selected") : one.setAttribute("data-selected", "true")));
    document.querySelector('[data-action-key="play:1"]')!.addEventListener("click", () => {
      one.removeAttribute("data-selected");
      game.step++;
      game.busy = true;
    });
  });
  return async () => {
    await page.waitForTimeout(40);
    return page.evaluate(() => (window as unknown as Win).game.said.splice(0));
  };
}

test("a press on a control, on a shut one, and on a card that can go nowhere", async ({ page }) => {
  const heard = await open(page);
  await page.mouse.move(40, 40);
  await heard();
  await page.mouse.click(40, 40);
  expect(await heard()).toEqual(["down control deck", "press control deck"]);
  await page.mouse.click(180, 40);
  expect(await heard()).toEqual(["refused control endTurn"]);
  await page.mouse.click(180, 330);
  expect(await heard()).toEqual(["refused card 2 in hand"]);
  // A click the page let go by, at its root (app/App.tsx: it ended a replay) or before it (ui/click.ts), is no press.
  for (const at of ["root", "window"]) {
    await page.evaluate((at) => {
      const on = at === "root" ? document.getElementById("root")! : window;
      on.addEventListener("click", (e) => (e.preventDefault(), e.stopImmediatePropagation()), { capture: true, once: true });
    }, at);
    await page.mouse.click(40, 40);
    expect((await heard()).filter((s) => s.startsWith("press"))).toEqual([]);
  }
  await page.mouse.click(40, 40);
  expect(await heard()).toEqual(["down control deck", "press control deck"]);
});

// Asked by a game's lead, 2026-12-23: on a page that took a fifth of a second to draw a step, its sound came after it.
test("a press is heard before the page draws what it does", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const { game } = window as unknown as Win;
    document.querySelector('[data-control="deck"]')!.addEventListener("click", () => void game.said.push("drawn"));
  });
  await page.mouse.click(40, 40);
  expect((await page.evaluate(() => (window as unknown as Win).game.said)).filter((s) => !s.startsWith("over"))).toEqual(["down control deck", "press control deck", "drawn"]);
});
