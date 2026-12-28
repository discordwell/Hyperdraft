// What on the page has an entry in the wiki, read off the page as it stands: the wiki's first page is the one the player
// was on, darkened, with all of it still lit and named (wiki/frame/Table.tsx).
//
// The owner's Mac, 2026-12-24: "one presses the book, the fight steps back, the light goes down, and everything that has an
// entry stays lit with its name; one points at a thing and its answer stands beside it"; and the same day: "whatever says a
// name on the page can be looked up from there, the map included."
//
// It is read as the wiki opens, before the page steps back, and again under the wiki as something comes to it: what lies
// under something else is found by asking what is hit there. Where it stands is asked again as long as it is drawn
// (`standsAt`), for a card held up sinks back once the pointer is gone from it, and a window changes its size.
//
// It takes nothing of the shell's: each client says itself where a thing leads and what is a card (`LitOn`; the shell's
// is lit.ts, and packages/client has one of its own).

import type { Form } from "../layout/screens.ts";
import { wayIn } from "../../../wiki/src/entries.ts";
import { ATTR } from "../page.ts";
import type { LitKind, LitThing, Part, Pile, Stands } from "./lit-thing.ts";

/** What a client's page says of a thing on it. */
export type LitOn = {
  /** Where the thing leads that explains itself by this title, or null. */
  readonly page: (el: HTMLElement, title: string) => string | null;
  /** The card a thing is or holds, and the element that is drawn of it, or null. */
  readonly card: (el: Element) => { readonly face: NonNullable<LitThing["face"]> & { readonly title: string }; readonly el: Element } | null;
};

/** A card as the run's own observation has it, for one that carries only its number on the page (a ticket of a phone's hand). */
export type CardAt = { readonly id: string; readonly title: string; readonly upgraded: boolean; readonly tier: number };

const ANCHOR = "[data-tip], [data-card-uid], [data-thing], [data-term]";
/** What is no thing of the page: what stands over all of it, what is on its way, and what an explanation says. */
const NOT = '[inert], [data-region="corner"], [data-region="wiki"], [data-region="guide"], [data-tip-open], [data-fx], [data-drag-ghost], [data-drag-back]';

type Raw = { readonly el: Element; readonly to: string; readonly who: string | null; readonly r: DOMRect; readonly title: string; readonly says: string; readonly card: ReturnType<LitOn["card"]>; readonly drawn: readonly Element[] };

/** What of the page is hit at a point. Under the wiki the page is asked alone: what lies over it there is the wiki's. */
const hitOn = (page: Element, x: number, y: number): Element | null =>
  page.hasAttribute("data-away") ? (page.ownerDocument.elementsFromPoint(x, y).find((el) => page.contains(el)) ?? null) : page.ownerDocument.elementFromPoint(x, y);

