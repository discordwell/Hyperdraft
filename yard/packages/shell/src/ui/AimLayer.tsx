// A card that needs a foe is aimed, not carried. The owner, 2026-12-24: it stays in the hand, raised, where it was taken
// up; it does not follow the pointer and does not jump. From its upper edge one drawn arrow runs in a bow to the pointer,
// in the hand of the game, moving with the pointer without delay. On a foe it takes hold: the arrow's head is on it. Let go
// over a foe it is the blow; let go anywhere else the arrow is gone and the card lies as before. Nothing else moves: no
// easing that lags, and nothing snaps but the arrow's head.
//
// The hand says which cards aim (`HandCard.aims`, ui/hand/Hand.tsx) and a game how the arrow is drawn (`HandProps.arrow`),
// as a pure function; with none it is a plain one in the skin's colours. It is drawn on the page itself as the pointer
// moves and never through a render, so it stands at the pointer in the frame that shows the pointer there.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Point, Rect } from "../game.ts";
import type { DragStore } from "./drag.ts";
import { designRect, drags } from "./drag.ts";

/** An arrow to draw: from the upper edge of its card to the pointer, or to what it has hold of. `holds`: the name of that place, null over nothing that takes the card. `small`: on a phone. */
export type Aim = { readonly from: Point; readonly to: Point; readonly holds: string | null; readonly small: boolean };

/** One line or shape of it, the first given undermost. Colours are CSS's, the skin's own among them; `move` is an SVG transform. */
export type AimStroke = { readonly d: string; readonly move?: string; readonly fill?: string; readonly stroke?: string; readonly width?: number; readonly dash?: string; readonly cap?: "butt"; readonly opacity?: number };

export type AimDraw = (aim: Aim) => readonly AimStroke[];

/** How far under its end a bow is bent from, at least, in px: so its end always goes upward, and turns with the pointer and never flips. */
const BENT = 34;

/** A bow from a card's edge up to a point: up out of the card, then over to it. `short`: its line ends that far before the point, for a head to stand there. `long`: about how long the line is. `turn`: the way it goes at its end, in radians. */
export function bowOf(from: Point, to: Point, short = 0): { readonly d: string; readonly long: number; readonly end: Point; readonly turn: number } {
  const by = bend(from, to);
  const [dx, dy] = [to.x - by.x, to.y - by.y];
  const last = Math.hypot(dx, dy);
  const end = { x: to.x - (dx / last) * short, y: to.y - (dy / last) * short };
  // Between the straight way and the way round by what bends it, as a quadratic's length nearly is.
  const long = (2 * Math.hypot(end.x - from.x, end.y - from.y) + Math.hypot(by.x - from.x, by.y - from.y) + Math.hypot(end.x - by.x, end.y - by.y)) / 3;
  return { d: `M${n(from.x)} ${n(from.y)}Q${n(by.x)} ${n(by.y)} ${n(end.x)} ${n(end.y)}`, long, end, turn: Math.atan2(dy, dx) };
}
const n = (x: number): string => String(Math.round(x * 100) / 100);
/** What the bow is bent by. */
const bend = (from: Point, to: Point): Point => ({ x: from.x + 0.15 * (to.x - from.x), y: to.y + Math.max(BENT, 0.28 * (from.y - to.y)) });

/** How round an arrow's head is taken to be, in px: so far from a thing's edge its middle stands, however slant it comes. */
const HEAD_R = { desk: 14, phone: 9 } as const;

/** Where an arrow stops that takes hold of a thing: at its edge, on the side it comes from, its head clear of it. Pure. */
export function reaches(from: Point, thing: Rect, small = false): Point {
  const to = { x: thing.x + thing.w / 2, y: thing.y + thing.h / 2 };
  if (thing.w === 0 || thing.h === 0) return to;
  const { turn } = bowOf(from, to);
  const [c, s, r] = [Math.cos(turn), Math.sin(turn), HEAD_R[small ? "phone" : "desk"]];
  const out = Math.min(...[[thing.w, c], [thing.h, s]].map(([long, along]) => (along === 0 ? Number.POSITIVE_INFINITY : (long! / 2 + r) / Math.abs(along!)))) - r;
  return { x: to.x - c * out, y: to.y - s * out };
}

