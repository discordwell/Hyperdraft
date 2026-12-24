// The manners of a hand of cards and of every list of cards, read on an open page as a player's pointer meets them. Asked
// for so by the owner, 2026-12-23, of every game: "how cards display in the hand ... seeing the list of cards (e.g. when to
// upgrade) just doesn't work very well". A game's hand and its lists may look as they like; these are the manners:
//
//   a raised card stands whole and larger, and nobody shows less of itself beside it        covered, flat
//   along the hand it goes card by card, there and back                                     skips
//   all lie evenly, and words are there whole or not at all                                 uneven, cut
//   while cards are drawn, the one under the pointer stays there                            jumps
//   a list's cards are all read at once, at 15 px or more, equal ones once                  small, wordless, twice
//   the one pointed at stands large in a fixed place beside the list, over nobody           covered, wanders, flat
//   at an upgrade today's card and tomorrow's stand there, what changes marked              unmarked
//
// `cardManners` takes a page with its hooks (page.ts `ShellHooks`), its clock running, and gives what it found as lines;
// it holds no build back. `pnpm yard hand --game X` says them of three windows, with one sheet of pictures.

import type { Page } from "@playwright/test";
import type { ShellHooks } from "../src/page.ts";
import { still } from "./drive.ts";

type Win = { __yard: ShellHooks };
export type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };

export const MANNERS = ["covered", "cut", "wordless", "small", "flat", "uneven", "skips", "jumps", "wanders", "unmarked", "twice"] as const;
/** One thing found: what is wrong, on which hand or list, and how, with how much of it there is (the worst is said first). */
export type Manner = { readonly kind: (typeof MANNERS)[number]; readonly where: string; readonly what: string; readonly much: number };
export type Picture = { readonly name: string; readonly png: Buffer };

export type MannersOpts = {
  /** How many cards a hand is laid of. */
  readonly counts?: readonly number[];
  /** Its frames, where they are known already: a page plays its games through to make them, which takes a while. */
  readonly frames?: readonly Frame[];
  /** A finger's page: a card is tapped, and nothing is asked of a pointer at rest. */
  readonly touch?: boolean;
  /** Given a picture of each hand and list. */
  readonly pictures?: (p: Picture) => void;
};
/** `unread`: what could not be looked at on this page, and why, so that its silence is not taken for a good sign. */
export type MannersRead = { readonly hands: readonly number[]; readonly lists: readonly string[]; readonly found: readonly Manner[]; readonly unread: readonly string[] };

/** The least letters a list's words, and a raised card's, stand in, in the window's px. */
export const LEAST_PX = 15;
/** The least on a phone's hand, where the shell's own sizes are smaller (theme/css.ts `PHONE`). */
const LEAST_PHONE = 12;

// ---- hands of so many cards, out of a saved fight ---------------------------------------------------------------------

type Held = { uid: number };
type Piles = { hand: Held[]; discard: number[]; unseen?: number[]; draw?: number[]; exhausted?: number[] };
type Instance = { uid?: number; card: string; tier?: number };
type Fight = { readonly piles: Piles; readonly deck: Record<string, Instance>; readonly pending: unknown; readonly run: { nextCardUid?: number } };

/** The fight in a save of the engine's (core's state.ts), wherever a game keeps that; null in any other save. */
export function fightIn(save: unknown): Fight | null {
  let [enc, run]: [{ piles: Piles; pending?: unknown; phase?: string } | null, { deck: Record<string, Instance>; nextCardUid?: number } | null] = [null, null];
  const walk = (o: unknown, deep: number): void => {
    if (typeof o !== "object" || o === null || deep > 6) return;
    const at = o as Record<string, unknown>;
    const piles = at["piles"] as Piles | undefined;
    if (enc === null && piles !== undefined && Array.isArray(piles?.hand) && Array.isArray(piles.discard)) enc = at as unknown as typeof enc;
    const deck = at["deck"] as Record<string, Instance> | undefined;
    if (run === null && typeof deck === "object" && deck !== null && !Array.isArray(deck) && Object.values(deck).some((c) => typeof c === "object" && c !== null && "card" in c)) run = at as unknown as typeof run;
    if (enc !== null && run !== null) return;
    for (const v of Object.values(at)) if (!Array.isArray(v)) walk(v, deep + 1);
  };
  walk(save, 0);
  if (enc === null || run === null) return null;
  const e = enc as { piles: Piles; pending?: unknown }, r = run as { deck: Record<string, Instance>; nextCardUid?: number };
  return { piles: e.piles, deck: r.deck, pending: e.pending ?? null, run: r };
}

/**
 * The same fight with `n` cards in hand: its own first, then those of its draw pile, of its discard pile and of what is out
 * of it, then copies of the deck's other cards, each a card of its own. So the hand of `n` is the hand of `n + 1` before a
 * card was drawn. `thrown`: how many of what is left lie in the discard pile. Null for a save that is no fight.
 */
export function withHand(save: unknown, n: number, thrown = 0): unknown | null {
  const laid = structuredClone(save), f = fightIn(laid);
  if (f === null) return null;
  const { piles, deck } = f, rest = piles.unseen ?? piles.draw ?? piles.discard;
  const held = (uid: number): Held => ({ ...(piles.hand[0] === undefined ? { paired: false } : { ...piles.hand[0], paired: false }), uid });
  while (piles.hand.length > n) rest.unshift(piles.hand.pop()!.uid);
  for (const pile of [rest, piles.discard, piles.exhausted ?? []]) while (piles.hand.length < n && pile.length > 0) piles.hand.push(held(pile.shift()!));
  const kinds = [...new Map(Object.entries(deck).map(([uid, c]) => [`${c.card} ${c.tier}`, uid])).values()];
  let next = Math.max(0, ...Object.keys(deck).map(Number)) + 1;
  for (let k = 0; piles.hand.length < n && kinds.length > 0; k++, next++) {
    const of = deck[kinds[k % kinds.length]!]!;
    deck[next] = { ...structuredClone(of), ...("uid" in of ? { uid: next } : {}) };
    piles.hand.push(held(next));
  }
  if (f.run.nextCardUid !== undefined) f.run.nextCardUid = Math.max(f.run.nextCardUid, next);
  if (rest !== piles.discard) piles.discard.push(...rest.splice(0, Math.min(thrown, Math.max(0, rest.length - 1))));
  return laid;
}

const AT_REST = (tags: readonly string[]): boolean => !tags.some((t) => /^(?:moment|names|drawer|intro|intro-screen|scene|scene-past|staging|motion|deals|aim|picked)(?::|$)/.test(t));

/** The fight whose piles hold the most cards, for its hand and its piles. */
export function fullestFight(frames: readonly Frame[]): Frame | null {
  let best: { readonly f: Frame; readonly n: number } | null = null;
  for (const f of frames) {
    if (!f.tags.includes("page:fight") || !AT_REST(f.tags)) continue;
    const at = fightIn(f.save);
    if (at === null || at.pending !== null || at.piles.hand.length === 0) continue;
    const n = Object.keys(at.deck).length;
    if (n > (best?.n ?? 0)) best = { f, n };
  }
  return best?.f ?? null;
}

