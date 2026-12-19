// A legal action made on a shell page by the game's own gesture for it (page.ts `ShellHooks.gesture`, the game's
// gesture table): a click on its control, a drag of a card onto its target, a key. Never by the hooks' `act`. The play
// spec of the graphics loop (input/play.spec.ts) and the whole-game test (loops/whole.ts) make every action this way.
// On a phone (input/phone-play.touch.spec.ts; the YARD kit, DESIGN 1.1) the same gestures are made by a finger alone
// (input/finger.ts): a click is a tap, a drag is a finger drawn from the card to its target, and a key cannot be made:
// a play whose only gesture is a key fails, as no phone player could make it.
// A click whose control stands behind a click (page.ts `Gesture.behind`; the owner, LN539: a shop's removal "should only
// show your deck when you click and should allow you to back out") is made by pressing the opener, then the control it
// brings; `backOut` holds the way back from what the opener opens.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { WAY_BACK, sel } from "../src/page.ts";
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

/** A click's gesture. */
type Click = Extract<Gesture, { readonly kind: "click" }>;

const gestureOf = (page: Page, key: string): Promise<Gesture | null> => page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
const onPage = async (page: Page, s: string): Promise<boolean> => (await page.locator(s).count()) > 0;
const pageKind = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-page-kind"));

/** What a player sees of the game now: its revision (steps and undos), its legal actions, its fingerprint. */
async function gameNow(page: Page): Promise<{ readonly revision: number; readonly legal: string; readonly here: string | null }> {
  return page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return { revision: y.revision(), legal: y.legal().map((l) => l.key).join(" "), here: y.here() };
  });
}

/**
 * Presses the `nth` element `s` names where it is seen (`seenPoint`), brought into its scroller's view first, by the
 * mouse or by a finger. `what` names it in the error when no point of it can be pressed.
 */
async function press(page: Page, s: string, by: By, what: string, nth = 0): Promise<void> {
  const control = page.locator(s).nth(nth);
  await control.scrollIntoViewIfNeeded();
  const p = await seenPoint(page, s, nth);
  if (p === null) throw new Error(`${what} ${s} is drawn where no point of it can be pressed`);
  if (by.kind === "touch") await tap(by.finger, p);
  else await control.click({ position: { x: p.dx, y: p.dy } });
}

/**
 * A click's control brought onto the page: where it is not drawn and its gesture names the control that opens it
 * (`behind`), that control pressed and the click's control waited for. Opening shows and takes no action: an opener
 * that moves the game fails, named, as does one that never brings the control.
 */
async function bring(page: Page, key: string, g: Click, by: By): Promise<void> {
  if (g.behind === undefined || (await onPage(page, g.at))) return;
  const was = await gameNow(page);
  await press(page, g.behind, by, `${key}: the control that opens its control,`);
  await page.waitForFunction((s) => document.querySelector(s) !== null, g.at, { timeout: ACT_MS }).catch(() => {
    throw new Error(`${key}: pressing ${g.behind} did not bring its control ${g.at} in ${ACT_MS / 1000} s`);
  });
  const now = await gameNow(page);
  if (now.revision !== was.revision) throw new Error(`${key}: pressing ${g.behind} took an action (the game moved from revision ${was.revision} to ${now.revision}): a control that opens a list shows it and takes nothing`);
}

/**
 * Makes a legal action by its gesture, by the mouse and keyboard or (`by` touch) by a finger alone; returns the
 * gesture's kind. A click behind a click opens first (`bring`). Throws when the page has no control to make it, and by
 * touch when its gesture is a key.
 */