/** The plain arrow, in the skin's colours. */
export const plainArrow: AimDraw = ({ from, to, holds, small }) => {
  const k = small ? 0.65 : 1;
  const { d, turn } = bowOf(from, to, 20 * k);
  const ink = holds === null ? "var(--paper)" : "var(--focus)";
  const head = { d: "M0 0L-26 -13L-20 0L-26 13Z", move: `translate(${n(to.x)} ${n(to.y)}) rotate(${n((turn * 180) / Math.PI)}) scale(${k})` };
  return [
    { ...head, fill: "none", stroke: "var(--ink)", width: 7 },
    { d, stroke: "var(--ink)", width: 12 * k },
    { d, stroke: ink, width: 6 * k },
    { ...head, fill: ink },
  ];
};

const SVG = "http://www.w3.org/2000/svg";

/** Draws the strokes as paths of `svg`, on the page itself. */
function put(svg: Element, strokes: readonly AimStroke[]): void {
  while (svg.childNodes.length > strokes.length) svg.removeChild(svg.lastChild!);
  while (svg.childNodes.length < strokes.length) svg.appendChild(document.createElementNS(SVG, "path"));
  strokes.forEach((s, i) => {
    const path = svg.childNodes[i] as Element;
    const says = { d: s.d, transform: s.move, fill: s.fill ?? "none", stroke: s.stroke, "stroke-width": s.width, "stroke-dasharray": s.dash, "stroke-linecap": s.cap, opacity: s.opacity };
    for (const [name, value] of Object.entries(says)) {
      if (value === undefined) path.removeAttribute(name);
      else if (path.getAttribute(name) !== String(value)) path.setAttribute(name, String(value));
    }
  });
}

/** It lies over the whole page, in the place it is put, and takes no pointer. */
const LIES: CSSProperties = { position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible", pointerEvents: "none" };

/**
 * The arrow of the card that is aimed, for the hand (ui/hand/Hand.tsx) or for a hand of a game's own: it stands alone, and is
 * told where it starts. `uid`: the card held (`startDrag` with `aims`). `from`: the middle of its upper edge. `at`: where it takes hold for what the pointer is over, null where nothing there
 * takes the card. `rests`: the place it stands still at, for a card that is up and a place chosen with no drag.
 */
export function AimLayer(props: { readonly uid: number; readonly from: Point; readonly at: (over: string) => Point | null; readonly rests: string | null; readonly small: boolean; readonly draw?: AimDraw; readonly store?: DragStore }) {
  const store = props.store ?? drags;
  const ref = useRef<SVGSVGElement>(null);
  const latest = useRef(props);
  /** Where on the page it lies: measured as it is drawn anew, never as the pointer moves. */
  const lies = useRef<Point>({ x: 0, y: 0 });
  const paint = (): void => {
    const svg = ref.current;
    const { uid, from, at, rests, small, draw = plainArrow } = latest.current;
    const held = store.get();
    const over = held === null ? rests : held.over;
    const hold = over === null ? null : at(over);
    const to = hold ?? (held === null ? null : { x: held.x - lies.current.x, y: held.y - lies.current.y });
    if (svg === null || to === null || (held !== null && held.uid !== uid)) return;
    svg.toggleAttribute("data-holds", hold !== null);
    put(svg, draw({ from, to, holds: hold === null ? null : over, small }));
  };
  useLayoutEffect(() => {
    latest.current = props;
    const { x, y } = designRect(ref.current?.parentElement ?? null);
    lies.current = { x, y };
    paint();
  });
  useLayoutEffect(() => store.subscribe(paint), [store]);
  return <svg ref={ref} data-arrow={props.uid} aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" style={LIES} />;
}
