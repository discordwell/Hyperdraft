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

/**
 * An arrow as it stands: its line, a path from the upper edge of its card that ends `ROOT` px behind the foremost point of
 * its head, inside it; about how `long` that line is; where the head's foremost point stands; and which way it points, in radians.
 */
export type Bow = { readonly d: string; readonly long: number; readonly head: Point; readonly turn: number };

/** An arrow to draw. `holds`: the name of the place it has hold of, null over nothing that takes the card. `scale`: 1 at a desk, less on a phone, and going to nothing over the hand, where letting go does nothing. */
export type Aim = Bow & { readonly holds: string | null; readonly scale: number };

/** One line or shape of it, the first given undermost. Colours are CSS's, the skin's own among them; `move` is an SVG transform. */
export type AimStroke = { readonly d: string; readonly move?: string; readonly fill?: string; readonly stroke?: string; readonly width?: number; readonly dash?: string; readonly cap?: "butt"; readonly opacity?: number };

export type AimDraw = (aim: Aim) => readonly AimStroke[];

/** How far the line ends behind the head's foremost point, in px at a desk. */
export const ROOT = 30;
/** How much smaller an arrow is on a phone. */
const PHONE = 0.6;
/**
 * How high it is thrown up out of its card, and how far before its mark it comes in straight: of the way there, and at
 * most, in px at a desk. Higher, an arrow across the page went over the faces of the foes between.
 */
const THROWN = { share: 0.45, most: 140 } as const, COMES_IN = { share: 0.4, most: 300 } as const;
/** How far it stands off what it has hold of, how round its head is taken to be there, however slant it comes, and how far over its card's edge it has its whole size, in px at a desk. */
const OFF = 5, HEAD_R = 14, WHOLE = 44;

/** The way an arrow comes in at a point: from over its card, where it is thrown up to. It turns as the point goes, and never flips. */
function comesIn(from: Point, to: Point, k: number): Point {
  const lift = Math.min(THROWN.share * Math.hypot(to.x - from.x, to.y - from.y), THROWN.most * k);
  const [x, y] = [to.x - from.x, to.y - from.y + lift], long = Math.hypot(x, y) || 1;
  return { x: x / long, y: y / long };
}

/**
 * An arrow thrown up out of a card and over to a point, or to a thing it takes hold of: there it stops at the thing's edge,
 * on the side it comes from, and lies over no part of it. Every part of it goes smoothly as the point does. Pure.
 */
export function bowOf(from: Point, to: Point | Rect, small = false): Bow {
  const k = small ? PHONE : 1;
  let head: Point = to, way: Point;
  if ("w" in to) {
    const mid = { x: to.x + to.w / 2, y: to.y + to.h / 2 }, r = HEAD_R * k;
    way = comesIn(from, mid, k);
    const reach = (long: number, along: number): number => (along === 0 ? Number.POSITIVE_INFINITY : (long / 2 + r + OFF * k) / Math.abs(along));
    const out = to.w === 0 && to.h === 0 ? 0 : Math.min(reach(to.w, way.x), reach(to.h, way.y)) - r;
    head = { x: mid.x - way.x * out, y: mid.y - way.y * out };
  } else way = comesIn(from, to, k);
  const far = Math.hypot(head.x - from.x, head.y - from.y);
  const [root, up, pull] = [Math.min(ROOT * k, far / 2), Math.min(THROWN.share * far, THROWN.most * k), Math.min(COMES_IN.share * far, COMES_IN.most * k)];
  const end = { x: head.x - way.x * root, y: head.y - way.y * root }, by = { x: end.x - way.x * pull, y: end.y - way.y * pull };
  // Between the straight way and the way round by the points that bend it, as such a curve's length nearly is.
  const long = (Math.hypot(end.x - from.x, end.y - from.y) + up + Math.hypot(by.x - from.x, by.y - from.y + up) + pull) / 2;
  return { d: `M${n(from.x)} ${n(from.y)}C${n(from.x)} ${n(from.y - up)} ${n(by.x)} ${n(by.y)} ${n(end.x)} ${n(end.y)}`, long, head, turn: Math.atan2(way.y, way.x) };
}
const n = (x: number): string => String(Math.round(x * 100) / 100);

/** Lays a shape drawn with its foremost point at 0 0, going right, at the arrow's head. */
export const atHead = ({ head, turn, scale }: Aim): string => `translate(${n(head.x)} ${n(head.y)}) rotate(${n((turn * 180) / Math.PI)}) scale(${n(scale)})`;

/** The plain arrow, in the skin's colours. */
export const plainArrow: AimDraw = (aim) => {
  const { d, holds, scale } = aim, ink = holds === null ? "var(--paper)" : "var(--focus)";
  const head = { d: "M0 0L-38 -19L-29 0L-38 19Z", move: atHead(aim) };
  return [
    { ...head, fill: "none", stroke: "var(--ink)", width: 9 },
    { d, stroke: "var(--ink)", width: 16 * scale },
    { d, stroke: ink, width: 8 * scale },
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
 * told where it starts. `uid`: the card held (`startDrag` with `aims`). `from`: the middle of its upper edge. `at`: what it
 * takes hold of on what the pointer is over, and stops beside; null where nothing there takes the card. `rests`: the place
 * it stands still at, for a card that is up and a place chosen with no drag. All in px of the page it lies over.
 */
export function AimLayer(props: { readonly uid: number; readonly from: Point; readonly at: (over: string) => Rect | null; readonly rests?: string | null; readonly small: boolean; readonly draw?: AimDraw; readonly store?: DragStore }) {
  const store = props.store ?? drags;
  const ref = useRef<SVGSVGElement>(null);
  const latest = useRef(props);
  /** Where on the page it lies: measured as it is drawn anew, never as the pointer moves. */
  const lies = useRef<Point>({ x: 0, y: 0 });
  const paint = (): void => {
    const svg = ref.current;
    const { uid, from, at, rests, small, draw = plainArrow } = latest.current;
    const held = store.get();
    const over = held === null ? (rests ?? null) : held.over;
    const hold = over === null ? null : at(over);
    const to = hold ?? (held === null ? null : { x: held.x - lies.current.x, y: held.y - lies.current.y });
    if (svg === null || to === null || (held !== null && held.uid !== uid)) return;
    const k = small ? PHONE : 1, scale = k * (hold === null ? Math.max(0, Math.min(1, (from.y - to.y) / (WHOLE * k))) : 1);
    svg.toggleAttribute("data-holds", hold !== null);
    put(svg, scale < 0.05 ? [] : draw({ ...bowOf(from, to, small), holds: hold === null ? null : over, scale }));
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
