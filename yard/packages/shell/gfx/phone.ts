/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// What a phone page shows a finger (the YARD kit, DESIGN 1.1; LN472): read beside the frame facts (gfx/facts.ts) on a
// page drawn in the phone form, at a size of the phone grid (harness/targets.ts PHONE_GRID), in a touch context. The
// frame facts give every control, word and card; this walker adds what only a finger asks of them:
//
// - every thing a finger can press, and how large a press area it gives: anything that acts when tapped (the shell's
//   `actsOf`, ui/Tip.tsx: a button, a link, a control, a role=button, an action, a field, a summary), anything that
//   opens words (`data-tip`) and every card drawn (a tap raises it, a drag plays it), words inline in a sentence (a
//   keyword) left out, as inline links are. Its press area is measured as a finger meets it, not as its box says: from
//   the first point of it a finger lands on (its middle first, then points across it), the run of points the page gives
//   to it (`elementFromPoint` finds it or a part inside it) left and right, then up and down, read every 2 px out to
//   `REACH` each way and then to half a pixel; across is the distance between the farthest points that are its own,
//   plus half a pixel (the middle of where its true edges can be), or its whole box where those points meet both its
//   edges (nothing lies over it that way). Padding counts (it is the box's), and so does a hit
//   area a part draws past its box (`::before`); what lies over it (the next card of a fanned hand) does not. A thing
//   inside a box that scrolls and is cut by it only the way the box was laid out to scroll (below a list's fold) is
//   measured as a finger meets it once it has scrolled there: each such box round it is scrolled to bring it to the
//   middle of its view, it is read, and the boxes are scrolled back, in one go, so the page is as it was.
// - the words a finger scrolls to: every run of words out of view at rest in a box laid out to scroll that way, which the
//   frame facts (which read the words in view alone) never measure, read with the box scrolled to it: its font as drawn
//   and its kind, as the frame facts read both.
// - what gives words only to a resting pointer: an element with a `title` (or an SVG `<title>`) that no words anchor
//   (`data-tip`) stands on, round or inside; and a style rule live on the page whose selector needs `:hover` and that
//   shows something hidden at rest (display, visibility, opacity or content), with how many elements it hides.
// - the form and the input the page says (`[data-region=app][data-form]`, `:root[data-input]`), the ask drawn over it
//   (`[data-region=turn|landscape][data-ask]`), the design box and its scale, the page's scroll and zoom, and the
//   `touch-action` the page and each card compute (WebKit's touches are sent as pointer events, which skip the
//   browser's own pan and zoom: what it would do is read here).
// - what is drawn past the design box or the window, outside any box that scrolls to it; and what a box cuts on a side
//   it was not laid out to scroll, words a box that hides what spills cuts short sideways among them. A box scrolls the way its overflow asks (`overflow-x` or `overflow-y` auto or scroll,
//   in its own style or a rule of the page's); a box asked to scroll one way only scrolls the other way too when
//   something in it is too large that way (the browser makes the other side auto), and what lies past that side is cut,
//   not reached: a row too wide for a list laid out to scroll down. Such a box is read too, with how far it scrolls the
//   way it was not asked to.
//
// `collectPhone` is self-contained, as `collectFacts` is: `page.evaluate` sends its source into the page.

import type { Box, FrameFacts } from "./facts.ts";

/**
 * Bumped when the shape of what the phone walker reads changes; part of every phone page's cache key. 2: `boxes`, and
 * `outside` names the box that cuts a thing on a side it was not laid out to scroll. 3: `scrolledWords`, the press
 * area of a thing a finger scrolls to read as a finger meets it there, not by its box, and words a box that hides what
 * spills cuts short sideways in `outside`.
 */
export const PHONE_FACTS_VERSION = 3;

/** How far each way from its press point a thing's press area is read, in window px: past it, it is large enough. */
export const REACH = 48;

/**
 * The attributes the phone walker reads beyond the page contract (src/page.ts ATTR), each written by the shell: the form
 * (app/App.tsx), the ask (app/App.tsx `AskLayer`), the input (app/input.ts INPUT_ATTR), whether an anchor acts
 * (ui/Tip.tsx `data-tip-acts`), and a keyword's mark (ui/card/Card.tsx `data-keyword`; the wiki's `data-term`).
 */
export const PHONE_ATTR = ["data-form", "data-ask", "data-input", "data-tip-acts", "data-keyword", "data-term"] as const;

