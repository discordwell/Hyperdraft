/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// What lies over the cards in reach (the HD check, 2026-12-09: a dark veil over the hand, laid with no pointer events,
// passed every check, because the walkers find what stands over a card with `elementFromPoint`, which a layer that
// takes no pointer never answers; two of three model readers passed it too). Read for both fact versions by the facts
// step (loops/facts.ts), on a page with a pending choice: the layers painted over each card in reach are lifted
// (hidden, never moved), with what the card and the elements around it paint over it themselves (their pseudo-elements
// and filters), the page is photographed again, and the card's picture with them is held to its picture without them,
// part by part. The check is `screen.hand-veiled`.
//
// `liftOver` and `putBack` run in the page and are self-contained (no import, no module-level name), as
// `page.evaluate` sends their source. `shownOf` is a pure function of two decoded photographs.

/** A card in reach, as `liftOver` reads it, before the second photograph. */
export type Lifted = {
  readonly uid: number;
  readonly name: string;
  readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  /** The product of the opacity of the card and every element around it. */
  readonly alpha: number;
  /** Each layer painted over one of its five points that is neither part of it nor around it, each once. */
  readonly layers: readonly { readonly tag: string; readonly region: string | null; readonly label: string; readonly veil: boolean }[];
};

/** What lies over one card in reach, as a fact file keeps it (`cover.cards`). */
export type CoverCard = Lifted & {
  /**
   * How much of the card shows through what lies over it, read in cells (cardShown): in each, how far its brightness
   * as drawn follows its brightness with everything over it lifted (1: nothing over it; 1 - a under a black veil of
   * a; 0: a cover of its own, flat or patterned). Null when the card itself is flat (nothing to show), or when no second
   * photograph was taken.
   */
  readonly shown: number | null;
};

export type CoverFacts = { readonly cards: readonly CoverCard[] };

/**
 * Lifts every layer painted over the cards in reach: with every element made to take pointers for a moment,
 * `elementsFromPoint` names what is painted at five points of each card, in paint order; a layer is anything above the
 * card that is not inside it, does not hold it, and neither is nor holds another card in reach. Lifted layers are hidden
 * with `visibility`, which moves nothing.
 * The cards in reach: a shell page's in the zones its facts name; the first game's client's hand.
 */
export function liftOver(): readonly Lifted[] {
  const hooks = (window as unknown as { __yard?: { version?: number; facts?(): { reach?: readonly string[] } } }).__yard;
  const reach = hooks?.version === 2 ? (hooks.facts?.().reach ?? []) : null;
  const cards =
    reach === null
      ? [...document.querySelectorAll<HTMLElement>("[data-hand-uid]")]
      : [...document.querySelectorAll<HTMLElement>("[data-card-uid]")].filter((el) => reach.includes(el.getAttribute("data-card-zone") ?? "") && !el.hasAttribute("data-drag-ghost") && el.closest("[data-drag-ghost]") === null);
  const probe = document.createElement("style");
  probe.textContent = "* { pointer-events: auto !important; }";
  document.head.appendChild(probe);
  const lifted = new Set<HTMLElement>();
  const out: Lifted[] = [];
  try {
    for (const el of cards) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      let alpha = 1;
      for (let e: Element | null = el; e !== null; e = e.parentElement) alpha *= Number.parseFloat(getComputedStyle(e).opacity) || 0;
      const layers = new Map<Element, Lifted["layers"][number]>();
      for (const [fx, fy] of [[0.5, 0.5], [0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]] as const) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        for (const hit of document.elementsFromPoint(x, y)) {
          if (hit === el || el.contains(hit)) break;
          if (hit.contains(el) || hit === document.documentElement || hit === document.body) continue;
          // Another card in reach laid over this one is the hand's own fan, not a layer; so is an element that holds
          // another card in reach, that card's wrapper (ask T7-cover-wrapper: a game's wrapper carrying the card's
          // tooltip reached over the card before it, was lifted, and took its own card out of the second photograph).
          if (cards.some((c) => c === hit || c.contains(hit) || hit.contains(c))) continue;
          const own = [...hit.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? "").join(" ").trim();
          layers.set(hit, { tag: hit.tagName.toLowerCase(), region: hit.closest("[data-region]")?.getAttribute("data-region") ?? null, label: (own || hit.getAttribute("aria-label") || "").slice(0, 30), veil: hit.closest("[data-veil], [data-hand-veil]") !== null });
        }
      }
      for (const l of layers.keys()) if (l instanceof HTMLElement || l instanceof SVGElement) lifted.add(l as HTMLElement);
      const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
      const uid = Number(el.getAttribute("data-card-uid") ?? el.getAttribute("data-hand-uid"));
      out.push({ uid, name, box: { x: r.left, y: r.top, w: r.width, h: r.height }, alpha: Math.round(alpha * 1000) / 1000, layers: [...layers.values()] });
    }
  } finally {
    probe.remove();
  }
  for (const l of lifted) {
    l.setAttribute("data-yard-lifted", l.style.getPropertyValue("visibility") + "|" + l.style.getPropertyPriority("visibility"));
    l.style.setProperty("visibility", "hidden", "important");
  }
  // What the card and every element around it paint over it themselves: a pseudo-element (the hand's own \`::after\`
  // veil, which \`elementsFromPoint\` answers as the element that holds the card) and a filter (a hand drawn at a tenth of
  // its brightness has nothing over it). The HE check, 2026-12-09: both passed at 0.1 of the card shown.
  for (const el of cards)
    for (let e: Element | null = el; e !== null; e = e.parentElement) e.setAttribute("data-yard-lifted-host", "");
  const style = document.createElement("style");
  style.setAttribute("data-yard-lifted-style", "");
  style.textContent = "[data-yard-lifted-host]::before, [data-yard-lifted-host]::after { visibility: hidden !important; } [data-yard-lifted-host] { filter: none !important; backdrop-filter: none !important; mix-blend-mode: normal !important; }";
  document.head.appendChild(style);
  return out;
}

