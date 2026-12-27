/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// What lies wrong on a page as it stands: words over words, a thing over what one reads or presses, and what runs off the
// page. docs/yard/TESTS.md has it asked once, of every page, by `pnpm yard playable` (loops/laid.ts), in the place of tests
// that reckon one page after another with boxes (asked for by two leads, 2026-12-25).

/** One thing that lies wrong, in words; `at`: where, in the window's px. */
export type Laid = { readonly what: string; readonly at: readonly [left: number, top: number, right: number, bottom: number] };

/** Reads the page as it stands now. Self-contained: `page.evaluate(laidWrong)` sends its source into the page. */
export function laidWrong(): Laid[] {
  type Box = { readonly l: number; readonly t: number; readonly r: number; readonly b: number };
  /** So many px past an edge, or of one thing over another, no eye sees. */
  const SLACK = 2.5;
  /** A line less high than this is read by nobody. */
  const LEAST = 6;
  /** So much of a line's letters, over and under, may meet another line's: two whose tails touch lie well. */
  const TOUCH = 0.14;
  /** A line of words is looked at once in so many px; what is so many times as large as it is no sign that was put on it; and what is no thicker than this strikes it out. */
  const STEP = 18, MUCH = 6, STROKE = 4;
  /** A box that cuts what is in it and is so much of the window is the page's own edge, no window of a list. */
  const PAGE = 0.85;
  const W = innerWidth, H = innerHeight, all: Box = { l: -1e6, t: -1e6, r: 1e6, b: 1e6 };
  const boxOf = (q: DOMRect): Box => ({ l: q.left, t: q.top, r: q.right, b: q.bottom });
  const meet = (a: Box, b: Box): Box => ({ l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) });
  const wide = (a: Box): number => a.r - a.l, high = (a: Box): number => a.b - a.t;

  const styles = new Map<Element, CSSStyleDeclaration>();
  const css = (el: Element): CSSStyleDeclaration => styles.get(el) ?? (styles.set(el, getComputedStyle(el)), styles.get(el)!);
  /** What an element hangs in: one that stands by itself is cut by nothing round it but what it is placed by. */
  const around = (el: Element): Element | null => {
    const { position } = css(el);
    return position === "fixed" ? null : position === "absolute" && el instanceof HTMLElement ? el.offsetParent : el.parentElement;
  };
  type Cut = { readonly inner: Box; readonly page: Box; readonly scrolls: boolean };
  const cuts = new Map<Element, Cut>();
  /** What is seen of what stands in `el`: `inner` by the boxes on the page that cut it, `page` by those as large as the page. */
  const cutBy = (el: Element | null): Cut => {
    if (el === null || el === document.documentElement || el === document.body) return { inner: all, page: { l: 0, t: 0, r: W, b: H }, scrolls: false };
    const had = cuts.get(el);
    if (had !== undefined) return had;
    const up = cutBy(around(el)), s = css(el);
    let is = up;
    if (s.overflowX !== "visible" || s.overflowY !== "visible" || s.clipPath !== "none") {
      const own = boxOf(el.getBoundingClientRect()), scrolls = /auto|scroll/.test(s.overflowX + s.overflowY) && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1);
      is = !scrolls && wide(own) * high(own) >= PAGE * W * H ? { ...up, page: meet(up.page, own) } : { inner: meet(up.inner, own), page: up.page, scrolls: up.scrolls || scrolls };
    }
    cuts.set(el, is);
    return is;
  };
  const faint = new Map<Element, number>();
  const opacity = (el: Element | null): number => {
    if (el === null) return 1;
    const had = faint.get(el) ?? Number(css(el).opacity) * opacity(el.parentElement);
    faint.set(el, had);
    return had;
  };
  /** In sight, and no page under a panel, nothing on its way through the air, nothing set for the next page. */
  const shown = (el: Element): boolean => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && opacity(el) > 0.35 && el.closest("script, style, noscript, [inert], [data-fx], [data-faces-ahead], [data-drag-ghost]") === null;
  const short = (x: string): string => ((s) => (s.length > 40 ? `${s.slice(0, 39)}…` : s))(x.trim().replace(/\s+/g, " "));
  const nameOf = (el: Element): string => {
    const c = el.closest("[data-control], button, a[href]") ?? el, says = short(c.getAttribute("aria-label") ?? (c instanceof HTMLElement ? c.innerText : c.textContent) ?? "");
    if (says !== "") return `"${says}"`;
    const by = el.closest("[data-control], [data-region]"), at = by?.getAttribute("data-control") ?? by?.getAttribute("data-region");
    return at == null ? `a ${el.localName}` : `the ${el.localName} of ${at}`;
  };

  const alpha = (colour: string): number => (colour === "transparent" ? 0 : ((a) => (a === undefined ? 1 : Number(a)))(/^rgba\(.*,\s*([\d.]+)\)$/.exec(colour)?.[1] ?? /\/\s*([\d.]+)\)$/.exec(colour)?.[1]));
  /** Words without ink are for whoever hears the page. */
  const inked = (el: Element): boolean => {
    const s = css(el);
    return el instanceof SVGElement ? s.fill !== "none" || s.stroke !== "none" : alpha(s.color) > 0.15 || s.backgroundClip === "text" || s.textShadow !== "none" || parseFloat(s.webkitTextStrokeWidth) > 0;
  };

  const pen = document.createElement("canvas").getContext("2d")!;
  /** Where the letters of `el`'s words themselves begin and end in a line's box, as shares of its height: a face's box stands well over and under them. */
  const ink = (el: Element, words: string): readonly [number, number] => {
    const s = css(el);
    pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = pen.measureText(s.textTransform === "uppercase" ? words.toUpperCase() : words), up = m.fontBoundingBoxAscent, all = up + m.fontBoundingBoxDescent;
    return all > 0 ? [Math.max(0, (up - m.actualBoundingBoxAscent) / all), Math.min(1, (up + m.actualBoundingBoxDescent) / all)] : [0, 1];
  };

  // ---- Every line of words, in its own place.
  type Line = { readonly el: Element; readonly node: Node; readonly says: string; readonly box: Box; readonly cut: Cut };
  const lines: Line[] = [];
  const texts = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  for (let n = texts.nextNode(); n !== null; n = texts.nextNode()) {
    const el = n.parentElement;
    if (el === null || !/[\p{L}\d]/u.test((n as Text).data) || !shown(el) || !inked(el)) continue;
    const range = document.createRange(), cut = cutBy(el);
    range.selectNodeContents(n);
    const [head, foot] = ink(el, (n as Text).data);
    for (const q of range.getClientRects()) {
      const box = meet({ l: q.left, r: q.right, t: q.top + head * q.height, b: q.top + foot * q.height }, cut.inner);
      // Words kept for a screen reader stand in a box of a few px; a line a list has cut to less than half is on its way in or out.
      if (q.width >= SLACK && q.height >= LEAST && wide(box) >= SLACK && high(box) >= ((foot - head) * q.height) / 2) lines.push({ el, node: n, says: short((n as Text).data), box, cut });
    }
  }
  const out: Laid[] = [];
  const say = (what: string, { l, t, r, b }: Box): void => {
    if (!out.some((o) => o.what === what)) out.push({ what, at: [l, t, r, b].map(Math.round) as unknown as Laid["at"] });
  };

  // ---- What runs off the page.
  const CONTROL = 'button, [data-control], a[href], [role="button"], input, select, textarea';
  /** `least`: the share of it that is off where it is a fault: a bookmark hangs out over a book's edge, and its words do not. */
  const off = (what: string, box: Box, { page, scrolls }: Cut, least = 0): boolean => {
    if (scrolls) return false;
    const past = [["left", page.l - box.l], ["top", page.t - box.t], ["right", box.r - page.r], ["foot", box.b - page.b]] as const, [side, by] = past.reduce((a, b) => (b[1] > a[1] ? b : a));
    const of = side === "left" || side === "right" ? wide(box) : high(box), is = by > Math.max(SLACK, least * of);
    if (is) say(`${what} runs off the page at the ${side}, by ${Math.round(by)} px of its ${Math.round(of)}`, box);
    return is;
  };
  const controls = [...document.querySelectorAll(CONTROL)].flatMap((el) => {
    const q = boxOf(el.getBoundingClientRect()), cut = cutBy(around(el)), box = meet(q, cut.inner);
    return wide(box) < SLACK || high(box) < SLACK || !shown(el) ? [] : [{ el, box, cut }];
  });
  const gone = new Set(controls.filter(({ el, box, cut }) => off(nameOf(el), box, cut, 0.25)).map((c) => c.el));
  // What is lettered in a drawing goes with it: a card that looks up over the page's foot.
  for (const { el, says, box, cut } of lines) if (![...gone].some((c) => c.contains(el)) && el.closest('svg[aria-hidden="true"]') === null) off(`"${says}"`, box, cut);

  // ---- What lies over what. Each thing answers at a point of it while this is read, those too that let a press through.
  const hears = document.createElement("style");
  hears.textContent = "*, *::before, *::after { pointer-events: auto !important; }";
  const pressed = controls.filter(({ el }) => !gone.has(el) && css(el).pointerEvents !== "none" && !el.matches(":disabled")).map((c) => {
    const { l, t } = c.box, at = [[0.5, 0.5], [0.15, 0.2], [0.85, 0.2], [0.15, 0.8], [0.85, 0.8]].map(([x, y]) => [l + x! * wide(c.box), t + y! * high(c.box)] as const);
    return { ...c, hits: at.map(([x, y]) => document.elementsFromPoint(x, y)) };
  });
  const pens = new Map<string, OffscreenCanvasRenderingContext2D | null>();
  /** Whether what is under it is hidden by `el` at this point: by its ground, its shape, or a picture that is painted there. */
  const hides = (el: Element, x: number, y: number): boolean => {
    if (opacity(el) < 0.85 || css(el).visibility !== "visible" || css(el).mixBlendMode !== "normal") return false;
    const s = css(el);
    if (el instanceof HTMLImageElement) {
      const q = el.getBoundingClientRect(), fits = s.objectFit === "contain" || s.objectFit === "cover";
      if (!el.complete || el.naturalWidth === 0) return false;
      let pen = pens.get(el.currentSrc);
      if (pen === undefined) {
        pen = new OffscreenCanvas(64, 64).getContext("2d", { willReadFrequently: true });
        pen?.drawImage(el, 0, 0, 64, 64);
        pens.set(el.currentSrc, pen);
      }
      const k = s.objectFit === "contain" ? Math.min(q.width / el.naturalWidth, q.height / el.naturalHeight) : Math.max(q.width / el.naturalWidth, q.height / el.naturalHeight);
      const [w, h] = fits ? [el.naturalWidth * k, el.naturalHeight * k] : [q.width, q.height], u = (x - q.left - (q.width - w) / 2) / w, v = (y - q.top - (q.height - h) / 2) / h;
      if (u < 0 || v < 0 || u >= 1 || v >= 1 || pen === null) return false;
      try {
        return pen.getImageData(Math.floor(u * 64), Math.floor(v * 64), 1, 1).data[3]! > 216;
      } catch {
        return false;
      }
    }
    if (el instanceof SVGGeometryElement) return s.fill !== "none" && !s.fill.startsWith("url") && alpha(s.fill) * Number(s.fillOpacity) > 0.85;
    // A thing so thin is the stroke through what will not come.
    return el instanceof HTMLElement && Math.min(el.offsetWidth, el.offsetHeight) > STROKE && alpha(s.backgroundColor) > 0.85;
  };
  /** A thin dark over half the window, or one with no word on it over a part: what is under it waits. */
  const veils = (e: Element): boolean => {
    const s = css(e), q = e.getBoundingClientRect(), a = alpha(s.backgroundColor) * opacity(e), of = (q.width * q.height) / (W * H);
    return ((a > 0.15 && a < 0.98) || s.backdropFilter !== "none") && (of > 0.4 || (of > 0.1 && (e.textContent ?? "").trim() === ""));
  };
  /** What is drawn on a thing is part of it, and hands a press on. */
  const within = (a: Element, b: Element): boolean => {
    const p = boxOf(a.getBoundingClientRect()), q = boxOf(b.getBoundingClientRect()), both = meet(p, q);
    return wide(both) > 0 && high(both) > 0 && wide(both) * high(both) >= 0.85 * wide(p) * high(p);
  };
  const CARD = '[data-card], :is([data-region="hand"], [data-zone="hand"]) *', PANEL = '[role="dialog"], dialog, [data-region*="drawer"]';
  /**
   * `b` lies over `a` on purpose: as one card of a hand lies over the next, as a panel that was opened does over the page,
   * as the arrow does at the end of a list that goes on, or it is the same thing once more.
   */
  const meant = (a: Element, b: Element): boolean => {
    if (a.closest(CARD) !== null && b.closest(CARD) !== null) return true;
    const panel = b.closest(PANEL);
    if ((panel !== null && !panel.contains(a)) || b.closest("[data-veil], [data-scroll-more], [data-row-more]") !== null) return true;
    const [p, q] = [a, b].map((e) => e.closest(CONTROL));
    return p != null && q != null && p !== q && nameOf(p) === nameOf(q);
  };
  /** Two of a row of like things: an edge of one may be tucked under the next, as a book's tabs are. */
  const alike = (a: Element, b: Element): boolean => {
    const [p, q] = [a, b].map((e) => e.closest(CONTROL)), [m, n] = [p, q].map((e) => e?.getBoundingClientRect());
    return p != null && q != null && p !== q && p.parentElement === q.parentElement && Math.abs(m!.width - n!.width) < 1 && Math.abs(m!.height - n!.height) < 1;
  };
  document.head.append(hears);
  try {
    /** What lies over `el` at this point, from the top, but its own. One that lies askew may not reach the point at all. */
    const above = (el: Element, x: number, y: number): readonly Element[] => {
      const stack = document.elementsFromPoint(x, y);
      return stack.slice(0, Math.max(0, stack.findIndex((e) => e === el || el.contains(e)))).filter((e) => !e.contains(el));
    };
    /** What hides `el` at this point, or null. What a veil lies over is not the page that is read now. */
    const over = (el: Element, x: number, y: number): Element | null => ((on) => (on.some(veils) ? null : (on.find((e) => hides(e, x, y)) ?? null)))(above(el, x, y));
    // Words over words, both in sight there.
    const band = (b: Box): Box => ({ l: b.l + 1, t: b.t + TOUCH * high(b), r: b.r - 1, b: b.b - TOUCH * high(b) });
    for (const [i, a] of lines.entries())
      for (const b of lines.slice(i + 1)) {
        if (a.node === b.node || a.says === b.says) continue;
        const both = meet(band(a.box), band(b.box)), [x, y] = [(both.l + both.r) / 2, (both.t + both.b) / 2];
        if (wide(both) < SLACK || high(both) < Math.min(SLACK, 0.2 * Math.min(high(a.box), high(b.box))) || meant(a.el, b.el) || meant(b.el, a.el)) continue;
        if (![a.el, b.el].some((el) => above(el, x, y).some((e) => veils(e) || hides(e, x, y)))) say(`"${a.says}" and "${b.says}" lie over each other`, both);
      }
    // A thing over words, looked for along the line from its first letter to its last.
    for (const a of lines) {
      const steps = Math.min(16, Math.max(2, Math.round(wide(a.box) / STEP))), by = Array.from({ length: steps + 1 }, (_, i) => over(a.el, a.box.l + 1.5 + (i / steps) * (wide(a.box) - 3), (a.box.t + a.box.b) / 2)), hidden = by.every((e) => e !== null), on = by.find((e) => e !== null && !meant(a.el, e) && (hidden || !alike(a.el, e)));
      // Words that are wholly hidden by something far larger are put away under it: the sentence over its own short sign. So are
      // those that are under the same words.
      if (on == null || (hidden && (nameOf(on) === `"${a.says}"` || ((q) => q.width * q.height)(on.getBoundingClientRect()) > MUCH * wide(a.box) * high(a.box)))) continue;
      say(`"${a.says}" lies ${hidden ? "" : "partly "}under ${nameOf(on)}`, a.box);
    }
  } finally {
    hears.remove();
  }
  // A thing that takes the press meant for another, at its middle or over the most of it: read as the page answers by itself.
  // An edge of it may be tucked under another thing.
  for (const { el, box, hits } of pressed) {
    const by = hits.map((stack, i) => {
      const above = stack.slice(0, Math.max(0, stack.findIndex((e) => e === el || el.contains(e))));
      // The press goes to the first of them, and what lies under that one does not matter.
      const top = above.some(veils) ? undefined : above.find((e) => !e.contains(el) && !within(e, el));
      return top === undefined || meant(el, top) || (i > 0 && alike(el, top)) ? null : top;
    });
    const on = by[0] ?? (by.filter((e) => e !== null).length > 2 ? by.find((e) => e !== null) : null);
    if (on != null) say(`a press on ${nameOf(el)} goes ${by.every((e) => e !== null) ? "" : "in part "}to ${nameOf(on)}, which lies over it`, box);
  }
  return out;
}

/**
 * Whether the switch for all sound stands on the page and can be pressed there: the speaker, or the sound's own line where the
 * settings are open. The owner, 2026-12-27: "if you're adding sound, it needs to have a mute button". Self-contained, for `page.evaluate`.
 */
export function speakerHere(): boolean {
  return [...document.querySelectorAll<HTMLElement>('[data-control="sound"], [data-setting^="sound"]')].some((el) => {
    const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.width > 0 && r.left >= -1 && r.top >= -r.height / 8 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && hit !== null && (el === hit || el.contains(hit) || hit.closest('[data-control="sound"], [data-setting^="sound"]') !== null);
  });
}
