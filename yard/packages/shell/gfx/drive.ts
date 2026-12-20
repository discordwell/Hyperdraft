// A legal action made on a shell page by the game's own gesture for it (page.ts `ShellHooks.gesture`, the game's
// gesture table): a click on its control, a drag of a card onto its target, a key. Never by the hooks' `act`. The play
// spec of the graphics loop (input/play.spec.ts) and the whole-game test (loops/whole.ts) make every action this way.
// On a phone (input/phone-play.touch.spec.ts; the YARD kit, DESIGN 1.1) the same gestures are made by a finger alone
// (input/finger.ts): a click is a tap, a drag is a finger drawn from the card to its target, and a key cannot be made:
// a play whose only gesture is a key fails, as no phone player could make it.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { clicksOf, firstControl } from "../src/page.ts";
import type { Finger } from "./input/finger.ts";
import { ACT_MS, tap } from "./input/finger.ts";

type Win = { __yard: ShellHooks };

/** Waits for the page to be still: no replay and no inert moment. */
export async function still(page: Page, timeout = 30_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), null, { timeout });
}

/**
 * A point of the first element `sel` names (or the `nth`, the last at -1) where the element itself is the one hit, its
 * middle first: a person presses a card of a fanned hand on the part the row leaves in sight (ui/hand.ts), never its
 * middle under the next card. Null when no point of it is in sight.
 */
export async function seenPoint(page: Page, sel: string, nth = 0): Promise<{ readonly x: number; readonly y: number; readonly dx: number; readonly dy: number } | null> {
  return page.evaluate(([s, nth]) => {
    const all = document.querySelectorAll(s);
    const el = all[nth < 0 ? all.length + nth : nth] ?? null;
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
  }, [sel, nth] as const);
}

/** What makes the gestures: the mouse and the keyboard (the desk), or a finger and nothing else (a phone). */
export type By = { readonly kind: "desk" } | { readonly kind: "touch"; readonly finger: Finger };
export const DESK: By = { kind: "desk" };

/** How long a finger rests on a drop target before it lifts: long enough that the browser reads no fling. */
const REST_MS = 150;

/**
 * A tap on the first element `sel` names (or the `nth`, the last at -1), where it is seen (`seenPoint`), brought into its scroller's view first as a
 * finger would scroll it. Throws when no point of it can be pressed.
 */
export async function tapOn(page: Page, finger: Finger, sel: string, nth = 0): Promise<void> {
  const el = nth < 0 ? page.locator(sel).nth(nth + (await page.locator(sel).count())) : page.locator(sel).nth(nth);
  if ((await page.locator(sel).count()) === 0) throw new Error(`nothing on the page is ${sel}`);
  await el.scrollIntoViewIfNeeded();
  const p = await seenPoint(page, sel, nth);
  if (p === null) throw new Error(`${sel} is drawn where no point of it can be pressed`);
  await tap(finger, p);
}

/**
 * Makes a legal action by its gesture, by the mouse and keyboard or (`by` touch) by a finger alone; returns the
 * gesture's kind. Throws when the page has no control to make it, and by touch when its gesture is a key.
 */
export async function perform(page: Page, key: string, by: By = DESK): Promise<Gesture["kind"]> {
  const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  // A touch's click comes when the browser has read the gesture, after the finger lifts: the action is made when the
  // game's revision moves, and a touch that never moves it did not make the play.
  const was = by.kind === "touch" ? await page.evaluate(() => (window as unknown as Win).__yard.revision()) : 0;
  // Several gestures in turn (the shared look sorted, then DONE): each made as it comes, the action by the last.
  const parts = g.kind === "steps" ? g.steps : [g];
  for (const part of parts) await make(page, key, part, by);
  const last = parts[parts.length - 1]!;
  if (by.kind === "touch")
    await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, was, { timeout: ACT_MS }).catch(() => {
      throw new Error(`${key}: a finger made its gesture (a ${last.kind === "click" ? `tap on ${last.at}` : `drag from ${last.kind === "drag" ? last.from : ""}`}) and the game did not move in ${ACT_MS / 1000} s`);
    });
  return g.kind;
}

/** One gesture of a legal action made on the page: a click, a drag or a key. Throws when its control is not drawn. */
async function make(page: Page, key: string, g: Gesture, by: By): Promise<void> {
  if (g.kind === "steps") {
    for (const part of g.steps) await make(page, key, part, by);
    return;
  }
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
      if (by.kind === "touch") await tap(by.finger, p);
      else await control.click({ position: { x: p.dx, y: p.dy } });
    }
  } else if (g.kind === "drag") {
    // By the mouse, a step at a time: a drop target may take no pointer events of its own (it is found by its box).
    const a = await seenPoint(page, g.from);
    const b = await page.locator(g.to).first().boundingBox();
    if (a === null || b === null) throw new Error(`${key}: the drag's card or target is not drawn`);
    // A drop target is found by its box: one a player cannot aim at takes no card.
    if (b.width < 8 || b.height < 8) throw new Error(`${key}: the drop target ${g.to} is ${Math.round(b.width)} by ${Math.round(b.height)} px: no one can drop a card on it`);
    const to = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    if (by.kind === "touch") {
      // A finger drawn from the card to the target's middle, a step at a time, as the mouse is, and rested there before
      // it lifts, as a hand placing a card does: a finger lifted while still moving is a fling to Chromium, and the
      // next tap only stops the fling and is never a click (END TURN tapped after three such drops did nothing).
      await by.finger.down(a);
      for (let i = 1; i <= 12; i++) await by.finger.move({ x: a.x + ((to.x - a.x) * i) / 12, y: a.y + ((to.y - a.y) * i) / 12 });
      await page.waitForTimeout(REST_MS);
      await by.finger.move(to);
      await by.finger.up();
    } else {
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(to.x, to.y, { steps: 12 });
      await page.mouse.up();
    }
  } else if (by.kind === "touch") throw new Error(`${key}: its only gesture is the key ${g.key}, and a phone has no keys: give it a control a finger presses (the game's gesture table)`);
  else await page.keyboard.press(g.key);
}
