// A click never spends a card (the owner, 2026-12-12, every game): "If I pick a card I should be able to drop it back in my
// hand unless I've moved it into the play area ... I need to drag it fully to make it clear that I want to play, instead
// of releasing it back into my hand just because I'm clicking." This walk holds a fight's hand to it, one card at a time,
// on a page the harness's hand pass has loaded (loops/hand-facts.ts), by the mouse or by a finger:
//
// - the card is pressed, and pressed again in the same place;
// - it is lifted by a drag well past the hand and let go over the hand, where it was taken from;
// - it is lifted and let go where nothing takes a card (no drop within reach, outside the hand).
//   After each the game is where it was (its revision, which every step and every undo moves, and what the player sees:
//   the hand, the energy, the turn), and the card is still drawn in the hand.
// - then the ways that must still play it, for a card that can be played now: dragged onto the place its gesture names
//   (page.ts `ShellHooks.gesture`), and picked by a press and then its place pressed: a control outside the hand that
//   carries one of the card's own actions, drawn so that a player sees it. The frame is loaded again after each.
//
// While the engine waits on a choice from the hand, a press on a card answers the choice: those frames are not walked.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { seenPoint } from "./drive.ts";
import type { Finger } from "./input/finger.ts";
import { finger, tap } from "./input/finger.ts";
import { holding } from "./holding.ts";

type Win = { __yard: ShellHooks };
type Point = { readonly x: number; readonly y: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

export const HAND_VERSION = 2;

/** The ways a hand is walked: a mouse on the desk, and a finger (in WebKit, the phone's own engine). */
export type HandWay = "mouse" | "finger";

/** What a try on one card found wrong. */
export type HandFaultKind =
  /** A press (the first, or the second in the same place) moved the game. */
  | "click-spends"
  /** After the two presses the card is not drawn in the hand, though the game is where it was. */
  | "click-hides"
  /** Let go over the hand, or where nothing takes it, the card did not go back. */
  | "let-go-spends"
  /** A drag onto its own place did not play it. */
  | "drag-dead"
  /** Picked, the card's place is on no page: no control outside the hand carries an action of it. */
  | "place-unshown"
  /** Its place is there and the page looks no different at it. */
  | "place-unseen"
  /** Its place pressed, the card was not played. */
  | "place-dead";
export type HandFault = { readonly kind: HandFaultKind; readonly what: string };

/** One card walked on one frame. */
export type HandCard = {
  readonly uid: number;
  readonly name: string;
  /** How many of the engine's legal actions play it now, by a drag from the hand. */
  readonly plays: number;
  /** Whether a point of it could be pressed. */
  readonly reached: boolean;
  /** Where it was let go with nothing to take it, or null where the page has no such place. */
  readonly away: Point | null;
  /** The ways that play it, where they were tried here: played or not; absent when another frame tried the card. */
  readonly drag?: boolean;
  readonly place?: boolean;
  readonly faults: readonly HandFault[];
};

/** One way's walk of a game's fights. */
export type HandWayRead = {
  readonly way: HandWay;
  readonly browser: string;
  readonly size: string;
  readonly frames: readonly { readonly frame: string; readonly cards: readonly HandCard[] }[];
  /** Fights not walked, each with why (a choice from the hand pending, an empty hand). */
  readonly passed: readonly { readonly frame: string; readonly why: string }[];
  readonly blind: string | null;
  readonly failed: readonly string[];
};
export type HandIndex = { readonly walker: string; readonly form: "phone" | "desk"; readonly ways: readonly HandWayRead[]; readonly ms: number };
/** What the hand pass writes: the game, the build it walked, and the walk. */
export type HandFile = { readonly game: string; readonly build: string; readonly index: HandIndex };

/** The hand's cards on the page now: drawn in the hand's zone, not a copy a drag carries. */
export const HAND_CARD = '[data-card-uid][data-card-zone="hand"]:not([data-drag-ghost] *):not([data-drag-back] *)';
export const cardSel = (uid: number): string => `[data-card-uid="${uid}"][data-card-zone="hand"]:not([data-drag-ghost] *):not([data-drag-back] *)`;

/** How long the page is given to answer a press or a release: past the spring back of a card let go (ui/drag.ts BACK_MS). */
const AFTER_MS = 260;
/** How long a play is waited for. */
const PLAY_MS = 3000;
/** How far past a drop's edge a card still lands on it (ui/drag.ts SLOP), and a little more. */
const CLEAR = 30;

export type HandRead = { readonly cards: readonly { readonly uid: number; readonly name: string; readonly plays: readonly { readonly key: string; readonly to: string }[] }[]; readonly pending: string | null; readonly kind: string | null; readonly over: string | null };

/** The hand as the page draws it now, each card with the actions a drag of it makes. */
export const readHand = (page: Page): Promise<HandRead> =>
  page.evaluate((sel) => {
    const y = (window as unknown as Win).__yard;
    const drags: { readonly key: string; readonly from: string; readonly to: string }[] = [];
    const parts = (g: Gesture | null): readonly Gesture[] => (g === null ? [] : g.kind === "steps" ? g.steps.flatMap(parts) : [g]);
    for (const l of y.legal()) for (const g of parts(y.gesture(l.key))) if (g.kind === "drag") drags.push({ key: l.key, from: g.from, to: g.to });
    const seen = new Set<number>();
    const cards = [...document.querySelectorAll(sel)].flatMap((el) => {
      const uid = Number(el.getAttribute("data-card-uid"));
      if (seen.has(uid)) return [];
      seen.add(uid);
      return [{ uid, name: el.getAttribute("data-card") ?? el.closest("[aria-label]")?.getAttribute("aria-label") ?? (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40), plays: drags.filter((d) => el.matches(d.from)).map((d) => ({ key: d.key, to: d.to })) }];
    });
    return { cards, pending: document.body.getAttribute("data-pending"), kind: document.body.getAttribute("data-page-kind"), over: document.body.getAttribute("data-page-over") };
  }, HAND_CARD);

type Now = { readonly revision: number; readonly here: string | null };
const now = (page: Page): Promise<Now> => page.evaluate(() => ({ revision: (window as unknown as Win).__yard.revision(), here: (window as unknown as Win).__yard.here() }));
const same = (a: Now, b: Now): boolean => a.revision === b.revision && a.here === b.here;
/** A point of the card a pointer presses, its row scrolled to it first where the hand holds more than it shows. */
const cardPoint = async (page: Page, sel: string): Promise<Point | null> => {
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "nearest", inline: "nearest" }), sel);
  return seenPoint(page, sel);
};
const inHand = async (page: Page, uid: number): Promise<boolean> => (await page.locator(cardSel(uid)).count()) > 0;