/** A thing a finger can press. */
export type PressFact = {
  /** As the frame facts name a control: `move-on:<name>`, `action:<key>`, `control:<name>`, `tip:<title>`, ... */
  readonly id: string;
  readonly tag: string;
  /** It acts when tapped (the shell's `actsOf`); else it only opens words. */
  readonly acts: boolean;
  /** The words it opens (`data-tip`), or null. */
  readonly tip: string | null;
  /** The thing a finger can press it stands inside (an explainer on a card's face), by its id, or null. */
  readonly within: string | null;
  readonly box: Box;
  /**
   * Its press area as a finger meets it: across (`w`) and down (`h`) through the point a finger first finds it (`x`,
   * `y`), each at most twice REACH and a pixel; null where no point of it is pressed (something lies over all of it).
   * For a thing a finger scrolls to (`scrolls`), read with the boxes round it scrolled to bring it into view, and `x`,
   * `y` on the page so scrolled.
   */
  readonly hit: { readonly w: number; readonly h: number; readonly x: number; readonly y: number } | null;
  /**
   * It stands in a box that scrolls and cuts it, only the way that box was laid out to scroll (below a list's fold): a
   * finger scrolls to it, and its press area is read there. Its `box` is where it stands at rest.
   */
  readonly scrolls: boolean;
  readonly disabled: boolean;
  /** What lies over the point a finger meets first, where that is not it: its region and tag. Null where it is hit there. */
  readonly under: string | null;
};

/** Words given only to a pointer at rest. */
export type TitleFact = { readonly id: string; readonly title: string; readonly box: Box };
export type HoverRuleFact = { readonly selector: string; readonly shows: readonly string[]; readonly hides: number };

/**
 * Something drawn past the design box or the window, or cut by a box on a side that box was not laid out to scroll
 * (`in`, that box's id; words a box that hides what spills cuts short sideways among them), by how many px at most.
 */
export type OutsideFact = { readonly id: string; readonly what: "control" | "words" | "card"; readonly box: Box; readonly past: number; readonly in?: string };

/** A box that scrolls a way it was not laid out to scroll (its overflow asks the other way alone), by how many px. */
export type BoxScrollFact = { readonly id: string; readonly axis: "x" | "y"; readonly by: number; readonly box: Box };

/**
 * A run of words a finger scrolls to: out of view at rest in a box laid out to scroll that way (`in`, the innermost such
 * box), and seen once it is scrolled there. Its words (cut to 40), its kind and its font as drawn in window px, both as
 * the frame facts read a run in view (gfx/facts.ts `TextRun.kind`, `TextRun.font`).
 */
export type ScrolledWordsFact = { readonly text: string; readonly kind: string; readonly font: number; readonly in: string };

export type PhoneRead = {
  readonly version: typeof PHONE_FACTS_VERSION;
  /** `[data-region=app][data-form]`: the form the page is drawn in; null with no app drawn. */
  readonly form: string | null;
  /** `:root[data-input]`. */
  readonly input: string | null;
  /** The asks drawn: `turn`, `landscape`, `small`, each with its words and whether it is seen. */
  readonly asks: readonly { readonly ask: string; readonly words: string; readonly shown: boolean }[];
  /** The design box on the window and its scale. */
  readonly app: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly k: number } | null;
  /** Whether the app is under an ask (`inert`). */
  readonly appInert: boolean;
  readonly window: { readonly w: number; readonly h: number };
  /** The page's own scroll size and place: wider than the window, it scrolls sideways. */
  readonly scroll: { readonly w: number; readonly h: number; readonly x: number; readonly y: number };
  readonly zoom: number;
  readonly presses: readonly PressFact[];
  readonly titles: readonly TitleFact[];
  readonly hoverRules: readonly HoverRuleFact[];
  readonly outside: readonly OutsideFact[];
  /** The boxes that scroll a way they were not laid out to scroll: a list laid out to scroll down that scrolls sideways. */
  readonly boxes: readonly BoxScrollFact[];
  /** The runs of words out of view at rest that a finger scrolls to: below a list's fold. */
  readonly scrolledWords: readonly ScrolledWordsFact[];
  /** The `touch-action` the root, the body and the app compute, and each card's that computes another than the app's. */
  readonly touch: { readonly root: string; readonly body: string; readonly app: string | null; readonly cards: readonly { readonly id: string; readonly action: string }[] };
};

