// The first act's roads: the boughs of the great beech (wood.tsx), which go up and fork, with the stops as roundels in
// them. A bough she has gone up is painted, with its leaves; one she may take now is broad and in leaf; those after it are bare,
// and go back into the gold the farther up they are; those through a stop that is pointed at or marked are green, the ones
// that lead on from it darker; one she cannot reach any more is a line of ink.

import type { CSSProperties } from "react";
import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import type { Point } from "./spots.ts";

/** Gone up; hers to take now; hers to take later; on the roads pointed at or marked, and of those the ones that lead on from the stop pointed at; not on those roads; out of reach for good. */
export type As = "been" | "next" | "ahead" | "lit" | "on" | "off" | "gone";
export type Bough = { readonly id: string; readonly from: Point; readonly to: Point; readonly as: As; /** How far off it is, 0 where she may go next to 1: so far it goes back into what it is painted on. */ readonly quiet: number; /** How far up the tree it stands, 0 to 1: thinner the higher. */ readonly up: number; /** Where between its stops a street has its steps, 0 to 1 (lands.tsx); half way where it does not say. */ readonly by?: number };
/** Which lies over which. */
export const ORDER: readonly As[] = ["gone", "off", "ahead", "next", "lit", "on", "been"];
/** Where a road or a stop comes in as the map grows (style.ts), 0 at its foot to 1 under the boss. */
export const grows = (up: number): { readonly pathLength: 1; readonly style: CSSProperties } => ({ pathLength: 1, style: { ["--up" as string]: up.toFixed(2) } });

/** One colour with so much of another in it. */
export const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(Number.parseInt(a.slice(i, i + 2), 16) * (1 - k) + Number.parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
/** What each act's map is painted on, taken together, and how much of it is in what is farthest off: pale on a dark ground is lost sooner than on gold (style.ts has both for the stops). */
export const GROUND: Readonly<Record<number, { readonly colour: string; readonly haze: number }>> = { 1: { colour: "#d4ae5a", haze: 0.6 }, 2: { colour: "#33456a", haze: 0.46 }, 3: { colour: "#4e5c9c", haze: 0.46 } };
/** A colour of a road as it is seen from where she stands. */
export const seen = (colour: string, act: number, b: Pick<Bough, "as" | "quiet">): string => (b.as === "ahead" ? mix(colour, GROUND[act]!.colour, GROUND[act]!.haze * b.quiet) : colour);

/** A road she cannot take any more, `clear` of the stops at its ends: a line in the ink of the place (style.ts), and nothing painted. */
export function Gone(props: { readonly b: Bough; readonly d: string; readonly clear: number; readonly u: number }) {
  const { b } = props, from = Math.min(0.45, props.clear / Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y));
  return <path {...grows(b.up)} d={props.d} strokeWidth={2.2 * props.u} strokeDasharray={`${(1 - 2 * from).toFixed(3)} 2`} strokeDashoffset={(-from).toFixed(3)} />;
}

export const f = (n: number): string => n.toFixed(1);
export type Curve = readonly [Point, Point, Point, Point];
/** It leaves a stop upwards and comes to the next from below, as a branch grows. On a phone the tree lies on its side. */
export function curve(a: Point, b: Point, lying: boolean): Curve {
  const n = lying ? (b.x - a.x) * 0.55 : (a.y - b.y) * 0.62;
  return lying ? [a, { x: a.x + n, y: a.y }, { x: b.x - n, y: b.y }, b] : [a, { x: a.x, y: a.y - n }, { x: b.x, y: b.y + n }, b];
}
export const at = ([a, c, d, b]: Curve, t: number): Point & { readonly turn: number } => {
  const s = 1 - t, p = (k: "x" | "y"): number => s ** 3 * a[k] + 3 * s * s * t * c[k] + 3 * s * t * t * d[k] + t ** 3 * b[k];
  const v = (k: "x" | "y"): number => 3 * s * s * (c[k] - a[k]) + 6 * s * t * (d[k] - c[k]) + 3 * t * t * (b[k] - d[k]);
  return { x: p("x"), y: p("y"), turn: (Math.atan2(v("y"), v("x")) * 180) / Math.PI };
};
const d = ([a, c, e, b]: Curve): string => `M${f(a.x)} ${f(a.y)}C${f(c.x)} ${f(c.y)} ${f(e.x)} ${f(e.y)} ${f(b.x)} ${f(b.y)}`;

