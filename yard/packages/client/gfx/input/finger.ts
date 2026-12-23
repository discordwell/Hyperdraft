// A finger on the page, for the touch specs (*.touch.spec.ts; the YARD kit's touch rules, DESIGN 1.1). Copied from the
// shell's gfx/input/finger.ts (its hooks' type left out: the fork's page has its own). In Chromium it
// is a real touch: the DevTools protocol's `Input.dispatchTouchEvent`, which the browser runs through its own gesture
// handling (a pan, a pinch, a pull to refresh, a tap's click, a long press), so a spec reads what the browser did with
// it. WebKit takes no such touch from Playwright: there it is the touch pointer events the browser would send, to the
// element under the finger, with a tap's click after a release that did not move; what WebKit would do with the
// gesture is read from the `touch-action` it computes.

import type { CDPSession, Page } from "@playwright/test";
export type Point = { readonly x: number; readonly y: number };

/** A finger: pressed, moved, lifted, or taken away by the browser. */
export type Finger = {
  down(p: Point): Promise<void>;
  move(p: Point): Promise<void>;
  up(): Promise<void>;
  cancel(): Promise<void>;
  /** A second finger beside the first, for a pinch: both pressed, moved apart, and lifted. */
  pinch(a: Point, b: Point, spread: number): Promise<void>;
};

/** Pixels a tap may move and still be a tap (the browsers' own slop is about this). */
const TAP_SLOP = 10;

export async function finger(page: Page, browserName: string): Promise<Finger> {
  if (browserName === "chromium") return cdpFinger(await page.context().newCDPSession(page));
  return pointerFinger(page);
}

function cdpFinger(cdp: CDPSession): Finger {
  const point = (p: Point, id = 1) => ({ x: p.x, y: p.y, id, radiusX: 2, radiusY: 2, force: 1 });
  return {
    down: async (p) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(p)] });
    },
    move: async (p) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(p)] });
    },
    up: async () => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    },
    cancel: async () => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    },
    pinch: async (a, b, spread) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(a, 1), point(b, 2)] });
      for (let i = 1; i <= 8; i++) {
        const d = (spread * i) / 8;
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point({ x: a.x - d, y: a.y - d }, 1), point({ x: b.x + d, y: b.y + d }, 2)] });
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    },
  };
}

function pointerFinger(page: Page): Finger {
  let start: Point | null = null;
  let moved = false;
  const send = (type: string, p: Point, id = 31, primary = true) =>
    page.evaluate(
      ({ type, p, id, primary }) => {
        const el = document.elementFromPoint(p.x, p.y) ?? document.body;
        const w = window as unknown as { __finger?: Element | null };
        // Moves and the release go where the press was held (the shell captures a dragged card's finger).
        const to = type === "pointerdown" ? el : (w.__finger ?? el);
        if (type === "pointerdown") w.__finger = el;
        const init = { pointerId: id, pointerType: "touch", isPrimary: primary, clientX: p.x, clientY: p.y, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" || type === "pointercancel" ? 0 : 1, bubbles: true, cancelable: type !== "pointercancel", composed: true };
        to.dispatchEvent(new PointerEvent(type, init));
        if (type === "pointerup" || type === "pointercancel") w.__finger = null;
        return to === el;
      },
      { type, p, id, primary },
    );
  let last: Point | null = null;
  return {
    down: async (p) => {
      start = p;
      last = p;
      moved = false;
      await send("pointerdown", p);
    },
    move: async (p) => {
      last = p;
      if (start !== null && Math.hypot(p.x - start.x, p.y - start.y) > TAP_SLOP) moved = true;
      await send("pointermove", p);
    },
    up: async () => {
      const p = last!;
      await send("pointerup", p);
      // A release that did not move is a tap: the browser's click follows, on the element under the finger, a click of
      // one press (`detail` 1, as a tap's is; a click of `detail` 0 is the keyboard's, which a keyboard-only control takes).
      if (!moved) await page.evaluate((p) => (document.elementFromPoint(p.x, p.y) ?? document.body).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, clientX: p.x, clientY: p.y, detail: 1 })), p);
      start = null;
    },
    cancel: async () => {
      await send("pointercancel", last!);
      start = null;
    },
    pinch: async (a, b, spread) => {
      await send("pointerdown", a, 31, true);
      await send("pointerdown", b, 32, false);
      for (let i = 1; i <= 8; i++) {
        const d = (spread * i) / 8;
        await send("pointermove", { x: a.x - d, y: a.y - d }, 31, true);
        await send("pointermove", { x: b.x + d, y: b.y + d }, 32, false);
      }
      await send("pointerup", { x: a.x - spread, y: a.y - spread }, 31, true);
      await send("pointerup", { x: b.x + spread, y: b.y + spread }, 32, false);
    },
  };
}

/** A tap: pressed and lifted where it was pressed. */
export async function tap(f: Finger, p: Point): Promise<void> {
  // Lifted without waiting for the page to answer the touch: on a busy page that answer took over 400 ms, and the tap
  // was a hold (2026-12-22: four specs read a card they meant to raise).
  await Promise.all([f.down(p), f.up()]);
}

/** A hold: pressed, held past the tooltip's press (TIP_PRESS_MS, 400 ms) and lifted. */
export async function hold(page: Page, f: Finger, p: Point, ms = 600): Promise<void> {
  await f.down(p);
  await page.waitForTimeout(ms);
  await f.up();
}

/** The page's scroll and zoom: what a finger's drag must leave as it was. */
export function view(page: Page): Promise<{ readonly x: number; readonly y: number; readonly scale: number }> {
  return page.evaluate(() => ({ x: Math.round(scrollX + (document.scrollingElement?.scrollLeft ?? 0)), y: Math.round(scrollY + (document.scrollingElement?.scrollTop ?? 0)), scale: visualViewport?.scale ?? 1 }));
}

/** The centre of the first element a selector names, on the window. */
export async function centre(page: Page, selector: string): Promise<Point> {
  const r = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el === null) return null;
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  }, selector);
  if (r === null) throw new Error(`nothing on the page is ${selector}`);
  return r;
}
