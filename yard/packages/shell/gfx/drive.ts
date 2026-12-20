// A legal action made on a shell page by the game's own gesture for it (page.ts `ShellHooks.gesture`, the game's
// gesture table): a click on its control, a drag of a card onto its target, a key. Never by the hooks' `act`. The play
// spec of the graphics loop (input/play.spec.ts) and the whole-game test (loops/whole.ts) make every action this way.
// On a phone (input/phone-play.touch.spec.ts; the YARD kit, DESIGN 1.1) the same gestures are made by a finger alone
// (input/finger.ts): a click is a tap, a drag is a finger drawn from the card to its target, and a key cannot be made:
// a play whose only gesture is a key fails, as no phone player could make it.
// A click whose control stands behind a click (page.ts `Gesture.behind`; the owner, LN539: a shop's removal "should only
// show your deck when you click and should allow you to back out") is made by pressing the opener, then the control it
// brings; `backOut` holds the way back from what the opener opens, and `pressAgain` a second press where the opener was.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { WAY_BACK, sel } from "../src/page.ts";
import type { ControlsRead } from "./controls.ts";
import { controlsRead, neitherDrawn } from "./controls.ts";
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
/** A click's gesture that names the control that opens it. */
type Behind = Click & { readonly behind: string };

type Point = { readonly x: number; readonly y: number };

const gestureOf = (page: Page, key: string): Promise<Gesture | null> => page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
const onPage = async (page: Page, s: string): Promise<boolean> => (await page.locator(s).count()) > 0;
const pageKind = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-page-kind"));
/** A legal action's control as the frames pass reads it (gfx/controls.ts): drawn or not, and for one behind a click, its openers drawn. */
const controlOf = async (page: Page, key: string): Promise<ControlsRead["controls"][number] | null> => (await page.evaluate(controlsRead)).controls.find((c) => c.key === key) ?? null;
const ordinal = (n: number): string => `${n + 1}${n === 0 ? "st" : n === 1 ? "nd" : n === 2 ? "rd" : "th"}`;

/** What a player sees of the game now: its revision (steps and undos), its legal actions, its fingerprint. */
type Now = { readonly revision: number; readonly legal: string; readonly here: string | null };
async function gameNow(page: Page): Promise<Now> {
  return page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return { revision: y.revision(), legal: y.legal().map((l) => l.key).join(" "), here: y.here() };
  });
}

/**
 * How long a press is given to take an action it makes late: a press the page answers on a later frame (the shell's
 * `act` waits for the page to be still, then a frame) lands within it. The kit verifier, round 1, 2026-12-20: a way back
 * that closed its list and took an action a frame later passed, read the moment the list had closed.
 */
const QUIET_MS = 300;

/** The game as it stands once the page is still, a few frames have been drawn and QUIET_MS has passed, and it is still again. */
async function calmNow(page: Page): Promise<Now> {
  await still(page);
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r())))));
  await page.waitForTimeout(QUIET_MS);
  await still(page);
  return gameNow(page);
}

/** Waits for `ok` to hold, read from Node every 50 ms; false when `ms` pass first. */
async function until(page: Page, ok: () => Promise<boolean>, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  for (;;) {
    if (await ok()) return true;
    if (Date.now() >= end) return false;
    await page.waitForTimeout(50);
  }
}

/**
 * Presses the `nth` element `s` names where it is seen (`seenPoint`), brought into its scroller's view first, by the
 * mouse or by a finger; returns the point pressed, on the window. `what` names it in the error when no point of it can
 * be pressed.
 */
async function press(page: Page, s: string, by: By, what: string, nth = 0): Promise<Point> {
  const control = page.locator(s).nth(nth);
  await control.scrollIntoViewIfNeeded();
  const p = await seenPoint(page, s, nth);
  if (p === null) throw new Error(`${what} ${s} is drawn where no point of it can be pressed`);
  if (by.kind === "touch") await tap(by.finger, p);
  else await control.click({ position: { x: p.dx, y: p.dy } });
  return { x: p.x, y: p.y };
}

/** A press at a point on the window, by the mouse or by a finger: what a second press of a double click meets. */
async function pressAt(page: Page, p: Point, by: By): Promise<void> {
  if (by.kind === "touch") await tap(by.finger, p);
  else await page.mouse.click(p.x, p.y);
}

