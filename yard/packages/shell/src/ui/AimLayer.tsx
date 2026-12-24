// A card that needs a foe is aimed, not carried. The owner, 2026-12-24: it stays in the hand, raised, where it was taken
// up; it does not follow the pointer and does not jump, and one arrow goes from it to the pointer. Let go over a foe it is
// the blow; let go anywhere else the arrow is gone and the card lies as before.
//
// How it looks is one for every game. The owner, 2026-12-24, of a rope with a hook at its end: "the leash look is a bit too
// annoying". So it is a plain arrow: one slim, smooth curve from the upper edge of the card, nothing at the card's end (it
// comes out of nothing over its first third), a little broader toward the tip, and a solid head whose point is where the
// pointer is. Nothing on it swings, stretches, lags or takes hold: it is where the hand is, in every frame. It has the
// game's colour, and its other one while it is over somebody the card can go to (`AimInks`); a game gives those two and no more.
//
// The hand says which cards aim (`HandCard.aims`, ui/hand/Hand.tsx). It is drawn on the page itself as the pointer moves and
// never through a render, so it stands at the pointer in the frame that shows the pointer there; what a page says of the
// blow goes with it and stands beside its point (`useBesideArrow`).

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Point, Rect, Size } from "../game.ts";
import type { DragStore } from "./drag.ts";
import { designPoint, designRect, drags } from "./drag.ts";

/** Its colour, and the one it has over somebody the card can go to: any of CSS's. Absent: the skin's paper and its focus. */
export type AimInks = { readonly ink?: string; readonly on?: string };

/** The head and the line at a desk, in px: how long and how broad the head is, how broad the line is at the card and at the head, and the dark edge round it all. */
const HEAD = { long: 27, broad: 22 } as const, LINE = { card: 3, head: 6.5 } as const, EDGE = 1.6;
/** How much smaller it is on a phone. */
const PHONE = 0.7;
/** How far over its card's edge it is all there, in px at a desk, over nothing that takes the card: over the hand itself, where letting go does nothing, there is none. */
const WHOLE = 36;
/** How far over the arrow's point what is said of the blow stands. */
export const BESIDE = 14;
/** How steep its head comes in: this share of the way up, and that many px at a desk. */
const COMES_IN = { of: 0.3, least: 14 } as const;
/** The points a curve is drawn through. */
const STEPS = 40;

/** The arrow as it stands. `shape`: all of it but its edge; `edge`: the line round it, which lies on no part of the shape; `head`: what of the page its head lies in, and nothing of the line but its end; `whole`: where it has come out of nothing; `turn`: which way its head points, in radians. */
export type Arrow = { readonly shape: string; readonly edge: string; readonly head: string; readonly whole: Point; readonly turn: number };

const n = (x: number): string => String(Math.round(x * 100) / 100);
const HALF = Math.atan(HEAD.broad / 2 / HEAD.long);

/**
 * The arrow from a card to a point over it: it goes straight up out of the card first and then over, so it lies across no
 * other card of the hand, and turns smoothly as the point goes. Pure.
 */
