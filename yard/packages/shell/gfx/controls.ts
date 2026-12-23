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
 * (the one a press drew, showed or marked), and that a player can press (a point of it, seen now, meets it), or else the
 * first such. `under`: a part of the way lies open under the one asked of (a layer past the first, or a way started
 * part-way); with no new way back a player can press, that part's is the way back, and `stepBack` says its press must
 * close what the last press opened and no more (the kit verifier of harness-via, round 1, 2026-12-20: a drawer of one
 * part at a time under one BACK, kept across the parts, a step back at each press). That part's way back is the one
 * found for the layer under, or one in its place (made anew there, or drawn over it, as a stack of screens draws each
 * screen's BACK over the last), or, where it is gone and none stands in its place, the nearest with its words made anew
 * and moved: moved a little (its box still meets the box it stood in), or anywhere on a page that made the part under
 * anew (the control `pressed`, kept with the ways back, is no longer in the page, and one it names is drawn); with none
 * found for the layer under, the last drawn of those kept; in each, the first a player can press. A way back that comes
 * up in a spot of its own on a page that keeps its elements is the press's own, though the one it stood over is gone
 * (the kit verifier of harness-via, round 3, 2026-12-21: a sheet that puts each screen in place of the last, each
 * screen's BACK in a corner of its own, each shutting the sheet, was failed, the top screen's own BACK taken for the one
 * under, moved). Without `under`, a way back made anew where one stood is taken last. -1 for none. `layer` (0 when
 * absent) keeps them apart for each control of a `via` pressed in turn: the ways back kept before the `layer`th press,
 * so each layer's own is told from the ones the layers under it drew. A keep at layer 0 starts a way afresh.
 */
export type WaysBack = { readonly sel: string; readonly mode: "keep" | "new"; readonly layer?: number; readonly under?: boolean; readonly pressed?: string };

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
  /**
   * The part of `el`'s box seen now, with nothing scrolled: within each box round it that clips what spills (as `reached`
   * walks them) and the window. Null where none of it is.
   */
  const seenNow = (el: Element): { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number } | null => {
    const r = el.getBoundingClientRect();
    let [x0, x1, y0, y1] = [r.left, r.right, r.top, r.bottom];
    let pos = getComputedStyle(el).position;
    for (let a = el.parentElement; a !== null && a !== root; a = a.parentElement) {
      const s = getComputedStyle(a);
      const holds = pos === "fixed" ? holdsFixed(s) : pos === "absolute" ? s.position !== "static" || holdsFixed(s) : true;
      if (!holds) continue;
      pos = s.position;
      if (!(a instanceof HTMLElement) || (a === document.body && bodyIsWindow)) continue;
      if (s.display === "inline" || s.display === "contents" || /^table-(row|column|header|footer)/.test(s.display)) continue;
      const b = a.getBoundingClientRect();
      const kx = a.offsetWidth > 0 ? b.width / a.offsetWidth : 1;
      const ky = a.offsetHeight > 0 ? b.height / a.offsetHeight : 1;
      if (s.overflowX !== "visible") [x0, x1] = [Math.max(x0, b.left + a.clientLeft * kx), Math.min(x1, b.left + (a.clientLeft + a.clientWidth) * kx)];
      if (s.overflowY !== "visible") [y0, y1] = [Math.max(y0, b.top + a.clientTop * ky), Math.min(y1, b.top + (a.clientTop + a.clientHeight) * ky)];
    }
    [x0, x1, y0, y1] = [Math.max(x0, 0), Math.min(x1, innerWidth), Math.max(y0, 0), Math.min(y1, innerHeight)];
    return x1 - x0 >= 1 && y1 - y0 >= 1 ? { x0, x1, y0, y1 } : null;
  };
  /**
   * A press on it can meet it: of what is seen of it now, some point is it or in it, not under another element. One
   * none of which is seen now is taken to be pressable: a finger scrolls it into view (gfx/drive.ts `press`, which names
   * one it cannot press).
   */
  const pressable = (el: Element): boolean => {
    const v = seenNow(el);
    if (v === null) return true;
    const fs = [0.5, 0.35, 0.65, 0.2, 0.8];
    return fs.some((fy) =>
      fs.some((fx) => {
        const h = document.elementFromPoint(v.x0 + (v.x1 - v.x0) * fx, v.y0 + (v.y1 - v.y0) * fy);
        return h !== null && (h === el || el.contains(h));
      }),
    );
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
    const apart = (a: Place, b: Place): number => Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2);
    /** The two boxes share some of the page. */
    const meets = (a: Place, b: Place): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    /** A way back as it stood: its element and its place. */
    type Stood = { readonly el: Element; readonly place: Place };
    /** What a keep holds for each layer: the ways back drawn, and the elements the control about to be pressed names. */
    type Book = { kept: (readonly Stood[])[]; own: (Stood | null)[]; pressed: ({ readonly sel: string; readonly els: readonly Element[] } | null)[] };
    const w = window as unknown as { __yardBack?: Book };
    const all = [...document.querySelectorAll(ways.sel)];
    const layer = ways.layer ?? 0;
    const under = ways.under === true;
    if (ways.mode === "keep" && layer === 0) w.__yardBack = { kept: [], own: [], pressed: [] };
    const book = (w.__yardBack ??= { kept: [], own: [], pressed: [] });
    const now = all.filter(drawn);
    const places = new Map(now.map((el) => [el, placeOf(el)] as const));
    const placed = (el: Element): Place => places.get(el)!;
    if (ways.mode === "keep") {
      book.kept[layer] = now.map((el) => ({ el, place: placed(el) }));
      book.pressed[layer] = ways.pressed === undefined ? null : { sel: ways.pressed, els: [...document.querySelectorAll(ways.pressed)] };
    } else {
      const k = book.kept[layer] ?? [];
      const keptEl = (el: Element): boolean => k.some((e) => e.el === el);
      const keptAt = (el: Element): boolean => k.some((e) => at(e.place, placed(el)));
      // The page made the part under anew: none of the elements the control pressed named is in it now, and one it names is drawn.
      const p = book.pressed[layer] ?? null;
      const remade = p !== null && p.els.every((el) => !el.isConnected) && [...document.querySelectorAll(p.sel)].some(drawn);
      // Past the first part, a way back kept that is gone from the page, with none made anew in its place, was made anew
      // and moved: it is the nearest drawn with its words that is no other, moved a little or on a page made anew (the
      // kit verifier of harness-via, round 2, 2026-12-21: a page that makes its elements anew at each draw moved column
      // 1's BACK 3 px once column 2 opened, and column 2's missing BACK passed; round 3: on a page that keeps its
      // elements, a screen put in place of the last drew its own BACK in a corner of its own, and it was taken for the
      // last screen's, moved).
      const moved = new Map<Element, Stood>();
      if (under)
        for (const e of k) {
          if (places.has(e.el) || now.some((el) => at(e.place, placed(el)))) continue;
          const near = now
            .filter((el) => !keptEl(el) && !keptAt(el) && !moved.has(el) && placed(el).words === e.place.words && (remade || meets(e.place, placed(el))))
            .sort((a, b) => apart(e.place, placed(a)) - apart(e.place, placed(b)))[0];
          if (near !== undefined) moved.set(near, e);
        }
      // Drawn by the press, as an element and in a place: the first a player can press, or the first.
      const fresh = now.filter((el) => !keptEl(el) && !keptAt(el) && !moved.has(el));
      let found = fresh.find(pressable);
      if (found === undefined && under) {
        // The way back of the part under it, one a player can press: the one found for the layer under, then one in its
        // place (made anew there, or over it: a stack of screens, each with its BACK in one spot, the ones under it left
        // drawn and covered; the kit verifier of harness-via, round 2, 2026-12-21), then it moved; else the last drawn of
        // those kept before the press.
        const u = layer > 0 ? (book.own[layer - 1] ?? null) : null;
        const its = u === null ? [] : [...now.filter((el) => el === u.el), ...now.filter((el) => el !== u.el && at(u.place, placed(el))), ...now.filter((el) => moved.get(el)?.el === u.el)];
        found = its.find(pressable) ?? [...now].reverse().find((el) => (keptEl(el) || keptAt(el) || moved.has(el)) && pressable(el));
        stepBack = found !== undefined;
      }
      // Else drawn by the press though nothing of it can be pressed (the drive names it); then, on the first layer, made
      // anew where one stood.
      found ??= fresh[0] ?? (under ? undefined : (now.find((el) => !keptEl(el) && pressable(el)) ?? now.find((el) => !keptEl(el))));
      book.own[layer] = found === undefined ? null : { el: found, place: placed(found) };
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

/** A way as one of its kind: the ways through each card of an opened deck (`pick-out:12`) are one, whichever card. */
export const wayKind = (via: readonly string[]): string => wayWords(via.map((v) => v.replace(/([:"])\d+(?="\])/g, "$1*")));

/** The fault of a legal action behind a click with neither its control nor any control of its `via` drawn. */
export const neitherDrawn = (key: string, at: string, via: readonly string[], kind: string | null): string =>
  `${key} is legal and neither its control ${at} nor ${via.length === 1 ? `${via[0]}, which opens it,` : `any of ${wayWords(via)}, which open the way to it,`} is drawn on the ${kind} page (in it, with a box, and not hidden)`;
