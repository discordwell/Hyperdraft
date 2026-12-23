// The one fixed place beside a list of cards: the card pointed at stands there large, and at an upgrade today's and
// tomorrow's side by side. The owner's word for every list (2026-12-23): pointing at a card shows it large in a fixed place
// beside the list, never over the others. A finger has no pointer: under it a card opens a page of its own (phone/sheet.tsx).

import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { TipOpts } from "../../../../packages/shell/src/ui/Tip.tsx";
import { FACE } from "./face.ts";

/** A card as it is, and what it would be: the second only where the page is about that, or where there is room to tell. */
export type Large = { readonly now: CardFace; readonly next?: CardFace | undefined; /** What the first loses is struck out on it. */ readonly struck?: boolean };

/** How the place is laid: how large a card stands in it, one over the other on a narrow page, and what it takes in all. */
export type PlaceFit = { readonly size: number; readonly stacked: boolean; readonly w: number; readonly h: number };
/** Between the two of them. */
const APART = 30;
const LEAST = 1.2, MOST = 1.6;

/** The most a place of this width and height can show of a pair, or of one. */
export function placeFit(room: { readonly w: number; readonly h: number }, pair: boolean): PlaceFit {
  const { w, h } = FACE.desk, clamp = (n: number) => Math.min(MOST, Math.max(LEAST, n));
  const stacked = pair && (room.w - APART) / (2 * w) < LEAST;
  const size = stacked || !pair ? clamp(Math.min(room.w / w, stacked ? (room.h - APART) / (2 * h) : room.h / h)) : clamp((room.w - APART) / (2 * w));
  return { size, stacked, w: (pair && !stacked ? 2 : 1) * w * size + (pair && !stacked ? APART : 0), h: (stacked ? 2 : 1) * h * size + (stacked ? APART : 0) };
}

/** Which card of a list is pointed at. It stays the one after the pointer has left the list, and is no other's until the pointer is on that. */
export function usePointed(first: number | null) {
  const [uid, setUid] = useState(first), box = useRef<HTMLDivElement>(null);
  const on = (of: number) => ({
    "data-listed": "",
    onPointerEnter: (e: PointerEvent<HTMLElement>) => { if (e.pointerType === "mouse") setUid(of); },
    onFocus: (e: FocusEvent<HTMLElement>) => { if (e.target.matches(":focus-visible")) setUid(of); },
  });
  return { uid, on, box };
}
export type Pointed = ReturnType<typeof usePointed>;

/** What explains a card and its words opens on a right click alone, and stands by the place: by the card it lay over the next one (`data-listed`, skin/pages.ts). */
export const byPlace = (at: Pointed | undefined): TipOpts => (at === undefined ? {} : { hovers: false, anchor: () => at.box.current });

const Drawn = ({ face, size, struck = false }: { readonly face: CardFace; readonly size: number; readonly struck?: boolean }) => (
  <div className="beside-card" data-struck={struck ? "" : undefined} style={{ width: FACE.desk.w * size, height: FACE.desk.h * size }}>
    <div style={{ width: FACE.desk.w, height: FACE.desk.h, transform: `scale(${size})`, transformOrigin: "0 0" }}>
      <Card face={face} w={FACE.desk.w} h={FACE.desk.h} zone="beside" />
    </div>
  </div>
);

export function Place({ of, fit, box, style }: { readonly of: Large | null; readonly fit: PlaceFit; readonly box?: Pointed["box"] | undefined; readonly style?: CSSProperties }) {
  return (
    <div ref={box} className="beside" data-region="beside" data-stacked={fit.stacked ? "" : undefined} aria-hidden="true" style={{ width: fit.w, "--apart": `${APART}px`, ...style } as CSSProperties}>
      {of !== null && (
        <div key={of.now.uid} className="beside-shown">
          <Drawn face={of.struck === true && of.next !== undefined ? { ...of.now, was: { text: of.next.text, cost: of.next.cost } } : of.now} struck={of.struck === true} size={fit.size} />
          {of.next !== undefined && <Drawn face={of.next} size={fit.size} />}
        </div>
      )}
    </div>
  );
}

/** The same beside a drawer: on the page to the left of it, as large as there is room. */
export function BesideDrawer({ list, of, box }: { readonly list: { readonly current: HTMLElement | null }; readonly of: Large | null; readonly box: Pointed["box"] }): ReactNode {
  const [at, setAt] = useState<{ readonly drawer: HTMLElement; readonly w: number; readonly h: number } | null>(null);
  useEffect(() => {
    const drawer = list.current?.closest<HTMLElement>("[role=dialog]") ?? null;
    if (drawer !== null) setAt({ drawer, w: drawer.offsetLeft - 2 * SIDE, h: drawer.offsetHeight - 2 * SIDE });
  }, [list]);
  if (at === null || of === null || at.w < FACE.desk.w * LEAST) return null;
  const pair = of.next !== undefined, fit = placeFit(at, pair);
  // Where two do not fit at all, the card itself does.
  const alone = pair && (fit.w > at.w || fit.h > at.h);
  return createPortal(
    <div className="beside-drawer" style={{ right: `calc(100% + ${SIDE}px)` }}><Place of={alone ? { now: of.now } : of} fit={alone ? placeFit(at, false) : fit} box={box} /></div>,
    at.drawer,
  );
}
const SIDE = 26;
