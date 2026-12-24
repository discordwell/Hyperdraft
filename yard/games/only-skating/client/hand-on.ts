// Which card of her hand she looks at, and how the row lies meanwhile (hand-row.ts has the arithmetic, the shell's row.ts
// under it). The pointer is on a card by where it is along the row, wherever the cards stand just then, so a card that has
// come up large or gone aside takes no place of another's. While cards come and go under a resting pointer the one it is on
// stays there; the row lies evenly again once the pointer has left. The keys' focus looks at a card too, and the last of
// the two says.

import type { PointerEvent } from "react";
import { useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { readByFinger } from "../../../packages/shell/src/ui/hand/finger.ts";
import type { HandRow, HandRules } from "./hand-row.ts";
import { handRowOf, inPlace, madeWay, madeWayPast, onAt, rowAfter, seenAt, seenOn } from "./hand-row.ts";

/** On the element a card stands in, its uid: what a press by a finger is on. */
export const HAND_PLACE = "data-hand-place";

/** A press or a move, as the page tells of it. */
type Press = Pick<PointerEvent, "clientX" | "target">;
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

export function useHandOn() {
  /** The card looked at. A new object each time, so a row let go of lies evenly again though the card is the same. */
  const [look, setLook] = useState<{ readonly uid: number | null }>({ uid: null });
  /** Where the pointer, or the last press of a finger, is in the row, and on which card. */
  const rests = useRef<{ readonly x: number; readonly uid: number | null; readonly finger: boolean } | null>(null);
  const laid = useRef<HandRow | null>(null);
  const shown = useRef<HandLies | null>(null);
  const zone = useRef<HTMLDivElement | null>(null);
  const pressed = useRef(false);

  /** The row of these cards: as it lay while they are the same, else laid anew, the one the pointer rests on where it is. */
  const layOut = (cards: readonly number[], room: number, rules: HandRules): HandRow => {
    const was = laid.current?.room === room ? laid.current : null, on = rests.current;
    if (was !== null && was.uids.join() === cards.join()) return was;
    return (laid.current = was === null || on === null || on.uid === null ? handRowOf(cards, room, rules) : rowAfter(was, cards, inPlace(was, was.uids.indexOf(on.uid), on.x)));
  };

  /** How the hand lies: its cards, its room, and the card shown large while none is looked at (one picked up). `still`: none is, one is in the air. */
  const lay = (cards: readonly number[], room: number, rules: HandRules, up: number | null, still: boolean): HandLies => {
    // A card played by its number takes the keys with it: the pointer still rests on its own, and that one is up again.
    const rested = rests.current?.finger === false ? rests.current.uid : null;
    const uid = [look.uid, up, rested].find((u) => u !== null && cards.includes(u)) ?? null;
    // A finger rests nowhere: once it has let the last card go, the row lies evenly.
    if (rests.current?.finger === true && !still && (uid === null || !cards.includes(uid))) [rests.current, laid.current] = [null, null];
    const row = layOut(cards, room, rules), at = still || uid === null ? -1 : cards.indexOf(uid);
    const lies: HandLies = {
      row,
      at,
      way: rested === null ? madeWay(row, at) : madeWayPast(row, at, cards.indexOf(rested)),
      // By the row as the pointer's last move left it, which a press that comes with that move meets before it is drawn.
      under: (e, finger) => {
        const now = laid.current ?? row;
        if (finger || zone.current === null) return finger ? touched(e) : null;
        const x = along(zone.current, e.clientX);
        // Past the row's ends is no place, but a card come up large or gone aside there reaches out over them.
        return now.uids[onAt(now, x)] ?? row.uids[seenAt(lies, x)] ?? null;
      },
    };
    shown.current = lies;
    return lies;
  };

  /** The pointer comes to `x` onto a card where that one is seen just then: it may have gone aside for another, or stand over one. */
  const keep = (uid: number, x: number, finger: boolean): void => {
    rests.current = { x, uid, finger };
    const row = laid.current, i = row === null ? -1 : row.uids.indexOf(uid);
    if (i >= 0) laid.current = seenOn(row!, i, x);
  };

  const moved = (e: PointerEvent): void => {
    const now = shown.current, row = laid.current, had = rests.current;
    if (e.pointerType === "touch" || now === null || row === null || zone.current === null) return;
    const x = along(zone.current, e.clientX), up = now.at < 0 ? undefined : row.uids[now.at];
    const place = row.uids[onAt(row, x)] ?? null, seen = now.row.uids[seenAt(now, x)] ?? null;
    // The card the pointer has brought up lies over its neighbours' places, and there the places say. One that it comes onto
    // where that has gone aside, or was brought up by something else (picked up, or gone to by the keys), is the one it is on.
    const own = seen === null || (seen === up && seen === had?.uid);
    if (!own) keep(seen, x, false);
    const uid = own ? (place ?? seen) : seen;
    rests.current = { x, uid, finger: false };
    if (had?.uid !== uid) setLook({ uid });
  };

  return {
    looked: look.uid,
    lay,
    /** For the element of a desk's hand. */
    zone: {
      ref: zone,
      onPointerEnter: moved,
      onPointerMove: moved,
      onPointerLeave: (e: PointerEvent): void => {
        if (e.pointerType === "touch") return;
        [rests.current, laid.current] = [null, null];
        setLook({ uid: null });
      },
    },
    /** A finger presses the hand: the card it is on stays under it, however the row lies then. Tells which. */
    finger: (e: Press): number | null => {
      const uid = touched(e);
      if (uid !== null && zone.current !== null) keep(uid, along(zone.current, e.clientX), true);
      return uid;
    },
    /**
     * A finger went down on `uid`: slid along the hand each card comes up as it reaches it, as under a mouse, and out of
     * the row by its top it takes the one that is up with it, by `lift`. A finger that stays on its card is a tap.
     */
    along: (event: globalThis.PointerEvent, uid: number, lift: (uid: number, event: Lifts) => void): void => {
      const row = zone.current;
      if (row === null) return;
      readByFinger({
        atOnce: true,
        event,
        uid,
        under: (clientX) => {
          const x = along(row, clientX), now = laid.current, to = now === null ? null : (now.uids[onAt(now, x)] ?? null);
          if (to !== null) rests.current = { x, uid: to, finger: true };
          return to;
        },
        row: () => row.getBoundingClientRect(),
        read: (to) => setLook({ uid: to }),
        lift: (to, at) => {
          // It stays up till it is in the air, and is let go of with the finger.
          setLook({ uid: to });
          const over = new AbortController(), gone = () => (over.abort(), setLook((now) => (now.uid === to ? { uid: null } : now)));
          for (const end of ["pointerup", "pointercancel"] as const) window.addEventListener(end, gone, { signal: over.signal });
          lift(to, { button: 0, isPrimary: true, pointerId: at.pointerId, pointerType: at.pointerType, clientX: at.clientX, clientY: at.clientY, target: at.target });
        },
      });
    },
    /** What is looked at while a finger is on it, and what no longer is. */
    see: (uid: number | null): void => setLook({ uid }),
    gone: (uid: number | null): void => setLook((now) => (now.uid === uid ? { uid: null } : now)),
    /** The keys are on a card, or have left it. A press takes the focus to what it hit, and says nothing. */
    focused: (uid: number): void => {
      if (!pressed.current && uid !== look.uid) setLook({ uid });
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
