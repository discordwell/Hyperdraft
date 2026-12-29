// Somebody of his row picked up by hand and set down on another place in it (the owner, 2026-12-29: "I'd like the option to spend energy
// to relocate people"). Whose place it is the middle of whoever is held decides, as with a card, and the page draws the turn as it would
// be with them there. Let go anywhere else nothing has happened. A press that hardly moves stays the press it is.

import type { PointerEvent as Press } from "react";
import { useEffect, useRef, useState } from "react";
import { designPoint } from "../../../packages/shell/src/ui/drag.ts";
import { tooDear } from "../../../packages/shell/src/ui/hand/words.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { OVER_FINGER, refusals } from "../../../packages/shell/src/ui/refused.ts";
import { useQuiet } from "../client/carry.ts";
import { type Lay, cellOf } from "./lay.ts";
import { type Fight, MOVING, seatKey } from "./rules.ts";

/** Who is held, where the corner of their place is now, and the place they would take: null outside the row. */
export type Lifted = { readonly id: number; readonly x: number; readonly y: number; readonly to: number | null };
type Took = { readonly id: number; readonly x: number; readonly y: number; readonly dx: number; readonly dy: number; readonly finger: boolean };

/** How far a press may stray and still be a press: a finger rolls. */
const STRAYS = { mouse: 6, finger: 10 } as const;
/** How far out of his row their middle may be and still be in it, of its height. */
const ROUND = 0.2;

/** Whether there is anywhere to go. */
export const canSeat = (f: Fight): boolean => f.crew.length > 1;
/** Whether it can be paid. */
export const affords = (f: Fight): boolean => f.energy >= MOVING;

export function useLifted({ f, l, can, give }: { readonly f: Fight; readonly l: Lay; readonly can: boolean; readonly give: (key: string) => void }) {
  const [held, hold] = useState<Lifted | null>(null), took = useRef<Took | null>(null), dragged = useRef(false), now = useRef({ f, l, give });
  now.current = { f, l, give };
  useEffect(() => {
    if (!can) return;
    const lies = (t: Took, e: PointerEvent): Lifted => {
      const { f, l } = now.current, n = f.crew.length, p = designPoint(e.clientX, e.clientY), x = p.x - t.dx, y = p.y - t.dy, first = cellOf(l, 0, 0, n), mid = x + first.w / 2 - first.x, out = Math.abs(y - first.y) - first.h * (0.5 + ROUND);
      return { id: t.id, x, y, to: out > 0 ? null : Math.max(0, Math.min(n - 1, Math.floor(mid / first.w))) };
    };
    const drop = (): void => void ((took.current = null), hold(null));
    const move = (e: PointerEvent): void => {
      const t = took.current;
      if (t === null || (!dragged.current && Math.hypot(e.clientX - t.x, e.clientY - t.y) < STRAYS[t.finger ? "finger" : "mouse"])) return;
      dragged.current = true;
      hold(lies(t, e));
    };
    const up = (e: PointerEvent): void => {
      const t = took.current;
      drop();
      if (t === null || !dragged.current) return;
      const { f, give } = now.current, { id, to } = lies(t, e), p = designPoint(e.clientX, e.clientY);
      if (to === null || !f.crew.some((m) => m.id === id) || f.crew[to]?.id === id) return;
      const dear = tooDear(MOVING, f.energy);
      if (dear === undefined) give(seatKey(id, to));
      else refusals.say(dear, { x: p.x, y: p.y - (t.finger ? OVER_FINGER : 0) });
    };
    const key = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || !dragged.current || took.current === null) return;
      e.preventDefault();
      e.stopPropagation();
      drop();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", drop);
    window.addEventListener("blur", drop);
    window.addEventListener("keydown", key, true);
    return () => {
      drop();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", drop);
      window.removeEventListener("blur", drop);
      window.removeEventListener("keydown", key, true);
    };
  }, [can]);
  useQuiet(held !== null);
  const takes = (id: number) => ({
    onPointerDownCapture(e: Press): void {
      if (!can || e.button !== 0 || !e.isPrimary || !canSeat(f)) return;
      const p = designPoint(e.clientX, e.clientY), r = cellOf(l, 0, f.crew.findIndex((m) => m.id === id), f.crew.length);
      took.current = { id, x: e.clientX, y: e.clientY, dx: p.x - r.x, dy: p.y - r.y, finger: e.pointerType !== "mouse" };
      dragged.current = false;
    },
    // The press that ends a drag is no press on them.
    onClickCapture(e: { stopPropagation(): void; preventDefault(): void }): void {
      if (dragged.current) (e.stopPropagation(), e.preventDefault(), (dragged.current = false));
    },
  });
  return { held, takes };
}
export type Takes = ReturnType<typeof useLifted>["takes"];

/** Every place of his row, for as long as somebody is held who could take it, and the one they are over. For whoever plays by a program each has its name always. */
export function Seats({ l, n, held }: { readonly l: Lay; readonly n: number; readonly held: Lifted | null }) {
  return Array.from({ length: n }, (_, i) => {
    const r = cellOf(l, 0, i, n), over = held?.to === i, in_ = l.phone ? 2 : 5;
    return <div key={i} data-seat={i} aria-hidden="true" style={{ ...at({ x: r.x + in_, y: r.y + in_, w: r.w - in_ * 2, h: r.h - in_ * 2 }), pointerEvents: "none", zIndex: 2, boxSizing: "border-box", borderRadius: 6, border: `${l.phone ? 2 : 3}px ${over ? "solid" : "dashed"} var(--focus)`, background: over ? "color-mix(in srgb, var(--focus) 16%, transparent)" : undefined, opacity: held === null ? 0 : over ? 1 : 0.55, transition: "opacity .12s" }} />;
  });
}

/** What it costs, on whoever is held, in the sign that a card has for it. */
export const Fee = ({ l, pays }: { readonly l: Lay; readonly pays: boolean }) => <span className="card-cost display" data-region="fee" data-playable={pays} aria-label={`costs ${MOVING}`} style={((d) => ({ position: "absolute", left: `calc(50% - ${Math.round(l.figure * 0.2) + d}px)`, top: l.number + l.figure * 0.1, width: d, height: d, fontSize: d * 0.62, zIndex: 3 }))(l.phone ? 22 : 36)}>{MOVING}</span>;

/** That somebody can be picked up is seen: they come up a little under the pointer, and more as they are pressed. */
export const LIFTS = `[data-lifts] { cursor: grab } [data-lifts] button, [data-lifts] [data-tip] { cursor: inherit } [data-lifts="held"] { cursor: grabbing } [data-lifts="held"] button { outline: none } [data-lifts] [data-figure] { transition: translate .12s, filter .12s }
@media (hover: hover) { [data-lifts="up"]:hover [data-figure] { translate: 0 -3% } } [data-lifts="up"]:active [data-figure] { translate: 0 -5% } [data-lifts="held"] [data-figure] { translate: 0 -5%; filter: drop-shadow(0 .5em .3em color-mix(in srgb, var(--ink) 60%, transparent)) }`;