/** Puts back every layer `liftOver` lifted, as it was. */
export function putBack(): number {
  for (const e of document.querySelectorAll("[data-yard-lifted-host]")) e.removeAttribute("data-yard-lifted-host");
  for (const e of document.querySelectorAll("style[data-yard-lifted-style]")) e.remove();
  const all = [...document.querySelectorAll<HTMLElement>("[data-yard-lifted]")];
  for (const l of all) {
    const [value, priority] = (l.getAttribute("data-yard-lifted") ?? "|").split("|");
    if (value === "" || value === undefined) l.style.removeProperty("visibility");
    else l.style.setProperty("visibility", value, priority ?? "");
    l.removeAttribute("data-yard-lifted");
  }
  return all.length;
}

/** A decoded photograph: its size and its pixels, four bytes each. */
export type Pixels = { readonly width: number; readonly height: number; readonly rgba: Uint8Array };

/** The brightness of a pixel. */
const lum = (p: Pixels, x: number, y: number): number => {
  const i = (y * p.width + x) * 4;
  return 0.2126 * p.rgba[i]! + 0.7152 * p.rgba[i + 1]! + 0.0722 * p.rgba[i + 2]!;
};

/** The cells a card's box is read in, inset a little from its edge: columns by rows. */
const CELLS = { cols: 2, rows: 4 } as const;

/** The least spread of brightness a cell must have, lifted, to be read: a flat cell has nothing to show. */
const FLAT = 2;

/**
 * How much of one cell shows as drawn: the slope of its brightness as drawn against its brightness lifted (the
 * covariance over the lifted variance), from 0 to 1. A veil of black at a leaves 1 - a; a cover of its own, flat or
 * patterned, leaves about 0, since what it draws does not follow the card. Null for a flat cell.
 */
function cellShown(drawn: Pixels, bare: Pixels, x0: number, y0: number, x1: number, y1: number): number | null {
  let n = 0;
  let sb = 0;
  let sd = 0;
  let sbb = 0;
  let sbd = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const b = lum(bare, x, y);
      const d = lum(drawn, x, y);
      n++;
      sb += b;
      sd += d;
      sbb += b * b;
      sbd += b * d;
    }
  if (n === 0) return null;
  const vb = sbb / n - (sb / n) ** 2;
  if (Math.sqrt(Math.max(0, vb)) < FLAT) return null;
  const cov = sbd / n - (sb / n) * (sd / n);
  return Math.max(0, Math.min(1, cov / vb));
}

/**
 * How much of a card shows as drawn: each cell of its box read on its own (cellShown), and the second least of them
 * when four or more cells have something to show (one cell under a badge or a corner of a tooltip is not the card
 * hidden), else the least. A bar over the lower half of a card hides its words and leaves its upper half whole: read
 * whole, the box kept 0.73 to 0.86 of its spread (the HE check, 2026-12-09); read by cells, its lower cells show nothing.
 */
function cardShown(drawn: Pixels, bare: Pixels, b: Lifted["box"]): number | null {
  const inset = 0.08;
  const x0 = Math.max(0, Math.floor(b.x + b.w * inset));
  const y0 = Math.max(0, Math.floor(b.y + b.h * inset));
  const x1 = Math.min(bare.width, drawn.width, Math.ceil(b.x + b.w * (1 - inset)));
  const y1 = Math.min(bare.height, drawn.height, Math.ceil(b.y + b.h * (1 - inset)));
  if (x1 <= x0 || y1 <= y0) return null;
  const read: number[] = [];
  for (let r = 0; r < CELLS.rows; r++)
    for (let c = 0; c < CELLS.cols; c++) {
      const cx0 = x0 + Math.floor(((x1 - x0) * c) / CELLS.cols);
      const cx1 = x0 + Math.floor(((x1 - x0) * (c + 1)) / CELLS.cols);
      const cy0 = y0 + Math.floor(((y1 - y0) * r) / CELLS.rows);
      const cy1 = y0 + Math.floor(((y1 - y0) * (r + 1)) / CELLS.rows);
      const v = cellShown(drawn, bare, cx0, cy0, cx1, cy1);
      if (v !== null) read.push(v);
    }
  if (read.length === 0) return null;
  read.sort((a, z) => a - z);
  return read.length >= 4 ? read[1]! : read[0]!;
}