/** Reads the page as a finger meets it. Self-contained: `page.evaluate(collectPhone)` sends its source into the page. */
export function collectPhone(): PhoneRead {
  const vw = innerWidth;
  const vh = innerHeight;
  const REACH_PX = 48;
  const STEP = 2;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const boxOf = (r: DOMRect) => ({ x: r2(r.left), y: r2(r.top), w: r2(r.width), h: r2(r.height) });
  const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);
  const squash = (s: string) => s.trim().replace(/\s+/g, " ");
  const shown = (el: Element) => getComputedStyle(el).visibility !== "hidden" && (el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false;

  const app = document.querySelector<HTMLElement>("[data-region=app]");
  const appBox = app === null ? null : app.getBoundingClientRect();
  const ids = new Map<string, number>();
  const idOf = (el: Element): string => {
    const a = (n: string) => el.getAttribute(n);
    const base =
      a("data-move-on") !== null ? `move-on:${a("data-move-on")}`
      : a("data-action-key") !== null ? `action:${a("data-action-key")}`
      : a("data-control") !== null ? `control:${a("data-control")}`
      : a("data-card-uid") !== null ? `card:${a("data-card-uid")}`
      : a("data-tip") !== null ? `tip:${cut(a("data-tip")!, 40)}`
      : a("data-region") !== null ? `region:${a("data-region")}`
      : a("aria-label") !== null ? `label:${cut(a("aria-label")!, 40)}`
      : (el.textContent ?? "").trim() !== "" ? `text:${cut(squash(el.textContent ?? ""), 40)}`
      : el.tagName.toLowerCase();
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n === 0 ? base : `${base}~${n + 1}`;
  };

  // ---- The boxes that scroll, and the way each was laid out to scroll.
  const SCROLLS = /^(auto|scroll)$/;
  /** Every style rule live on the page (a media rule's when its media match), `fn` on each. */
  const eachRule = (fn: (rule: CSSStyleRule) => void): void => {
    const walk = (rules: CSSRuleList): void => {
      for (const rule of rules) {
        if (rule instanceof CSSMediaRule) {
          if (matchMedia(rule.media.mediaText).matches) walk(rule.cssRules);
        } else if (rule instanceof CSSSupportsRule || (typeof CSSLayerBlockRule !== "undefined" && rule instanceof CSSLayerBlockRule)) walk((rule as CSSGroupingRule).cssRules);
        else if (rule instanceof CSSStyleRule) fn(rule);
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules);
      } catch {
        // Another origin's sheet: its rules are not the page's to read.
      }
    }
  };
  /** The rules that ask a box to scroll: `overflow-x` / `overflow-y` auto or scroll (the `overflow` shorthand asks both). */
  const scrollRules: { sel: string; x: boolean; y: boolean }[] = [];
  eachRule((rule) => {
    const x = SCROLLS.test(rule.style.getPropertyValue("overflow-x").trim());
    const y = SCROLLS.test(rule.style.getPropertyValue("overflow-y").trim());
    if (x || y) scrollRules.push({ sel: rule.selectorText, x, y });
  });
  const meant = new Map<Element, { x: boolean; y: boolean }>();
  /** The ways a box was laid out to scroll: its own style or a rule asks overflow auto or scroll on that axis. */
  const meantOf = (e: Element): { x: boolean; y: boolean } => {
    const had = meant.get(e);
    if (had !== undefined) return had;
    const s = (e as HTMLElement).style as CSSStyleDeclaration | undefined;
    let x = s !== undefined && SCROLLS.test(s.overflowX);
    let y = s !== undefined && SCROLLS.test(s.overflowY);
    for (const r of scrollRules) {
      if ((x || !r.x) && (y || !r.y)) continue;
      let m = false;
      try {
        m = e.matches(r.sel);
      } catch {
        // A selector this engine does not match an element by (a pseudo-element's).
      }
      if (m) {
        x ||= r.x;
        y ||= r.y;
      }
    }
    const got = { x, y };
    meant.set(e, got);
    return got;
  };
  const scrollers = new Map<Element, Element | null>();
  /** The nearest ancestor that scrolls (its overflow scrolls on an axis and its content is larger), or null. */
  const scrollerOf = (el: Element): Element | null => {
    const had = scrollers.get(el);
    if (had !== undefined) return had;
    let found: Element | null = null;
    for (let e = el.parentElement; e !== null && e !== document.body && found === null; e = e.parentElement) {
      const s = getComputedStyle(e);
      const x = SCROLLS.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1;
      const y = SCROLLS.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1;
      if (x || y) found = e;
    }
    scrollers.set(el, found);
    return found;
  };
  /**
   * Where a thing stands once a finger has scrolled each box round it, out to the app: on a side a box was laid out to
   * scroll, what lies past the box's view is brought into it (`scrolled`); on a side it scrolls only because its other
   * side was asked to, what lies past its view is cut, by `cut` px, in the box `in`; on a side it hides, what lies past
   * is not drawn. Then how far what is left stands past the window or the design box (`past`, with the cut).
   */
  const reachOf = (el: Element, r: DOMRect): { past: number; cut: number; in: Element | null; scrolled: boolean } => {
    let [x0, x1, y0, y1] = [r.left, r.right, r.top, r.bottom];
    let cutBy = 0;
    let cutIn: Element | null = null;
    let scrolled = false;
    for (let s = scrollerOf(el); s !== null && s !== app && s !== document.scrollingElement; s = scrollerOf(s)) {
      const b = s.getBoundingClientRect();
      const css = getComputedStyle(s);
      const ways = meantOf(s);
      for (const axis of ["x", "y"] as const) {
        const mode = axis === "x" ? css.overflowX : css.overflowY;
        if (mode === "visible") continue;
        const [lo, hi] = axis === "x" ? [x0, x1] : [y0, y1];
        const vlo = axis === "x" ? b.left + s.clientLeft : b.top + s.clientTop;
        const vhi = vlo + (axis === "x" ? s.clientWidth : s.clientHeight);
        const out = Math.max(vlo - lo, hi - vhi);
        if (out > 0.5 && SCROLLS.test(mode)) {
          if (ways[axis]) scrolled = true;
          else if (out > cutBy) {
            cutBy = out;
            cutIn = s;
          }
        }
        const nlo = Math.min(Math.max(lo, vlo), vhi);
        const nhi = Math.max(Math.min(hi, vhi), nlo);
        if (axis === "x") [x0, x1] = [nlo, nhi];
        else [y0, y1] = [nlo, nhi];
      }
    }
    const edges = [cutBy, 0 - x0, 0 - y0, x1 - vw, y1 - vh];
    if (appBox !== null) edges.push(appBox.left - x0, appBox.top - y0, x1 - appBox.right, y1 - appBox.bottom);
    return { past: Math.max(0, ...edges), cut: cutBy, in: cutIn, scrolled };
  };
  /**
   * A finger's swipe to a thing: each box round `el` out to the app, innermost first, is scrolled on each side it was
   * laid out to scroll where `rectOf()` lies past its view, to bring that rect to the middle of the view (as far as the
   * box scrolls). Gives back what scrolls them back, and the innermost box scrolled. Read and scrolled back in one go,
   * nothing runs between, so the page is as it was.
   */
  const bring = (el: Element, rectOf: () => DOMRect): { back: () => void; in: Element | null } => {
    const undo: (() => void)[] = [];
    let first: Element | null = null;
    for (let s = scrollerOf(el); s !== null && s !== app && s !== document.scrollingElement; s = scrollerOf(s)) {
      const box = s;
      const b = box.getBoundingClientRect();
      const css = getComputedStyle(box);
      const ways = meantOf(box);
      const r = rectOf();
      const by = (axis: "x" | "y"): number => {
        if (!ways[axis] || !SCROLLS.test(axis === "x" ? css.overflowX : css.overflowY)) return 0;
        const [lo, hi] = axis === "x" ? [r.left, r.right] : [r.top, r.bottom];
        const vlo = axis === "x" ? b.left + box.clientLeft : b.top + box.clientTop;
        const vhi = vlo + (axis === "x" ? box.clientWidth : box.clientHeight);
        return lo >= vlo - 0.5 && hi <= vhi + 0.5 ? 0 : (lo + hi) / 2 - (vlo + vhi) / 2;
      };
      const dx = by("x");
      const dy = by("y");
      if (dx === 0 && dy === 0) continue;
      const { scrollLeft: left, scrollTop: top } = box;
      box.scrollTo({ left: left + dx, top: top + dy, behavior: "instant" });
      undo.push(() => box.scrollTo({ left, top, behavior: "instant" }));
      first ??= box;
    }
    return { back: () => undo.reverse().forEach((f) => f()), in: first };
  };

  // ---- What a finger can press.
  const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";
  const INLINE = "[data-keyword], [data-term]";
  const actsOf = (el: Element): boolean => {
    const said = el.getAttribute("data-tip-acts");
    if (said !== null) return said === "true";
    if (!el.matches(ACTING)) return false;
    return !((el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true");
  };
  const candidates = [...document.querySelectorAll(`${ACTING}, [data-tip], [data-card-uid]`)].filter((el) => {
    if (el.matches(INLINE) || el.closest("[inert], [aria-hidden=true], [data-drag-ghost], script, style, noscript, [role=tooltip]") !== null) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1 && shown(el);
  });
  const own = (el: Element, x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= vw || y >= vh) return false;
    const h = document.elementFromPoint(x, y);
    return h !== null && (h === el || el.contains(h));
  };
  /** How far from (x, y) the points stay its own going (dx, dy): every STEP px out to REACH_PX, then to half a pixel. */
  const run = (el: Element, x: number, y: number, dx: number, dy: number): number => {
    let d = 0;
    while (d + STEP <= REACH_PX && own(el, x + dx * (d + STEP), y + dy * (d + STEP))) d += STEP;
    if (d + STEP > REACH_PX) return d;
    for (const step of [1, 0.5]) while (d + step < REACH_PX && own(el, x + dx * (d + step), y + dy * (d + step))) d += step;
    return d;
  };
  /**
   * Its press area along one axis through `at`: the runs back and on plus half a pixel, or, where the runs meet both
   * edges of its box (within the window), the whole box, nothing lying over it that way (more, where a part of it
   * takes presses past its box).
   */
  const span = (at: number, back: number, on: number, lo: number, hi: number, end: number): number => {
    const from = Math.max(lo, 0);
    const to = Math.min(hi, end);
    return at - back <= from + 1 && at + on >= to - 1 ? Math.max(to - from, back + on) : back + on + 0.5;
  };
  const pressIds = new Map<Element, string>();
  /** Its press area and what lies over its middle, read where it stands now (`q`, its box there). */
  const pressAt = (el: Element, q: DOMRect): { hit: PressFact["hit"]; under: string | null } => {
    // The first point a finger finds it: its middle, then rows across it.
    let at: { x: number; y: number } | null = null;
    for (const fy of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      const y = q.top + q.height * fy;
      for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9]) {
        const x = q.left + q.width * fx;
        if (own(el, x, y)) {
          at = { x, y };
          break;
        }
      }
      if (at !== null) break;
    }
    const mid = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    const under = mid === null || mid === el || el.contains(mid) ? null : `${mid.closest("[data-region]")?.getAttribute("data-region") ?? "-"} ${mid.tagName.toLowerCase()}`;
    const hit =
      at === null
        ? null
        : {
            w: r2(span(at.x, run(el, at.x, at.y, -1, 0), run(el, at.x, at.y, 1, 0), q.left, q.right, vw)),
            h: r2(span(at.y, run(el, at.x, at.y, 0, -1), run(el, at.x, at.y, 0, 1), q.top, q.bottom, vh)),
            x: r2(at.x),
            y: r2(at.y),
          };
    return { hit, under };
  };
  const presses = candidates.map((el) => {
    const r = el.getBoundingClientRect();
    const id = idOf(el);
    pressIds.set(el, id);
    const reach = reachOf(el, r);
    const scrolls = reach.scrolled && reach.cut === 0;
    // Below a list's fold: read where a finger scrolls it to, then the list scrolled back.
    const swipe = scrolls ? bring(el, () => el.getBoundingClientRect()) : null;
    const { hit, under } = pressAt(el, swipe === null ? r : el.getBoundingClientRect());
    swipe?.back();
    return { el, id, tag: el.tagName.toLowerCase(), acts: actsOf(el), tip: el.getAttribute("data-tip"), box: boxOf(r), hit, scrolls, disabled: (el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true", under };
  });
  const pressList = presses.map((p) => {
    let within: string | null = null;
    for (let e = p.el.parentElement; e !== null && within === null; e = e.parentElement) within = pressIds.get(e) ?? null;
    return { id: p.id, tag: p.tag, acts: p.acts, tip: p.tip, within, box: p.box, hit: p.hit, scrolls: p.scrolls, disabled: p.disabled, under: p.under };
  });

  // ---- Words a pointer at rest alone is given.
  const tipNear = (el: Element): boolean => el.closest("[data-tip]") !== null || el.querySelector("[data-tip]") !== null;
  const titles: { id: string; title: string; box: { x: number; y: number; w: number; h: number } }[] = [];
  for (const el of document.querySelectorAll("[title], svg title")) {
    const holder = el.tagName.toLowerCase() === "title" ? el.parentElement : el;
    if (holder === null || holder.closest("[inert], script, style, noscript, head") !== null) continue;
    const words = squash(el.tagName.toLowerCase() === "title" ? (el.textContent ?? "") : (el.getAttribute("title") ?? ""));
    if (words === "") continue;
    const r = holder.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || !shown(holder) || tipNear(holder)) continue;
    titles.push({ id: idOf(holder), title: cut(words, 80), box: boxOf(r) });
  }
  const hoverRules: { selector: string; shows: string[]; hides: number }[] = [];
  const REVEALS = ["display", "visibility", "opacity", "content"];
  const hiddenBy = (el: Element, prop: string, pseudo: string | null): boolean => {
    const s = getComputedStyle(el, pseudo);
    if (prop === "display") return s.display === "none";
    if (prop === "visibility") return s.visibility === "hidden";
    if (prop === "opacity") return Number(s.opacity) === 0;
    return s.content === "none" || s.content === "normal" || s.content === "";
  };
  eachRule((rule) => {
    if (!rule.selectorText.includes(":hover")) return;
    const shows = REVEALS.filter((p) => {
      const v = rule.style.getPropertyValue(p).trim();
      if (v === "") return false;
      return p === "display" ? v !== "none" : p === "visibility" ? v === "visible" : p === "opacity" ? Number(v) > 0 : v !== "none" && v !== "normal";
    });
    if (shows.length === 0) return;
    for (const sel of rule.selectorText.split(",")) {
      if (!sel.includes(":hover")) continue;
      const pseudo = /::?(before|after)\s*$/.exec(sel)?.[0] ?? null;
      const plain = sel.replace(/:hover\b/g, "").replace(/::?(before|after)\s*$/, "").trim() || "*";
      let found: Element[] = [];
      try {
        found = [...document.querySelectorAll(plain)];
      } catch {
        continue;
      }
      const hides = found.filter((el) => el.closest("[inert]") === null && shows.some((p) => hiddenBy(el, p, pseudo))).length;
      if (hides > 0) hoverRules.push({ selector: cut(sel.trim(), 120), shows, hides });
    }
  });

  // ---- Drawn past the design box or the window, or cut by a box on a side it was not laid out to scroll.
  const outside: { id: string; what: "control" | "words" | "card"; box: { x: number; y: number; w: number; h: number }; past: number; in?: string }[] = [];
  const boxIds = new Map<Element, string>();
  const boxId = (e: Element): string => {
    const had = boxIds.get(e);
    if (had !== undefined) return had;
    const id = pressIds.get(e) ?? idOf(e);
    boxIds.set(e, id);
    return id;
  };
  /**
   * The box round `el` (inside the app) that hides what spills sideways (`overflow-x` hidden or clip) and cuts `r` short
   * there, more than a pixel, while 2 px or more of it stays in its view, and by how much: words cut, not words a box
   * shuts away whole. A box that writes an ellipsis where it cuts (`text-overflow: ellipsis`) says it cuts, and is left.
   * Sideways alone: words a box cuts across their lines are the frame facts' `inkCut`, read from the letters' outlines.
   */
  const cutSideways = (el: Element, r: DOMRect): { by: number; in: Element } | null => {
    let found: { by: number; in: Element } | null = null;
    for (let e = el.parentElement; e !== null && e !== app && e !== document.body; e = e.parentElement) {
      const css = getComputedStyle(e);
      if ((css.overflowX !== "hidden" && css.overflowX !== "clip") || css.textOverflow === "ellipsis") continue;
      const b = e.getBoundingClientRect();
      const lo = b.left + e.clientLeft;
      const hi = lo + e.clientWidth;
      const by = Math.max(lo - r.left, r.right - hi);
      if (by > 1 && Math.min(r.right, hi) - Math.max(r.left, lo) >= 2 && (found === null || by > found.by)) found = { by, in: e };
    }
    return found;
  };
  const note = (el: Element, r: DOMRect, what: "control" | "words" | "card", id?: string) => {
    if (r.width < 1 || r.height < 1 || el.closest("[inert], [aria-hidden=true]") !== null || !shown(el)) return;
    const reach = reachOf(el, r);
    if (reach.past > 1) {
      outside.push({ id: id ?? pressIds.get(el) ?? idOf(el), what, box: boxOf(r), past: r2(reach.past), ...(reach.in !== null && reach.cut >= reach.past ? { in: boxId(reach.in) } : {}) });
      return;
    }
    const hid = what === "words" ? cutSideways(el, r) : null;
    if (hid !== null) outside.push({ id: id ?? idOf(el), what, box: boxOf(r), past: r2(hid.by), in: boxId(hid.in) });
  };
  for (const p of presses) note(p.el, p.el.getBoundingClientRect(), "control");
  for (const el of document.querySelectorAll("[data-card-uid]")) if (el.closest("[data-drag-ghost]") === null) note(el, el.getBoundingClientRect(), "card");
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = texts.nextNode(); n !== null; n = texts.nextNode()) {
    const parent = n.parentElement;
    if (parent === null || (n.textContent ?? "").trim() === "" || parent.closest("script, style, noscript, [role=tooltip]") !== null) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    // Words kept for a screen reader in a box a pixel square are not drawn.
    const box = parent.getBoundingClientRect();
    if (box.width <= 1 && box.height <= 1) continue;
    note(parent, r, "words", `words:${cut(squash(n.textContent ?? ""), 40)}`);
  }
  // A box that scrolls a way it was not laid out to: a finger swiping its list down pans it sideways too.
  const boxes: { id: string; axis: "x" | "y"; by: number; box: { x: number; y: number; w: number; h: number } }[] = [];
  for (const e of document.body.querySelectorAll("*")) {
    if (e.closest("[inert], [aria-hidden=true], script, style, noscript") !== null) continue;
    const css = getComputedStyle(e);
    const x = SCROLLS.test(css.overflowX) && e.scrollWidth > e.clientWidth + 1;
    const y = SCROLLS.test(css.overflowY) && e.scrollHeight > e.clientHeight + 1;
    if (!x && !y) continue;
    const ways = meantOf(e);
    if (x && !ways.x) boxes.push({ id: boxId(e), axis: "x", by: e.scrollWidth - e.clientWidth, box: boxOf(e.getBoundingClientRect()) });
    if (y && !ways.y) boxes.push({ id: boxId(e), axis: "y", by: e.scrollHeight - e.clientHeight, box: boxOf(e.getBoundingClientRect()) });
  }

  // ---- Words a finger scrolls to: out of view at rest in a box laid out to scroll, which the frame facts never measure.
  // A run is in view as the frame facts count it (gfx/facts.ts: 2 px of a line left each way inside the window and every
  // box round it that clips), its kind and font read as they read them (facts.ts `kindOf`, `scaleOf`).
  const clips = (e: Element): boolean => {
    const s = getComputedStyle(e);
    return !(s.overflowX === "visible" && s.overflowY === "visible" && s.clip === "auto");
  };
  const inView = (rects: readonly DOMRect[], el: Element): boolean =>
    rects.some((r) => {
      let [l, t, ri, b] = [Math.max(0, r.left), Math.max(0, r.top), Math.min(vw, r.right), Math.min(vh, r.bottom)];
      for (let e: Element | null = el; e !== null && e !== document.documentElement; e = e.parentElement) {
        if (!clips(e)) continue;
        const c = e.getBoundingClientRect();
        [l, t, ri, b] = [Math.max(l, c.left), Math.max(t, c.top), Math.min(ri, c.right), Math.min(b, c.bottom)];
      }
      return ri - l >= 2 && b - t >= 2;
    });
  const kindOf = (el: Element): string => {
    const tagged = el.closest<HTMLElement>("[data-words]");
    if (tagged !== null) return tagged.getAttribute("data-words")!;
    if (el.closest("[role=tooltip]") !== null) return "tooltip";
    if (el.closest("[data-card]") !== null) return "cards";
    return "screen";
  };
  /** The drawn scale around an element, as facts.ts `scaleOf` reads it: on the widest box that shares it. */
  const scaleOf = (el: Element): number => {
    let widest: { readonly w: number; readonly k: number } | null = null;
    for (let e: Element | null = el; e !== null; e = e.parentElement) {
      const h = e as HTMLElement;
      if (typeof h.offsetWidth === "number" && h.offsetWidth > (widest?.w ?? 0)) widest = { w: h.offsetWidth, k: e.getBoundingClientRect().width / h.offsetWidth };
      const s = getComputedStyle(e);
      // A transform that only moves the box (a centring translate) leaves the scale it shares with the boxes round it.
      const m = /^matrix(3d)?\(([^)]*)\)$/.exec(s.transform)?.[2]?.split(",").map(Number) ?? null;
      const moves = m !== null && (m.length === 6 ? m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 : m[0] === 1 && m[1] === 0 && m[4] === 0 && m[5] === 1 && m[10] === 1);
      if ((s.transform !== "none" && !moves) || (s.scale !== "" && s.scale !== "none") || (s.zoom !== "" && s.zoom !== "1" && s.zoom !== "normal")) break;
    }
    return widest?.k ?? 1;
  };
  const scrolledWords: { text: string; kind: string; font: number; in: string }[] = [];
  const runs = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = runs.nextNode(); n !== null; n = runs.nextNode()) {
    const node = n as Text;
    const el = node.parentElement;
    if (el === null || !/[\p{L}\d]/u.test(node.data) || el.closest("script, style, noscript, [data-fx]") !== null) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    if (inView([...range.getClientRects()], el)) continue;
    const whole = range.getBoundingClientRect();
    if (whole.width < 1 || whole.height < 1) continue;
    const reach = reachOf(el, whole);
    if (!reach.scrolled || reach.cut > 0) continue;
    const swipe = bring(el, () => range.getBoundingClientRect());
    const seen = inView([...range.getClientRects()], el);
    swipe.back();
    if (seen && swipe.in !== null) scrolledWords.push({ text: cut(squash(node.data), 40), kind: kindOf(el), font: r2(Number.parseFloat(getComputedStyle(el).fontSize) * scaleOf(el)), in: boxId(swipe.in) });
  }

  // ---- The page as a whole.
  const asks = [...document.querySelectorAll("[data-ask]")].map((el) => ({ ask: el.getAttribute("data-ask") ?? "", words: cut(squash(el.textContent ?? ""), 80), shown: shown(el) && el.getBoundingClientRect().width > 0 }));
  const se = document.scrollingElement ?? document.documentElement;
  const cards = app === null ? [] : [...document.querySelectorAll("[data-card-uid]")].filter((el) => el.closest("[data-drag-ghost], [inert]") === null && shown(el)).map((el) => ({ id: `card:${el.getAttribute("data-card-uid")}`, action: getComputedStyle(el).touchAction }));
  const appAction = app === null ? null : getComputedStyle(app).touchAction;
  return {
    version: 3,
    form: app?.getAttribute("data-form") ?? null,
    input: document.documentElement.getAttribute("data-input"),
    asks,
    app: app === null || appBox === null ? null : { x: r2(appBox.left), y: r2(appBox.top), w: app.offsetWidth, h: app.offsetHeight, k: app.offsetWidth > 0 ? r2(appBox.width / app.offsetWidth) : 1 },
    appInert: app !== null && app.closest("[inert]") !== null,
    window: { w: vw, h: vh },
    scroll: { w: se.scrollWidth, h: se.scrollHeight, x: Math.round(scrollX), y: Math.round(scrollY) },
    zoom: visualViewport?.scale ?? 1,
    presses: pressList,
    titles,
    hoverRules,
    outside,
    boxes,
    scrolledWords,
    touch: { root: getComputedStyle(document.documentElement).touchAction, body: getComputedStyle(document.body).touchAction, app: appAction, cards: cards.filter((c) => c.action !== appAction) },
  };
}

