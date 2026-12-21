// Each legal action's control as the page drawn now holds it, read in the page: the frames pass (gfx/run.ts) holds
// every legal action to a control on the page, and the drive (gfx/drive.ts) opens a control that stands behind a click
// (page.ts `Gesture`'s `via`; the owner, LN539: a shop's removal "should only show your deck when you click and should
// allow you to back out") and finds the way back out of it by the same read, so they never disagree on what is drawn.

import type { ShellHooks } from "../src/page.ts";

/**
 * Each legal action's control: the selector of the control it is made on (of several gestures in turn, `steps`, the
 * first made, as page.ts `firstControl` reads it) and whether it is on the page, and for a
 * click reached through other controls (`Gesture`'s `via`), each of them in order, its selector and which of the
 * elements it names are drawn (their places among all it names, as a locator's `nth` counts them). The shell's own
 * title and new-run pages, before a run, are not the game's. `back`: what a `WaysBack` ask found (-1 when none was asked,
 * or none was found); `stepBack`: it is the way back of the part under the one asked of, so its press must be a step back.
 *
 * A control behind a click, and each control of its `via` (its openers), are on the page when drawn, as a player sees
 * one: in the page, with a box, shown (not hidden, not clear: `visibility`, `opacity`, `content-visibility`, here or
 * round it), and not cut away by a box that clips it or put past where the page reaches. A box that clips what spills
 * (overflow hidden or clip) shows only its view; one a finger scrolls shows all it scrolls through; one with no room
 * shows nothing; past the window's side or top, nothing is reached. A list mounted hidden until its opener is pressed
 * is not yet on the page, however it hides (the kit verifier, round 1, 2026-12-20: by display none; round 2: faded out,
 * folded to no height, moved far off the side), and a hidden opener opens nothing for a player. Every other control is
 * on the page when it is in it, as it always was.
 */
export type ControlsRead = {
  readonly kind: string | null;
  readonly controls: readonly {
    readonly key: string;
    readonly at: string;
    readonly on: boolean;
    readonly via: readonly { readonly sel: string; readonly drawn: readonly number[] }[] | null;
  }[];
  readonly back: number;
  readonly stepBack: boolean;
};

/**
 * The ways back (`sel`, the elements marked as one) drawn now. `keep` keeps them in the page, each as its element and
 * its place (its box on the page and its words). `new` finds the way back of what the press after the keep opened: the
 * place, among all `sel` names, of the first drawn that was not kept, as an element nor in a place, as a player sees one
 * (the one a press drew, showed or marked); where every one not kept as an element stands in a kept place (a page that
 * makes its elements anew at each draw), the first of those, unless `under`. `under`: a part of the way lies open under
 * the one asked of (a layer past the first, or a way started part-way); with no new way back, that part's (the one found
 * for the layer under, or, with none found, the last drawn of those kept), the same element or one made anew in its
 * place, is the way back, and `stepBack` says its press must close what the last press opened and no more (the kit
 * verifier of harness-via, round 1, 2026-12-20: a drawer of one part at a time under one BACK, kept across the parts, a
 * step back at each press). -1 for none. `layer` (0 when absent) keeps them apart for each control of a `via` pressed
 * in turn: the ways back kept before the `layer`th press, so each layer's own is told from the ones the layers under it
 * drew. A keep at layer 0 starts a way afresh.
 */
export type WaysBack = { readonly sel: string; readonly mode: "keep" | "new"; readonly layer?: number; readonly under?: boolean };