/** Each card's `shown` (cardShown), to three places. */
export function shownOf(drawn: Pixels, bare: Pixels, cards: readonly Lifted[]): readonly CoverCard[] {
  return cards.map((c) => {
    const v = cardShown(drawn, bare, c.box);
    return { ...c, shown: v === null ? null : Math.round(v * 1000) / 1000 };
  });
}

/** A faint text run of the page's facts, to be read for a layer over it: its place in the facts' list, words and box. */
export type FaintRun = { readonly i: number; readonly text: string; readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } };

/**
 * Which of the faint runs are drawn under a layer that is not theirs (the first game's "IN PLAY" under a speech bubble
 * that takes no pointer: its contrast read 1, the bubble's against the bubble's). With every element made to take
 * pointers for a moment, `elementsFromPoint` names what lies at the middle of each run's box, topmost first; the
 * run's own element is the first that holds its words, and anything above it that it does not hold and that paints
 * there is a layer over the words. Such a run's contrast is the layer's, not the words', so the contrast check leaves it
 * out and names it. Runs in page, self-contained.
 *
 * A layer paints when it has a fill, a picture, words of its own, a drawn shape, replaced content or a painted
 * `::before` or `::after`; one above the run's element that holds it can only paint over it by those two. A layer that
 * paints nothing is not over the words (the HF check, 2026-12-09: the shell keeps clear layers over the whole page for
 * flying cards and for effects, so every faint run of a shell game's own pages was named under them and none was
 * measured: dark words on the run bar at 1.55:1 passed).
 */
export function wordsUnder(runs: readonly FaintRun[]): readonly { readonly i: number; readonly by: string }[] {
  const probe = document.createElement("style");
  probe.textContent = "* { pointer-events: auto !important; }";
  document.head.appendChild(probe);
  const out: { i: number; by: string }[] = [];
  /** A colour's alpha, from the forms `getComputedStyle` writes: rgb(), rgba(), or a function with "/ alpha". */
  const alphaOf = (c: string): number => {
    if (c === "transparent") return 0;
    const slash = /\/\s*([\d.]+)(%?)\s*\)\s*$/.exec(c);
    if (slash !== null) return Number(slash[1]) / (slash[2] === "%" ? 100 : 1);
    const parts = /^rgba?\(([^)]*)\)$/.exec(c)?.[1]?.split(",");
    return parts !== undefined && parts.length === 4 ? Number(parts[3]) : 1;
  };
  const fills = (s: CSSStyleDeclaration): boolean => alphaOf(s.backgroundColor) > 0.02 || s.backgroundImage !== "none" || (s.backdropFilter !== "" && s.backdropFilter !== "none");
  const REPLACED = new Set(["IMG", "CANVAS", "VIDEO", "IFRAME", "OBJECT", "EMBED"]);
  /** Whether `el` paints where it lies: its own paint when `self`, and its painted pseudo-elements either way. */
  const paints = (el: Element, self: boolean): boolean => {
    for (const p of ["::before", "::after"]) {
      const s = getComputedStyle(el, p);
      if (s.content !== "none" && s.content !== "normal" && fills(s)) return true;
    }
    if (!self) return false;
    if (REPLACED.has(el.tagName)) return true;
    if (el instanceof SVGElement && !(el instanceof SVGSVGElement) && !(el instanceof SVGGElement)) {
      const s = getComputedStyle(el);
      return s.fill !== "none" || s.stroke !== "none";
    }
    return fills(getComputedStyle(el)) || [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "");
  };
  try {
    for (const r of runs) {
      const x = r.box.x + r.box.w / 2;
      const y = r.box.y + r.box.h / 2;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      const stack = document.elementsFromPoint(x, y);
      const words = r.text.trim();
      const own = stack.findIndex((el) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "" && words.includes((n.textContent ?? "").trim())));
      if (own <= 0) continue;
      const mine = stack[own]!;
      const over = stack.slice(0, own).find((el) => !mine.contains(el) && paints(el, !el.contains(mine)));
      if (over === undefined) continue;
      out.push({ i: r.i, by: `<${over.tagName.toLowerCase()}${over.closest("[data-region]") === null ? "" : ` in ${over.closest("[data-region]")!.getAttribute("data-region")}`}>` });
    }
  } finally {
    probe.remove();
  }
  return out;
}