/** The mouse or a finger, as the walk uses either: a press, and a drag through points. */
type Hand = { press(p: Point): Promise<void>; down(p: Point): Promise<void>; move(p: Point): Promise<void>; up(): Promise<void> };

export async function handOf(page: Page, way: HandWay, browserName: string): Promise<Hand> {
  if (way === "mouse")
    return {
      press: (p) => page.mouse.click(p.x, p.y),
      down: async (p) => {
        await page.mouse.move(p.x, p.y);
        await page.mouse.down();
      },
      move: (p) => page.mouse.move(p.x, p.y),
      up: () => page.mouse.up(),
    };
  const f: Finger = await finger(page, browserName);
  return { press: (p) => tap(f, p), down: (p) => f.down(p), move: (p) => f.move(p), up: () => f.up() };
}

const between = (a: Point, b: Point, n: number): Point[] => Array.from({ length: n }, (_, i) => ({ x: a.x + ((b.x - a.x) * (i + 1)) / n, y: a.y + ((b.y - a.y) * (i + 1)) / n }));

/** Where a card lifted off `from` stands well past the hand: over the middle of what is above the hand. */
const liftTo = (page: Page, from: Point): Promise<Point> =>
  page.evaluate((from) => {
    const hand = document.querySelector('[data-zone="hand"]')?.getBoundingClientRect();
    return { x: from.x, y: Math.max(8, (hand?.top ?? from.y) * 0.5) };
  }, from);

/**
 * A place on the window where nothing takes a card: outside the hand and past the reach of every drop drawn now, the
 * nearest to the hand's top first (a card let go just short of the play area). Null where the drops leave none.
 */
const awayPoint = (page: Page): Promise<Point | null> =>
  page.evaluate((clear) => {
    const grown = (r: DOMRect, by: number) => (x: number, y: number) => x >= r.left - by && x <= r.right + by && y >= r.top - by && y <= r.bottom + by;
    const hand = document.querySelector('[data-zone="hand"]')?.getBoundingClientRect();
    const taken = [...document.querySelectorAll("[data-drop]")].map((d) => grown(d.getBoundingClientRect(), clear));
    if (hand !== undefined) taken.push(grown(hand, 4));
    const mid = { x: hand === undefined ? innerWidth / 2 : hand.left + hand.width / 2, y: hand?.top ?? innerHeight };
    let best: { x: number; y: number; d: number } | null = null;
    for (let y = 6; y < innerHeight - 4; y += 10)
      for (let x = 6; x < innerWidth - 4; x += 14) {
        if (taken.some((t) => t(x, y))) continue;
        const d = Math.hypot(x - mid.x, y - mid.y);
        if (best === null || d < best.d) best = { x, y, d };
      }
    return best === null ? null : { x: best.x, y: best.y };
  }, CLEAR);