/** What a press at a point of the window meets: the control there (its action key, its control name, its tag and words), or the element. */
const underAt = (page: Page, p: Point): Promise<string> =>
  page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    if (el === null) return "nothing";
    const c = el.closest("[data-action-key], [data-control], button, a[href], [role=button]");
    if (c === null) return `no control (a ${el.tagName.toLowerCase()})`;
    const name = c.getAttribute("data-action-key") ?? (c.getAttribute("data-control") === null ? null : `control ${c.getAttribute("data-control")}`);
    return `${name ?? c.tagName.toLowerCase()} "${(c.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 30)}"`;
  }, p);

/**
 * A click's control brought onto the page: where it is not drawn and its gesture names the control that opens it
 * (`behind`), the `nth` opener drawn pressed and the click's control waited for; returns the point the opener was
 * pressed at, or null where nothing was opened. Opening shows and takes no action: an opener that moves the game, even
 * a frame later, fails, named, as does one that never brings the control.
 */
async function bring(page: Page, key: string, g: Click, by: By, nth = 0): Promise<Point | null> {
  if (g.behind === undefined) return null;
  const c = await controlOf(page, key);
  if (c === null || c.on) return null;
  const openers = c.behind?.drawn ?? [];
  if (openers.length === 0) throw new Error(neitherDrawn(key, g.at, g.behind, await pageKind(page)));
  const which = openers[nth];
  if (which === undefined) throw new Error(`${key}: ${g.behind} names ${openers.length} control${openers.length === 1 ? "" : "s"} drawn, and no ${ordinal(nth)}`);
  const opener = openers.length === 1 ? g.behind : `${g.behind} (the ${ordinal(nth)} of ${openers.length} drawn)`;
  const was = await calmNow(page);
  const at = await press(page, g.behind, by, `${key}: the control that opens its control,`, which);
  const came = await until(page, async () => (await controlOf(page, key))?.on === true || (await gameNow(page)).revision !== was.revision, ACT_MS);
  const now = await calmNow(page);
  if (now.revision !== was.revision) throw new Error(`${key}: pressing ${opener} took an action (the game moved from revision ${was.revision} to ${now.revision}): a control that opens a list shows it and takes nothing`);
  if (!came) throw new Error(`${key}: pressing ${opener} did not bring its control ${g.at} in ${ACT_MS / 1000} s`);
  return at;
}

