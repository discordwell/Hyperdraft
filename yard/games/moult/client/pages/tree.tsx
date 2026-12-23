// The act as a tree: a stem out of a green mound, boughs that go up and fork, and its stops as roundels in them. A bough
// she has gone up is painted, with its leaves; one she may still take is only drawn; one she cannot reach any more is faint.

import { hashId } from "../../../../packages/shell/src/art/seed.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";

export type Point = { readonly x: number; readonly y: number };
/** Gone up; hers to take; on the roads pointed at or marked; out of reach. */
export type As = "been" | "ahead" | "lit" | "off";
export type Bough = { readonly id: string; readonly from: Point; readonly to: Point; readonly as: As; /** How far up the tree it stands, 0 to 1: thinner the higher. */ readonly up: number; /** Where between its stops a street has its steps, 0 to 1 (lands.tsx); half way where it does not say. */ readonly by?: number };
/** Which lies over which. */
export const ORDER: readonly As[] = ["off", "ahead", "lit", "been"];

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
const STEM = "#8b8f8d", LIGHT = "#c3c4b8", GREEN = "#55794a";

function Leaves(props: { readonly b: Bough; readonly on: Curve; readonly u: number; readonly clear: number }) {
  const { b, on, u, clear } = props, long = Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y), room = long - 2 * clear;
  if (b.as === "off" || room < 14 * u) return null;
  const h = hashId(b.id), n = room > 78 * u ? 3 : room > 38 * u ? 2 : 1, painted = b.as === "been";
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const p = at(on, (clear + room * ((i + 0.5) / n)) / long), side = (h + i) % 2 === 0 ? 1 : -1, k = u * (0.82 + ((h >> (4 + i)) % 5) * 0.07);
        return (
          <g key={i} transform={`translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.turn + side * (48 + ((h >> (i * 3)) % 16)))}) scale(${k.toFixed(2)})`}>
            <path d={LEAF} fill={painted ? GREEN : INK.flake} stroke={INK.iron} strokeWidth={painted ? 1.6 : 1.1} />
            <path d={RIB} fill="none" stroke={painted ? (MANNER.book?.fillet.lit ?? INK.iron) : INK.iron} strokeWidth={0.8} />
          </g>
        );
      })}
    </>
  );
}

/** `clear`: how far from a stop's middle its bough may carry a leaf. */
export function Boughs(props: { readonly boughs: readonly Bough[]; readonly u: number; readonly w: number; readonly h: number; readonly clear: number; readonly lying: boolean; /** Where the stem stands, and the stops it bears. */ readonly root?: { readonly foot: Point; readonly bears: readonly Bough[] } }) {
  const { u, root } = props;
  const wide = (b: Bough): number => (b.as === "off" ? 5 : (b.as === "been" ? 14 : 11.5) - 4.5 * b.up) * u;
  const all = [...(root?.bears ?? []), ...props.boughs], sorted = ORDER.flatMap((as) => all.filter((b) => b.as === as)).map((b) => ({ b, on: curve(b.from, b.to, props.lying) }));
  const drawn = (as: As) => sorted.filter((x) => x.b.as === as);
  return (
    <svg className="m-tree" width={props.w} height={props.h} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {root !== undefined && <Mound at={root.foot} u={u} />}
      {ORDER.map((as) => (
        <g key={as} data-as={as}>
          {drawn(as).map(({ b, on }) => <path key={b.id} d={d(on)} stroke={INK.iron} strokeWidth={wide(b) + (as === "off" ? 1.6 : as === "ahead" ? 2.6 : 3.4) * u} />)}
          {drawn(as).map(({ b, on }) => <path key={b.id} data-path={b.id} d={d(on)} stroke={as === "been" ? STEM : as === "lit" ? (MANNER.book?.fillet.gold ?? INK.horn) : INK.flake} strokeWidth={wide(b)} />)}
          {as === "been" && drawn(as).map(({ b, on }) => <path key={b.id} d={d(on)} stroke={LIGHT} strokeWidth={wide(b) * 0.24} transform={`translate(${f(-wide(b) * 0.2)} ${f(-wide(b) * 0.2)})`} />)}
          {drawn(as).map(({ b, on }) => <Leaves key={b.id} b={b} on={on} u={u} clear={props.clear} />)}
        </g>
      ))}
    </svg>
  );
}

/** What the tree stands in: a green mound with sprigs on it, and the foot of the stem with its roots. */
function Mound(props: { readonly at: Point; readonly u: number }) {
  const { at: p, u } = props, sprig = "M0 0V-13M0 0C-2 -6 -5 -9 -9 -9M0 0C2 -6 5 -9 9 -9M-4 1H4";
  return (
    <g transform={`translate(${f(p.x)} ${f(p.y)}) scale(${u.toFixed(3)})`}>
      <path d="M-560 60C-430 30 -300 6 -150 8C-60 9 60 2 170 8C330 14 430 34 560 60V90H-560Z" fill="#66774a" stroke={INK.iron} strokeWidth={2.4} />
      {[[-430, 46], [-345, 34], [-262, 44], [-190, 27], [-112, 40], [118, 38], [196, 26], [270, 44], [352, 32], [436, 47]].map(([x, y]) => <path key={x} d={sprig} transform={`translate(${x} ${y})`} stroke="#b9b06a" strokeWidth={2.2} />)}
      <path d="M-15 -56C-13 -20 -20 6 -54 18C-66 22 -80 22 -90 32C-70 26 -52 28 -40 22C-34 26 -40 34 -46 44C-32 36 -24 30 -16 22C-8 30 -10 40 -4 50C0 38 4 30 10 22C18 28 26 38 40 44C36 34 32 28 34 21C50 27 66 24 88 33C78 21 60 22 48 16C22 8 15 -20 15 -56Z" fill={STEM} stroke={INK.iron} strokeWidth={2.4} />
      <path d="M-6 -44C-6 -12 -10 6 -24 15M5 -44C5 -14 8 4 20 14M-1 -40V16" stroke={INK.iron} strokeWidth={1.3} />
    </g>
  );
}
