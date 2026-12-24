// What on the page has an entry in the wiki, read off the page as it stands: the wiki's first page is the one the player
// was on, darkened, with all of it still lit and named (wiki/frame/Table.tsx).
//
// The owner's Mac, 2026-12-24: "one presses the book, the fight steps back, the light goes down, and everything that has an
// entry stays lit with its name; one points at a thing and its answer stands beside it"; and the same day: "whatever says a
// name on the page can be looked up from there, the map included."
//
// It is read before the page steps back and goes inert: what lies under something else is found by asking what is hit
// there. Where it stands is asked again as long as it is drawn (`standsAt`), for a card held up sinks back once the
// pointer is gone from it, and a window changes its size.
//
// It takes nothing of the shell's: each client says itself where a thing leads and what is a card (`LitOn`; the shell's
// is lit.ts, Harrow's packages/client/src/shared/wiki/Frame.tsx).

import { ATTR } from "../page.ts";
import type { LitThing, Part, Stands } from "./lit-thing.ts";

/** What a client's page says of a thing on it. */
export type LitOn = {
  /** Where the thing leads that explains itself by this title, or null. */
  readonly page: (el: HTMLElement, title: string) => string | null;
  /** The card a thing is or holds, and the element that is drawn of it, or null. */
  readonly card: (el: Element) => { readonly face: NonNullable<LitThing["face"]> & { readonly title: string }; readonly el: Element } | null;
};

const ANCHOR = "[data-tip], [data-card-uid], [data-thing], [data-term]";
/** What is no thing of the page: what stands over all of it, what is on its way, and what an explanation says. */
const NOT = '[inert], [data-region="corner"], [data-region="wiki"], [data-region="guide"], [data-tip-open], [data-fx], [data-drag-ghost], [data-drag-back]';

type Raw = { readonly el: Element; readonly to: string; readonly r: DOMRect; readonly title: string; readonly says: string; readonly card: ReturnType<LitOn["card"]>; readonly drawn: readonly Element[] };

/** Whether some of it can be seen: one of five points of it is hit, on it, in it, or on the button it stands in. */
function seen(el: Element, r: DOMRect, doc: Document): boolean {
  for (const [x, y] of [[0.5, 0.5], [0.25, 0.3], [0.75, 0.3], [0.25, 0.75], [0.75, 0.75]] as const) {
    const hit = doc.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
    if (hit !== null && (hit === el || el.contains(hit) || (hit.contains(el) && hit.matches(`${ANCHOR}, button`)))) return true;
  }
  return false;
}

type Edges = Pick<DOMRect, "left" | "right" | "top" | "bottom" | "width">;
/** Of two boxes of one page: whether they are one thing in two parts, a figure and the plate at its feet. `near`: how far apart they may stand, in screen px. */
export function together(a: Edges, b: Edges, near: number): boolean {
  const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const apart = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
  return wide >= Math.min(a.width, b.width) / 2 && apart < near;
}

const mid = (r: Pick<DOMRect, "left" | "width">): number => r.left + r.width / 2;
const area = (r: Pick<DOMRect, "width" | "height">): number => r.width * r.height;

/** A card is at the least so high for its width of 1, though the page's foot may cut a hand's cards; what lies flatter is a card as it lies once played. */
const FACE = 0.75;
/** The least a foe's figure measures, in the page's px; under it, it is its sign or its name. */
const FIGURE = { w: 90, h: 70 } as const;
/** Up to this height a thing is a sign: it stands crisp and says no name, for it is small and its neighbours are near. */
const SIGN_H = 60;
/** How far a plate may stand under its figure, in the page's px. */
const NEAR = 24;

/** What in it is there and not to be seen: a label that comes only under the pointer. */
const faded = (el: Element): readonly Element[] => [...el.querySelectorAll("*")].filter((e) => getComputedStyle(e).opacity === "0");