/** Run in the page (`page.evaluate(controlsRead)`, or `page.evaluate(controlsRead, ways)`): self-contained. */
export function controlsRead(ways: WaysBack | void): ControlsRead {
  const y = (window as unknown as { __yard: Partial<ShellHooks> }).__yard;
  const kind = document.body.getAttribute("data-page-kind");
  const SCROLLS = /^(auto|scroll)$/;
  const root = document.documentElement;
  // The window's own overflow: the root's, or, where the root's is visible both ways, the body's (CSS overflow propagation).
  const rootStyle = getComputedStyle(root);
  const bodyIsWindow = document.body !== null && rootStyle.overflowX === "visible" && rootStyle.overflowY === "visible";
  const windowStyle = bodyIsWindow ? getComputedStyle(document.body) : rootStyle;
  /** A box that holds a fixed element in place of the window (and so an absolute one too). */
  const holdsFixed = (s: CSSStyleDeclaration): boolean => s.transform !== "none" || s.perspective !== "none" || s.filter !== "none" || /paint|layout|strict|content/.test(s.contain) || /transform|perspective|filter/.test(s.willChange);
  /** Shown: visible, and neither it nor a box round it clear or skipped (`checkVisibility`, with opacity). */
  const shown = (el: Element): boolean => {
    if (getComputedStyle(el).visibility !== "visible") return false;
    if (typeof el.checkVisibility === "function") return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    for (let e: Element | null = el; e !== null; e = e.parentElement) if (Number(getComputedStyle(e).opacity) === 0) return false;
    return true;
  };
  /**
   * Some of the box `r` of `el` can be brought into sight: each box that clips it, as its containing blocks run out to
   * the window (an absolute or fixed element passes the boxes that do not hold it), narrows what is left of it: to its
   * view where it hides what spills; where a finger scrolls it, to all it scrolls through, and what is left is then
   * seen in its view; to nothing where it has no room. Then the window: what the page scrolls through, or the window's
   * view where it does not scroll (or the element is fixed to it).
   */
  const reached = (el: Element, r: DOMRect): boolean => {
    const span = { x: [r.left, r.right], y: [r.top, r.bottom] };
    let pos = getComputedStyle(el).position;
    for (let a = el.parentElement; a !== null && a !== root; a = a.parentElement) {
      const s = getComputedStyle(a);
      const holds = pos === "fixed" ? holdsFixed(s) : pos === "absolute" ? s.position !== "static" || holdsFixed(s) : true;
      if (!holds) continue;
      pos = s.position;
      // Overflow clips only an HTML box that holds blocks (not an inline, a box with none of its own, a table's row or
      // column, or a shape of a picture); the body's is the window's where it passes to it.
      if (!(a instanceof HTMLElement) || (a === document.body && bodyIsWindow)) continue;
      if (s.display === "inline" || s.display === "contents" || /^table-(row|column|header|footer)/.test(s.display)) continue;
      const b = a.getBoundingClientRect();
      for (const axis of ["x", "y"] as const) {
        const mode = axis === "x" ? s.overflowX : s.overflowY;
        if (mode === "visible") continue;
        // The box's sizes are its layout's; drawn scaled (the shell scales its design box to the window), they are scaled too.
        const laid = axis === "x" ? a.offsetWidth : a.offsetHeight;
        const k = laid > 0 ? (axis === "x" ? b.width : b.height) / laid : 1;
        const start = axis === "x" ? b.left + a.clientLeft * k : b.top + a.clientTop * k;
        const room = (axis === "x" ? a.clientWidth : a.clientHeight) * k;
        if (room <= 0) return false;
        let [lo, hi] = [start, start + room];
        const scrolls = SCROLLS.test(mode);
        if (scrolls) {
          // All it scrolls through, from the side its content starts on: the far side in a box laid right to left or
          // reversed (its scroll position runs from 0 down then).
          const off = (axis === "x" ? a.scrollLeft : a.scrollTop) * k;
          const all = (axis === "x" ? a.scrollWidth : a.scrollHeight) * k;
          const flex = /flex/.test(s.display);
          const reversed = off < 0 || (axis === "x" ? (s.direction === "rtl") !== (flex && s.flexDirection === "row-reverse") : flex && s.flexDirection === "column-reverse");
          [lo, hi] = reversed ? [start + room - off - all, start + room - off] : [start - off, start - off + all];
        }
        const [p0, p1] = span[axis] as [number, number];
        const n0 = Math.max(p0, lo);
        const n1 = Math.min(p1, hi);
        if (n1 - n0 < 1) return false;
        // Scrolled to, it is seen in the box's view: where it lies past the view now, the view is where it is held to the boxes round.
        const v0 = Math.max(n0, start);
        const v1 = Math.min(n1, start + room);
        span[axis] = v1 - v0 >= 1 ? [v0, v1] : scrolls ? [start, start + room] : [n0, n1];
      }
    }
    const page = document.scrollingElement ?? root;
    for (const axis of ["x", "y"] as const) {
      const view = axis === "x" ? innerWidth : innerHeight;
      // The page scrolls unless the window hides what spills; an element fixed to the window stays in its view.
      const mode = axis === "x" ? windowStyle.overflowX : windowStyle.overflowY;
      const scrolls = pos !== "fixed" && (mode === "visible" || SCROLLS.test(mode));
      const off = axis === "x" ? scrollX : scrollY;
      const [lo, hi] = scrolls ? [-off, -off + (axis === "x" ? page.scrollWidth : page.scrollHeight)] : [0, view];
      const [p0, p1] = span[axis] as [number, number];
      if (Math.min(p1, hi) - Math.max(p0, lo) < 1) return false;
    }
    return true;
  };
  /** Drawn, as a player sees it (above). A box that draws none of its own (display: contents) is drawn where a child of it is. */
  const drawn = (el: Element): boolean => {
    if (getComputedStyle(el).display === "contents") return [...el.children].some(drawn);
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && shown(el) && reached(el, r);
  };
  let back = -1;
  let stepBack = false;
  if (ways) {
    /** Where a way back stands as a player sees it: its box on the page (as though nothing round it were scrolled), to the pixel, and its words. */
    type Place = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly words: string };
    const placeOf = (el: Element): Place => {
      const r = el.getBoundingClientRect();
      let [x, y] = [r.left, r.top];
      for (let a = el.parentElement; a !== null; a = a.parentElement) [x, y] = [x + a.scrollLeft, y + a.scrollTop];
      return { x, y, w: r.width, h: r.height, words: (el.textContent ?? "").trim().replace(/\s+/g, " ") };
    };
    const at = (a: Place, b: Place): boolean => a.words === b.words && Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1 && Math.abs(a.w - b.w) <= 1 && Math.abs(a.h - b.h) <= 1;
    type Kept = { readonly els: WeakSet<Element>; readonly places: readonly Place[] };
    type Own = { readonly el: Element; readonly place: Place };
    const w = window as unknown as { __yardBack?: { kept: Kept[]; own: (Own | null)[] } };
    const all = [...document.querySelectorAll(ways.sel)];
    const layer = ways.layer ?? 0;
    if (ways.mode === "keep" && layer === 0) w.__yardBack = { kept: [], own: [] };
    const book = (w.__yardBack ??= { kept: [], own: [] });
    const now = all.filter(drawn);
    if (ways.mode === "keep") book.kept[layer] = { els: new WeakSet(now), places: now.map(placeOf) };
    else {
      const k = book.kept[layer];
      const keptEl = (el: Element) => k?.els.has(el) === true;
      const keptAt = (el: Element) => k !== undefined && k.places.some((p) => at(p, placeOf(el)));
      // Drawn by the press, as an element and in a place; then, on the first layer, made anew where one stood.
      let found = now.find((el) => !keptEl(el) && !keptAt(el)) ?? (ways.under === true ? undefined : now.find((el) => !keptEl(el)));
      if (found === undefined && ways.under === true) {
        // The way back of the part under it: the one found for the layer under, or one made anew in its place; else the
        // last drawn of those kept before the press.
        const under = layer > 0 ? book.own[layer - 1] : null;
        found =
          (under === null || under === undefined ? undefined : now.find((el) => el === under.el) ?? now.find((el) => at(under.place, placeOf(el)))) ??
          now.findLast((el) => keptEl(el) || keptAt(el));
        stepBack = found !== undefined;
      }
      book.own[layer] = found === undefined ? null : { el: found, place: placeOf(found) };
      back = found === undefined ? -1 : all.indexOf(found);
    }
  }
  if (y.legal === undefined || y.gesture === undefined || kind === "title" || kind === "newRun") return { kind, controls: [], back, stepBack };
  return {
    kind,
    controls: y.legal().flatMap((l): ControlsRead["controls"][number][] => {
      // Of several gestures in turn (`steps`), the one made first (page.ts `firstControl`).
      let g = y.gesture!(l.key);
      while (g !== null && g.kind === "steps") g = g.steps[0] ?? null;
      const at = g === null ? null : g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
      if (at === null) return [];
      // A `via` of none is no `via` (page.ts `firstControl`).
      if (g !== null && g.kind === "click" && g.via !== undefined && g.via.length > 0) {
        const first = document.querySelector(at);
        const via = g.via.map((s) => ({ sel: s, drawn: [...document.querySelectorAll(s)].flatMap((el, i) => (drawn(el) ? [i] : [])) }));
        return [{ key: l.key, at, on: first !== null && drawn(first), via }];
      }
      return [{ key: l.key, at, on: document.querySelector(at) !== null, via: null }];
    }),
    back,
    stepBack,
  };
}

