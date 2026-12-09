/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// What lies over the cards in reach (the HD check, 2026-12-09: a dark veil over the hand, laid with no pointer events,
// passed every check, because the walkers find what stands over a card with `elementFromPoint`, which a layer that
// takes no pointer never answers; two of three model readers passed it too). Read for both fact versions by the facts
// step (loops/facts.ts), on a page with a pending choice: the layers painted over each card in reach are lifted
// (hidden, never moved), the page is photographed again, and the card's picture with them is held to its picture
// without them. The check is `screen.hand-veiled`.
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
   * How much of the card shows through what lies over it: the spread of its brightness in the photograph as drawn,
   * over the spread with every layer over it lifted (1: nothing over it; 0: a flat cover). Null when the card itself
   * is flat (no spread to keep), or when no second photograph was taken.
   */
  readonly shown: number | null;
};

export type CoverFacts = { readonly cards: readonly CoverCard[] };

/**
 * Lifts every layer painted over the cards in reach: with every element made to take pointers for a moment,
 * `elementsFromPoint` names what is painted at five points of each card, in paint order; a layer is anything above the
 * card that is not inside it, does not hold it, and is not another card in reach. Lifted layers are hidden with `visibility`, which moves nothing.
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
          // Another card in reach laid over this one is the hand's own fan, not a layer.
          if (cards.some((c) => c === hit || c.contains(hit))) continue;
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
  return out;
}

/** Puts back every layer `liftOver` lifted, as it was. */
export function putBack(): number {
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

/** The spread (standard deviation) of brightness inside a box, inset a little from its edge. */
function spread(p: Pixels, b: Lifted["box"]): number {
  const inset = 0.08;
  const x0 = Math.max(0, Math.floor(b.x + b.w * inset));
  const y0 = Math.max(0, Math.floor(b.y + b.h * inset));
  const x1 = Math.min(p.width, Math.ceil(b.x + b.w * (1 - inset)));
  const y1 = Math.min(p.height, Math.ceil(b.y + b.h * (1 - inset)));
  let n = 0;
  let s = 0;
  let s2 = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * p.width + x) * 4;
      const v = 0.2126 * p.rgba[i]! + 0.7152 * p.rgba[i + 1]! + 0.0722 * p.rgba[i + 2]!;
      n++;
      s += v;
      s2 += v * v;
    }
  if (n === 0) return 0;
  const m = s / n;
  return Math.sqrt(Math.max(0, s2 / n - m * m));
}

/** The least spread of brightness a card must have, lifted, to be read at all: a flat card has nothing to show. */
const FLAT = 2;

/** Each card's `shown`: its spread as drawn over its spread with the layers over it lifted, at most 1. */
export function shownOf(drawn: Pixels, bare: Pixels, cards: readonly Lifted[]): readonly CoverCard[] {
  return cards.map((c) => {
    const without = spread(bare, c.box);
    const shown = without < FLAT ? null : Math.min(1, Math.round((spread(drawn, c.box) / without) * 1000) / 1000);
    return { ...c, shown };
  });
}
