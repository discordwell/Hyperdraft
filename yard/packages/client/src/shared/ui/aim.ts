// A press spends only what he saw under it (the owner's rule: a click or a tap never spends anything by accident). Pages
// here follow one another under one hand: the pictures between the acts, a fight's rewards, the office with somebody in
// it, the run's end. So what has just come into a page takes no press for a moment, and what has come up right where he
// last pressed waits until his hand has moved, or has rested long enough to have seen it. The clock of it is the shell's
// (shell/src/ui/settle.ts `Settling`). In a fight it is only the controls that move the game on: a card is played, and
// the man it goes to picked, as fast as he can.
//
// Regression (a player of the whole run, 2026-12-22): the pictures between the acts went on by themselves, the office
// came up with its middle answer where he was clicking them on, and the click took it: a morning's one choice, unread.
//
// And what cannot be taken back takes no press until it stands where it is drawn, wherever his hand comes from, nor the
// click of a press made on something else. Regression (a player, 2026-12-23): he went for one answer of a morning while
// the page was still moving, and the one that slid under his hand was taken: 6 of his health for good.

import { Settling } from "../../../../shell/src/ui/settle.ts";
import { paced } from "../app/pace.ts";

/** How long what has just come stands before it takes a press, in ms. */
export const SETTLE_MS = 500;
/** How long a hand that has not moved rests before it presses what came up under it: a click to go on, sent twice 1.4 seconds apart, sold a letter unread. */
export const STILL_MS = 2000;
/** How far the hand goes, in window px, before it has moved. */
export const STILL_PX = 40;
/** How long a choice has stood in one place before it takes a press, in ms: sooner, he pressed what he had seen there before. */
export const STAND_MS = 250;
/** How far a choice slides, in window px, and is still where he saw it: a card that lifts under the pointer. */
const SLIDE_PX = 12;
/** How long the choices are watched after something that can move them, and after one has moved. */
const WATCH_MS = 1000;

export type Point = { readonly x: number; readonly y: number };

const CONTROLS = "[data-action-key], [data-look-key], [data-move-on], [data-ask-off]";
/** The controls that cannot be taken back: an action, or another run begun. */
const SPENDS = '[data-action-key], [data-look-key], [data-control="again"], [data-control="witness"]';
/** The pictures: each is a page, and a press anywhere on it goes on. */
const PICTURES = "[data-region=prologue], [data-region=cutscene]";
/** What names the page an element shows: another value, another page. */
const NAMES = ["data-action-key", "data-look-key", "data-panel", "data-phase"];

const FIGHT = "[data-region=encounter]";
/** How much of its light a control has while it takes no press yet. */
const DIM = 0.55;
const MOVERS = ["load", "animationstart", "transitionrun", "scroll", "pointerdown"] as const;

/** The control or picture a press on `target` goes to, if the rule is for it. */
function pressedOf(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(`${CONTROLS}, ${PICTURES}`);
  return el === null || (el.closest(FIGHT) !== null && !el.hasAttribute("data-move-on")) ? null : el;
}