export function arrowOf(from: Point, to: Point, small = false): Arrow {
  const k = small ? PHONE : 1;
  const [dx, dy] = [to.x - from.x, Math.min(to.y - from.y, -1)], far = Math.hypot(dx, dy);
  // It comes in flatter than the straight way there, and is thrown up no higher than the line it comes in by: so it bends one way only.
  const rises = COMES_IN.of * -dy + COMES_IN.least * k, slant = Math.hypot(dx, rises), way = { x: dx / slant, y: -rises / slant };
  // A head as long as the way there would be all of it.
  const s = k * Math.min(1, far / (2 * HEAD.long * k));
  const base = { x: to.x - way.x * HEAD.long * s, y: to.y - way.y * HEAD.long * s };
  const up = { x: from.x, y: Math.min(from.y - 1, to.y + rises + 0.04 * -dy) };
  const half = 0.5 * Math.max(0, slant - HEAD.long * s), by = { x: base.x - way.x * half, y: base.y - way.y * half };
  const on = (t: number): { readonly at: Point; readonly off: Point } => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    const x = u * u * (up.x - from.x) + 2 * u * t * (by.x - up.x) + t * t * (base.x - by.x), y = u * u * (up.y - from.y) + 2 * u * t * (by.y - up.y) + t * t * (base.y - by.y);
    const long = Math.hypot(x, y) || 1;
    return { at: { x: a * from.x + b * up.x + c * by.x + d * base.x, y: a * from.y + b * up.y + c * by.y + d * base.y }, off: { x: -y / long, y: x / long } };
  };
  const steps = Array.from({ length: STEPS }, (_, i) => on(i / STEPS));
  /** Its outline, `more` px outside the shape's own: the point of its edge is the pointer's. */
  const outline = (more: number): string => {
    const side = (which: 1 | -1): readonly Point[] => {
      const line = steps.map(({ at, off }, i) => {
        const half = (which * (LINE.card + ((LINE.head - LINE.card) * i) / STEPS) * k) / 2 + which * more;
        return { x: at.x + off.x * half, y: at.y + off.y * half };
      });
      const foot = { x: base.x - way.x * more, y: base.y - way.y * more };
      const long = HEAD.long * s - (EDGE * k - more) / Math.sin(HALF) + more;
      return [...line, ...[(LINE.head * k * Math.min(1, s / k)) / 2 + more, Math.max(0, long) * Math.tan(HALF)].map((half) => ({ x: foot.x - way.y * which * half, y: foot.y + way.x * which * half }))];
    };
    const back = (EDGE * k - more) / Math.sin(HALF), tip = { x: to.x - way.x * back, y: to.y - way.y * back };
    return `M${[...side(1), tip, ...[...side(-1)].reverse()].map((p) => `${n(p.x)} ${n(p.y)}`).join("L")}Z`;
  };
  const along = (p: Point, by: number, off: number): string => `${n(p.x + way.x * by - way.y * off)} ${n(p.y + way.y * by + way.x * off)}`;
  const [behind, broad] = [-EDGE * k - 0.5, (HEAD.broad / 2) * k + 3];
  const head = `M${along(base, behind, broad)}L${along(to, 2, broad)}L${along(to, 2, -broad)}L${along(base, behind, -broad)}Z`;
  // The edge goes half a px under the shape, so no page is seen between the two.
  return { shape: outline(0), edge: outline(EDGE * k) + outline(-0.5 * k), head, whole: on(1 / 3).at, turn: Math.atan2(way.y, way.x) };
}

/** Whom what is said of a blow is said of: the box he is marked by, and how far along the page the arrow comes from. */
type Of = { readonly mark: Rect; readonly from: number };

/**
 * Where the middle of what is said of a blow stands, `size` large on a page `wide` px wide, for an arrow whose point is at
 * `tip`: right over the point. The line comes to it from under it or from its side, so neither lies on the other. `of`: it
 * stays inside that mark's upper edge, and where the point comes near that edge it goes round the point to the side the arrow does not
 * come from (the other where the page ends there), evenly as the point goes. Pure.
 * Regression (a player's look by finger, 2026-12-24): it stood on the signs over a foe's head, which say what he will do.
 */
export function besideArrow(tip: Point, size: Size, wide: number, of?: Of): Point {
  const room = size.w / 2 + 2, up = BESIDE + size.h / 2;
  const hold = (x: number): number => Math.max(room, Math.min(wide - room, x));
  const over = Math.max(size.h / 2 + 2, tip.y - up);
  if (of === undefined) return { x: hold(tip.x), y: over };
  const y = Math.max(over, of.mark.y + 4 + size.h / 2);
  /** How much of the way to its side: all of it once it would stand on the point. */
  const aside = Math.max(0, Math.min(1, (up - (tip.y - y)) / BESIDE)), beyond = size.w + BESIDE, end = of.mark.x + of.mark.w;
  const right = of.mark.x + of.mark.w / 2 >= of.from ? end + beyond <= wide : of.mark.x < beyond;
  return { x: hold(tip.x + (right ? 1 : -1) * (size.w / 2 + BESIDE) * aside), y };
}

