// A legal action made on a shell page by the game's own gesture for it (page.ts `ShellHooks.gesture`, the game's
// gesture table): a click on its control, a drag of a card onto its target, a key. Never by the hooks' `act`. The play
// spec of the graphics loop (input/play.spec.ts) and the whole-game test (loops/whole.ts) make every action this way.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { clicksOf, firstControl } from "../src/page.ts";

type Win = { __yard: ShellHooks };

/** Waits for the page to be still: no replay and no inert moment. */
export async function still(page: Page, timeout = 30_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), null, { timeout });
}

/**
 * A point of the first element `sel` names where the element itself is the one hit, its middle first: a person presses a
 * card of a fanned hand on the part the row leaves in sight (ui/hand.ts), never its middle under the next card. Null
 * when no point of it is in sight.
 */
export async function seenPoint(page: Page, sel: string): Promise<{ readonly x: number; readonly y: number; readonly dx: number; readonly dy: number } | null> {
  return page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    const mine = (x: number, y: number) => {
      const h = document.elementFromPoint(x, y);
      return h !== null && (el === h || el.contains(h));
    };
    // `x`, `y` in the window; `dx`, `dy` from the element's corner, as a locator's click takes a position.
    const at = (x: number, y: number) => ({ x, y, dx: x - r.left, dy: y - r.top });
    const ys = [0.5, 0.35, 0.65, 0.2, 0.8].map((f) => r.top + r.height * f);
    for (const y of ys) {
      if (mine(r.left + r.width / 2, y)) return at(r.left + r.width / 2, y);
      for (let x = r.left + 3; x < r.right - 2; x += 4) if (mine(x, y)) return at(x, y);
    }
    return null;
  }, sel);
}

/** Makes a legal action by its gesture; returns the gesture's kind. Throws when the page has no control to make it. */
export async function perform(page: Page, key: string): Promise<Gesture["kind"]> {
  const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  // Every legal action has its control on the page drawn now: its own, or the first a click is reached through (`via`).
  const own = g.kind === "click" ? (await page.locator(g.at).count()) > 0 : false;
  const control = firstControl(g, () => own);
  if (control !== null && (await page.locator(control).count()) === 0) {
    const kind = await page.evaluate(() => document.body.getAttribute("data-page-kind"));
    throw new Error(`${key} is legal and its control ${control} is not on the ${kind} page`);
  }
  if (g.kind === "click") {
    // Each pressed where it is seen: its middle, or the part a fan leaves in sight; one a `via` opens is waited for.
    for (const at of clicksOf(g, () => own)) {
      const control = page.locator(at).first();
      await control.waitFor({ state: "visible" });
      await control.scrollIntoViewIfNeeded();
      const p = await seenPoint(page, at);
      if (p === null) throw new Error(`${key}: its control ${at} is drawn where no point of it can be pressed`);
      await control.click({ position: { x: p.dx, y: p.dy } });
    }
  } else if (g.kind === "drag") {
    // By the mouse, a step at a time: a drop target may take no pointer events of its own (it is found by its box).
    const a = await seenPoint(page, g.from);
    const b = await page.locator(g.to).first().boundingBox();
    if (a === null || b === null) throw new Error(`${key}: the drag's card or target is not drawn`);
    // A drop target is found by its box: one a player cannot aim at takes no card.
    if (b.width < 8 || b.height < 8) throw new Error(`${key}: the drop target ${g.to} is ${Math.round(b.width)} by ${Math.round(b.height)} px: no one can drop a card on it`);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
    await page.mouse.up();
  } else await page.keyboard.press(g.key);
  return g.kind;
}