// ---- what a page shows of its cards -----------------------------------------------------------------------------------

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** A card's face as it is drawn now, in the window's px. */
type Face = Box & {
  readonly uid: string;
  readonly name: string;
  readonly zone: string;
  /** Which of the page's piles or lists it lies in. */
  readonly among: number;
  /** Where it answers the pointer, in a hand: its place in the row. */
  readonly place: Box | null;
  /** What scrollers and the window leave of it. */
  readonly shown: Box;
  /** Its rules as they are drawn, without its name; from where to where they stand; the smallest letters they are in. */
  readonly words: string;
  readonly from: number;
  readonly to: number;
  readonly least: number | null;
  readonly dots: string | null;
  /** Words that stand past the edge that cuts them. */
  readonly out: string | null;
  /** How far the words of its name and its cost reach, from its left edge. */
  readonly named: number;
  readonly costed: number;
  readonly action: string | null;
  /** Whether a press on it meets it: a page laid over others hides their cards. */
  readonly open: boolean;
  /** Shown large over or beside the others, or in an explanation; what is new on it is marked. */
  readonly peek: boolean;
  readonly tip: boolean;
  readonly marked: boolean;
};
type CardsNow = { readonly faces: readonly Face[]; readonly tips: readonly Box[]; readonly of: string | null; readonly over: string | null; readonly kind: string | null; readonly window: { readonly w: number; readonly h: number } };

/** Run in the page: it stands alone. */
export function cardsOnPage(): CardsNow {
  const box = (r: DOMRect | Box): Box => ({ x: r.x, y: r.y, w: "w" in r ? r.w : r.width, h: "h" in r ? r.h : r.height });
  const seen = (e: Element): boolean => e.checkVisibility({ opacityProperty: true, visibilityProperty: true } as CheckVisibilityOptions);
  const scales = new Map<Element, number>();
  const scaleOf = (e: Element | null): number => {
    if (e === null) return 1;
    const had = scales.get(e);
    if (had !== undefined) return had;
    const c = getComputedStyle(e);
    let k = scaleOf(e.parentElement);
    if (c.transform !== "none") {
      const m = new DOMMatrixReadOnly(c.transform);
      k *= Math.hypot(m.a, m.b);
    }
    if (c.scale !== undefined && c.scale !== "none" && c.scale !== "") k *= Number.parseFloat(c.scale);
    scales.set(e, k);
    return k;
  };
  const meet = (a: Box, b: Box): Box => {
    const [x, y] = [Math.max(a.x, b.x), Math.max(a.y, b.y)];
    return { x, y, w: Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x), h: Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y) };
  };
  const all: Box = { x: 0, y: 0, w: innerWidth, h: innerHeight };
  /** What cuts an element: every box about it that hides or scrolls what stands past its edge, up to `last`. */
  const cutBy = (e: Element, last: Element | null): Box => {
    let at = all;
    for (let x = e.parentElement; x !== null && x !== document.body; x = x.parentElement) {
      const c = getComputedStyle(x);
      if (c.overflowX !== "visible" || c.overflowY !== "visible") {
        const r = box(x.getBoundingClientRect());
        at = meet(at, { x: c.overflowX === "visible" ? -1e5 : r.x, y: c.overflowY === "visible" ? -1e5 : r.y, w: c.overflowX === "visible" ? 2e5 : r.w, h: c.overflowY === "visible" ? 2e5 : r.h });
      }
      if (x === last) break;
    }
    return at;
  };
  /** Where an element's own words stand, whatever room it takes. */
  const wordsAt = (e: Element | null): Box | null => {
    if (e === null) return null;
    const range = document.createRange();
    range.selectNodeContents(e);
    const at = box(range.getBoundingClientRect());
    return at.w < 1 ? null : at;
  };
  /** Whether a player can read a word in it. */
  const tells = (e: Element): boolean => {
    const texts = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let t = texts.nextNode(); t !== null; t = texts.nextNode()) if (/[a-z]{2}/i.test(t.textContent ?? "") && t.parentElement!.closest(".sr-only, style, title, [data-tip-hold]") === null && seen(t.parentElement!)) return true;
    return false;
  };
  /** The card a mark stands for: the element itself, or, where that is a picture alone, what holds it with its words and no other card. */
  const cardOf = (mark: HTMLElement): HTMLElement | null => {
    if (mark.dataset["cardZone"] === "hand" || mark.closest("[data-hand-card]") !== null) return mark;
    for (let e: HTMLElement | null = mark; e !== null && e !== document.body; e = e.parentElement) {
      if (e !== mark && e.querySelectorAll("[data-card-uid]").length > 1) return null;
      if (tells(e)) return e;
    }
    return null;
  };
  const zones = [...document.querySelectorAll("[data-zone]")];
  const faces: Face[] = [];
  for (const mark of document.querySelectorAll<HTMLElement>("[data-card-uid]")) {
    if (mark.parentElement?.closest("[data-card-uid]") != null || mark.closest("[data-fx], [data-drag-ghost], [data-drag-back]") !== null || !seen(mark)) continue;
    // A picture with no words anywhere about it is a figure, and no card one reads.
    const el = cardOf(mark);
    if (el === null) continue;
    const drawn = el.querySelector<HTMLElement>("[data-card]") ?? el;
    const r = box((drawn.getBoundingClientRect().width > 0 ? drawn : el).getBoundingClientRect());
    if (r.w < 20 || r.h < 20) continue;
    const nameEl = el.querySelector("[data-card-name]");
    // A row or a strip of a game's own may mark no name: then it is the first words on it.
    let title = (nameEl?.textContent ?? drawn.getAttribute("data-card") ?? el.querySelector(".display")?.textContent ?? "").replace(/­/g, "").replace(/\s+/g, " ").trim();
    let [words, least, dots, out, from, to]: [string, number | null, string | null, string | null, number, number] = ["", null, null, null, Number.POSITIVE_INFINITY, 0];
    const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t = texts.nextNode(); t !== null; t = texts.nextNode()) {
      const said = (t.textContent ?? "").replace(/­/g, "").trim(), e = t.parentElement!;
      if (said === "" || e.closest(".sr-only, style, title, [data-tip-hold]") !== null || !seen(e)) continue;
      const range = document.createRange();
      range.selectNodeContents(t);
      const at = box(range.getBoundingClientRect());
      if (at.w < 1 || at.h < 1) continue;
      if (title === "" && /[a-z]{2}/i.test(said)) title = said;
      const name = (nameEl !== null && nameEl.contains(e)) || said.toLowerCase() === title.toLowerCase();
      if (/(?:…|\.\.\.)\s*$/.test(said) && dots === null) dots = said.slice(-28);
      if (name || e.closest(".card-kind, .card-cost, [data-cost]") !== null || !/[a-z]{2}/i.test(said)) continue;
      const px = Number.parseFloat(getComputedStyle(e).fontSize) * scaleOf(e);
      words = `${words} ${said}`.trim();
      least = least === null ? px : Math.min(least, px);
      from = Math.min(from, at.x);
      to = Math.max(to, at.x + at.w);
      const edge = cutBy(e, el);
      const inner = getComputedStyle(e);
      const own = inner.overflowX === "visible" ? edge : meet(edge, box(e.getBoundingClientRect()));
      if (out === null && own !== all && (at.x + at.w > own.x + own.w + 3 || at.y + at.h > own.y + own.h + 0.4 * at.h) && own.w > 0 && own.w < innerWidth) out = said.slice(0, 40);
    }
    const place = el.closest<HTMLElement>("[data-hand-card]");
    // A narrow place may draw a name of its own over a face whose own is hidden.
    const costEl = el.querySelector(".card-cost"), nameAt = nameEl !== null && seen(nameEl) ? wordsAt(nameEl) : null, costAt = costEl !== null && seen(costEl) ? costEl.getBoundingClientRect() : undefined;
    const up = el.closest<HTMLElement>("[data-raised], [data-peek]");
    const met = (x: number, y: number): boolean => ((e) => e !== null && (el.contains(e) || e.contains(el)))(document.elementFromPoint(r.x + x * r.w, r.y + y * r.h));
    faces.push({
      ...r,
      uid: up === null ? (mark.dataset["cardUid"] ?? "") : up.dataset["raised"] || up.dataset["peekOf"] || (mark.dataset["cardUid"] ?? ""),
      name: title,
      zone: mark.dataset["cardZone"] ?? "",
      among: zones.indexOf(el.closest("[data-zone]")!),
      place: place === null ? null : box(place.getBoundingClientRect()),
      shown: meet(r, cutBy(el, null)),
      words,
      from: from - r.x,
      to: to - r.x,
      least,
      dots,
      out,
      named: nameAt === null ? 0 : nameAt.x + nameAt.w - r.x,
      costed: costAt === undefined || costAt.width < 1 ? 0 : costAt.right - r.x,
      action: (el.closest("[data-action-key]") ?? el.querySelector("[data-action-key]"))?.getAttribute("data-action-key") ?? null,
      open: met(0.5, 0.5) || met(0.25, 0.2) || met(0.75, 0.8),
      peek: up !== null,
      tip: el.closest("[role=tooltip], [data-explain]") !== null,
      marked: el.querySelector("mark, .card-new, [data-new]") !== null,
    });
  }
  const tips = [...document.querySelectorAll("[role=tooltip], [data-explain]")].filter((e) => seen(e) && e.parentElement?.closest("[role=tooltip], [data-explain]") == null).map((e) => box(e.getBoundingClientRect()));
  const peek = document.querySelector<HTMLElement>("[data-raised], [data-peek]");
  const { body } = document;
  return { faces, tips, of: peek === null ? null : (peek.dataset["raised"] || peek.dataset["peekOf"] || null), over: body.getAttribute("data-page-over"), kind: body.getAttribute("data-page-kind"), window: { w: innerWidth, h: innerHeight } };
}