/**
 * Every legal action has its control on the game's page drawn now, where its gesture says: a page that leaves one out
 * leaves the player with no way to take it. A control behind a click (LN539: a shop's removal shows the deck only once
 * a control is pressed) is not missing while a control of its `via` is drawn, the first or one a part of the way
 * already opened drew (`wayIn`); with none drawn, it is.
 */
export function controlsMissing(r: Pick<ControlsRead, "kind" | "controls">): string[] {
  return r.controls.flatMap((c) => {
    if (c.on) return [];
    if (c.via === null) return [`${c.key} is legal and its control ${c.at} is not on the ${r.kind} page`];
    if (wayIn(c.via) >= 0) return [];
    return [neitherDrawn(c.key, c.at, c.via.map((v) => v.sel), r.kind)];
  });
}

/**
 * Where the way to a control behind a click starts on the page drawn now: the last control of its `via` drawn (a page
 * with a part of the way open goes on from there, as a player does), or -1 where none is.
 */
export const wayIn = (via: NonNullable<ControlsRead["controls"][number]["via"]>): number => via.findLastIndex((v) => v.drawn.length > 0);

/** The controls of a `via` in words: one by its selector, more in the order they are pressed. */
export const wayWords = (via: readonly string[]): string => via.join(", then ");

/** The fault of a legal action behind a click with neither its control nor any control of its `via` drawn. */
export const neitherDrawn = (key: string, at: string, via: readonly string[], kind: string | null): string =>
  `${key} is legal and neither its control ${at} nor ${via.length === 1 ? `${via[0]}, which opens it,` : `any of ${wayWords(via)}, which open the way to it,`} is drawn on the ${kind} page (in it, with a box, and not hidden)`;