/** It lies over the whole page, in the place it is put, and takes no pointer. */
const LIES: CSSProperties = { position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible", pointerEvents: "none" };

/** Where on the page the arrow's point stands while the pointer has it, and how far along it the arrow comes from; null while there is no arrow, or a key chose where it points. */
type Tip = Point & { readonly from: number };
class TipStore {
  private tip: Tip | null = null;
  private readonly listeners = new Set<() => void>();
  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  get = (): Tip | null => this.tip;
  set(tip: Tip | null): void {
    this.tip = tip;
    for (const fn of [...this.listeners]) fn();
  }
}
const aimTip = new TipStore();

/**
 * The arrow of the card that is aimed, for the hand (ui/hand/Hand.tsx) or for a hand of a game's own: it stands alone, and is
 * told where it starts. `uid`: the card held (`startDrag` with `aims`). `from`: the middle of its upper edge. `on`: where its
 * point stands on a place a key chose, null where nothing there takes the card. `rests`: the place chosen with no drag, for a
 * card that is up, and `mouse`: where a mouse came onto it, which the point goes on with. `sent`: where
 * the point stands and not at the pointer, over a place that sends the card on to another. In px of the page it lies over.
 * `under`: the element of the page it is drawn in instead, so that numbers and signs lie over its line. Its head never lies
 * under any: that is drawn here over it. Regression (2026-12-24): over a foe's sign, or over a small card a page showed at the
 * place, the arrow ended in no head.
 */
export function AimLayer(props: { readonly uid: number; readonly from: Point; readonly on: (over: string) => Point | null; readonly sent?: (over: string, pointer: Point) => Point | null; readonly rests?: string | null; readonly mouse?: Point | null; readonly small: boolean; readonly inks?: AimInks; readonly under?: HTMLElement; readonly store?: DragStore }) {
  const store = props.store ?? drags;
  const ref = useRef<SVGSVGElement>(null);
  /** Each drawn twice where its head is drawn apart (`under`): in the whole of it, and in the head. */
  const [edges, shapes, fades] = [useRef<(SVGPathElement | null)[]>([]), useRef<(SVGPathElement | null)[]>([]), useRef<(SVGLinearGradientElement | null)[]>([])];
  const [headRef, cutRef] = [useRef<SVGSVGElement>(null), useRef<SVGPathElement>(null)];
  const latest = useRef(props);
  /** Where on the page it lies: measured as it is drawn anew, never as the pointer moves. */
  const lies = useRef<Point>({ x: 0, y: 0 });
  const mouse = useRef<Point | null>(null);
  const paint = (): void => {
    const svg = ref.current;
    const { uid, from, on, sent, rests, small, inks } = latest.current;
    const held = store.get();
    if (svg === null || (held !== null && held.uid !== uid)) return;
    const over = held === null ? (rests ?? null) : held.over;
    const stands = over === null ? null : on(over);
    const has = held ?? (stands === null ? null : mouse.current);
    const pointer = has === null ? null : { x: has.x - lies.current.x, y: has.y - lies.current.y };
    const to = pointer === null ? stands : ((over === null ? null : sent?.(over, pointer)) ?? pointer);
    aimTip.set(pointer === null || to === null ? null : { x: to.x + lies.current.x, y: to.y + lies.current.y, from: lies.current.x + from.x });
    // Over what takes the card it is seen wherever that stands. Regression (a player's look, 2026-12-24): a foe's plate lower than
    // the raised card's upper edge was lit, and took the card, with no arrow to it.
    const seen = to === null ? 0 : stands !== null ? 1 : Math.max(0, Math.min(1, (from.y - to.y) / (WHOLE * (small ? PHONE : 1))));
    svg.toggleAttribute("data-holds", stands !== null);
    for (const el of [svg, headRef.current]) {
      if (el === null) continue;
      el.style.opacity = String(seen);
      el.style.color = stands === null ? (inks?.ink ?? "var(--paper)") : (inks?.on ?? "var(--focus)");
    }
    if (to === null || seen === 0) return;
    const { shape, edge, head, whole } = arrowOf(from, to, small);
    for (const el of edges.current) el?.setAttribute("d", edge);
    for (const el of shapes.current) el?.setAttribute("d", shape);
    cutRef.current?.setAttribute("d", head);
    for (const fade of fades.current) for (const [name, value] of [["x1", from.x], ["y1", from.y], ["x2", whole.x], ["y2", whole.y]] as const) fade?.setAttribute(name, n(value));
  };
  useLayoutEffect(() => void (mouse.current = props.mouse ?? null), [props.mouse, props.rests]);
  useLayoutEffect(() => {
    latest.current = props;
    const { x, y } = designRect(ref.current?.parentElement ?? null);
    lies.current = { x, y };
    if (headRef.current !== null) {
      const here = designRect(headRef.current.parentElement);
      headRef.current.style.translate = `${n(x - here.x)}px ${n(y - here.y)}px`;
    }
    paint();
  });
  useLayoutEffect(() => {
    const moves = (e: PointerEvent): void => {
      if (mouse.current === null || e.pointerType !== "mouse" || store.get() !== null) return;
      mouse.current = designPoint(e.clientX, e.clientY);
      paint();
    };
    const off = store.subscribe(paint);
    window.addEventListener("pointermove", moves);
    return () => {
      off();
      window.removeEventListener("pointermove", moves);
      aimTip.set(null);
    };
  }, [store]);
  const [edge, ink, cut] = [`aim-edge-${props.uid}`, `aim-ink-${props.uid}`, `aim-head-${props.uid}`];
  const whole = (
    <svg ref={ref} data-arrow={props.uid} aria-hidden="true" style={LIES}>
      <defs>
        {[[edge, "var(--ink)"], [ink, "currentColor"]].map(([id, colour], i) => (
          <linearGradient key={id} ref={(el) => void (fades.current[i] = el)} id={id} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={colour} stopOpacity={0} />
            <stop offset={1} stopColor={colour} />
          </linearGradient>
        ))}
      </defs>
      <path ref={(el) => void (edges.current[0] = el)} data-edge="" fillRule="evenodd" fill={`url(#${edge})`} />
      <path ref={(el) => void (shapes.current[0] = el)} fill={`url(#${ink})`} />
    </svg>
  );
  if (props.under === undefined) return whole;
  return (
    <>
      {createPortal(whole, props.under)}
      <svg ref={headRef} data-arrow-head="" aria-hidden="true" style={LIES}>
        <clipPath id={cut}>
          <path ref={cutRef} />
        </clipPath>
        <g clipPath={`url(#${cut})`}>
          <path ref={(el) => void (edges.current[1] = el)} fillRule="evenodd" fill="var(--ink)" />
          <path ref={(el) => void (shapes.current[1] = el)} fill="currentColor" />
        </g>
      </svg>
    </>
  );
}

/**
 * Keeps what a page says of the blow beside the arrow's point while a card is aimed at it (`besideArrow`), in the frame that
 * shows the arrow there. `ref`: the thing said, which stands by its middle at a place of its own when no arrow goes
 * there. `on`: whether it is said of what the arrow is over. `mark`: the box that is marked by, whose upper edge it stays under.
 */
export function useBesideArrow(ref: RefObject<HTMLElement | null>, on: boolean, how: { readonly size: Size; readonly wide: number; readonly mark?: Rect }): void {
  const latest = useRef(how);
  const put = (): void => {
    const [el, tip] = [ref.current, aimTip.get()];
    if (el === null) return;
    if (!on || tip === null) return void el.style.removeProperty("translate");
    const lies = designRect(el.offsetParent);
    const { size, wide, mark } = latest.current;
    const at = besideArrow({ x: tip.x - lies.x, y: tip.y - lies.y }, size, wide, mark === undefined ? undefined : { mark, from: tip.from - lies.x });
    el.style.setProperty("translate", `${n(at.x - Number.parseFloat(el.style.left))}px ${n(at.y - Number.parseFloat(el.style.top))}px`);
  };
  useLayoutEffect(() => {
    latest.current = how;
    put();
  });
  useLayoutEffect(() => (on ? aimTip.subscribe(put) : undefined), [on]);
}
