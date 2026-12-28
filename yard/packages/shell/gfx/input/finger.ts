// A finger on the page, for the touch specs (*.touch.spec.ts; the YARD kit's touch rules, DESIGN 1.1). In Chromium it
// is a real touch: the DevTools protocol's `Input.dispatchTouchEvent`, which the browser runs through its own gesture
// handling (a pan, a pinch, a pull to refresh, a tap's click, a long press), so a spec reads what the browser did with
// it. WebKit takes no such touch from Playwright: there it is the touch pointer events the browser would send, to the
// element under the finger, with a tap's click after a release that did not move; what WebKit would do with the
// gesture is read from the `touch-action` it computes.

import type { CDPSession, Page } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";

export type Win = { __yard: ShellHooks };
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

/** How long a tap's finger is down, in ms. */
const TAP_MS = 40;

/**
 * A tap: pressed and lifted where it was pressed. The finger lifts whether or not the page has heard it land, as a hand's
 * does. Until 2026-12-22 it waited for that, so on a page busy drawing the tap was a hold as long as the page was busy
 * (one in four of tip.touch.spec.ts's second skips on a loaded machine).
 */
export async function tap(f: Finger, p: Point): Promise<void> {
  const landed = f.down(p);
  await new Promise((r) => setTimeout(r, TAP_MS));
  await Promise.all([landed, f.up()]);
}

/** Waits until the page's controls take a press: a game may have one that has just come up settle for a moment first (page.ts `pressable`). */
export const pressable = (page: Page): Promise<unknown> => page.waitForFunction(() => (window as unknown as Win).__yard.pressable?.() !== false);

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

/** How a page is opened: with its test hooks and no motion, on the game's own stage. */
export const DEEP = "hooks=1&motion=off";
/** The same with its fights drawn flat: a scripted fight in 3D takes a machine with no graphics up to a minute, and a press is the same. */
const FLAT = `${DEEP}&nowebgl=1`;

/** The page opened as `query` says, and ready. */
export async function opened(page: Page, query = FLAT): Promise<void> {
  await page.goto(`index.html?${query}`);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/**
 * Loads the scripted frames' fights at rest, one after another, until `found` says one is the one wanted; its controls take
 * a press by then. Those with a tag that begins with `first` come before the others. `never` says of a fight without it
 * that no other will have it either, and ends the search. A game may script a hundred: forty are looked at.
 */
export async function fightWhere<T>(page: Page, found: () => T | null, never?: () => boolean, first?: string): Promise<T> {
  const saves = await page.evaluate((first) => {
    const fights = (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t)));
    const wanted = (f: (typeof fights)[number]) => first !== undefined && f.tags.some((t) => t.startsWith(first));
    return [...fights.filter(wanted), ...fights.filter((f) => !wanted(f))].slice(0, 40).map((f) => f.save);
  }, first);
  for (const save of saves) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
    const r = await page.evaluate(found);
    if (r !== null) {
      await pressable(page);
      return r;
    }
    if (never !== undefined && (await page.evaluate(never))) break;
  }
  throw new Error("no scripted frame draws the fight at rest the spec needs");
}

/** The tag of a frame that shows a hand card picked up, with the card's uid behind it. */
export const AIMED = "aim:";
/** Whether a press on a card of this hand plays it at once, and picks none of them up (`fightWhere`'s `never`): a card answers a press, not to a question, and none has an aim control. */
export const handOfPresses = (): boolean => {
  const held = [...document.querySelectorAll('[data-card-zone="hand"]')].map((c) => c.closest("button"));
  return held.some((b) => b !== null && !b.disabled && b.dataset["control"] !== "answer") && !held.some((b) => b?.dataset["control"] === "aim");
};

/**
 * Plays one step of a run toward its first fight, on a live page (the hooks' `act`; their `press` is a held clock's and
 * refuses here). False where the page has no step left; a step the page refuses throws, with its reason.
 */
export async function towardFight(page: Page): Promise<boolean> {
  const step = await page.evaluate(async () => {
    const yard = (window as unknown as Win).__yard;
    const ahead = yard.ahead();
    const go = ahead.find((a) => a.page === "fight") ?? ahead[0];
    return go === undefined ? null : { key: go.key, took: await yard.act(go.key) };
  });
  if (step === null) return false;
  if (!step.took.ok) throw new Error(`the page refused ${step.key}: ${step.took.reason}`);
  return true;
}

export const revision = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Win).__yard.revision());

/**
 * How long a spec waits for a press to act (the revision to move): a game's own step can hold the page for seconds on a
 * busy machine (beast's END TURN took 3.5 to 5.8 s here, past `expect.poll`'s 5 s).
 */
export const ACT_MS = 20_000;

/** The control that moves on (END TURN), enabled, on the window; null where the page has none. */
export const moveOn = (page: Page): Promise<Point | null> =>
  page.evaluate(() => {
    const b = document.querySelector("button[data-move-on][data-action-key]:not(:disabled)");
    if (b === null) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });

/** Whether the page is playing a replay (page.ts `data-busy`). */
export const busy = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-busy"));

/** A point on the app's page away from the run bar: a press there during a replay is a skip. */
export const skipPoint = (page: Page): Promise<Point> =>
  page.evaluate(() => {
    const a = document.querySelector("[data-region=app]")!.getBoundingClientRect();
    return { x: a.left + a.width * 0.3, y: a.top + a.height * 0.45 };
  });

/** A place on the page that takes no press and says nothing, for a tap that only closes what stands open; null where every place does. Nothing that takes one lies right beside it: a finger's tap there is its own. */
export const nowhere = (page: Page): Promise<Point | null> =>
  page.evaluate(() => {
    const takes = "a, button, input, select, summary, [role=button], [data-control], [data-action-key], [data-tip], [data-pick], [data-explain], [data-hand-card]";
    const free = (x: number, y: number) => document.elementFromPoint(x, y)?.closest(takes) === null;
    for (const y of [0.5, 0.25, 0.75, 0.97, 0.03].map((f) => f * innerHeight))
      for (let x = 0.98 * innerWidth; x > 0; x -= 0.04 * innerWidth) if (free(x, y) && [-8, 8].every((d) => free(x + d, y) && free(x, y + d))) return { x, y };
    return null;
  });

/** The cards of the hand that are up, each once: the control a card stands in is marked, whatever face the game draws in it, or its face is. */
export const cardsUp = (page: Page): Promise<string[]> =>
  page.evaluate(() => [...new Set([...document.querySelectorAll<HTMLElement>('[data-card-zone="hand"][data-card-uid]')].flatMap((c) => (c.closest('[data-selected="true"], [aria-pressed="true"]') === null ? [] : [c.dataset["cardUid"]!])))]);

/** The words open over the page, or null. */
export const openTip = (page: Page): Promise<string | null> => page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? null);

/** What shuts the wiki by a press: its own mark, or in a game with the corner's signs the wiki's sign there. */
export const SHUTS_WIKI = '[data-wk-shut], [data-wiki-close], [data-region="corner"] [data-control="rules"][aria-expanded="true"]';