/** The click behind a click that `key` is made by now: its gesture names an opener, and its control waits behind it. Throws by name. */
async function behindOf(page: Page, key: string): Promise<Behind> {
  const g = await gestureOf(page, key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  if (g.kind !== "click" || g.behind === undefined) throw new Error(`${key}: its gesture names no control that opens it (no \`behind\`)`);
  const c = await controlOf(page, key);
  if (c?.on === true) throw new Error(`${key}: its control ${g.at} is on the page already: nothing stands behind ${g.behind} now`);
  if ((c?.behind?.drawn.length ?? 0) === 0) throw new Error(neitherDrawn(key, g.at, g.behind, await pageKind(page)));
  return { ...g, behind: g.behind };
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
  // Every legal action has its control on the page drawn now, or a control drawn that opens it (`behind`: `bring`
  // opens it, and names one with neither).
  const control = g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
  if (control !== null && !(g.kind === "click" && g.behind !== undefined) && !(await onPage(page, control))) throw new Error(`${key} is legal and its control ${control} is not on the ${await pageKind(page)} page`);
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

/**
 * The legal actions whose control stands behind a click now: not drawn until their gesture's `behind` is pressed, and
 * `openers` controls drawn that open it.
 */
export async function behindNow(page: Page): Promise<readonly { readonly key: string; readonly at: string; readonly behind: string; readonly openers: number }[]> {
  return (await page.evaluate(controlsRead)).controls.flatMap((c) => (c.behind !== null && !c.on && c.behind.drawn.length > 0 ? [{ key: c.key, at: c.at, behind: c.behind.sel, openers: c.behind.drawn.length }] : []));
}

/**
 * In the page: the ways back drawn now (as gfx/controls.ts reads a control drawn: a box, not hidden). `keep` keeps them;
 * `new` gives the place, among all `s` names, of the first drawn that was not kept, or -1. Self-contained.
 */
function waysBack([s, mode]: readonly [string, "keep" | "new"]): number {
  const drawn = (el: Element): boolean => {
    const st = getComputedStyle(el);
    if (st.display === "contents") return [...el.children].some(drawn);
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && st.visibility !== "hidden";
  };
  const w = window as unknown as { __yardBack?: WeakSet<Element> };
  const all = [...document.querySelectorAll(s)];
  if (mode === "keep") {
    w.__yardBack = new WeakSet(all.filter(drawn));
    return -1;
  }
  return all.findIndex((el) => drawn(el) && w.__yardBack?.has(el) !== true);
}

/**
 * The way back from what a click's opener opens (page.ts `Gesture.behind`; the owner, LN539: "should allow you to back
 * out"). For `key`, whose control stands behind a click now: its `nth` opener drawn pressed, the way back found in what
 * it opened (a control that press draws or marks `data-control="back"`, page.ts `WAY_BACK`) and pressed, and nothing
 * changed once the page is still: no action taken (the revision, the legal actions and what the player sees are as they
 * were), the control gone again and an opener drawn again. A press outside what opened may close it for a player too;
 * the harness holds a game to the marked control. Throws by name; returns what it saw, in words. The page is left as it
 * was.
 */
export async function backOut(page: Page, key: string, by: By = DESK, nth = 0): Promise<string> {
  const g = await behindOf(page, key);
  const back = sel.control(WAY_BACK);
  const before = await calmNow(page);
  // The ways back drawn now, kept in the page: the one the opener's press draws or marks is told apart from any already
  // there (another page's BACK). A control the press draws, shows or marks so (an opener that turns into BACK) counts.
  await page.evaluate(waysBack, [back, "keep"] as const);
  await bring(page, key, g, by, nth);
  const opener = nth === 0 ? g.behind : `${g.behind} (the ${ordinal(nth)} drawn)`;
  const way = await page.evaluate(waysBack, [back, "new"] as const);
  if (way < 0) throw new Error(`${key}: what pressing ${opener} opened has no way back: mark the control that closes it ${back} (the harness holds a game to that control; a press outside what opened is not enough)`);
  await press(page, back, by, `${key}: the way back,`, way);
  const closed = await until(
    page,
    async () => {
      const c = await controlOf(page, key);
      return (c !== null && !c.on && (c.behind?.drawn.length ?? 0) > 0) || (await gameNow(page)).revision !== before.revision;
    },
    ACT_MS,
  );
  const after = await calmNow(page);
  if (after.revision !== before.revision) throw new Error(`${key}: its way back ${back} took an action (the game moved from revision ${before.revision} to ${after.revision}): backing out changes nothing`);
  if (!closed) throw new Error(`${key}: pressing its way back ${back} did not close what ${opener} opened: ${(await controlOf(page, key))?.on === true ? `its control ${g.at} is still on the page` : `${g.behind} is not drawn on the page again`} after ${ACT_MS / 1000} s`);
  if (after.legal !== before.legal || after.here !== before.here) throw new Error(`${key}: after its way back ${back} the game is not as it was (${after.legal !== before.legal ? `legal ${before.legal} became ${after.legal}` : "what the player sees changed"})`);
  return `${key}: ${opener} opened ${g.at}, and ${back} closed it with nothing changed`;
}

/**
 * A second press where a click's opener was pressed, once what it opened is drawn, takes nothing: a double click on the
 * opener, or two quick taps, meets whatever opening put in its place (the kit verifier, round 1, 2026-12-20: on the
 * bench's shop, opening moved the deck under REMOVE A CARD, and a double click took out a card no one chose). For `key`,
 * whose control stands behind a click now, by its `nth` opener drawn. Throws by name; returns what the second press met,
 * in words. The page is left as the second press left it: open, or closed by a way back it met.
 */
export async function pressAgain(page: Page, key: string, by: By = DESK, nth = 0): Promise<string> {
  const g = await behindOf(page, key);
  const before = await calmNow(page);
  const spot = await bring(page, key, g, by, nth);
  if (spot === null) throw new Error(`${key}: pressing ${g.behind} opened nothing`);
  const opener = nth === 0 ? g.behind : `${g.behind} (the ${ordinal(nth)} drawn)`;
  const met = await underAt(page, spot);
  await pressAt(page, spot, by);
  const after = await calmNow(page);
  if (after.revision !== before.revision)
    throw new Error(`${key}: a second press where ${opener} was pressed, once it had opened ${g.at}, met ${met} and took an action (the game moved from revision ${before.revision} to ${after.revision}): a double click or two quick taps on it would, so leave the way back, or nothing that acts, where the opener was`);
  if (after.legal !== before.legal || after.here !== before.here) throw new Error(`${key}: a second press where ${opener} was pressed met ${met}, and the game is not as it was (${after.legal !== before.legal ? `legal ${before.legal} became ${after.legal}` : "what the player sees changed"})`);
  return `${key}: a second press where ${opener} was pressed met ${met} and took nothing`;
}