/** One leaf of a beech, its stalk at 0 and its tip to the right. */
const LEAF = "M0 0C3 -6.4 9.4 -8 17.5 -.8C10.4 6.6 3.6 6 0 0Z", RIB = "M1.5 0C6 -1.2 11 -1.2 15 -.8";
/** Its colours when it is painted. */
export const BARK = "#8a8582", FURROW = "#454a4c", GREEN = "#55794a";
const LIGHT = "#bdb9ae", FILL: Readonly<Record<As, string>> = { gone: "none", off: INK.flake, ahead: INK.flake, next: INK.flake, lit: "#86a262", on: "#4c6f41", been: BARK };

function Leaves(props: { readonly b: Bough; readonly on: Curve; readonly u: number; readonly clear: number }) {
  const { b, on, u, clear } = props, long = Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y), room = long - 2 * clear;
  if (b.as === "off" || b.as === "ahead" || room < 14 * u) return null;
  const h = hashId(b.id), n = room > 78 * u ? 3 : room > 38 * u ? 2 : 1, green = b.as !== "next";
  return (
    <g style={grows(b.up).style}>
      {Array.from({ length: n }, (_, i) => {
        const p = at(on, (clear + room * ((i + 0.5) / n)) / long), side = (h + i) % 2 === 0 ? 1 : -1, k = u * (1.02 + ((h >> (4 + i)) % 5) * 0.09);
        return (
          <g key={i} transform={`translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.turn + side * (48 + ((h >> (i * 3)) % 16)))}) scale(${k.toFixed(2)})`}>
            <path d={LEAF} fill={green ? (b.as === "lit" ? FILL.lit : GREEN) : INK.flake} stroke={INK.iron} strokeWidth={1.6} />
            <path d={RIB} fill="none" stroke={green ? MANNER.book.fillet.lit : INK.iron} strokeWidth={0.8} />
          </g>
        );
      })}
    </g>
  );
}

export function Boughs(props: { readonly roads: readonly Bough[]; readonly u: number; readonly w: number; readonly h: number; readonly lying: boolean }) {
  const { u, lying } = props, clear = (lying ? 30 : 27) * u;
  const wide = (b: Bough): number => (b.as === "off" ? 6 : b.as === "next" ? 16 : b.as === "ahead" ? 12 - 4.5 * b.quiet : (b.as === "been" ? 19 : 14) - 6 * b.up) * u;
  return (
    <svg className="m-tree" width={props.w} height={props.h} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ORDER.map((as) => {
        const drawn = props.roads.filter((b) => b.as === as).map((b) => ({ b, on: curve(b.from, b.to, lying) }));
        if (as === "gone") return <g key={as} data-as={as}>{drawn.map(({ b, on }) => <Gone key={b.id} b={b} d={d(on)} clear={clear * 0.8} u={u} />)}</g>;
        return (
          <g key={as} data-as={as}>
            {drawn.map(({ b, on }) => <path key={b.id} {...grows(b.up)} d={d(on)} stroke={seen(INK.iron, 1, b)} strokeWidth={wide(b) + (as === "off" ? 1.6 : 4 - 1.4 * b.quiet) * u} />)}
            {drawn.map(({ b, on }) => <path key={b.id} {...grows(b.up)} data-path={b.id} d={d(on)} stroke={seen(FILL[as], 1, b)} strokeWidth={wide(b)} />)}
            {as === "been" && drawn.map(({ b, on }) => <path key={b.id} {...grows(b.up)} d={d(on)} stroke={LIGHT} strokeWidth={wide(b) * 0.2} transform={`translate(${f(-wide(b) * 0.2)} ${f(-wide(b) * 0.2)})`} />)}
            {drawn.map(({ b, on }) => <Leaves key={b.id} b={b} on={on} u={u} clear={clear} />)}
          </g>
        );
      })}
    </svg>
  );
}