/** Whether some of it can be seen: one of five points of it is hit, on it, in it, or on the button it stands in. */
function seen(el: Element, r: DOMRect, page: Element): boolean {
  for (const [x, y] of [[0.5, 0.5], [0.25, 0.3], [0.75, 0.3], [0.25, 0.75], [0.75, 0.75]] as const) {
    const hit = hitOn(page, r.left + r.width * x, r.top + r.height * y);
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

/** By what a part of a page says whose it is, by a figure's id: its plate and what it means to do (page.ts), and what a game lays over the figure for its explanation. */
const WHOSE = [ATTR.plateOf, ATTR.intentOf, "data-figure-tip", "data-figure-said", "data-figure-of"] as const;
const whoseIs = (el: Element): string | null => {
  for (const mark of WHOSE) {
    const at = el.closest(`[${mark}]`) ?? el.querySelector(`[${mark}]`);
    if (at !== null) return at.getAttribute(mark);
  }
  return null;
};

/** The stop of the run's map it is, or stands on. */
const stopOf = (el: Element): string | null => el.closest(`[${ATTR.stop}]`)?.getAttribute(ATTR.stop) ?? null;

/** The words that can be read on it as it stands there: what is drawn, and no label that comes only under the pointer. `scale`: how large the page is drawn. */
function textsOn(el: Element, scale: number): readonly Text[] {
  const found: Text[] = [], walk = (at: Element): void =>
    at.childNodes.forEach((n) => {
      if (n.nodeType === 1 && getComputedStyle(n as Element).opacity !== "0") walk(n as Element);
      else if (n.nodeType === 3 && n.textContent!.trim() !== "" && at.getBoundingClientRect().width >= 2 * scale) found.push(n as Text);
    });
  walk(el);
  return found;
}

/** Those words in one line, each part's apart from the next one's: a cost and a name beside it are two words. */
export const readOn = (el: Element, scale = 1): string => textsOn(el, scale).map((t) => t.textContent!).join(" ").replace(/\s+/g, " ").trim();

const mid = (r: Pick<DOMRect, "left" | "width">): number => r.left + r.width / 2;
const area = (r: Pick<DOMRect, "width" | "height">): number => r.width * r.height;

/** A card is at the least so high for its width of 1, though the page's foot may cut a hand's cards; what lies flatter is a card as it lies once played. */
const FACE = 0.75;
/** The least a foe's figure measures, in the page's px; under it, it is its sign or its name. */
const FIGURE = { desk: { w: 90, h: 70 }, phone: { w: 44, h: 56 }, /** One no plate belongs to, who stands in no fight: he who waits by the map is drawn small. */ alone: { w: 40, h: 40 } } as const;
/** What is smaller either way, in the page's px, is not drawn to be seen. */
const DRAWN = 8;
/** Up to this height a thing is a sign: it stands crisp and says no name, for it is small and its neighbours are near. A stop of the map is none, however small it is drawn. */
const SIGN_H = 60;
/**
 * What a thing is, by where it leads and by how large it is drawn, in the page's px. `face`: it is drawn as a card; `stop`:
 * it is a stop of the run's map; `fights`: it is of somebody who has a plate there.
 * Regression (the coordinator, 2026-12-24, both games' maps: "A stop on the map counts as a thing"): on a phone every stop
 * was lit and none said what it is, but for the foes, and one kind of those said it three times; and the King, who waits by
 * the map, had no name.
 */
export const kindOf = (t: { readonly to: string; readonly w: number; readonly h: number; readonly face: boolean; readonly stop: boolean; readonly fights: boolean }, form: Form): LitKind => {
  const least = FIGURE[t.fights ? form : "alone"];
  return t.face && t.w >= 60 ? "card" : t.stop ? "thing" : t.to.startsWith("e:") && t.w >= least.w && t.h >= least.h ? "foe" : t.h < SIGN_H ? "sign" : "thing";
};
/** How far one part of a thing may stand under the other, in the page's px; a plate that names whose it is, further: a figure can stand high over its own. */
const NEAR = { any: 24, plate: 90 } as const;

/**
 * The cards that go by a number on the page (page.ts `data-card-uid`), by that number: wherever the observation names a
 * card beside its number, in the hand, in a pile, in play.
 */
export function cardsIn(obs: unknown): ReadonlyMap<string, CardAt> {
  const found = new Map<string, CardAt>();
  const look = (x: unknown): void => {
    if (typeof x !== "object" || x === null) return;
    const { uid, card, name, upgraded, tier } = x as { readonly uid?: unknown; readonly card?: unknown; readonly name?: unknown; readonly upgraded?: unknown; readonly tier?: unknown };
    if (typeof uid === "number" && typeof card === "string" && !found.has(String(uid))) found.set(String(uid), { id: card, title: typeof name === "string" ? name : "", upgraded: upgraded === true, tier: typeof tier === "number" ? tier : 0 });
    for (const part of Object.values(x)) look(part);
  };
  look(obs);
  return found;
}

/**
 * What lies in the piles of the fight that the game lets one look into, by its own names for them (`GameWords.drawers`):
 * each by its cards' names, so that nobody reads off it what is drawn next. `seen`: the observation of the chassis. The
 * draw pile is said by its number alone there, so it is what of the deck lies nowhere else, and is left out where the two
 * do not agree.
 */
export function pilesIn(seen: unknown, names: Readonly<Record<string, string>>): readonly Pile[] {
  type Card = { readonly uid: number; readonly card: string; readonly name: string; readonly tier?: number };
  const { run, screen } = (seen ?? {}) as { readonly run?: { readonly deck?: readonly Card[] }; readonly screen?: { readonly view?: string; readonly unseenCount?: number } & Readonly<Partial<Record<"hand" | "window" | "discard" | "exhausted" | "habits", readonly Card[]>>> };
  if (screen?.view !== "encounter") return [];
  const { hand = [], window = [], discard = [], exhausted = [], habits = [] } = screen;
  const away = new Set([...hand, ...discard, ...exhausted, ...habits].map((c) => c.uid)), draw = (run?.deck ?? []).filter((c) => !away.has(c.uid));
  const lies = { draw: draw.length === (screen.unseenCount ?? 0) + window.length ? draw : [], discard, burned: exhausted };
  return (["draw", "discard", "burned"] as const).flatMap((of): readonly Pile[] => {
    const name = names[of], cards = [...lies[of]].sort((a, b) => a.name.localeCompare(b.name) || (a.tier ?? 0) - (b.tier ?? 0));
    return name === undefined || cards.length === 0 ? [] : [{ name, things: cards.map((c) => ({ to: `c:${c.card}`, tier: c.tier ?? 0 })) }];
  });
}

/** Where words and numbers can be read on it, in shares of `box`. */
function readsOn(els: readonly Element[], box: Pick<DOMRect, "left" | "top" | "width" | "height">, scale: number): readonly Part[] {
  return els.flatMap((el) => textsOn(el, scale)).flatMap((text) => {
    const range = text.ownerDocument.createRange();
    range.selectNodeContents(text);
    return [...range.getClientRects()].filter((r) => r.width > scale && r.height > scale).map((r) => ({ x: (r.left - box.left) / box.width, y: (r.top - box.top) / box.height, w: r.width / box.width, h: r.height / box.height }));
  });
}

/**
 * Everything on the page that leads somewhere, large things first and what stands on them after. `root`: the page's box
 * (`[data-region="app"]`). `cards`: what the numbers on it stand for (`cardsIn`).
 */
export function litOn(root: HTMLElement, on: LitOn, form: Form = "desk", cards: ReadonlyMap<string, CardAt> = new Map()): readonly LitThing[] {
  if (typeof root.ownerDocument.elementFromPoint !== "function") return [];
  const page = root.querySelector<HTMLElement>('[data-region="under"]') ?? root;
  // Under the wiki it is inert and takes no hit: it is let take them for as long as it is read.
  const inert = page.hasAttribute("inert");
  if (inert) page.removeAttribute("inert");
  try {
    return thingsOn(page, on, form, cards);
  } finally {
    if (inert) page.setAttribute("inert", "");
  }
}

/** Those of `page`: all of the page but its corner, at home or stepped back (step-back.ts), however small it is drawn there. */
function thingsOn(page: HTMLElement, on: LitOn, form: Form, cards: ReadonlyMap<string, CardAt>): readonly LitThing[] {
  const scale = page.getBoundingClientRect().width / (page.offsetWidth || 1);
  const plated = `[${ATTR.plateOf}]`;
  const plates = [...page.querySelectorAll(plated)].filter((el) => el.closest(NOT) === null).map((el) => ({ el, who: el.getAttribute(ATTR.plateOf)!, r: el.getBoundingClientRect() }));
  // Regression (2026-12-24, a phone, where the plates stand in a row of their own): the sign on one foe's plate was taken for a
  // part of the figure over it, another foe of the same kind.
  /** Whose a small sign is that does not say so: the plate's it lies on. */
  const onPlate = (r: DOMRect): string | null => {
    const cut = (p: DOMRect): number => Math.max(0, Math.min(r.right, p.right) - Math.max(r.left, p.left)) * Math.max(0, Math.min(r.bottom, p.bottom) - Math.max(r.top, p.top));
    return plates.filter((p) => area(r) < area(p.r) && cut(p.r) > 0).sort((a, b) => cut(b.r) - cut(a.r))[0]?.who ?? null;
  };
  const raws: Raw[] = [];
  /** The cards of a row that are held up now, by the button in the row: what is held up is the card. */
  const up = new Map<Element, Element>();
  for (const face of page.querySelectorAll("[data-peek][data-peek-of]")) {
    const own = page.querySelector(`[data-hand-card="${face.getAttribute("data-peek-of")}"]`);
    if (own !== null && face.closest(NOT) === null) up.set(own, face);
  }
  for (const el of page.querySelectorAll(ANCHOR)) {
    if (el.closest(NOT) !== null || el.closest("[data-peek]") !== null) continue;
    // A word on a card or in a thing is read there, and a card in its button is that button's.
    const round = el.parentElement?.closest("[data-thing], [data-card-uid]") ?? null;
    if (round !== null && (el.hasAttribute("data-term") || el.hasAttribute(ATTR.cardUid))) continue;
    const faced = on.card(el);
    const held = up.get(el.closest("[data-hand-card]") ?? el) ?? null;
    // Regression (2026-12-24, a phone's hand): a ticket holds the face of its card undrawn, for its explanation to read, and
    // the whole hand was dark. What is on the page there is the ticket.
    const own = faced !== null && faced.el.getBoundingClientRect().width >= DRAWN * scale ? faced.el : el;
    const r = (held ?? own).getBoundingClientRect();
    if (r.width < DRAWN * scale || r.height < DRAWN * scale || !seen(held ?? own, r, page)) continue;
    const title = el.getAttribute("data-tip") ?? faced?.face.title ?? "";
    const leads = on.page(el as HTMLElement, title);
    const numbered = leads === null ? cards.get(el.getAttribute(ATTR.cardUid) ?? "") : undefined;
    const to = leads ?? (numbered === undefined ? null : `c:${numbered.id}`);
    if (to === null) continue;
    const card = faced ?? (numbered === undefined ? null : { face: numbered, el });
    raws.push({ el, to, who: whoseIs(el) ?? (to.startsWith("e:") ? onPlate(r) : null), r, title, says: el.getAttribute("data-tip-line") ?? "", card, drawn: held === null ? [own] : [held, own] });
  }
  // One thing said twice, by a button and by the card in it, by a figure and by its plate: the larger holds the other. Two
  // foes of a kind stay two, each with the plate that stands nearest under it.
  const near = (raw: Raw): number => (raw.el.closest(plated) === null && raw.el.querySelector(plated) === null ? NEAR.any : NEAR.plate) * scale;
  const things: { readonly main: Raw; readonly parts: Raw[] }[] = [], ownerOf = (parts: readonly Raw[]): string | null => parts.find((p) => p.who !== null)?.who ?? null;
  for (const raw of [...raws].sort((a, b) => area(b.r) - area(a.r))) {
    const own = things
      .filter(({ main, parts }) => {
        const who = ownerOf(parts);
        if (main.to !== raw.to || (who !== null && raw.who !== null && who !== raw.who)) return false;
        if (main.el.contains(raw.el) || raw.el.contains(main.el)) return true;
        // Two stops of one kind may stand close on a map, and each is a stop of its own.
        if (stopOf(main.el) !== stopOf(raw.el)) return false;
        return raw.card === null && main.card === null && together(main.r, raw.r, near(raw)) && (area(raw.r) < area(main.r) / 2 || Math.abs(mid(main.r) - mid(raw.r)) < 0.15 * main.r.width);
      })
      .sort((a, b) => Math.abs(mid(a.main.r) - mid(raw.r)) - Math.abs(mid(b.main.r) - mid(raw.r)))[0];
    if (own === undefined) things.push({ main: raw, parts: [raw] });
    else own.parts.push(raw);
  }
  /** What no explanation may cover (ui/Tip.tsx `data-tip-clear`) is no place for a name either. */
  const clear = [...page.querySelectorAll("[data-tip-clear]")].filter((el) => el.closest(NOT) === null).map((el) => ({ el, r: el.getBoundingClientRect() }));
  // A plate may say nothing of itself; it is still whose figure stands over it.
  const under = (r: DOMRect): string | null =>
    plates.filter((p) => p.r.width > 0 && together(r, p.r, NEAR.plate * scale)).sort((a, b) => Math.abs(mid(a.r) - mid(r)) - Math.abs(mid(b.r) - mid(r)))[0]?.who ?? null;
  return things.map(({ main, parts }): LitThing => {
    const left = Math.min(...parts.map((p) => p.r.left)), top = Math.min(...parts.map((p) => p.r.top));
    const box = { left, top, width: Math.max(...parts.map((p) => p.r.right)) - left, height: Math.max(...parts.map((p) => p.r.bottom)) - top };
    const w = box.width / scale, h = box.height / scale;
    const card = main.card ?? parts.find((p) => p.card !== null)?.card ?? null;
    const says = parts.find((p) => p.says !== "") ?? main;
    const zone = card?.el.closest(`[${ATTR.cardZone}]`)?.getAttribute(ATTR.cardZone) ?? null;
    const who = ownerOf(parts) ?? (main.to.startsWith("e:") ? under(main.r) : null);
    const stop = stopOf(main.el) !== null, kind = kindOf({ to: main.to, w, h, face: card !== null && main.r.height > FACE * main.r.width, stop, fights: who !== null }, form);
    const { to, way } = wayIn(main.to);
    return {
      to,
      ...(way === null ? {} : { way }),
      kind,
      // A card in its button: the button's box and the card's are one part.
      parts: card !== null ? [main.drawn] : [...parts.map((p) => p.drawn), ...(kind === "thing" ? standsIn(main.r, clear).map((c) => [c.el]) : [])],
      title: says.title || (card?.face.title ?? ""),
      says: says.says,
      // A foe's plate that says the name itself says it for the figure too, and nothing for a sign that lies on it.
      // Regression (2026-12-24): a sign of Strength wore its foe's health, and the page as a list said "Strength 39 / 39".
      wears: [...new Set([main.el, ...parts.map((p) => p.el), ...plates.filter((p) => who !== null && p.who === who && (main.to.startsWith("e:") || !p.el.contains(main.el))).map((p) => p.el)])].map((el) => readOn(el, scale)).join(" ").slice(0, 300),
      ...(kind === "card" || kind === "sign" ? {} : { reads: readsOn(parts.map((p) => p.el), box, scale) }),
      ...(card === null ? {} : { face: card.face }),
      ...(zone === null ? {} : { zone }),
      ...(who === null ? {} : { who }),
      ...(stop && kind === "thing" ? { stop } : {}),
      ...(main.el.closest(`[${ATTR.intentOf}]`) === null || main.to.startsWith("e:") ? {} : { meant: true }),
    };
  });
}

/**
 * What was read before (`was`), with what has come to the page since (`now`). Each thing keeps its number, for by that it is
 * pointed at, and one that is gone from the page stands nowhere (`standsAt`). One that has got more to it, a figure to its
 * plate, is read anew in its place. `was` itself where nothing came.
 */
export function moreLit(was: readonly LitThing[], now: readonly LitThing[]): readonly LitThing[] {
  const left = new Set(now);
  let more = false;
  const all = was.map((t) => {
    const own = new Set(t.parts.flat()), same = [...left].find((n) => n.to === t.to && n.parts.some((part) => part.some((el) => own.has(el))));
    if (same === undefined) return t;
    left.delete(same);
    if (same.parts.every((part) => part.every((el) => own.has(el)))) return t;
    more = true;
    return same;
  });
  return more || left.size > 0 ? [...all, ...left] : was;
}

/** A plate is so wide of the whole at the least, and begins so far down at the soonest. */
const PLATE = { wide: 0.35, down: 0.4 } as const;

type Side = Pick<DOMRect, "left" | "top" | "width" | "height">;
/**
 * Which of these stand in a thing's box, as its numbers do, and are not the thing itself. Regression (2026-12-24, the
 * Beast on a phone): the cage and its plate are one place for the finger there, the counts on the plate take no touch,
 * and the name lay over them.
 */
export const standsIn = <T extends { readonly r: Side }>(whole: Side, of: readonly T[]): readonly T[] =>
  of.filter(({ r }) => {
    const x = r.left + r.width / 2 - whole.left, y = r.top + r.height / 2 - whole.top;
    return r.width > 0 && r.height > 0 && x > 0 && y > 0 && x < whole.width && y < whole.height && r.width * r.height < (whole.width * whole.height) / 2;
  });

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
  const at = (r: Pick<DOMRect, "left" | "top" | "right" | "bottom">) => ({ x: (r.left - page.left) / scale, y: (r.top - page.top) / scale, w: (r.right - r.left) / scale, h: (r.bottom - r.top) / scale });
  const largest = boxes.reduce((a, b) => (area(b) > area(a) ? b : a)), signs = boxes.filter((r) => r !== largest).map(at);
  return { ...at({ left: l, top, right: l + wide, bottom: top + high }), ...(plate - top >= PLATE.down * high ? { seam: (plate - page.top) / scale } : {}), ...(signs.length === 0 ? {} : { signs, main: at(largest) }) };
}