/** The words that can be read on it, as they are laid out: a cost and a name beside it are two words. */
export function wornBy(el: HTMLElement): string {
  const said = (e: Element): string => (e as HTMLElement).innerText ?? e.textContent ?? "";
  return faded(el)
    .reduce((all, e) => (said(e).trim() === "" ? all : all.replace(said(e).trim(), " ")), said(el))
    .trim()
    .slice(0, 200);
}

/** Where words and numbers can be read on it, in shares of `box`. */
function readsOn(els: readonly Element[], box: Pick<DOMRect, "left" | "top" | "width" | "height">): readonly Part[] {
  return els.flatMap((el) => {
    const gone = faded(el), doc = el.ownerDocument, all = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = doc.createRange(), at: Part[] = [];
    for (let t = all.nextNode(); t !== null; t = all.nextNode()) {
      if (t.textContent!.trim() === "" || gone.some((e) => e.contains(t))) continue;
      range.selectNodeContents(t);
      for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) at.push({ x: (r.left - box.left) / box.width, y: (r.top - box.top) / box.height, w: r.width / box.width, h: r.height / box.height });
    }
    return at;
  });
}

/** Everything on the page that leads somewhere, large things first and what stands on them after. `root`: the page's box (`[data-region="app"]`). */
export function litOn(root: HTMLElement, on: LitOn): readonly LitThing[] {
  const doc = root.ownerDocument;
  if (typeof doc.elementFromPoint !== "function") return [];
  const scale = root.getBoundingClientRect().width / (root.offsetWidth || 1);
  const raws: Raw[] = [];
  /** The cards of a row that are held up now, by the button in the row: what is held up is the card. */
  const up = new Map<Element, Element>();
  for (const face of root.querySelectorAll("[data-peek][data-peek-of]")) {
    const own = root.querySelector(`[data-hand-card="${face.getAttribute("data-peek-of")}"]`);
    if (own !== null && face.closest(NOT) === null) up.set(own, face);
  }
  for (const el of root.querySelectorAll(ANCHOR)) {
    if (el.closest(NOT) !== null || el.closest("[data-peek]") !== null) continue;
    // A word on a card or in a thing is read there, and a card in its button is that button's.
    const round = el.parentElement?.closest("[data-thing], [data-card-uid]") ?? null;
    if (round !== null && (el.hasAttribute("data-term") || el.hasAttribute(ATTR.cardUid))) continue;
    const card = on.card(el);
    const held = up.get(el.closest("[data-hand-card]") ?? el) ?? null;
    const own = card?.el ?? el;
    const r = (held ?? own).getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || !seen(held ?? own, r, doc)) continue;
    const title = el.getAttribute("data-tip") ?? card?.face.title ?? "";
    const to = on.page(el as HTMLElement, title);
    if (to === null) continue;
    raws.push({ el, to, r, title, says: el.getAttribute("data-tip-line") ?? "", card, drawn: held === null ? [own] : [held, own] });
  }
  // One thing said twice, by a button and by the card in it, by a figure and by its plate: the larger holds the other. Two
  // foes of a kind stay two, each with the plate that stands nearest under it.
  const things: { readonly main: Raw; readonly parts: Raw[] }[] = [];
  for (const raw of [...raws].sort((a, b) => area(b.r) - area(a.r))) {
    const own = things
      .filter(({ main }) => {
        if (main.to !== raw.to) return false;
        if (main.el.contains(raw.el) || raw.el.contains(main.el)) return true;
        return raw.card === null && main.card === null && together(main.r, raw.r, NEAR * scale) && (area(raw.r) < area(main.r) / 2 || Math.abs(mid(main.r) - mid(raw.r)) < 0.15 * main.r.width);
      })
      .sort((a, b) => Math.abs(mid(a.main.r) - mid(raw.r)) - Math.abs(mid(b.main.r) - mid(raw.r)))[0];
    if (own === undefined) things.push({ main: raw, parts: [raw] });
    else own.parts.push(raw);
  }
  // A plate may say nothing of itself; it is still whose figure stands over it.
  const plates = [...root.querySelectorAll(`[${ATTR.plateOf}]`)].filter((el) => el.closest(NOT) === null).map((el) => ({ who: el.getAttribute(ATTR.plateOf)!, r: el.getBoundingClientRect() }));
  const under = (r: DOMRect): string | null =>
    plates.filter((p) => p.r.width > 0 && together(r, p.r, NEAR * scale)).sort((a, b) => Math.abs(mid(a.r) - mid(r)) - Math.abs(mid(b.r) - mid(r)))[0]?.who ?? null;
  return things.map(({ main, parts }): LitThing => {
    const left = Math.min(...parts.map((p) => p.r.left)), top = Math.min(...parts.map((p) => p.r.top));
    const box = { left, top, width: Math.max(...parts.map((p) => p.r.right)) - left, height: Math.max(...parts.map((p) => p.r.bottom)) - top };
    const w = box.width / scale, h = box.height / scale;
    const card = main.card ?? parts.find((p) => p.card !== null)?.card ?? null;
    const says = parts.find((p) => p.says !== "") ?? main;
    const zone = card?.el.closest(`[${ATTR.cardZone}]`)?.getAttribute(ATTR.cardZone) ?? null;
    const plate = parts.map((p) => p.el.closest(`[${ATTR.plateOf}]`) ?? p.el.querySelector(`[${ATTR.plateOf}]`)).find((el) => el !== null);
    const who = plate?.getAttribute(ATTR.plateOf) ?? (main.to.startsWith("e:") ? under(main.r) : null);
    const kind = card !== null && main.r.height > FACE * main.r.width && w >= 60 ? "card" : main.to.startsWith("e:") && w >= FIGURE.w && h >= FIGURE.h ? "foe" : h < SIGN_H ? "sign" : "thing";
    return {
      to: main.to,
      kind,
      // A card in its button: the button's box and the card's are one part.
      parts: card !== null ? [main.drawn] : parts.map((p) => p.drawn),
      title: says.title,
      says: says.says,
      wears: wornBy(main.el as HTMLElement),
      ...(kind === "card" || kind === "sign" ? {} : { reads: readsOn(parts.map((p) => p.el), box) }),
      ...(card === null ? {} : { face: card.face }),
      ...(zone === null ? {} : { zone }),
      ...(who === null ? {} : { who }),
    };
  });
}

