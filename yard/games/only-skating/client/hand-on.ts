// Which card of her hand she looks at, and how the row lies meanwhile (hand-row.ts has the arithmetic, the shell's row.ts
// under it). The pointer is on the card it is seen on, one come up large as far as that reaches: the next one comes up where
// this one ends, and lies under the pointer from there on. While cards come and go under a resting pointer the one it is on
// stays there; the row lies evenly again once the pointer has left. The keys' focus looks at a card too, and the last of
// the two says. A finger rests nowhere, and the thumb that has played one card is on its way to the next: nobody moves
// till it has let the hand be for a while (`KEPT_MS`), and where the row does move, a press means the card that was there as
// the thumb set out (`SETS_OUT_MS`).

import type { FocusEvent, PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { readByFinger } from "../../../packages/shell/src/ui/hand/finger.ts";
import type { HandRow, HandRules } from "./hand-row.ts";
import { onlyLies } from "./pointed.ts";
import { handRowOf, inPlace, madeWay, madeWayPast, onAt, rowAfter, rowLeft, seenAt, seenOn } from "./hand-row.ts";

/** On the element a card stands in, its uid: what a press by a finger is on. */
export const HAND_PLACE = "data-hand-place";

/** How far a mouse goes from one move the page hears of to the next, px, where it is passing over the cards; and how long it then has to be on one for that to come up, ms. */
const PASSES = 20, STAYS_MS = 60;

/** A press or a move, as the page tells of it. */
type Press = Pick<PointerEvent, "clientX" | "target" | "timeStamp" | "type">;
/** What lifts a card: the press on it, or a finger that came to it along the row. */
export type Lifts = Parameters<typeof startDrag>[0]["event"];
/** Where a card is as it is lifted: a mouse holds it where it pressed it, a finger, which leaves the row by the card's top, by its middle. */
export function liftedFrom(card: Element, by: Lifts): Rect {
  const r = designRect(card);
  return by.pointerType === "mouse" ? r : { ...r, y: designPoint(by.clientX, by.clientY).y - r.h / 2 };
}

export type HandLies = {
  readonly row: HandRow;
  /** The card come up large, by its place, or -1; where it stands, and how far each of the others goes aside. */
  readonly at: number;
  readonly way: ReturnType<typeof madeWay>;
  /** The card a press is on: a pointer's by its place in the row, a finger's by what it touches. */
  readonly under: (e: Press, touch: boolean) => number | null;
};

/** Where a pointer is along the hand, in the row's own px. */
function along(zone: Element, clientX: number): number {
  const r = zone.getBoundingClientRect(), wide = (zone as HTMLElement).offsetWidth;
  return r.width === 0 ? 0 : ((clientX - r.left) * wide) / r.width;
}
const touched = (e: Pick<Press, "target">): number | null => {
  const place = e.target instanceof Element ? e.target.closest(`[${HAND_PLACE}]`) : null;
  return place === null ? null : Number(place.getAttribute(HAND_PLACE));
};

/** How long the cards keep their places after a finger has played one of them, from the last touch of the hand, ms: then they lie evenly again. */
export const KEPT_MS = 1200;
/** How long before it comes down a thumb has set out for its card, ms. */
export const SETS_OUT_MS = 250;
/** How far a mouse that has come onto a card trembles there, px of the row, and is on it still, however the cards go aside under it. */
const TREMBLES = 6;

export function useHandOn() {
  /** The card looked at. A new object each time, so a row let go of lies evenly again though the card is the same. */
  const [look, setLook] = useState<{ readonly uid: number | null }>({ uid: null });
  /** Where the pointer, or the last press of a finger, is in the row, on which card, and where it came onto that one. */
  const rests = useRef<{ readonly x: number; readonly from: number; readonly uid: number | null; readonly finger: boolean } | null>(null);
  const laid = useRef<HandRow | null>(null);
  const shown = useRef<HandLies | null>(null);
  const zone = useRef<HTMLDivElement | null>(null);
  const pressed = useRef(false);
  /** What brings up the card a mouse has come to in passing, if it stays on it. */
  const comes = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(comes.current), []);
  /** Whether a finger was the last on the hand, and is on it now. */
  const finger = useRef({ last: false, down: false });
  /** The row as it was seen before its cards last moved, and when they were seen to. */
  const before = useRef<{ readonly row: HandRow; at: number } | null>(null);
  /** The row whose cards close up soon, and what does it. */
  const closes = useRef<{ readonly row: HandRow; readonly timer: ReturnType<typeof setTimeout> } | null>(null);

  /**
   * The card a mouse is on: the one it sees there, which may be on its way to another place still, and that one it stays on
   * while it rests or trembles. In what is left between two cards the row says, by where each is to stand.
   * Regression (a machine that fidgets, 2026-12-24; somebody's first run won, 2026-12-25): a card pressed while the others
   * came, or went aside for the one the mouse had just left, was not where it was to stand yet, and the one beside it was
   * picked up in its place, and played.
   */
  const sees = (e: Press, x: number): number | null => {
    const on = rests.current, here = laid.current?.uids ?? [], stays = on !== null && !on.finger && (x === on.x || Math.abs(x - on.from) <= TREMBLES);
    return [stays ? on.uid : null, touched(e)].find((uid) => uid !== null && here.includes(uid)) ?? null;
  };

  /** The row as it is seen now, those gone aside where they stand. */
  const seenRow = (row: HandRow, cards = row.uids): HandRow => rowLeft(row, cards, shown.current?.row.uids.join() === row.uids.join() ? shown.current.way?.by : []);
  /**
   * The cards of a finger's row are about to move. Until that is drawn whoever looks sees them where they were.
   * Regression (2026-12-24, a machine that fidgets): on a page slow to draw the thumb had set out for a card after the row
   * had closed up and before that was seen, and its neighbour was played, or thrown away.
   */
  const moves = (row: HandRow): void => {
    const was = { row: seenRow(row), at: performance.now() }, drawn = (): void => void (was.at = performance.now());
    before.current = was;
    // The first frame draws it, and by the second it stands on the screen.
    globalThis.requestAnimationFrame?.(() => (drawn(), requestAnimationFrame(drawn)));
  };

  /** The row of these cards: as it lay while they are the same, else laid anew, the one the pointer rests on where it is. */
  const layOut = (cards: readonly number[], room: number, rules: HandRules): HandRow => {
    const was = laid.current?.room === room ? laid.current : null, on = rests.current;
    if (was !== null && was.uids.join() === cards.join()) return was;
    if (was !== null && finger.current.last) {
      if (cards.length > 0 && was.uids.filter((u) => cards.includes(u)).join() === cards.join()) return (laid.current = seenRow(was, cards));
      moves(was);
    }
    return (laid.current = was === null || on === null || on.uid === null ? handRowOf(cards, room, rules) : rowAfter(was, cards, inPlace(was, was.uids.indexOf(on.uid), on.x)));
  };
  // Once the finger has let the hand be, and none of its cards is up, those left close up.
  useEffect(() => {
    const row = laid.current, waits = row?.open === true && !finger.current.down && (shown.current?.at ?? -1) < 0;
    if (waits && closes.current?.row === row) return;
    clearTimeout(closes.current?.timer);
    closes.current = !waits ? null : { row, timer: setTimeout(() => {
      moves(row);
      laid.current = null;
      setLook((now) => ({ uid: now.uid }));
    }, KEPT_MS) };
  });
  useEffect(() => () => clearTimeout(closes.current?.timer), []);

  /** How the hand lies: its cards, its room, and the card shown large while none is looked at (one picked up). `still`: none is, one is in the air. */
  const lay = (cards: readonly number[], room: number, rules: HandRules, up: number | null, still: boolean): HandLies => {
    // A card played by its number takes the keys with it: the pointer still rests on its own, and that one is up again.
    const rested = rests.current?.finger === false ? rests.current.uid : null;
    const uid = [look.uid, up, rested].find((u) => u !== null && cards.includes(u)) ?? null;
    // A finger rests nowhere: once it has let the last card go, the row lies as if it had never been there.
    if (rests.current?.finger === true && !still && uid === null) {
      rests.current = null;
      if (laid.current?.open !== true && laid.current?.uids.join() === cards.join()) laid.current = null;
    }
    const row = layOut(cards, room, rules), at = still || uid === null ? -1 : cards.indexOf(uid);
    const lies: HandLies = {
      row,
      at,
      way: rested === null ? madeWay(row, at) : madeWayPast(row, at, cards.indexOf(rested)),
      // By the row as the pointer's last move left it, which a press that comes with that move meets before it is drawn.
      under: (e, finger) => {
        if (finger || zone.current === null) return touched(e);
        const now = laid.current ?? row, x = along(zone.current, e.clientX), on = sees(e, x), seen = seenAt(lies, x);
        if (on !== null) return on;
        // Past the row's ends is no place, but a card gone aside there reaches out over them.
        return (lies.at >= 0 && seen === lies.at ? row.uids[seen] : (now.uids[onAt(now, x)] ?? row.uids[seen])) ?? null;
      },
    };
    shown.current = lies;
    return lies;
  };

  /** The pointer comes to `x` onto a card where that one is seen just then: it may have gone aside for another, or stand over one. */
  const keep = (uid: number, x: number, finger: boolean): void => {
    rests.current = { x, from: x, uid, finger };
    const row = laid.current, i = row === null ? -1 : row.uids.indexOf(uid);
    if (i >= 0) laid.current = seenOn(row!, i, x);
  };

  /** The card a thumb that comes down at `x` had set out for, where the cards have moved since: the one it saw there. */
  const setOutFor = (e: Press): number | null => {
    const was = before.current;
    if (was === null || zone.current === null || e.timeStamp - was.at > SETS_OUT_MS) return null;
    const x = along(zone.current, e.clientX), uid = was.row.uids[was.row.spots.findLastIndex((p) => x >= p.x && x < p.x + p.w)];
    return uid !== undefined && laid.current?.uids.includes(uid) === true ? uid : null;
  };

  /** The card a finger's press is on. */
  const meant = (e: Press): number | null => setOutFor(e) ?? touched(e);

  /**
   * The mouse moves on the hand. One that is on its way across it brings up none of the cards it passes, so that the one it
   * was sent to is still where it was seen as it set out. Regression (played by mouse, 2026-12-28): 540+ was pressed in its
   * middle with one quick move from LAND, and Ledge Hog+ beside it was played, gone aside there for a third one passed before.
   */
  const moved = (e: PointerEvent): void => {
    const now = shown.current, row = laid.current, had = rests.current;
    if (e.pointerType === "touch" || onlyLies(e) || now === null || row === null || zone.current === null) return;
    finger.current = { last: false, down: false };
    const x = along(zone.current, e.clientX), up = now.at < 0 ? undefined : row.uids[now.at];
    const place = row.uids[onAt(row, x)] ?? null, seen = sees(e, x) ?? now.row.uids[seenAt(now, x)] ?? null;
    // It is on the card that is seen there: one come up large as far as it is drawn, over its neighbours' places too, so that
    // it can be taken by any part of it (the owner, 2026-12-24), and one that has gone aside where that has gone to. One it
    // has not brought up itself (picked up, or gone to by the keys) it comes onto there; in a gap the places say.
    if (seen !== null && (seen !== up || seen !== had?.uid)) keep(seen, x, false);
    const uid = seen ?? place;
    rests.current = { x, from: had?.uid === uid ? had.from : x, uid, finger: false };
    if (had?.uid === uid) return;
    clearTimeout(comes.current);
    if (Math.hypot(e.movementX ?? 0, e.movementY ?? 0) <= PASSES) return setLook({ uid });
    comes.current = setTimeout(() => void (rests.current?.uid === uid && setLook({ uid })), STAYS_MS);
  };

  const left = (): void => {
    clearTimeout(comes.current);
    [rests.current, laid.current] = [null, null];
    setLook({ uid: null });
  };
  /**
   * What the mouse was on may be taken from the page as a card comes up, and then nothing tells the hand that the mouse has left.
   * Regression (2026-12-24, a machine that fidgets): a card was lifted and put back, the mouse went off as it came home, and it
   * stood up from then on, the foe's bar and the line saying what it would do.
   */
  useEffect(() => {
    const goes = (e: globalThis.PointerEvent): void => {
      if (e.pointerType === "mouse" && rests.current?.finger === false && zone.current?.contains(e.target as Node | null) === false) left();
    };
    window.addEventListener("pointermove", goes, { passive: true });
    return () => window.removeEventListener("pointermove", goes);
  }, []);

  return {
    looked: look.uid,
    lay,
    meant,
    /** For the element of a desk's hand. */
    zone: {
      ref: zone,
      onPointerEnter: moved,
      onPointerMove: moved,
      onPointerLeave: (e: PointerEvent): void => {
        if (e.pointerType !== "touch") left();
      },
    },
    /** A finger presses the hand: the card it is on stays under it, however the row lies then. Tells which. */
    finger: (e: Press): number | null => {
      finger.current = { last: true, down: e.type === "pointerdown" };
      clearTimeout(closes.current?.timer);
      closes.current = null;
      const over = new AbortController(), letGo = () => (over.abort(), (finger.current = { ...finger.current, down: false }), setLook((now) => ({ uid: now.uid })));
      if (finger.current.down) for (const end of ["pointerup", "pointercancel"] as const) window.addEventListener(end, letGo, { signal: over.signal });
      const uid = meant(e);
      if (uid !== null && zone.current !== null) keep(uid, along(zone.current, e.clientX), true);
      return uid;
    },
    /**
     * A finger went down on `uid`: slid along the hand each card comes up as it reaches it, as under a mouse, and out of
     * the row by its top it takes the one that is up with it, by `lift`, in the air from that move on. A finger that stays on its card is a tap.
     */
    along: (event: globalThis.PointerEvent, uid: number, lift: (uid: number, event: Lifts, now: globalThis.PointerEvent) => void): void => {
      const row = zone.current;
      if (row === null) return;
      readByFinger({
        atOnce: true,
        event,
        uid,
        under: (clientX) => {
          const x = along(row, clientX), now = laid.current, to = now === null ? null : (now.uids[onAt(now, x)] ?? null);
          if (to !== null) rests.current = { x, from: x, uid: to, finger: true };
          return to;
        },
        row: () => row.getBoundingClientRect(),
        read: (to) => setLook({ uid: to }),
        lift: (to, at) => {
          // It stays up till it is in the air, and is let go of with the finger.
          setLook({ uid: to });
          const over = new AbortController(), gone = () => (over.abort(), setLook((now) => (now.uid === to ? { uid: null } : now)));
          for (const end of ["pointerup", "pointercancel"] as const) window.addEventListener(end, gone, { signal: over.signal });
          lift(to, { button: 0, isPrimary: true, pointerId: at.pointerId, pointerType: at.pointerType, clientX: at.clientX, clientY: at.clientY, target: at.target }, at);
        },
      });
    },
    /** What is looked at while a finger is on it, and what no longer is. */
    see: (uid: number | null): void => setLook({ uid }),
    gone: (uid: number | null): void => setLook((now) => (now.uid === uid ? { uid: null } : now)),
    /**
     * The keys are on a card, or have left it. A press takes the focus to what it hit, and says nothing. Nor does the page,
     * which gives the hand the focus back as a panel over it goes: to one who has the mouse no card is up then
     * (Regression, a whole run on the page, 2026-12-24: the first stood up after a Scry, and the energy said what was left without it).
     */
    focused: (uid: number, e: Pick<FocusEvent, "target">): void => {
      if (!pressed.current && uid !== look.uid && e.target.matches(":focus-visible")) setLook({ uid });
    },
    blurred: (uid: number): void => {
      if (look.uid === uid && rests.current?.uid !== uid) setLook({ uid: null });
    },
    /** The pointer goes down on the hand: the focus this brings is not the keys'. */
    pressing: (): void => {
      pressed.current = true;
      setTimeout(() => void (pressed.current = false), 0);
    },
  };
}