/**
 * The controls outside the hand that carry one of `keys` now, those in sight: a point of each that is its own, its box,
 * and whether anything of it is drawn (a line, a ground, a shadow, words or a drawing of its own or of what stands in it).
 */
const placesOf = (page: Page, keys: readonly string[]): Promise<{ readonly key: string; readonly at: Point; readonly box: Box; readonly drawn: boolean }[]> =>
  page.evaluate((keys) => {
    const clearInk = (c: string) => c === "transparent" || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
    const drawnSelf = (el: Element): boolean => {
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || Number(s.opacity) === 0) return false;
      const line = (w: string, st: string, c: string) => Number.parseFloat(w) > 0 && st !== "none" && !clearInk(c);
      return (
        line(s.borderTopWidth, s.borderTopStyle, s.borderTopColor) ||
        line(s.borderBottomWidth, s.borderBottomStyle, s.borderBottomColor) ||
        line(s.outlineWidth, s.outlineStyle, s.outlineColor) ||
        !clearInk(s.backgroundColor) ||
        s.backgroundImage !== "none" ||
        s.boxShadow !== "none" ||
        [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "") ||
        el.matches("svg, img, canvas")
      );
    };
    const want = new Set(keys);
    return [...document.querySelectorAll<HTMLElement>("[data-action-key]")].flatMap((el) => {
      const key = el.getAttribute("data-action-key")!;
      if (!want.has(key) || el.closest('[data-card-zone="hand"], [data-zone="hand"]') !== null || el.querySelector('[data-card-zone="hand"]') !== null) return [];
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return [];
      const mine = (x: number, y: number) => {
        const h = x < 0 || y < 0 || x >= innerWidth || y >= innerHeight ? null : document.elementFromPoint(x, y);
        return h !== null && (h === el || el.contains(h));
      };
      let at: { x: number; y: number } | null = null;
      for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) if (at === null && mine(r.left + r.width * fx, r.top + r.height * fy)) at = { x: r.left + r.width * fx, y: r.top + r.height * fy };
      if (at === null) return [];
      return [{ key, at, box: { x: r.left, y: r.top, w: r.width, h: r.height }, drawn: drawnSelf(el) || [...el.querySelectorAll("*")].some(drawnSelf) }];
    });
  }, [...keys]);

/** The middle of the place a drag's `to` names, in the window, or null. */
const dropPoint = (page: Page, to: string): Promise<Point | null> =>
  page.evaluate((s) => {
    const r = document.querySelector(s)?.getBoundingClientRect();
    if (r === undefined || r.width < 1) return null;
    const x = Math.min(innerWidth - 2, Math.max(2, r.left + r.width / 2));
    const y = Math.min(innerHeight - 2, Math.max(2, r.top + r.height / 2));
    return { x, y };
  }, to);

/** Lets go of whatever a press picked up, by Escape, as a player may. */
const putDown = async (page: Page): Promise<void> => {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(40);
};

/** How far round a place its ring may stand, in px. */
const RING = 12;

/**
 * Whether the page looks different at a place while the card at `card` is picked, which it is now and is again after: a
 * place whose own control draws nothing may be shown by a ring the page draws round it, or by the stage.
 */
async function changesAt(page: Page, hand: Hand, card: Point, place: Box): Promise<boolean> {
  const view = page.viewportSize()!;
  const [x, y] = [Math.max(0, place.x - RING), Math.max(0, place.y - RING)];
  const clip = { x, y, width: Math.min(view.width, place.x + place.w + RING) - x, height: Math.min(view.height, place.y + place.h + RING) - y };
  const held = await page.screenshot({ clip });
  await putDown(page);
  await page.waitForTimeout(AFTER_MS);
  const rest = await page.screenshot({ clip });
  await hand.press(card);
  await page.waitForTimeout(AFTER_MS);
  return !held.equals(rest);
}

/** Waits for a play: the game's revision past `from`'s. */
const played = (page: Page, from: Now): Promise<boolean> =>
  page
    .waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, from.revision, { timeout: PLAY_MS })
    .then(() => true)
    .catch(() => false);