export async function perform(page: Page, key: string, by: By = DESK): Promise<Gesture["kind"]> {
  const g = await gestureOf(page, key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  // A touch's click comes when the browser has read the gesture, after the finger lifts: the action is made when the
  // game's revision moves, and a touch that never moves it did not make the play.
  const was = by.kind === "touch" ? await page.evaluate(() => (window as unknown as Win).__yard.revision()) : 0;
  // Every legal action has its control on the page drawn now, or the control that opens it (`behind`).
  const control = g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
  if (control !== null && !(await onPage(page, control))) {
    const behind = g.kind === "click" ? g.behind : undefined;
    if (behind === undefined) throw new Error(`${key} is legal and its control ${control} is not on the ${await pageKind(page)} page`);
    if (!(await onPage(page, behind))) throw new Error(`${key} is legal and neither its control ${control} nor ${behind}, which opens it, is on the ${await pageKind(page)} page`);
  }
  if (g.kind === "click") {
    await bring(page, key, g, by);
    // Pressed where it is seen: its middle, or the part a fan leaves in sight.
    await press(page, g.at, by, `${key}: its control`);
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
  if (by.kind === "touch")
    await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, was, { timeout: ACT_MS }).catch(() => {
      throw new Error(`${key}: a finger made its gesture (a ${g.kind === "click" ? `tap on ${g.at}` : `drag from ${g.kind === "drag" ? g.from : ""}`}) and the game did not move in ${ACT_MS / 1000} s`);
    });
  return g.kind;
}

/** The legal actions whose control stands behind a click now: drawn only once their gesture's `behind` is pressed. */
export async function behindNow(page: Page): Promise<readonly { readonly key: string; readonly at: string; readonly behind: string }[]> {
  return page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return y.legal().flatMap((l) => {
      const g = y.gesture(l.key);
      return g !== null && g.kind === "click" && g.behind !== undefined && document.querySelector(g.at) === null && document.querySelector(g.behind) !== null ? [{ key: l.key, at: g.at, behind: g.behind }] : [];
    });
  });
}

/**
 * The way back from what a click's opener opens (page.ts `Gesture.behind`; the owner, LN539: "should allow you to back
 * out"). For `key`, whose control stands behind a click now: its opener pressed, the way back found in what it opened
 * (a control that press draws or marks `data-control="back"`, page.ts `WAY_BACK`) and pressed, and nothing changed:
 * no action taken (the revision, the legal actions and what the player sees are as they were), the control gone again
 * and the opener back on the page. A press outside what opened may close it for a player too; the harness holds a game
 * to the marked control. Throws by name; returns what it saw, in words.
 */
export async function backOut(page: Page, key: string, by: By = DESK): Promise<string> {
  const g = await gestureOf(page, key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  if (g.kind !== "click" || g.behind === undefined) throw new Error(`${key}: its gesture names no control that opens it (no \`behind\`)`);
  const behind = g.behind;
  if (await onPage(page, g.at)) throw new Error(`${key}: its control ${g.at} is on the page already: nothing stands behind ${behind} now`);
  if (!(await onPage(page, behind))) throw new Error(`${key} is legal and neither its control ${g.at} nor ${behind}, which opens it, is on the ${await pageKind(page)} page`);
  const before = await gameNow(page);
  const back = sel.control(WAY_BACK);
  // The ways back on the page now, kept in the page: the one the opener's press marks is told apart from any already
  // there (another page's BACK). A control the press draws or one it marks so (an opener that turns into BACK) counts.
  await page.evaluate((s) => void ((window as unknown as { __yardBack: WeakSet<Element> }).__yardBack = new WeakSet(document.querySelectorAll(s))), back);
  await bring(page, key, g, by);
  const nth = await page.evaluate((s) => {
    const was = (window as unknown as { __yardBack: WeakSet<Element> }).__yardBack;
    return [...document.querySelectorAll(s)].findIndex((el) => !was.has(el));
  }, back);
  if (nth < 0) throw new Error(`${key}: what pressing ${behind} opened has no way back: mark the control that closes it ${back} (the harness holds a game to that control; a press outside what opened is not enough)`);
  await press(page, back, by, `${key}: the way back,`, nth);
  await page.waitForFunction(([at, opener]) => document.querySelector(at) === null && document.querySelector(opener) !== null, [g.at, behind] as const, { timeout: ACT_MS }).catch(async () => {
    const left = await onPage(page, g.at);
    throw new Error(`${key}: pressing its way back ${back} did not close what ${behind} opened: ${left ? `its control ${g.at} is still on the page` : `${behind} is not on the page again`} after ${ACT_MS / 1000} s`);
  });
  const after = await gameNow(page);
  if (after.revision !== before.revision) throw new Error(`${key}: its way back ${back} took an action (the game moved from revision ${before.revision} to ${after.revision}): backing out changes nothing`);
  if (after.legal !== before.legal || after.here !== before.here) throw new Error(`${key}: after its way back ${back} the game is not as it was (${after.legal !== before.legal ? `legal ${before.legal} became ${after.legal}` : "what the player sees changed"})`);
  return `${key}: ${behind} opened ${g.at}, and ${back} closed it with nothing changed`;
}
