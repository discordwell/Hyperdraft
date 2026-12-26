// Where on a page an act of the rules is done, and what is drawn there before anything is pointed at, for `unseen.ts`.
// Words, a number, a button's ground or a frame say that something can be pressed; a picture among pictures does not.

import type { ShellHooks } from "../packages/shell/src/page.ts";
import type { TouchPage } from "../packages/shell/gfx/touch-page.ts";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** Where an act is done. `none`: nothing on the page does it now. `as ever`: a card of the hand that goes to the table, a foe or no named place. */
export type Spot = { readonly at: "none" | "as ever" } | {
  readonly at: "here";
  /** The control to press before this one is on the page at all. */
  readonly behind: string | null;
  /** It is where a card or a figure is let go, and not what is pressed. */
  readonly drop: boolean;
  readonly box: Box;
  readonly meets: { readonly x: number; readonly y: number } | null;
  readonly region: string | null;
  readonly control: string | null;
  /** The name a screen reader has for it, which nobody sees. */
  readonly called: string | null;
  /** A card, which has its own look in every game. */
  readonly card: boolean;
  /** The words and numbers in it, and those drawn right at it. */
  readonly words: readonly string[];
  readonly near: readonly string[];
  /** What marks it off: "ground", "frame", "shadow", "glows". */
  readonly marks: readonly string[];
  /** A picture of its own: drawn, and no words to it. */
  readonly picture: boolean;
  /** Drawn under the figures of the fight. */
  readonly under: boolean;
  /** How much of it shows through: 1 is whole. */
  readonly solid: number;
};
export type UnseenPage = {
  spot(key: string): Spot;
  /** Takes what does an act away, or puts it back: what goes with it is what is drawn for it. */
  hide(key: string, away: boolean): void;
  /** What can be pressed here and does no act itself, by the names of the controls; not the bar at the top, which is there on every page. */
  presses(): readonly string[];
  /** That an act stands behind the press of a control, which the page does not say of itself. */
  behind(key: string, control: string): void;
};
type W = Window & { __yard: ShellHooks; __touch: TouchPage; __unseen: UnseenPage };

