// Somebody picked up by hand and set down on another place in their row, in his or in the room (the owner, 2026-12-29: "I'd like the option to spend energy
// to relocate people"). Whose place it is the middle of whoever is held decides, as with a card, and the page draws the turn as it would
// be with them there. Let go anywhere else nothing has happened. A press that hardly moves stays the press it is.

import type { PointerEvent as Press } from "react";
import { useEffect, useRef, useState } from "react";
import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import { designPoint } from "../../../packages/shell/src/ui/drag.ts";
import { tooDear } from "../../../packages/shell/src/ui/hand/words.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { OVER_FINGER, refusals } from "../../../packages/shell/src/ui/refused.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import { useQuiet } from "../client/carry.ts";
import { type Lay, cellOf } from "./lay.ts";
import { type Fight, HOME, type Man, type Side, canGoHome, clone, feeTo, laidFor, seat, seatKey } from "./rules.ts";

/** The row with whoever is held on the place they are held over, and nothing paid. Whoever is on the way home stands in it still. */
export function there(f: Fight, held: Lifted): Fight {
  const x = clone(f);
  if (typeof held.to === "number") seat(x, held.id, held.to);
  return x;
}
/** Whether letting go now would do anything, if it is paid for. */
export const goes = (f: Fight, { id, side, to }: Lifted): boolean => to !== null && (to === HOME || rowOf(f, side)[to]?.id !== id);

/** Who is held, where the corner of their place is now, and the place they would take: null outside the row, but for the way home (Exit Interview). */
export type Lifted = { readonly id: number; readonly side: Side; readonly x: number; readonly y: number; readonly to: number | typeof HOME | null };
type Took = { readonly id: number; readonly pointer: number; readonly side: Side; readonly x: number; readonly y: number; readonly dx: number; readonly dy: number; readonly finger: boolean };

/** How far a press may stray and still be a press: a finger rolls. */
const STRAYS = { mouse: 6, finger: 10 } as const;
/** How far out of the row their middle may be and still be in it, of its height. */
const ROUND = 0.2;

const rowOf = (f: Fight, side: Side): readonly Man[] => (side === 0 ? f.crew : f.room);
/** Whether whoever pulls at them is answered: there is anywhere to go. */
export const pullsAt = (f: Fight, side: Side): boolean => rowOf(f, side).length > 1;
/** Whether they can be picked up. Whoever sits at the top of a building stays where he is, and is said to (a player by hand pulled at one, 2026-12-29). */
export const canSeat = (f: Fight, side: Side, m: Man): boolean => pullsAt(f, side) && !stays(side, m);
const stays = (side: Side, m: Man): boolean => side === 1 && m.top === true;
export const BOSS_STAYS = "The boss can't be relocated.";
/** Whether it can be paid. */
export const affords = (f: Fight, to: Lifted["to"] = null): boolean => f.energy >= feeTo(f, to);

/**
 * Which place they take, with their middle `u` places from the left end of the row and theirs the `from`th: they go past whoever's middle they have passed, and between two people is between
 * them. Before, it was the place under them, and whoever was let go between two sat before the left one (a player by hand, 2026-12-30: "So: he takes the place I drop him on, not the gap").
 */
export const placeAt = (u: number, from: number): number => (u > from + 0.5 ? Math.max(from, Math.floor(u + 0.5 + 1e-6) - 1) : Math.min(from, Math.max(0, Math.ceil(u - 0.5 - 1e-6)) || 0));

