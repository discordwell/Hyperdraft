// A finger held on a card of the hand reads it: standing still it opens the card's explanation, as a hold on anything
// does (Tip.tsx), or the game's own look at the card, until it lifts; and sliding along the row it reads each card it passes large. Going up out of the row it takes the card
// it read last along the row with it, as a drag, or the card it held if it went straight out. A finger that moves before
// the hold is the drag's or the row's (ui/drag.ts), unless the hand has it read at once (`atOnce`).

import { swallowReleaseClick } from "../click.ts";
import { cancelDrags } from "../drag.ts";
import { whenHeld } from "../hold.ts";
import { tips } from "../Tip.tsx";

/** How long a finger stands before its slide reads: just under a tooltip's hold (Tip.tsx `TIP_PRESS_MS`, 400). */
export const READ_MS = 360;
/** How far a finger may stray and still be held, in window px. */
const STRAY = 6;
/** How far a tap may slip on its card, in window px: a browser still makes a click of it (Chromium's own measure). */
const SLIPS = 15;
/** How steep a finger's way is once it goes up out of the row and no more along it: so much up for each px along. */
const CLIMBS = 0.2;

type Point = { readonly x: number; readonly y: number };

/**
 * Whether a finger went straight, from where it held to where it is: it carries the card it held, however flat its way.
 * Regression (played by finger at 844 by 390, 2026-12-22): a card at the row's right, held and carried to the foe at the
 * far left, rose so little that a card half the row away was lifted and played. Pure.
 */
export function straight(way: readonly Point[]): boolean {
  const [a, b] = [way[0], way.at(-1)];
  if (a === undefined || b === undefined) return true;
  const long = Math.hypot(b.x - a.x, b.y - a.y);
  return way.every((p) => Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) <= STRAY * long);
}

/** Where a finger last went along the row, and the card it read there. */
export type Along = Point & { readonly uid: number };

/**
 * What a finger at `x`, `y` reads: the card it is over as it goes along the row; the one it left the row's line with as it
 * goes up, whichever card it crosses on the way out. Regression (a player's look, 2026-12-22): a card held and carried up
 * toward a foe at its side became the next card of the row, and that one was played at the foe. Pure.
 */
export const readAlong = (was: Along, x: number, y: number, over: number | null): Along =>
  was.y - y > Math.abs(x - was.x) * CLIMBS ? was : { x, y, uid: over ?? was.uid };

/**
 * The cards of the row a finger at `y` is in, for a hand that stands in two (asked by a game's lead, 2026-12-23: a finger
 * along one row read the other's). It is the row of the card whose middle is nearest; one held up out of it is still of it. Pure.
 */
export function rowAt<T extends { readonly top: number; readonly bottom: number }>(cards: readonly T[], y: number): readonly T[] {
  const mid = (c: T): number => (c.top + c.bottom) / 2;
  const near = [...cards].sort((a, b) => Math.abs(mid(a) - y) - Math.abs(mid(b) - y))[0];
  return near === undefined ? [] : cards.filter((c) => Math.abs(mid(c) - mid(near)) < (c.bottom - c.top) / 2);
}

export type FingerRead = {
  readonly event: PointerEvent;
  readonly uid: number;
  /** The hold itself reads the card, in a look of the game's own, and opens no explanation. */
  readonly onHold?: boolean;
  /** The card a finger there is over, in the row it is in, or null. */
  readonly under: (clientX: number, clientY: number) => number | null;
  /** The row's top and foot on the window. */
  readonly row: () => { readonly top: number; readonly bottom: number };
  /** The card read now, or null once the finger is gone. */
  readonly read: (uid: number | null) => void;
  /** The finger left the row by its top with this card. */
  readonly lift: (uid: number, at: PointerEvent) => void;
  /**
   * A finger that slides along the row reads it at once, with no hold before, for a hand whose press starts no drag: the
   * card is taken only out of the row by its top, and it is always the one read. A tap that slips on its card is still a tap.
   */
  readonly atOnce?: boolean;
};

/**
 * Watches a finger's press on a card of the hand for a hold. Called before the card's drag begins (ui/drag.ts), it hears
 * each move first and can keep one that comes after the hold from being the drag's.
 */
export function readByFinger(o: FingerRead): void {
  const id = o.event.pointerId;
  const from = { x: o.event.clientX, y: o.event.clientY };
  let held = false;
  let along: Along = { ...from, uid: o.uid };
  const way: Point[] = [from];
  let uid: number | null = null;
  const show = (next: number) => {
    if (next === uid) return;
    uid = next;
    o.read(next);
  };
  const hold = () => {
    // No drag starts from this press any more.
    cancelDrags();
    held = true;
    if (o.onHold !== true) return;
    tips.lifted(id);
    show(o.uid);
  };
  const letGo = whenHeld(o.event.timeStamp, READ_MS, hold);
  const far = (e: PointerEvent): number => Math.hypot(e.clientX - from.x, e.clientY - from.y);
  const strays = (e: PointerEvent): boolean => far(e) >= STRAY;
  /**
   * Whether it may still be a tap that slips on its card, which is read by nothing. Regression (played by a machine by
   * finger at 1024 by 768, 2026-12-24): a card drawn large while the finger was on it was another element by the time that
   * lifted, the browser made no click, and a tap that slipped 9 px picked nothing up.
   */
  const slips = (e: PointerEvent): boolean => far(e) < SLIPS && e.clientY >= o.row().top && (o.under(e.clientX, e.clientY) ?? o.uid) === o.uid;
  /**
   * Whether the finger stood out its time before it went, by its own clock. Regression (asked by a game's lead,
   * 2026-12-23, filmed at 844 by 390): on a busy page the timer had yet to run when a finger that had stood 450 ms set out
   * along the hand, and the card was dragged. A page that was busy hears many moves as one, which holds them all.
   */
  const stood = (e: PointerEvent): boolean => {
    const first = e.getCoalescedEvents?.().find(strays) ?? e;
    return first.timeStamp - o.event.timeStamp >= READ_MS;
  };
  const stop = () => {
    letGo();
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", up, { capture: true });
    window.removeEventListener("pointercancel", gone, { capture: true });
    window.removeEventListener("blur", gone);
    if (uid !== null) o.read(null);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    if (uid === null) {
      if (!strays(e)) return;
      if (!held && o.atOnce !== true) {
        if (!stood(e)) return stop();
        letGo();
        hold();
      }
      if (!held && slips(e)) return;
      // Its explanation gives way to the reading.
      tips.lifted(id);
      show(o.uid);
    }
    along = readAlong(along, e.clientX, e.clientY, o.under(e.clientX, e.clientY));
    way.push({ x: e.clientX, y: e.clientY });
    if (e.clientY < o.row().top) {
      stop();
      o.lift(o.atOnce !== true && straight(way) ? o.uid : along.uid, e);
      return;
    }
    show(along.uid);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    if (uid !== null && (held || uid !== o.uid || o.atOnce !== true)) swallowReleaseClick();
    stop();
  };
  const gone = (e: Event) => {
    if (!("pointerId" in e) || e.pointerId === id) stop();
  };
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointerup", up, { capture: true });
  window.addEventListener("pointercancel", gone, { capture: true });
  window.addEventListener("blur", gone);
}