// ---------------------------------------------------------------------------
// What the facts step's phone pass records (loops/phone-facts.ts), as the screen checks read it.

/**
 * One phone page's file: the frame facts (gfx/facts.ts, read with no photograph, at the phone size) and the phone read
 * beside them; the desk's checks' verdicts read it as they read a desk page's (phone-fits: the clipping verdict).
 */
export type PhoneFile = FrameFacts & { readonly phone: PhoneRead };

/** A finger on one anchor of words: tapped (it only opens words) or held (it acts), and what opened. */
export type TipTry = {
  readonly id: string;
  /** The anchor's words' title (`data-tip`). */
  readonly tip: string;
  readonly by: "tap" | "hold";
  /** Whether a point of it was found to press. */
  readonly reached: boolean;
  /** The title of the words open after the tap, or while held (`[data-tip-open]`); null where none opened. */
  readonly opened: string | null;
  /** Held: the words still open after the finger lifted, and whether the page moved (it acted). */
  readonly lifted?: string | null;
  readonly acted?: boolean;
};

/**
 * The anchors of words on one frame at rest, each kind of anchor opened by a finger alone on the first frame that draws
 * it (loops/phone-facts.ts `anchorKind`): `anchors` on the page, the `tries` made, and the kinds first drawn here that
 * were left `untried` because the pass had made its most tries (MOST_TIPS).
 */