/** The page's cards once nothing of them is on its way any more. Some games' cards breathe at rest, by a px or two: that is no move. */
async function atRest(page: Page, most = 2500): Promise<CardsNow> {
  const until = Date.now() + most;
  for (let was: CardsNow | null = null; ; ) {
    const now: CardsNow = await page.evaluate(cardsOnPage);
    if (Date.now() > until || (was !== null && stands(was, now))) return now;
    was = now;
    await page.waitForTimeout(110);
  }
}
/** Whether the same cards stand in the same places, one reading after another. */
const stands = (was: CardsNow, now: CardsNow): boolean =>
  was.over === now.over && was.tips.length === now.tips.length && was.faces.length === now.faces.length && now.faces.every((f, i) => ((b) => f.uid === b.uid && Math.max(Math.abs(f.x - b.x), Math.abs(f.y - b.y), Math.abs(f.w - b.w)) < 1.6)(was.faces[i]!));

/** Opens a save on the page as a run that goes on: nothing plays, and its controls take a press. */
async function open(page: Page, save: unknown, tags: readonly string[] = []): Promise<void> {
  await page.evaluate(
    async ([save, tags]) => {
      const y = (window as unknown as Win).__yard;
      await y.loadSave(save);
      if (tags.length > 0) await y.place(tags);
      await document.fonts.ready;
    },
    [save, tags] as const,
  );
  await still(page, 8000).catch(() => undefined);
  await turned(page);
}
/** Once the page before is off the glass: a browser moves its picture over the new page as it turns (app/turn.ts). */
const turned = (page: Page): Promise<unknown> => page.waitForFunction(() => !document.getAnimations().some((a) => (a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith("::view-transition") === true), null, { timeout: 4000 }).catch(() => undefined);

const right = (b: Box): number => b.x + b.w;
const bottom = (b: Box): number => b.y + b.h;
const over = (a: Box, b: Box): Box => {
  const [x, y] = [Math.max(a.x, b.x), Math.max(a.y, b.y)];
  return { x, y, w: Math.min(right(a), right(b)) - x, h: Math.min(bottom(a), bottom(b)) - y };
};
/** How much of `b` lies under `a`, in px across; 0 where they only touch. */
const covers = (a: Box, b: Box, by = 8): number => ((o) => (o.w > by && o.h > by ? o.w : 0))(over(a, b));
const px = (n: number): string => `${Math.round(n)} px`;
const many = (n: number, one: string, more = `${one}s`): string => `${n} ${n === 1 ? one : more}`;

// ---- the hand ---------------------------------------------------------------------------------------------------------

/** The hand's cards from left to right, a second row after the first, each with how much of it the next one leaves in sight. */
function rowOf(now: CardsNow): readonly (Face & { readonly sight: number })[] {
  const hand = now.faces.filter((f) => !f.peek && !f.tip && (f.place !== null || f.zone === "hand"));
  const row = [...hand].sort((a, b) => (Math.abs(a.y - b.y) > 0.6 * Math.min(a.h, b.h) ? a.y - b.y : a.x - b.x));
  return row.map((f, i) => {
    const next = row[i + 1];
    const beside = next !== undefined && next.x > f.x && Math.abs(next.y - f.y) <= 0.6 * Math.min(f.h, next.h);
    return { ...f, sight: beside ? Math.min(f.w, next.x - f.x) : f.w };
  });
}

const area = (b: Box): number => b.w * b.h;
/** What is raised for the card pointed at: the page's own larger picture of it, wherever that stands, or itself, larger than it lies or higher, or what the page shows of it no larger. */
function raisedFor(now: CardsNow, uid: string, rest: Face | undefined): Face | null {
  const own = now.faces.filter((f) => f.uid === uid);
  const beside = own.filter((f) => f.peek || (rest !== undefined && f.zone !== rest.zone)).sort((a, b) => area(b) - area(a));
  if (beside[0] !== undefined && (rest === undefined || area(beside[0]) > 1.2 * area(rest))) return beside[0];
  const self = own.find((f) => !f.tip);
  if (self !== undefined && rest !== undefined && (self.w > 1.06 * rest.w || self.y < rest.y - 10)) return self;
  return beside.find((f) => f.peek) ?? null;
}

/** How the page tells which card of its hand is up: it names it, the card itself is larger than it lay, or neither, and the one under the pointer is taken for it. */
type Tells = "name" | "size" | "pointer";

/** A point of a card's place that is its own, under the middle of what is in sight of it. */
function pointOf(row: ReturnType<typeof rowOf>, i: number, w: CardsNow["window"]): { readonly x: number; readonly y: number } {
  const f = row[i]!, at = f.place ?? f;
  return { x: at.x + Math.min(f.sight, at.w) / 2, y: Math.min(w.h - 6, at.y + at.h * 0.55) };
}

const away = async (page: Page, w: CardsNow["window"] | null): Promise<void> => page.mouse.move((w?.w ?? 800) / 2, 4);

/** A fight with a card in hand that draws and can be played as it lies: that card is the hand's first in `save`. */
type Drawer = { readonly save: unknown; readonly uid: string };

/** The first such fight a page offers, found by playing the card; null where none has one. */
async function drawerIn(page: Page, frames: readonly Frame[]): Promise<Drawer | null> {
  const seen = new Set<string>();
  for (const f of frames) {
    const save = structuredClone(f.save), at = f.tags.includes("page:fight") && AT_REST(f.tags) ? fightIn(save) : null;
    if (at === null || at.pending !== null || at.piles.hand.length < 3) continue;
    const hand = at.piles.hand.map((c) => at.deck[c.uid]?.card).sort().join();
    if (seen.has(hand)) continue;
    if (seen.add(hand).size > 30) return null;
    await open(page, f.save);
    const now = await page.evaluate(cardsOnPage), keys = await page.evaluate(() => (window as unknown as Win).__yard.legal().map((l) => l.key));
    const uid = rowOf(now).find((c) => /\bdraws?\b/i.test(c.words) && keys.includes(`play:${c.uid}`))?.uid;
    if (uid === undefined || !(await playedDrew(page, uid))) continue;
    at.piles.hand.sort((a, b) => Number(String(b.uid) === uid) - Number(String(a.uid) === uid));
    return { save, uid };
  }
  return null;
}

/** Plays a card by its key, and whether others have come into the hand for it. */
async function playedDrew(page: Page, uid: string): Promise<boolean> {
  const held = rowOf(await page.evaluate(cardsOnPage)).map((f) => f.uid);
  await page.evaluate((k) => (window as unknown as Win).__yard.act(k), `play:${uid}`);
  await still(page, 8000).catch(() => undefined);
  return rowOf(await atRest(page)).some((f) => !held.includes(f.uid));
}

/** What has become of the card the pointer rests on at `x`: it is no longer up, or up and not under the pointer any more. Null while it stays. `lay`: how it lay at rest. */
async function strayed(page: Page, lay: Face, x: number): Promise<string | null> {
  await page.waitForTimeout(260);
  const now = await atRest(page), up = raisedFor(now, lay.uid, lay);
  if (up === null) return `${lay.name}, pointed at, is no longer up${now.of === null || now.of === lay.uid ? "" : `, but ${now.faces.find((f) => f.uid === now.of)?.name ?? "another"} is`}`;
  const off = Math.max(0, up.x - x, x - right(up));
  return off > 2 ? `${lay.name}, pointed at, goes ${px(off)} from under the pointer` : null;
}

/**
 * A draw as the game makes it: one of `n` cards is played and draws while the pointer rests on another. What became of
 * that one, null where it stayed up; undefined where it could not be seen.
 */
async function drawnBeside(page: Page, d: Drawer, n: number): Promise<string | null | undefined> {
  await away(page, null);
  await page.waitForTimeout(700);
  await open(page, withHand(d.save, n));
  const rest = await atRest(page), row = rowOf(rest), mid = Math.floor(row.length / 2), i = row[mid]?.uid === d.uid ? mid - 1 : mid, lay = row[i];
  if (lay === undefined || row.length < 3) return undefined;
  const p = pointOf(row, i, rest.window);
  await page.mouse.move(p.x - 3, p.y);
  await page.mouse.move(p.x, p.y);
  if ((await strayed(page, lay, p.x)) !== null || !(await playedDrew(page, d.uid))) return undefined;
  const lost = await strayed(page, lay, p.x);
  if (lost !== null) return lost;
  await page.mouse.move(p.x + 2, p.y);
  return strayed(page, lay, p.x + 2);
}

/** One hand, read at rest, beside a raised card, along it and while three are drawn. `elsewhere`: a page without a hand. */
async function handOf(page: Page, fight: Frame, elsewhere: Frame | null, n: number, o: MannersOpts, say: (m: Manner) => void, cannot: (what: string) => void, drawer: () => Promise<Drawer | null>): Promise<boolean> {
  const where = `${n} cards`;
  const lay = async (k: number): Promise<boolean> => {
    const save = withHand(fight.save, k);
    if (save === null) return false;
    await open(page, save);
    return true;
  };
  // What the last hand had up goes back first: which card is up is the page's, and not the save's. And a row that kept its
  // places under the pointer is laid anew a moment after that has left it (ui/hand/use-row.ts `LEFT_MS`).
  if (o.touch !== true) {
    await away(page, null);
    await page.waitForTimeout(700);
  } else if (elsewhere !== null) await open(page, elsewhere.save, elsewhere.tags);
  if (!(await lay(n))) return false;
  const rest = await atRest(page), row = rowOf(rest);
  if (row.length < Math.min(n, 2)) return false;

  // At rest: evenly, and words whole or none.
  const sights = row.slice(0, -1).map((f) => f.sight), spread = Math.max(...sights) - Math.min(...sights);
  // A card as wide as its own words is no less even for that.
  const alike = Math.max(...row.map((f) => f.w)) - Math.min(...row.map((f) => f.w)) < 6;
  if (alike && spread > 6) say({ kind: "uneven", where, what: `from ${px(Math.min(...sights))} to ${px(Math.max(...sights))} of a card in sight`, much: spread });
  const worded = row.filter((f) => f.words !== "" && f.from < f.sight);
  if (worded.length > 1 && worded.length < row.length - 1) say({ kind: "uneven", where, what: `${worded.length} of ${row.length} show their words and the others none`, much: worded.length });
  const half = row.filter((f) => f.words !== "" && f.from < f.sight - 6 && f.to > f.sight + 4), dots = row.filter((f) => f.dots !== null), out = row.filter((f) => f.out !== null && f.from < f.sight);
  if (dots.length > 0) say({ kind: "cut", where, what: `${many(dots.length, "card ends", "cards end")} in three dots ("${dots[0]!.dots}")`, much: 100 * dots.length });
  if (half.length > 0) say({ kind: "cut", where, what: `the words of ${many(half.length, "card")} run on under the next one (${half[0]!.name})`, much: 50 * half.length });
  if (out.length > 0) say({ kind: "cut", where, what: `the words of ${many(out.length, "card")} end at an edge ("${out[0]!.out}")`, much: 40 * out.length });
  for (const [what, end] of [["name", "named"], ["cost", "costed"]] as const) {
    const under = row.filter((f) => f[end] > f.sight + 4);
    if (under.length > 0) say({ kind: "cut", where, what: `the ${what}s of ${many(under.length, "card")} run on under the next one (${under[0]!.name})`, much: 30 * under.length });
  }
  await shoot(page, o, `${where}`, row);

  // One raised: whole, larger, and over nobody.
  let tells: Tells = "pointer";
  for (const i of [...new Set([0, Math.floor(n / 2), row.length - 2, row.length - 1])].filter((i) => i >= 0 && i < row.length)) {
    const p = pointOf(row, i, rest.window), uid = row[i]!.uid;
    if (o.touch === true) {
      if (i !== Math.floor(n / 2)) continue;
      await page.touchscreen.tap(p.x, p.y);
    } else {
      await away(page, rest.window);
      await atRest(page);
      await page.mouse.move(p.x - 3, p.y);
      await page.mouse.move(p.x, p.y);
    }
    await page.waitForTimeout(260);
    const now = await atRest(page), up = raisedFor(now, uid, row[i]);
    const said = `${row[i]!.name} pointed at`;
    if (i === Math.floor(n / 2)) await shoot(page, o, `${where}, one up`, row);
    if (up === null) {
      say({ kind: "flat", where, what: `${said}: nothing of it comes up`, much: 1 });
      continue;
    }
    tells = now.of !== null ? "name" : up.uid === uid && (up.zone === "hand" || up.place !== null) ? "size" : tells;
    if (area(up) < 1.2 * area(row[i]!) && o.touch !== true) say({ kind: "flat", where, what: `${said} is no larger: ${px(up.w)} wide, and ${px(row[i]!.w)} in the row`, much: 1 });
    if (up.shown.w < up.w - 3 || up.shown.h < up.h - 3) say({ kind: "cut", where, what: `${said} is cut by the window: ${px(up.shown.w)} by ${px(up.shown.h)} of ${px(up.w)} by ${px(up.h)}`, much: 60 });
    if (up.out !== null || up.dots !== null) say({ kind: "cut", where, what: `${said}: its words end at "${up.out ?? up.dots}"`, much: 90 });
    const least = o.touch === true ? LEAST_PHONE : LEAST_PX;
    if (up.least !== null && up.least < least - 0.3) say({ kind: "small", where, what: `${said}: its words are ${up.least.toFixed(1)} px`, much: least - up.least });
    const beside = rowOf(now), less = row.flatMap((f, k) => {
      const at = beside.find((x) => x.uid === f.uid);
      if (k === i || at === undefined) return [];
      const strip = { x: at.x, y: at.y, w: at.sight, h: at.h }, lost = f.sight - (at.sight - (up.peek || up.y < f.y - 10 || up.w > f.w * 1.06 ? covers(up, strip, 2) : 0));
      return lost > 8 ? [{ name: f.name, lost }] : [];
    });
    const worst = less.sort((a, b) => b.lost - a.lost)[0];
    if (worst !== undefined) say({ kind: "covered", where, what: `with ${row[i]!.name} up, ${worst.name} shows ${px(worst.lost)} less${less.length > 1 ? ` and ${many(less.length - 1, "other")} too` : ""}`, much: worst.lost });
  }
  if (o.touch === true) return true;

  await along(page, row, rest, tells, where, say);

  // Three drawn while the pointer rests: the same fight with one card more each time, which most hands take as a draw.
  await away(page, rest.window);
  await atRest(page);
  const i = Math.floor(n / 2), p = pointOf(row, i, rest.window), rests = row[i]!;
  await page.mouse.move(p.x - 3, p.y);
  await page.mouse.move(p.x, p.y);
  let lost = await strayed(page, rests, p.x);
  if (lost !== null) return true;
  for (const more of [1, 2, 3]) {
    if (lost !== null || !(await lay(n + more))) break;
    // As the mouse rests, and as a hand on it stirs.
    lost = await strayed(page, rests, p.x + 2 * ((more + 1) % 2));
    if (lost !== null) break;
    await page.mouse.move(p.x + 2 * (more % 2), p.y);
    lost = await strayed(page, rests, p.x + 2 * (more % 2));
  }
  if (lost === null) return true;
  // Some hands begin anew with every save (2026-12-24: one said to let go kept its card at every draw), so a draw as the game makes it decides.
  const d = await drawer(), drawn = d === null ? undefined : await drawnBeside(page, d, n);
  if (drawn === undefined) cannot("a card drawn under the pointer: this hand lets go of its card as a save is opened, and no card that draws was found to play");
  else if (drawn !== null) say({ kind: "jumps", where, what: `as others are drawn ${drawn}`, much: 500 });
  return true;
}

/** Along the hand with the pointer, there and back: each card is read once, in its order, with nothing between. */
async function along(page: Page, row: ReturnType<typeof rowOf>, rest: CardsNow, tells: Tells, where: string, say: (m: Manner) => void): Promise<void> {
  // A hand in two rows is walked in its first.
  const line = row.filter((f) => Math.abs(f.y - row[0]!.y) <= 0.6 * row[0]!.h), places = line.map((f) => f.place ?? f);
  const y = pointOf(row, 0, rest.window).y, from = places[0]!.x + 3, to = right(places.at(-1)!) - 3, step = (to - from) / Math.max(1, Math.round((to - from) / 14));
  await away(page, rest.window);
  await atRest(page);
  await page.evaluate(({ tells, lay }) => {
    const w = window as unknown as { __read: (string | null)[]; __reading: number };
    const faceOf = (uid: string): HTMLElement | null => {
      const at = document.querySelector<HTMLElement>(`[data-card-zone="hand"][data-card-uid="${uid}"], [data-hand-card] [data-card-uid="${uid}"]`);
      return at?.querySelector<HTMLElement>("[data-card]") ?? at;
    };
    const now = (): string | null => {
      const e = document.querySelector<HTMLElement>("[data-raised], [data-peek]");
      const of = e?.dataset["raised"] || e?.dataset["peekOf"];
      if (of) return of;
      if (tells === "size") {
        // Of one that grows and one that goes back it is the larger.
        const grown = lay.map((f) => ((r) => ({ uid: f.uid, by: r === undefined ? 0 : Math.max(r.width / f.w - 1.06, (f.y - 10 - r.y) / f.h) }))(faceOf(f.uid)?.getBoundingClientRect())).sort((a, b) => b.by - a.by)[0];
        return grown === undefined || grown.by <= 0 ? null : grown.uid;
      }
      const c = document.querySelector<HTMLElement>('[data-hand-card]:hover, [data-card-zone="hand"][data-card-uid]:hover');
      return c?.dataset["handCard"] ?? c?.dataset["cardUid"] ?? null;
    };
    w.__read = [];
    const look = (): void => {
      const of = now();
      if (w.__read.at(-1) !== of) w.__read.push(of);
      w.__reading = requestAnimationFrame(look);
    };
    look();
  }, { tells, lay: row.map(({ uid, y, w, h }) => ({ uid, y, w, h })) });
  const go = async (a: number, by: number, slow: boolean): Promise<readonly (string | null)[]> => {
    // The quick way ended on its last card, which is not where the slow one begins.
    if (slow) {
      await away(page, rest.window);
      await atRest(page);
    }
    await page.evaluate(() => void ((window as unknown as { __read: unknown[] }).__read.length = 0));
    for (let k = 0; k <= Math.round((to - from) / step); k++) {
      await page.mouse.move(a + k * by, y);
      if (slow) await page.evaluate(() => new Promise(requestAnimationFrame));
    }
    await page.waitForTimeout(160);
    return page.evaluate(() => (window as unknown as { __read: (string | null)[] }).__read.slice());
  };
  /** What a way along it did wrong, and how much; null where each card was read once, in its order. */
  const wrongIn = (read: readonly (string | null)[], want: readonly string[]): readonly [string, number] | null => {
    // Before the first card is read, none is.
    const got = read[0] === null ? read.slice(1) : read, cards = got.filter((u) => u !== null), missed = want.filter((u) => !cards.includes(u));
    if (missed.length > 0) return [`${missed.slice(0, 3).map((u) => line.find((f) => f.uid === u)!.name).join(", ")} ${missed.length === 1 ? "is" : "are"} passed over`, 100 * missed.length];
    const again = cards.find((u, i) => cards.indexOf(u) !== i);
    if (again !== undefined) return [`it goes back to ${line.find((f) => f.uid === again)?.name ?? "one"} (${cards.length} cards for ${want.length})`, 10 * (cards.length - want.length)];
    return got.length > cards.length ? [`between two cards none is up, ${many(got.length - cards.length, "time")}`, got.length - cards.length] : null;
  };
  const order = line.map((f) => f.uid);
  for (const [way, a, by, want] of [["along it", from, step, order], ["back", to, -step, [...order].reverse()]] as const) {
    // On a busy machine a slow picture may pass a card over: what is wrong is so at a picture a step as well.
    const wrong = wrongIn(await go(a, by, false), want) === null ? null : wrongIn(await go(a, by, true), want);
    if (wrong !== null) say({ kind: "skips", where, what: `${way}: ${wrong[0]}`, much: wrong[1] });
  }
  // In three quick moves from one card to another: the one it comes to rest on is up.
  const quick: string[] = [];
  for (const [a, z] of [[4, 0], [1, 5], [line.length - 2, Math.floor(line.length / 2) - 1]] as const) {
    if (line[a] === undefined || line[z] === undefined || a === z) continue;
    const point = (i: number, into: number): number => places[i]!.x + Math.min(line[i]!.sight, places[i]!.w) * into;
    await page.mouse.move(point(a, 0.5), y);
    await page.waitForTimeout(200);
    for (const k of [1, 2, 3]) await page.mouse.move(point(a, 0.5) + ((point(z, 0.6) - point(a, 0.5)) * k) / 3, y);
    await page.waitForTimeout(260);
    const got = await page.evaluate(() => (window as unknown as { __read: (string | null)[] }).__read.at(-1) ?? null);
    if (got !== line[z]!.uid) quick.push(`${line.find((f) => f.uid === got)?.name ?? "none"} is up and not ${line[z]!.name}`);
  }
  if (quick.length > 0) say({ kind: "skips", where, what: `after three quick moves ${quick[0]!}`, much: 50 * quick.length });
  await page.evaluate(() => cancelAnimationFrame((window as unknown as { __reading: number }).__reading));
}

// ---- the lists --------------------------------------------------------------------------------------------------------

/** From so many of the run's own cards on, a page is a list of them; from so many others on, it offers some. */
const A_LIST = 4, AN_OFFER = 2;
/** Controls that open no cards, and those that leave the page. */
const NO_LIST = /settings|rules|credits|wiki|story|undo|map|again|run|start|title|back|leave|quit|sound|music|full|end|skip|continue|hint|guide|lesson|scroll|pass|^aim$|^answer$|^(?:plot|deal|trade)-|^(?:pick-out|read-out|closer):/i;
/** Answers that take, pay or go on: none of them opens a list. */
const GOES_ON = /^(?:travel|take|skip|buy|leave|trade|remove|upgrade|choose|play|end|start|again)/;

type Listed = { readonly name: string; readonly cards: readonly Face[]; readonly now: CardsNow; readonly own: boolean };
/** The uids of the cards the run holds, each with its tier. A game's observation is its own, so its deck is looked for. Run in the page: it stands alone. */
function deckNow(): Readonly<Record<string, number>> {
  type Card = { readonly uid: number; readonly tier?: number };
  const find = (o: unknown, deep: number): readonly Card[] | null => {
    if (typeof o !== "object" || o === null || deep > 5) return null;
    const at = (o as { readonly deck?: unknown }).deck;
    if (Array.isArray(at) && at.length > 0 && typeof at[0] === "object" && at[0] !== null && "uid" in at[0]) return at as readonly Card[];
    for (const v of Object.values(o)) {
      const got = Array.isArray(v) ? null : find(v, deep + 1);
      if (got !== null) return got;
    }
    return null;
  };
  return Object.fromEntries((find((window as unknown as Win).__yard.observation(), 0) ?? []).map((c) => [String(c.uid), c.tier ?? 0]));
}

/** The cards that stand in a list on the page: every face but the hand's, one shown large, and one in an explanation. */
function listOn(now: CardsNow, name: string, held: Readonly<Record<string, number>>): Listed | null {
  const cards = now.faces.filter((f) => f.open && !f.peek && !f.tip && f.zone !== "hand" && f.place === null && f.shown.w > 0.3 * f.w);
  const alike = (of: readonly Face[]): readonly Face[] => {
    // One that stands large beside the others is none of the list.
    const middle = [...of].sort((a, b) => a.w - b.w)[Math.floor(of.length / 2)];
    return middle === undefined ? [] : of.filter((f) => Math.abs(f.w - middle.w) < 0.12 * middle.w);
  };
  const own = alike(cards.filter((f) => f.uid in held));
  if (own.length >= A_LIST) return { name, cards: own, now, own: true };
  const offered = alike(cards.filter((f) => !(f.uid in held)));
  return offered.length >= AN_OFFER ? { name, cards: offered, now, own: false } : null;
}
/** What a list is, wherever it is met: where its cards are said to lie, and what a press on one does. */
const signOf = (l: Listed): string => `${l.own} ${l.now.over ?? ""} ${[...new Set(l.cards.map((f) => f.zone))].sort().join()} ${(l.cards.find((f) => f.action !== null)?.action ?? "").replace(l.own ? /\d+/g : /:.*$/, "#")}`;

/** What a list says at rest, and what it does for the one pointed at. */
async function listRead(page: Page, list: Listed, o: MannersOpts, say: (m: Manner) => void): Promise<void> {
  const where = `the ${list.name}`, whole = list.cards.filter((f) => f.shown.h > 0.95 * f.h && f.shown.w > 0.95 * f.w);
  const dots = whole.filter((f) => f.dots !== null), out = whole.filter((f) => f.out !== null), bare = whole.filter((f) => f.words === "");
  if (dots.length > 0) say({ kind: "cut", where, what: `${many(dots.length, "card ends", "cards end")} in three dots ("${dots[0]!.dots}")`, much: 100 * dots.length });
  if (out.length > 0) say({ kind: "cut", where, what: `the words of ${many(out.length, "card")} end at an edge ("${out[0]!.out}")`, much: 40 * out.length });
  if (bare.length > whole.length / 2) say({ kind: "wordless", where, what: `${bare.length} of ${whole.length} cards show no words`, much: bare.length });
  const small = whole.filter((f) => f.least !== null && f.least < LEAST_PX - 0.3);
  if (small.length > 0) say({ kind: "small", where, what: `words of ${Math.min(...small.map((f) => f.least!)).toFixed(1)} px on ${small.length} of ${whole.length} cards`, much: LEAST_PX - Math.min(...small.map((f) => f.least!)) });
  if (!list.own) return shoot(page, o, where, null);

  /** Equal cards that stand there each by itself. Two piles in one drawer may each hold one. */
  const twice = (cards: readonly Face[]): void => {
    const kinds = new Map<string, number>();
    for (const f of cards) kinds.set(`${f.name}|${f.words}|${f.among}`, (kinds.get(`${f.name}|${f.words}|${f.among}`) ?? 0) + 1);
    const more = [...kinds].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
    if (more.length > 0) say({ kind: "twice", where, what: `${more[0]![0].split("|")[0]} stands there ${more[0]![1]} times${more.length > 1 ? `, and ${many(more.length - 1, "other")} more than once` : ""}`, much: more[0]![1] });
  };
  if (o.touch === true || whole.length < 2) {
    twice(list.cards);
    return shoot(page, o, where, null);
  }
  const read = new Map<Face, CardsNow>();
  const point = async (f: Face): Promise<CardsNow> => {
    const had = read.get(f);
    if (had !== undefined) return had;
    await page.mouse.move(f.x + f.w / 2 - 3, f.y + f.h * 0.6);
    await page.mouse.move(f.x + f.w / 2, f.y + f.h * 0.6);
    await page.waitForTimeout(650);
    const now = await atRest(page);
    read.set(f, now);
    return now;
  };
  const same = (a: Box, b: Box): boolean => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  // Where one card stands and then another, as the pointer goes on, is the place beside the list and no card of it, even where it is no larger.
  const ends = [await point(whole[0]!), await point(whole.at(-1)!)];
  const places = list.cards.filter((f) => new Set(ends.map((now) => now.faces.find((g) => !g.tip && same(f, g) && Math.abs(f.w - g.w) < 2) ?? f).map((g) => `${g.uid} ${g.name}`)).size > 1);
  const cards = list.cards.filter((f) => !places.includes(f)), those = whole.filter((f) => !places.includes(f));
  twice(cards);
  if (those.length < 2) return shoot(page, o, where, null);

  // The first, and one of another row or as far off as the list goes.
  const first = those[0]!, second = those.find((f) => Math.abs(f.y - first.y) > 0.5 * first.h && Math.abs(f.x - first.x) > 0.5 * first.w) ?? those.at(-1)!;
  const large: (Face | null)[] = [];
  let [worst, by, pair, marked]: [number, string, number, boolean] = [0, "", 0, false];
  for (const f of [first, second]) {
    const now = await point(f), plain = (g: Face): string => g.name.replace(/\+$/, "").trim();
    // Its own place in the list grown, or a face of it anywhere else that is larger than the list's.
    const shows = now.faces.filter((g) => (g.uid === f.uid || plain(g) === plain(f)) && (area(g) > 1.2 * area(f) || places.some((p) => same(p, g)))).sort((a, b) => area(b) - area(a));
    // Beside today's card its better version may stand, and larger: where today's stands is the place.
    const stand = shows.filter((g) => !g.tip);
    large.push(stand.find((g) => !g.marked && g.name.endsWith("+") === f.name.endsWith("+")) ?? stand[0] ?? shows[0] ?? null);
    const beside = shows.filter((g) => !g.tip || shows.every((x) => x.tip));
    if (beside.length > pair) pair = beside.length;
    marked ||= beside.some((g) => g.marked);
    const under = cards.filter((g) => g !== f && !same(g, f));
    for (const [b, what] of [...shows.map((g) => [g, g.tip ? "its note" : "the large one"] as const), ...now.tips.map((t) => [t, "its note"] as const)]) {
      const lies = under.filter((g) => covers(b, g.shown) > 0).length;
      if (lies > worst) [worst, by] = [lies, what];
    }
  }
  const [a, b] = large as [Face | null, Face | null];
  if (a === null || b === null) say({ kind: "flat", where, what: `${(a === null ? first : second).name} pointed at stands large nowhere`, much: 1 });
  else {
    if (area(a) < 1.2 * area(first) && area(b) < 1.2 * area(second)) say({ kind: "flat", where, what: `the one pointed at stands beside the list no larger than in it: ${px(b.w)} wide, and ${px(second.w)} in the list`, much: 1 });
    if (Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > 6) say({ kind: "wanders", where, what: `the large one stands ${px(Math.hypot(a.x - b.x, a.y - b.y))} from where the last one stood`, much: Math.hypot(a.x - b.x, a.y - b.y) });
  }
  if (worst > 0) say({ kind: "covered", where, what: `${by} lies over ${many(worst, "other card")}`, much: 20 * worst });
  await shoot(page, o, where, null);
  const key = b === null ? null : await actionOf(page, second);
  if (key !== null && (await does(page, second, key)) === "upgrade" && (pair < 2 || !marked)) say({ kind: "unmarked", where, what: pair < 2 ? "today's card and tomorrow's do not stand side by side" : "nothing marks what changes", much: 1 });
}

/** The action a card of a list is there for: its own, or, where a press only picks it, that of the button beside the list. */
async function actionOf(page: Page, f: Face): Promise<string | null> {
  if (f.action !== null) return f.action;
  const pick = page.locator(`[data-control="pick-out:${f.uid}"]`).filter({ visible: true }).first();
  if ((await pick.count()) === 0) return null;
  await pick.click({ timeout: 2500 }).catch(() => undefined);
  return page.evaluate(() => document.querySelector("[data-list-act] [data-action-key], [data-control=take-out][data-action-key]")?.getAttribute("data-action-key") ?? null);
}

/** What the action a card of a list is there for comes to: it makes that card better, takes it out, or neither. The page is another one after it. */
async function does(page: Page, f: Face, key: string): Promise<"upgrade" | "remove" | null> {
  const was = (await page.evaluate(deckNow))[f.uid];
  const done = await page.evaluate(async (key) => (await (window as unknown as Win).__yard.act(key)).ok, key);
  if (was === undefined || !done) return null;
  const now = (await page.evaluate(deckNow))[f.uid];
  return now === undefined ? "remove" : now > was ? "upgrade" : null;
}

/** Every list the game has: what opens over a fight, the pages that show many cards, and what a stop's controls and answers lead to. */
async function lists(page: Page, frames: readonly Frame[], o: MannersOpts, say: (m: Manner) => void): Promise<readonly string[]> {
  const names: string[] = [], met = new Set<string>();
  /** Reads the list that stands there now, once however it is reached: whether there is one. */
  const read = async (name: string): Promise<boolean> => {
    if (listOn(await page.evaluate(cardsOnPage), name, await page.evaluate(deckNow)) === null) return false;
    const list = listOn(await atRest(page), name, await page.evaluate(deckNow));
    if (list === null) return false;
    if (met.has(signOf(list))) return true;
    met.add(signOf(list));
    names.push(name);
    await listRead(page, list, o, say);
    return true;
  };
  const press = async (control: string): Promise<boolean> => {
    const at = page.locator(`[data-control="${control}"]`).filter({ visible: true }).first();
    try {
      await (o.touch === true ? at.tap({ timeout: 2500 }) : at.click({ timeout: 2500 }));
      return true;
    } catch {
      return false;
    }
  };
  const tried = new Set<string>();
  const controls = async (): Promise<readonly string[]> => {
    const all = await page.evaluate(() => [...document.querySelectorAll("[data-control]:not([data-action-key]):not(:disabled)")].filter((e) => e.checkVisibility() && e.closest('[data-zone="hand"]') === null).map((e) => e.getAttribute("data-control")!));
    return [...new Set(all)].filter((c) => !NO_LIST.test(c) && !tried.has(c));
  };
  /** Presses what may open a list on this page, each control once in the whole game. */
  const openAll = async (again: () => Promise<void>, name: (control: string) => string): Promise<void> => {
    for (const control of (await controls()).slice(0, 8)) {
      tried.add(control);
      await again();
      const before = await page.evaluate(cardsOnPage);
      if (!(await press(control))) continue;
      await page.waitForTimeout(300);
      const now = await atRest(page);
      if (now.over !== before.over || now.faces.length > before.faces.length) await read(name(now.over?.replace(/^drawer:/, "") ?? control));
      if (o.touch !== true) await away(page, now.window);
    }
  };
  const said = (s: string): string => s.replace(/[-_:]+/g, " ").trim();

  // What a fight's own controls open: the deck and the piles, each holding something.
  const fight = fullestFight(frames), save = fight === null ? null : withHand(fight.save, 5, 9);
  if (save !== null) {
    const again = (): Promise<void> => open(page, save);
    await again();
    await openAll(again, said);
  }
  // Each kind of page that is no fight, once: what stands on it, what its controls open and what its answers bring.
  const seen = new Set<string>();
  for (const f of frames) {
    const kind = f.tags.find((t) => t.startsWith("page:"))?.slice(5);
    if (f.save === null || kind === undefined || /^(?:fight|ending|over|title)$/.test(kind) || !AT_REST(f.tags)) continue;
    const key = `${f.tags.map((t) => t.replace(/[\d%].*$/, "")).join(" ")} ${f.id.replace(/[-_+]?(?:a?\d.*)$/, "").replace(/-(?:poor|first|late|mid|last)$/, "")}`;
    if (seen.has(key) || seen.size >= 30) continue;
    seen.add(key);
    try {
      const again = (): Promise<void> => open(page, f.save, f.tags);
      await again();
      await read(said(f.id));
      if (kind === "reward") continue;
      await again();
      await openAll(again, (c) => `${said(c)} (${said(f.id)})`);
      const ahead = await page.evaluate(() => {
        const y = (window as unknown as Win).__yard, names = new Map(y.legal().map((l) => [l.key, l.name]));
        return y.ahead().filter((a) => a.options >= 4 && a.state !== y.here()).map((a) => ({ key: a.key, name: names.get(a.key) ?? a.key }));
      });
      const kinds = [...new Map(ahead.filter((a) => !GOES_ON.test(a.key)).map((a) => [a.key.replace(/\d+/g, "#"), a]))].filter(([k]) => !tried.has(k)).slice(0, 4);
      for (const [k, a] of kinds) {
        tried.add(k);
        await again();
        await page.evaluate(async (key) => void (await (window as unknown as Win).__yard.act(key)), a.key);
        await still(page, 8000).catch(() => undefined);
        // The page it came from stands for a moment as it turns.
        await page.waitForTimeout(350);
        await read(`${a.name.toLowerCase()} (${said(f.id)})`);
      }
    } catch (e) {
      if (page.isClosed()) throw e;
    }
  }
  return names;
}

// ---- pictures and lines -----------------------------------------------------------------------------------------------

async function shoot(page: Page, o: MannersOpts, name: string, row: readonly Box[] | null): Promise<void> {
  if (o.pictures === undefined) return;
  const w = page.viewportSize()!;
  // A hand's picture is what stands over it as well: from well over its top to the window's foot, and all of a phone's.
  const top = row === null || row.length === 0 || o.touch === true ? 0 : Math.max(0, Math.min(...row.map((f) => f.y)) - 0.28 * w.height);
  const png = await page.screenshot({ clip: { x: 0, y: top, width: w.width, height: w.height - top }, animations: "allow" }).catch(() => null);
  if (png !== null) o.pictures({ name, png });
}

/** All of it on one page: what each hand and list does wrong, and which were read. */
export async function mannersOf(page: Page, o: MannersOpts = {}): Promise<MannersRead> {
  const frames = o.frames ?? ((await page.evaluate(() => (window as unknown as Win).__yard.frames())) as readonly Frame[]);
  const found: Manner[] = [], hands: number[] = [], unread = new Set<string>();
  const say = (m: Manner): void => void found.push(m);
  const fight = fullestFight(frames), elsewhere = frames.find((f) => f.save !== null && f.tags.some((t) => /^page:(?!fight|title|ending|over)/.test(t)) && AT_REST(f.tags)) ?? null;
  let draws: Promise<Drawer | null> | null = null;
  const drawer = (): Promise<Drawer | null> => (draws ??= drawerIn(page, frames));
  const asked = o.counts ?? [5, 8, 10, 12];
  if (fight !== null) for (const n of asked) if (await handOf(page, fight, elsewhere, n, o, say, (what) => unread.add(what), drawer)) hands.push(n);
  // A game with rules of its own keeps its cards where none is found, and a hand nobody laid has no fault to show.
  const never = asked.filter((n) => !hands.includes(n));
  if (never.length > 0) unread.add(hands.length > 0 ? `a hand of ${never.join(" or ")} cards: the page showed none` : `its hand: ${fight === null ? "no saved page of it is a fight that holds cards in the way this command knows" : "the page showed no cards of the hands laid on it"}`);
  return { hands, lists: await lists(page, frames, o, say), found, unread: [...unread] };
}

/** What was found, one line a kind, the worst place of each first: `at` is said behind each place (a window's size). */
export function mannerLines(found: readonly (Manner & { readonly at?: string })[]): readonly string[] {
  return MANNERS.flatMap((kind) => {
    const of = found.filter((m) => m.kind === kind).sort((a, b) => b.much - a.much), worst = of[0];
    if (worst === undefined) return [];
    const at = (m: (typeof of)[number]): string => `${m.where}${m.at === undefined ? "" : ` at ${m.at}`}`;
    const others = [...new Set(of.map(at))].filter((s) => s !== at(worst));
    return [`${kind}: ${at(worst)}: ${worst.what}${others.length === 0 ? "" : `; also ${others.slice(0, 4).join(", ")}${others.length > 4 ? ` and ${others.length - 4} more` : ""}`}`];
  });
}

/** That nothing is wrong, said of what was looked at and of no more; null where something is, or where nothing was looked at. */
export function allWell({ hands, lists, found }: Omit<MannersRead, "unread">): string | null {
  if (found.length > 0 || hands.length + lists.length === 0) return null;
  return `nothing is covered, cut${hands.length === 0 ? " or too small" : ", too small or jumps"}${hands.length === 0 ? " in its lists" : lists.length === 0 ? " in its hand" : ""}`;
}
export const unreadLines = (unread: readonly string[]): readonly string[] => unread.map((what) => `not looked at: ${what}`);

/** The findings of an open page as lines, for whoever has one open, and what could not be looked at: none where the manners are kept. */
export async function cardManners(page: Page, o: MannersOpts = {}): Promise<readonly string[]> {
  const { found, unread } = await mannersOf(page, o);
  return [...mannerLines(found), ...unreadLines(unread)];
}