/**
 * One card of the hand walked, on a frame loaded and at rest. `again` loads the frame anew (after a play, or a fault
 * that moved the game); `ways` tries the ways that play it. Returns what it found, the frame as it was loaded.
 */
export async function walkCard(page: Page, hand: Hand, card: HandRead["cards"][number], again: () => Promise<void>, ways: boolean): Promise<HandCard> {
  const faults: HandFault[] = [];
  const sel = cardSel(card.uid);
  let before = await now(page);
  let at = await cardPoint(page, sel);
  if (at === null) return { uid: card.uid, name: card.name, plays: card.plays.length, reached: false, away: null, faults };
  const reload = async () => {
    await again();
    before = await now(page);
    at = (await cardPoint(page, sel)) ?? at;
  };

  // Pressed, and pressed again in the same place.
  for (const nth of ["one press", "a second press in the same place"]) {
    await hand.press(at);
    await page.waitForTimeout(AFTER_MS);
    if (same(before, await now(page))) {
      if (nth !== "one press" && !(await inHand(page, card.uid))) faults.push({ kind: "click-hides", what: "after two presses the card is not drawn in the hand" });
      continue;
    }
    faults.push({ kind: "click-spends", what: `${nth} on the card moved the game: ${(await inHand(page, card.uid)) ? "the card is still in the hand" : "the card left the hand"}` });
    await reload();
    break;
  }
  await putDown(page);

  // Lifted well past the hand and let go: over the hand, then where nothing takes it.
  let away: Point | null = null;
  for (const where of ["over the hand", "where nothing takes it"] as const) {
    at = (await cardPoint(page, sel)) ?? at;
    const up = await liftTo(page, at);
    await hand.down(at);
    for (const p of between(at, up, 6)) await hand.move(p);
    const to: Point | null = where === "over the hand" ? at : await awayPoint(page);
    if (where !== "over the hand") away = to;
    // With nowhere to let it go, it goes back over the hand: the drag must end.
    for (const p of between(up, to === null || to === at ? at : await holding(page, to), 6)) await hand.move(p);
    await hand.up();
    await page.waitForTimeout(AFTER_MS);
    if (to === null) continue;
    if (!same(before, await now(page))) {
      faults.push({ kind: "let-go-spends", what: `lifted past the hand and let go ${where} (${Math.round(to.x)}, ${Math.round(to.y)}), the game moved` });
      await reload();
    } else if (!(await inHand(page, card.uid))) faults.push({ kind: "let-go-spends", what: `lifted past the hand and let go ${where} (${Math.round(to.x)}, ${Math.round(to.y)}), the card is not drawn in the hand` });
    await putDown(page);
  }

  if (!ways || card.plays.length === 0) return { uid: card.uid, name: card.name, plays: card.plays.length, reached: true, away, faults };

  // The ways that play it: a drag to its place.
  const play = card.plays[0]!;
  at = (await cardPoint(page, sel)) ?? at;
  await hand.down(at);
  const up = await liftTo(page, at);
  for (const p of between(at, up, 4)) await hand.move(p);
  const to = await dropPoint(page, play.to);
  if (to !== null) for (const p of between(up, await holding(page, to), 6)) await hand.move(p);
  await page.waitForTimeout(60);
  await hand.up();
  const drag = to !== null && (await played(page, before));
  if (!drag) faults.push({ kind: "drag-dead", what: to === null ? `its place ${play.to} is not on the page` : `dragged onto its place ${play.to}, it was not played` });
  await reload();

  // Picked by a press, then its place pressed.
  await hand.press(at);
  await page.waitForTimeout(AFTER_MS);
  let place = false;
  if (!same(before, await now(page))) {
    // The press itself played it: said above, and there is nothing left to pick.
    await reload();
  } else {
    const places = await placesOf(page, card.plays.map((p) => p.key));
    const first = places.find((p) => p.drawn) ?? places[0];
    if (first === undefined) faults.push({ kind: "place-unshown", what: "picked by a press, nothing outside the hand takes the card: no control carries an action of it" });
    else {
      if (!first.drawn && !(await changesAt(page, hand, at, first.box))) faults.push({ kind: "place-unseen", what: `picked by a press, its place (${Math.round(first.box.w)} by ${Math.round(first.box.h)} px) looks as it did before` });
      await hand.press(first.at);
      place = await played(page, before);
      if (!place) faults.push({ kind: "place-dead", what: `picked, then its place pressed at (${Math.round(first.at.x)}, ${Math.round(first.at.y)}), it was not played` });
    }
    await reload();
  }
  return { uid: card.uid, name: card.name, plays: card.plays.length, reached: true, away, drag, place, faults };
}
