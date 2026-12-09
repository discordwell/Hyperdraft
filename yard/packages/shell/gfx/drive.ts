// A legal action made on a shell page by the game's own gesture for it (page.ts `ShellHooks.gesture`, the game's
// gesture table): a click on its control, a drag of a card onto its target, a key. Never by the hooks' `act`. The play
// spec of the graphics loop (input/play.spec.ts) and the whole-game test (loops/whole.ts) make every action this way.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";

type Win = { __yard: ShellHooks };

/** Waits for the page to be still: no replay and no inert moment. */
export async function still(page: Page, timeout = 30_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), null, { timeout });
}

/** Makes a legal action by its gesture; returns the gesture's kind. Throws when the page has no control to make it. */
export async function perform(page: Page, key: string): Promise<Gesture["kind"]> {
  const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  // Every legal action has its control on the page drawn now.
  const control = g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
  if (control !== null && (await page.locator(control).count()) === 0) {
    const kind = await page.evaluate(() => document.body.getAttribute("data-page-kind"));
    throw new Error(`${key} is legal and its control ${control} is not on the ${kind} page`);
  }
  if (g.kind === "click") await page.locator(g.at).first().click();
  else if (g.kind === "drag") {
    // By the mouse, a step at a time: a drop target may take no pointer events of its own (it is found by its box).
    const a = await page.locator(g.from).first().boundingBox();
    const b = await page.locator(g.to).first().boundingBox();
    if (a === null || b === null) throw new Error(`${key}: the drag's card or target is not drawn`);
    // A drop target is found by its box: one a player cannot aim at takes no card.
    if (b.width < 8 || b.height < 8) throw new Error(`${key}: the drop target ${g.to} is ${Math.round(b.width)} by ${Math.round(b.height)} px: no one can drop a card on it`);
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  } else await page.keyboard.press(g.key);
  return g.kind;
}
