// A press spends only what he saw under it (the owner's rule: a click or a tap never spends anything by accident). Pages
// here follow one another under one hand: the pictures between the acts, a fight's rewards, the office with somebody in
// it, the run's end. So what has just come into a page takes no press for a moment, and what has come up right where he
// last pressed waits until his hand has moved, or has rested long enough to have seen it. The clock of it is the shell's
// (shell/src/ui/settle.ts `Settling`). In a fight it is only the controls that move the game on: a card is played, and
// the man it goes to picked, as fast as he can.
//
// Regression (a player of the whole run, 2026-12-22): the pictures between the acts went on by themselves, the office
// came up with its middle answer where he was clicking them on, and the click took it: a morning's one choice, unread.

import { Settling } from "../../../../shell/src/ui/settle.ts";

/** How long what has just come stands before it takes a press, in ms. */
export const SETTLE_MS = 500;
/** How long a hand that has not moved rests before it presses what came up under it: a click to go on, sent twice 1.4 seconds apart, sold a letter unread. */
export const STILL_MS = 2000;
/** How far the hand goes, in window px, before it has moved. */
export const STILL_PX = 40;

export type Point = { readonly x: number; readonly y: number };

const CONTROLS = "[data-action-key], [data-look-key], [data-move-on], [data-ask-off]";
/** The controls that cannot be taken back: an action, or another run begun. */
const SPENDS = '[data-action-key], [data-look-key], [data-control="again"], [data-control="witness"]';
/** The pictures: each is a page, and a press anywhere on it goes on. */
const PICTURES = "[data-region=prologue], [data-region=cutscene]";
/** What names the page an element shows: another value, another page. */
const NAMES = ["data-action-key", "data-look-key", "data-panel", "data-phase"];

const FIGHT = "[data-region=encounter]";

/** The control or picture a press on `target` goes to, if the rule is for it. */
function pressedOf(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(`${CONTROLS}, ${PICTURES}`);
  return el === null || (el.closest(FIGHT) !== null && !el.hasAttribute("data-move-on")) ? null : el;
}

const holds = (r: DOMRect, p: Point): boolean => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
const near = (a: Point, b: Point): boolean => Math.hypot(a.x - b.x, a.y - b.y) < STILL_PX;

export class Aim {
  private readonly quick = new Settling(SETTLE_MS);
  private readonly slow = new Settling(STILL_MS);
  /** Where his last press was, and whether the pointer has left there since. */
  private last: Point | null = null;
  private left = false;
  /** When he last clicked on in vain there. */
  private vain = -Infinity;
  /** What took the last press: its click goes there and nowhere else. */
  private taken: Element | null = null;

  /** What an element showed came at `at`, put there at `by`: itself, or another page in its place. */
  came(el: object, at: number, by = at): void {
    this.quick.came(el, at, by);
    this.slow.came(el, at, by);
  }

  moved(p: Point): void {
    if (this.last !== null && !near(this.last, p)) this.left = true;
  }

  /** Whether `el` takes a press at `at`, made at `p` (absent: wherever he presses next, unless it is where he pressed last). */
  private ready(el: Element, at: number, p: Point | null): boolean {
    const under = this.last === null || holds(el.getBoundingClientRect(), this.last);
    if (!this.quick.settled(el, at, under)) return false;
    const still = p === null ? under && !this.left : this.last !== null && !this.left && near(this.last, p);
    return !still || !el.matches(SPENDS) || el.closest(FIGHT) !== null || (this.slow.settled(el, at) && at - this.vain >= STILL_MS);
  }

  /** A press at `at` on `target`: whether it goes there. */
  press(target: EventTarget | null, at: number, p: Point): boolean {
    const el = pressedOf(target);
    const goes = el === null || this.ready(el, at, p);
    this.taken = goes ? el : null;
    if (!goes) this.vain = at;
    else {
      this.quick.pressed(at, false);
      this.went(p);
    }
    return goes;
  }

  /** A press made at `p` that went somewhere: a replay's skip too. */
  went(p: Point): void {
    this.last = p;
    this.left = false;
    this.vain = -Infinity;
  }

  /** A click at `at` on `target`, its press asked before: whether it goes there, or a page came up between the two. */
  click(target: EventTarget | null, at: number): boolean {
    const el = pressedOf(target);
    return el === null || el === this.taken || this.quick.settled(el, at);
  }

  /** Whether everything on the page takes a press now: what a press made by a test waits for. */
  settled(root: ParentNode, at: number): boolean {
    return [...root.querySelectorAll(`${CONTROLS}, ${PICTURES}`)].every((el) => pressedOf(el) === null || this.ready(el, at, null));
  }

  /** `el` comes into the page now, or out from under what covered it: at no time yet, and then at the time it is drawn. */
  arrives(el: Node): void {
    // The next frame draws it; the one after that begins once it stands on the glass.
    if (this.coming.length === 0) requestAnimationFrame(() => requestAnimationFrame(() => {
      const at = performance.now();
      for (const c of this.coming.splice(0)) this.came(c.el, at, c.by);
    }));
    const by = performance.now();
    this.coming.push({ el, by });
    this.came(el, Infinity, by);
  }
  private readonly coming: { readonly el: Node; readonly by: number }[] = [];

  /** Notes what comes into `root` until the returned stop is called. */
  watch(root: Element): () => void {
    const seen = new MutationObserver((all) => {
      for (const m of all) {
        const el = m.target as Element;
        if (m.type === "childList") m.addedNodes.forEach((n) => this.arrives(n));
        // END TURN names what is staged for it, a card at a time: the same button still.
        else if (m.attributeName === "inert" ? !el.hasAttribute("inert") : el.closest(FIGHT) === null && m.oldValue !== null && el.getAttribute(m.attributeName!) !== null && el.getAttribute(m.attributeName!) !== m.oldValue) this.arrives(el);
      }
    });
    seen.observe(root, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["inert", ...NAMES] });
    return () => seen.disconnect();
  }
}

/** The page's own: App.tsx asks it of every press, and the page's hooks wait for it. */
export const aim = new Aim();