/** Runs in the page before its own code: it stands alone and names nothing of this file. */
export function unseenPage(): void {
  const w = window as unknown as W;
  const HAND = '[data-card-zone="hand"], [data-zone="hand"]';
  const shown = (el: Element): boolean => {
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && el.checkVisibility({ visibilityProperty: true });
  };
  const all = (sel: string): Element[] => {
    try {
      return [...document.querySelectorAll(sel)].filter((el) => shown(el) && el.closest("[data-drag-ghost], [data-drag-back], [inert]") === null);
    } catch {
      return [];
    }
  };
  type G = NonNullable<ReturnType<ShellHooks["gesture"]>>;
  const first = (g: G | null): Exclude<G, { kind: "steps" }> | null => (g === null ? null : g.kind === "steps" ? first(g.steps[0] ?? null) : g);
  const alpha = (color: string): number => (color === "transparent" ? 0 : Number(/^rgba\(.*?([\d.]+)\)$/.exec(color)?.[1] ?? /\/ ([\d.]+)\)$/.exec(color)?.[1] ?? 1));

  const found = new Map<string, string>();
  /** What does the act: what is pressed or, for a card that goes to a place of its own, that place. */
  const thing = (key: string): { readonly el: Element; readonly behind: string | null; readonly drop: boolean } | "as ever" | null => {
    const own = all(`[data-action-key="${CSS.escape(key)}"]`).filter((el) => el.closest(HAND) === null);
    if (own.length > 0) return { el: own[0]!, behind: null, drop: false };
    const g = first(w.__yard.gesture(key));
    if (g?.kind === "drag") {
      const to = /data-drop="([^"]+)"/.exec(g.to)?.[1] ?? null;
      const from = all(g.from)[0];
      if (from !== undefined && from.closest(HAND) === null) return { el: from, behind: null, drop: false };
      if (to === null || to === "stage" || to === "hand" || /^e\d+$/.test(to)) return from === undefined ? null : "as ever";
      const place = all(g.to)[0];
      return place === undefined ? null : { el: place, behind: null, drop: true };
    }
    if (g?.kind === "click") {
      const at = all(g.at)[0];
      if (at !== undefined) return at.closest(HAND) !== null ? "as ever" : { el: at, behind: null, drop: false };
      const via = (g.via ?? []).flatMap((s) => all(s).map((el) => ({ el, s })))[0];
      if (via !== undefined) return via.el.closest(HAND) !== null ? "as ever" : { el: via.el, behind: via.el.getAttribute("data-control") ?? (via.el.textContent ?? "").trim().slice(0, 40), drop: false };
    }
    const press = found.get(key), at = press === undefined ? undefined : all(`[data-control="${CSS.escape(press)}"]`)[0];
    if (at !== undefined) return { el: at, behind: press!, drop: false };
    return all(`[data-action-key="${CSS.escape(key)}"]`).length > 0 ? "as ever" : null;
  };

  /** Whether `a` is painted over `b`: by the layers they stand in, and in one layer the later. */
  const over = (a: Element, b: Element): boolean => {
    const layers = (el: Element): Element[] => {
      const out: Element[] = [el];
      for (let e = el.parentElement; e !== null; e = e.parentElement) {
        const s = getComputedStyle(e);
        if ((s.zIndex !== "auto" && s.position !== "static") || s.opacity !== "1" || s.transform !== "none" || s.filter !== "none" || s.isolation === "isolate") out.unshift(e);
      }
      return out;
    };
    const high = (e: Element): number => {
      const s = getComputedStyle(e);
      return s.zIndex !== "auto" ? Number(s.zIndex) : s.position === "static" && s.transform === "none" ? -0.5 : 0;
    };
    const [p, q] = [layers(a), layers(b)];
    const i = p.findIndex((e, n) => e !== q[n]);
    const [x, y] = [p[i], q[i]];
    if (x === undefined || y === undefined) return x !== undefined;
    return high(x) !== high(y) ? high(x) > high(y) : (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
  };

  let hidden: { readonly style: CSSStyleDeclaration; readonly was: string } | null = null;
  w.__unseen = {
    presses: () => [...new Set(all("[data-control]:not([data-action-key], :disabled)").filter((el) => el.closest('[data-region="run-bar"]') === null).map((el) => el.getAttribute("data-control")!))],
    behind: (key, control) => void found.set(key, control),
    spot: (key) => {
      const t = thing(key);
      if (t === null) return { at: "none" };
      if (t === "as ever") return { at: "as ever" };
      const { el } = t, r = el.getBoundingClientRect(), area = r.width * r.height;
      const marks = new Set<string>();
      let picture = false;
      for (const e of [el, ...el.querySelectorAll("*")]) {
        if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
        const b = e.getBoundingClientRect(), s = getComputedStyle(e);
        if (/^(?:img|canvas|svg|video)$/i.test(e.tagName) || (s.backgroundImage !== "none" && s.backgroundImage.includes("url("))) picture = true;
        for (const x of [s, getComputedStyle(e, "::before"), getComputedStyle(e, "::after")]) {
          // A pseudo-element with nothing in it is not drawn.
          if (x !== s && (x.content === "none" || x.content === "normal")) continue;
          if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) continue;
          // One that is most of the thing marks it off; a speck in it does not.
          if (b.width * b.height < area * 0.4) continue;
          if (alpha(x.backgroundColor) > 0.25 || x.backgroundImage.includes("gradient")) marks.add("ground");
          if (["Top", "Right", "Bottom", "Left"].filter((side) => parseFloat(x.getPropertyValue(`border-${side.toLowerCase()}-width`)) >= 1 && x.getPropertyValue(`border-${side.toLowerCase()}-style`) !== "none" && alpha(x.getPropertyValue(`border-${side.toLowerCase()}-color`)) > 0.25).length >= 3) marks.add("frame");
          if (x.outlineStyle !== "none" && parseFloat(x.outlineWidth) >= 1 && alpha(x.outlineColor) > 0.25) marks.add("frame");
          if (x.boxShadow !== "none") marks.add("shadow");
        }
        if (e.getAnimations().some((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity)) marks.add("glows");
      }
      let solid = 1;
      for (let e: Element | null = el; e !== null; e = e.parentElement) solid *= Number(getComputedStyle(e).opacity);
      // A name on a sign under it, or a sum over it, is its own as much as words in it.
      const near = w.__touch.said().filter((s) => (s.what === "words" || (t.drop && s.what !== "place" && s.what !== "card")) && s.at.x > r.left - 16 && s.at.x < r.right + 16 && s.at.y > r.top - 40 && s.at.y < r.bottom + 40).map((s) => s.text);
      const figures = [...document.querySelectorAll("[data-figure-of]")].filter((f) => shown(f) && !f.contains(el) && !el.contains(f));
      const meets = [0.5, 0.3, 0.7, 0.12, 0.88].flatMap((fy) => [0.5, 0.3, 0.7, 0.12, 0.88].map((fx) => ({ x: r.left + r.width * fx, y: r.top + r.height * fy }))).find((p) => {
        const h = document.elementFromPoint(p.x, p.y);
        return h !== null && (h === el || el.contains(h));
      }) ?? null;
      return {
        at: "here",
        behind: t.behind,
        drop: t.drop,
        box: { x: r.x, y: r.y, w: r.width, h: r.height },
        meets,
        region: el.closest("[data-region]")?.getAttribute("data-region") ?? null,
        control: el.getAttribute("data-control"),
        called: el.getAttribute("aria-label"),
        card: el.matches("[data-card], [data-card-uid]") || el.querySelector("[data-card], [data-card-uid]") !== null,
        words: w.__touch.runs(el, true),
        near,
        marks: [...marks],
        picture,
        under: figures.length > 0 && figures.every((f) => over(f, el)),
        solid,
      };
    },
    hide: (key, away) => {
      const t = thing(key);
      if (away && t !== null && t !== "as ever") {
        const { style } = t.el as HTMLElement;
        hidden = { style, was: style.cssText };
        style.setProperty("transition", "none", "important");
        style.setProperty("opacity", "0", "important");
      } else if (!away && hidden !== null) (hidden.style.cssText = hidden.was), (hidden = null);
    },
  };
}