export type TipsRead = { readonly frame: string; readonly kind: string; readonly size: string; readonly anchors: number; readonly tries: readonly TipTry[]; readonly untried: readonly string[] };

/** One frame turned upright and back. */
export type TurnRead = {
  readonly frame: string;
  readonly kind: string;
  readonly size: string;
  /** Held upright: the ask drawn (`data-ask`) and its words, and whether the page under it is inert. */
  readonly upright: { readonly ask: string | null; readonly words: string; readonly shown: boolean; readonly appInert: boolean };
  /**
   * Turned back: whether the app's element, and the stage's canvas where one is drawn, are the ones before, and how many
   * of the elements in the app now were there before the turn (a tree that remounts loses its place, and a game's view
   * drawn again from nothing inside a kept app loses what it held); and the page as it was: its kind, what is over it,
   * the game's revision, the ask gone.
   */
  readonly back: {
    readonly sameApp: boolean;
    readonly sameStage: boolean | null;
    readonly kept: { readonly of: number; readonly kept: number };
    readonly kind: string | null;
    readonly over: string | null;
    readonly revision: number | null;
    readonly ask: string | null;
  };
  /** The same as `back`, read before the turn. */
  readonly before: { readonly kind: string | null; readonly over: string | null; readonly revision: number | null };
};

/**
 * The phone section of the facts index (loops/facts.ts IndexFile.phone): the form the page drew at the first phone
 * size, and for a game drawn in the phone form, every frame at every phone size, the anchors opened by a finger and the
 * turns. A game drawn in the desk form alone has `form: "desk"` and nothing else read.
 */
export type PhoneIndex = {
  readonly walker: string;
  readonly form: string | null;
  /** The touch context every phone page is read in. */
  readonly device: { readonly scale: number; readonly touch: true; readonly mobile: true };
  readonly sizes: readonly string[];
  readonly frames: readonly { readonly id: string; readonly tags: readonly string[]; readonly hash: string; readonly files: Readonly<Record<string, string>> }[];
  readonly tips: readonly TipsRead[];
  readonly turns: readonly TurnRead[];
};