/** Whether a press on `el` cannot be taken back, outside a fight. */
const forGood = (el: Element): boolean => el.matches(SPENDS) && el.closest(FIGHT) === null;
/** The page `el` shows: a button drawn again for another answer is another button. */
const shows = (el: Element | null): string => (el === null ? "" : NAMES.map((n) => el.getAttribute(n) ?? "").join("|"));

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
  private showed = "";
  /** Where each choice stands, and since when. */
  private readonly place = new WeakMap<Element, { readonly at: number; readonly x: number; readonly y: number }>();

  /** What an element showed came at `at`, put there at `by`: itself, or another page in its place. */
  came(el: object, at: number, by = at): void {
    this.quick.came(el, at, by);
    this.slow.came(el, at, by);
  }

  moved(p: Point): void {
    if (this.last !== null && !near(this.last, p)) this.left = true;
  }

  /** Notes where a choice is drawn at `at`; `scrolled`: his own hand moved the page. Whether it has moved. */
  drawn(el: Element, at: number, scrolled = false): boolean {
    const { left: x, top: y } = el.getBoundingClientRect();
    const was = this.place.get(el);
    if (was !== undefined && Math.hypot(was.x - x, was.y - y) <= SLIDE_PX) return false;
    this.place.set(el, { x, y, at: scrolled && was !== undefined ? was.at : at });
    return true;
  }

  /** Whether a choice stands where it has stood long enough to be seen there. */
  private stands(el: Element, at: number): boolean {
    const was = this.place.get(el);
    if (was === undefined) return true;
    const r = el.getBoundingClientRect();
    return at - was.at >= STAND_MS && Math.hypot(was.x - r.left, was.y - r.top) <= SLIDE_PX;
  }

  /** Whether `el` takes a press at `at`, made at `p` (absent: wherever he presses next, unless it is where he pressed last). */
  private ready(el: Element, at: number, p: Point | null): boolean {
    const under = this.last === null || holds(el.getBoundingClientRect(), this.last);
    if (!this.quick.settled(el, at, under) || (forGood(el) && !this.stands(el, at))) return false;
    const still = p === null ? under && !this.left : this.last !== null && !this.left && near(this.last, p);
    return !still || !forGood(el) || (this.slow.settled(el, at) && at - this.vain >= STILL_MS);
  }

  /** A press at `at` on `target`: whether it goes there. */
  press(target: EventTarget | null, at: number, p: Point): boolean {
    const el = pressedOf(target);
    const goes = el === null || this.ready(el, at, p);
    this.taken = goes ? el : null;
    this.showed = shows(this.taken);
    if (!goes) this.vain = at;
    else {
      this.quick.pressed(at, false);
      this.pressedAt = at;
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

  /** A click at `at` on `target`, its press asked before: whether it goes there, or a page came up between the two. A choice takes only a press that came down on it. */
  click(target: EventTarget | null, at: number): boolean {
    const el = pressedOf(target);
    if (el === null) return true;
    if (forGood(el)) return el === this.taken && shows(el) === this.showed;
    return el === this.taken || this.quick.settled(el, at);
  }

  /** Whether everything on the page takes a press now: what a press made by a test waits for. */
  settled(root: ParentNode, at: number): boolean {
    return [...root.querySelectorAll(`${CONTROLS}, ${PICTURES}`)].every((el) => pressedOf(el) === null || this.ready(el, at, null));
  }

  /** What takes no press yet looks so: it comes to its full light as it begins to. */
  private lights(root: Element, by: number): void {
    if (paced(1) === 0) return;
    for (const el of [root, ...root.querySelectorAll(CONTROLS)]) {
      if (!el.matches(`button:enabled:is(${CONTROLS})`) || el.closest(FIGHT) !== null || el.getAnimations().some((a) => a.id === "settles")) continue;
      const under = this.last === null || holds(el.getBoundingClientRect(), this.last);
      const ms = under || by - this.pressedAt >= SETTLE_MS ? SETTLE_MS : forGood(el) ? STAND_MS : 0;
      if (ms > 0) el.animate([{ filter: `brightness(${DIM})`, composite: "add", offset: 0 }], { duration: ms, id: "settles" });
    }
  }
  private pressedAt = -Infinity;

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
    if (el instanceof Element) this.lights(el, by);
  }
  private readonly coming: { readonly el: Node; readonly by: number }[] = [];

  /** Notes what comes into `root` until the returned stop is called. */
  watch(root: Element): () => void {
    let until = 0;
    let scrolled = false;
    let frame = 0;
    const look = (at: number) => {
      for (const el of root.querySelectorAll(SPENDS)) if (forGood(el) && this.drawn(el, at, scrolled)) until = Math.max(until, at + WATCH_MS);
      scrolled = false;
      frame = at < until ? requestAnimationFrame(look) : 0;
    };
    const moves = (e?: Event) => {
      scrolled ||= e?.type === "scroll";
      until = performance.now() + WATCH_MS;
      if (frame === 0) frame = requestAnimationFrame(look);
    };
    // What can move a choice with nothing coming into the page: a picture or the letters come late, a movement, his own hand.
    for (const what of MOVERS) root.addEventListener(what, moves, true);
    document.fonts.addEventListener("loadingdone", moves);
    window.addEventListener("resize", moves);
    moves();
    const seen = new MutationObserver((all) => {
      moves();
      for (const m of all) {
        const el = m.target as Element;
        if (m.type === "childList") m.addedNodes.forEach((n) => this.arrives(n));
        // END TURN names what is staged for it, a card at a time: the same button still.
        else if (m.attributeName === "inert" ? !el.hasAttribute("inert") : el.closest(FIGHT) === null && m.oldValue !== null && el.getAttribute(m.attributeName!) !== null && el.getAttribute(m.attributeName!) !== m.oldValue) this.arrives(el);
      }
    });
    seen.observe(root, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["inert", ...NAMES] });
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      for (const what of MOVERS) root.removeEventListener(what, moves, true);
      document.fonts.removeEventListener("loadingdone", moves);
      window.removeEventListener("resize", moves);
    };
  }
}

/** The page's own: App.tsx asks it of every press, and the page's hooks wait for it. */
export const aim = new Aim();
