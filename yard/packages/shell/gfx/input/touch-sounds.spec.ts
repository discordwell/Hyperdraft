// The player's own hand on the page, heard (src/audio/touch.ts): what each touch is said to be, on a small page marked as
// a game's is, by a real mouse. The page is the spec's own: what is read is the marks, whatever game writes them.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";

const part = (name: string): string => join(import.meta.dirname, `../../src/${name}.ts`);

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
test.beforeAll(async () => {
  for (const [name, entry] of [["Hand", part("audio/touch")], ["refused", part("ui/refused")]] as const) {
    const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry, formats: ["iife"], name, fileName: () => `${name}.js` } } });
    const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
    code += `${out.output.find((o) => o.type === "chunk")!.code!}\n`;
  }
});

type Said = { said: string[]; busy: boolean; step: number; drag: { uid: number; from: string } | null; back: { uid: number; from: string; id: number; refused: boolean } | null; moved: () => void };
type Win = { game: Said; Hand: typeof import("../../src/audio/touch.ts") };

async function open(page: Page): Promise<() => Promise<string[]>> {
  await page.setContent(HTML);
  await page.addScriptTag({ content: `${code}window.Hand = Hand; refused.watchRefused({ moves: () => false, say: () => {} });` });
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

test("the mouse comes to a thing it can press, once for each, and to nothing shut", async ({ page }) => {
  const heard = await open(page);
  await page.mouse.move(400, 400);
  await page.mouse.move(40, 40, { steps: 3 });
  await page.mouse.move(80, 60, { steps: 5 });
  expect(await heard()).toEqual(["over control deck"]);
  await page.mouse.move(180, 40, { steps: 3 });
  expect(await heard()).toEqual([]);
  await page.mouse.move(60, 330, { steps: 3 });
  expect(await heard()).toEqual(["over card 1 in hand"]);
  // What the page puts under a mouse at rest is not come to, nor is anything while a replay plays.
  await page.mouse.move(400, 330);
  await page.evaluate(() => void (document.querySelector<HTMLElement>('[data-control="deck"]')!.style.cssText = "left: 380px; top: 310px"));
  await page.waitForTimeout(80);
  expect(await heard()).toEqual([]);
  await page.evaluate(() => void ((window as unknown as Win).game.busy = true));
  await page.mouse.move(60, 330, { steps: 3 });
  expect(await heard()).toEqual([]);
});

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

// The picture of a card raised over the hand is drawn apart from it, and is that card all the same (ui/hand/Hand.tsx).
test("a raised card is its card of the hand: come to once, and refused where that is", async ({ page }) => {
  const heard = await open(page);
  await page.mouse.move(60, 330);
  expect(await heard()).toEqual(["over card 1 in hand"]);
  await page.mouse.move(560, 280);
  expect(await heard()).toEqual([]);
  await page.mouse.move(700, 280);
  expect(await heard()).toEqual([]);
  await page.mouse.click(700, 280);
  expect(await heard()).toEqual(["refused card 2 in hand"]);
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

test("a thing a game's own hand lifts is heard, and what it is carried over is not", async ({ page }) => {
  const heard = await open(page);
  await page.mouse.move(400, 400);
  await page.mouse.down();
  await page.evaluate(() => (window as unknown as Win).Hand.sayTouch("lift", { kind: "control", id: "follower:3" }));
  await page.mouse.move(40, 40, { steps: 4 });
  await page.evaluate(() => (window as unknown as Win).Hand.sayTouch("back", { kind: "control", id: "follower:3" }));
  await page.mouse.up();
  expect(await heard()).toEqual(["lift control follower:3", "back control follower:3"]);
  await page.mouse.move(400, 400);
  await page.mouse.move(40, 40, { steps: 4 });
  expect(await heard()).toEqual(["over control deck"]);
});

test("a card picked up, put back, and played, which is no way back", async ({ page }) => {
  const heard = await open(page);
  await page.mouse.move(60, 330);
  await heard();
  await page.mouse.click(60, 330);
  expect(await heard()).toEqual(["lift card 1 in hand"]);
  await page.mouse.click(60, 330);
  expect(await heard()).toEqual(["back card 1 in hand"]);
  await page.mouse.click(60, 330);
  await page.mouse.click(300, 190);
  expect(await heard()).toEqual(["lift card 1 in hand", "over control play:1", "down control play:1", "press control play:1"]);
});

test("a card dragged out, let go over nothing, and let go where it cannot go", async ({ page }) => {
  const heard = await open(page);
  const drag = (over: { readonly refused: boolean } | null) =>
    page.evaluate(async (over) => {
      const { game } = window as unknown as Win;
      const tick = () => new Promise((r) => setTimeout(r, 20));
      game.drag = { uid: 1, from: "hand" };
      game.moved();
      await tick();
      game.moved();
      game.drag = null;
      game.moved();
      if (over !== null) game.back = { uid: 1, from: "hand", id: (game.back?.id ?? 0) + 1, refused: over.refused };
      else game.busy = true;
      game.moved();
      await tick();
    }, over);
  await drag({ refused: false });
  expect(await heard()).toEqual(["lift card 1 in hand", "back card 1 in hand"]);
  await drag({ refused: true });
  expect(await heard()).toEqual(["lift card 1 in hand", "refused card 1 in hand"]);
  await drag(null);
  expect(await heard()).toEqual(["lift card 1 in hand"]);
});
