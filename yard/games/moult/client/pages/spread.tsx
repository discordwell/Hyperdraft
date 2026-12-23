// A deck laid out to be read: every card in sight at once, as large as the room lets them, up to as many as can still be
// read so. With more, whole rows go on under the foot: the last row in sight is cut across its cards' pictures and never
// across their words, and a printed arrow says how many more there are. The wheel, a drag and the arrow all move it.

import type { PointerEvent, ReactNode } from "react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { FACE, useLevel } from "./face.tsx";

type Room = { readonly w: number; readonly h: number };
export type Laid = { readonly scale: number; readonly cols: number; /** The cards whole or in part under the foot at rest. */ readonly under: number };

/** How far down a card the foot cuts it: through the picture, under the name. */
const CUT = 0.37;
/** What a card's own shadow and its rise under the pointer take round the whole. */
const AIR = 14;

/** How `n` cards stand in a room: all of them, no smaller than `least`; else in rows that run on under its foot. */
export function layOut(n: number, room: Room, gap: number, most: number, least: number): Laid {
  const w = room.w - 2 * AIR;
  const h = room.h - 2 * AIR;
  let best = { scale: 0, cols: 1 };
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const scale = Math.min((w - (cols - 1) * gap) / cols / FACE.w, (h - (rows - 1) * gap) / rows / FACE.h);
    if (scale > best.scale) best = { scale, cols };
  }
  if (best.scale >= least) return { scale: Math.min(most, best.scale), cols: best.cols, under: 0 };
  let whole = 1;
  const at = (rows: number): number => (room.h - AIR - rows * gap) / (rows + CUT) / FACE.h;
  while (at(whole) > most) whole++;
  const scale = at(whole);
  const cols = Math.max(1, Math.floor((w + gap) / (FACE.w * scale + gap)));
  return { scale, cols, under: Math.max(0, n - whole * cols) };
}

/** `draw`: a card at the scale the whole is laid at. */
export function Spread<C>(props: { readonly cards: readonly C[]; readonly keyOf: (c: C) => string | number; readonly draw: (c: C, scale: number) => ReactNode; readonly room: Room; readonly gap: number; readonly most: number; readonly least: number; readonly zone: string }) {
  const { cards, room, gap } = props;
  const { scale, cols, under } = layOut(cards.length, room, gap, props.most, props.least);
  const list = useRef<HTMLDivElement>(null);
  const [below, setBelow] = useState(under);
  const read = useCallback(() => {
    const el = list.current;
    if (el === null) return;
    const foot = el.getBoundingClientRect().bottom;
    setBelow([...el.children].filter((c) => c.getBoundingClientRect().bottom > foot + 4).length);
  }, []);
  useLayoutEffect(read, [read, cards.length, scale, cols]);
  useLevel(list);
  const drag = useRef<{ readonly y: number; readonly top: number; moved: boolean } | null>(null);
  const down = (e: PointerEvent<HTMLDivElement>): void => {
    drag.current = e.pointerType === "mouse" && e.button === 0 && under > 0 ? { y: e.clientY, top: e.currentTarget.scrollTop, moved: false } : null;
  };
  const move = (e: PointerEvent<HTMLDivElement>): void => {
    const d = drag.current;
    if (d === null || (!d.moved && Math.abs(e.clientY - d.y) < 7)) return;
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
    d.moved = true;
    e.currentTarget.scrollTop = d.top + d.y - e.clientY;
  };
  return (
    <div className="m-spread" style={{ width: room.w, height: room.h }}>
      <div
        ref={list} className="m-spread-list" data-zone={props.zone} data-glide="" data-more={under > 0 ? "" : undefined} onScroll={read}
        style={{ gap, padding: AIR, gridTemplateColumns: `repeat(${Math.min(cols, Math.max(1, cards.length))}, ${FACE.w * scale}px)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={() => setTimeout(() => { drag.current = null; })}
        onClickCapture={(e) => { if (drag.current?.moved === true) { e.preventDefault(); e.stopPropagation(); } }}
      >
        {cards.map((c) => <div key={props.keyOf(c)} className="m-spread-card">{props.draw(c, scale)}</div>)}
      </div>
      {under > 0 && below > 0 && (
        <button type="button" className="m-more" data-control="scroll-more" tabIndex={-1} aria-label={`${below} more cards below`} onClick={() => list.current?.scrollBy({ top: Math.max(FACE.h * scale + gap, list.current.clientHeight * 0.6), behavior: "smooth" })}>
          {below} more
          <Glyph name="down" size={26} />
        </button>
      )}
    </div>
  );
}