export function useLifted({ f, l, can, give }: { readonly f: Fight; readonly l: Lay; readonly can: boolean; readonly give: (key: string) => void }) {
  const [held, hold] = useState<Lifted | null>(null), took = useRef<Took | null>(null), dragged = useRef(false), now = useRef({ f, l, give });
  now.current = { f, l, give };
  useEffect(() => {
    if (!can) return;
    const lies = (t: Took, e: PointerEvent): Lifted => {
      const { f, l } = now.current, n = rowOf(f, t.side).length, p = designPoint(e.clientX, e.clientY), x = p.x - t.dx, y = p.y - t.dy, first = cellOf(l, t.side, 0, laidFor(f, t.side)), mid = x + first.w / 2 - first.x, out = Math.abs(y - first.y) - first.h * (0.5 + ROUND), m = f.crew.find((q) => q.id === t.id), [mx, my] = [x + first.w / 2, y + first.h / 2];
      const home = t.side === 0 && m !== undefined && canGoHome(f, m) && my >= l.hand.y && mx >= l.hand.x && mx <= l.hand.x + l.hand.w;
      return { id: t.id, side: t.side, x, y, to: home ? HOME : out > 0 ? null : Math.max(0, Math.min(n - 1, placeAt(mid / first.w, rowOf(f, t.side).findIndex((q) => q.id === t.id)))) };
    };
    // The press that ends a drag is no press on whoever is under it, and the page may be another one before its click comes: with
    // Relocation Package out they are at work by then, hear no press of ours, and the click opened the rules at them (two players by hand, 2026-12-29).
    const drop = (): void => {
      if (dragged.current) swallowReleaseClick();
      took.current = null;
      dragged.current = false;
      hold(null);
    };
    const move = (e: PointerEvent): void => {
      const t = took.current, m = t === null || t.side === 0 ? undefined : now.current.f.room.find((x) => x.id === t.id);
      if (t === null || (!dragged.current && Math.hypot(e.clientX - t.x, e.clientY - t.y) < STRAYS[t.finger ? "finger" : "mouse"])) return;
      // From here on it is no hold either: nothing is explained over whoever is held.
      if (!dragged.current) tips.lifted(t.pointer);
      dragged.current = true;
      if (m !== undefined && stays(t.side, m)) {
        const p = designPoint(e.clientX, e.clientY);
        refusals.say(BOSS_STAYS, { x: p.x, y: p.y - (t.finger ? OVER_FINGER : 0) });
        return drop();
      }
      hold(lies(t, e));
    };
    const up = (e: PointerEvent): void => {
      const t = took.current, pulled = dragged.current;
      drop();
      if (t === null || !pulled) return;
      const { f, give } = now.current, held = lies(t, e), { id, to } = held, p = designPoint(e.clientX, e.clientY);
      if (to === null || !rowOf(f, t.side).some((m) => m.id === id) || !goes(f, held)) return;
      const dear = tooDear(feeTo(f, to), f.energy);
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
  const takes = (id: number, side: Side) => ({
    onPointerDownCapture(e: Press): void {
      if (!can || e.button !== 0 || !e.isPrimary) return;
      const p = designPoint(e.clientX, e.clientY), row = rowOf(f, side), r = cellOf(l, side, row.findIndex((m) => m.id === id), laidFor(f, side));
      took.current = { id, pointer: e.pointerId, side, x: e.clientX, y: e.clientY, dx: p.x - r.x, dy: p.y - r.y, finger: e.pointerType !== "mouse" };
      dragged.current = false;
    },
  });
  return { held, takes };
}
export type Takes = ReturnType<typeof useLifted>["takes"];

/** Every place of a row, for as long as somebody is held who could take it, and the one they are over. For whoever plays by a program each has its name always. */
export function Seats({ l, side, n, of, held }: { readonly l: Lay; readonly side: Side; readonly n: number; /** For how many the row is laid out. */ readonly of: number; readonly held: Lifted | null }) {
  return Array.from({ length: n }, (_, i) => {
    const r = cellOf(l, side, i, of), over = held?.to === i, in_ = l.phone ? 2 : 5;
    return <div key={i} data-seat={`${side}:${i}`} aria-hidden="true" style={{ ...at({ x: r.x + in_, y: r.y + in_, w: r.w - in_ * 2, h: r.h - in_ * 2 }), pointerEvents: "none", zIndex: 2, boxSizing: "border-box", borderRadius: 6, border: `${l.phone ? 2 : 3}px ${over ? "solid" : "dashed"} var(--focus)`, background: over ? "color-mix(in srgb, var(--focus) 16%, transparent)" : undefined, opacity: held === null ? 0 : over ? 1 : 0.55, transition: "opacity .12s" }} />;
  });
}

/** Where whoever is let go goes home, for a free seat or with Exit Interview out: over his hand, for as long as one of his is held. */
export function WayHome({ f, l, held }: { readonly f: Fight; readonly l: Lay; readonly held: Lifted | null }) {
  const m = held === null || held.side !== 0 ? undefined : f.crew.find((q) => q.id === held.id), on = m !== undefined && canGoHome(f, m), over = held?.to === HOME, { phone } = l;
  if (!f.crew.some((q) => canGoHome(f, q))) return null;
  return <div data-seat={`0:${HOME}`} aria-hidden="true" style={{ ...at(l.hand), pointerEvents: "none", zIndex: 30, boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: phone ? 14 : 28, borderRadius: 6, border: `${phone ? 2 : 3}px ${over ? "solid" : "dashed"} var(--focus)`, background: `color-mix(in srgb, var(--focus) ${over ? 34 : 14}%, var(--ground))`, opacity: on ? 1 : 0, transition: "opacity .12s", fontSize: phone ? 16 : 28 }}><span className="display">{(f.stands.exit ?? 0) > 0 ? `HOME, AFTER ${f.stands.exit} LAST JOBS` : "SEND HOME"}</span></div>;
}

/** What it costs, on whoever is held, in the sign that a card has for it. */
export const Fee = ({ l, n, pays }: { readonly l: Lay; readonly n: number; readonly pays: boolean }) => <span className="card-cost display" data-region="fee" data-playable={pays} aria-label={`costs ${n}`} style={((d) => ({ position: "absolute", left: `calc(50% - ${Math.round(l.figure * 0.2) + d}px)`, top: l.number + l.figure * 0.1, width: d, height: d, fontSize: d * 0.62, zIndex: 3 }))(l.phone ? 22 : 36)}>{n}</span>;

/** That somebody can be picked up is seen: they come up a little under the pointer, and more as they are pressed. */
export const LIFTS = `[data-lifts] { cursor: grab } [data-lifts] button, [data-lifts] [data-tip] { cursor: inherit } [data-lifts="held"] { cursor: grabbing } [data-lifts="held"] button { outline: none !important } [data-lifts] [data-figure] { transition: translate .12s, filter .12s }
[data-does] svg { filter: drop-shadow(1.5px 0 0 var(--ink)) drop-shadow(-1.5px 0 0 var(--ink)) drop-shadow(0 1.5px 0 var(--ink)) drop-shadow(0 -1.5px 0 var(--ink)); }
@media (hover: hover) { [data-lifts="up"]:hover [data-figure] { translate: 0 -3% } } [data-lifts="up"]:active [data-figure] { translate: 0 -5% } [data-lifts="held"] [data-figure] { translate: 0 -5%; filter: drop-shadow(0 .5em .3em color-mix(in srgb, var(--ink) 60%, transparent)) }`;