/** A plate is so wide of the whole at the least, and begins so far down at the soonest. */
const PLATE = { wide: 0.35, down: 0.4 } as const;

/**
 * Where it stands now on the page, in the page's own px, or null where nothing of it is drawn any more. `page`: the page's
 * box as it stands in the window now, stepped back or not, and `w` its own width.
 */
export function standsAt(t: Pick<LitThing, "parts">, page: Pick<DOMRect, "left" | "top" | "width">, w: number): Stands | null {
  const scale = page.width / w;
  const boxes = t.parts.flatMap((part) => {
    for (const el of part) {
      const r = el.isConnected ? el.getBoundingClientRect() : null;
      if (r !== null && r.width > 0 && r.height > 0) return [r];
    }
    return [];
  });
  if (boxes.length === 0 || !(scale > 0)) return null;
  const l = Math.min(...boxes.map((r) => r.left)), top = Math.min(...boxes.map((r) => r.top));
  const wide = Math.max(...boxes.map((r) => r.right)) - l, high = Math.max(...boxes.map((r) => r.bottom)) - top;
  const plate = Math.max(top, ...boxes.filter((r) => r.right - r.left >= PLATE.wide * wide).map((r) => r.top));
  return { x: (l - page.left) / scale, y: (top - page.top) / scale, w: wide / scale, h: high / scale, ...(plate - top >= PLATE.down * high ? { seam: (plate - page.top) / scale } : {}) };
}
