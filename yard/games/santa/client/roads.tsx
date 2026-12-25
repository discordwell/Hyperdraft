// How a street looks: each place has its own kind, a trodden lane between walls, a suburban road with snow pushed to its edges, a city street with
// its white line and its crossings. All are drawn at once, first every edge and then every bed, so that they run into one another as streets do.
// Those to the houses that come next are the brightest thing on the map, those he can still reach are cleared, those he let go are snowed over, and
// where he drove the runners' two lines are left.

import type { ReactNode } from "react";
import type { Pt, Street } from "./streets.ts";
import type { Area } from "./town.ts";

/** `next`: to a house he can go to now; `ahead`: he can still come by there; `gone`: he can not; `walked`: he came that way. */
export type Going = "next" | "ahead" | "gone" | "walked";
export type Road = { readonly key: string; readonly street: Street; readonly how: Going; readonly marked?: boolean };

const n1 = (n: number): number => Math.round(n * 10) / 10;
type Ground = { readonly bed: string; readonly edge: string; readonly lost: string; readonly line: string };
const BEDS: Readonly<Record<Area, Ground>> = {
  village: { bed: "#2b3f86", edge: "#8d95ad", lost: "#6284de", line: "#4a61ad" },
  suburb: { bed: "#1a2766", edge: "#c3cdfd", lost: "#4f68dc", line: "#3a4a9c" },
  city: { bed: "#182445", edge: "#a9bee8", lost: "#4d73cf", line: "#7f95c4" },
};
export const NEXT = { bed: "#ffffff", line: "#b9c8ec" } as const;

/** The same where the rest of the night is dimmed: what can be reached from there is pale, for dark on dark is lost. */
const OVER = { bed: "#7d95e8", edge: "#0b1433", line: "#4b61b4" } as const;

/** The crossing before a city door. */
const crossing = ([x, y]: Pt, wide: number): string => [-0.36, -0.12, 0.12, 0.36].map((k) => `M${n1(x - wide * 0.24)} ${n1(y + wide * k)}h${n1(wide * 0.48)}`).join("");

/** Which way it goes, on its bed: where it leaves the straight one sees at the foot of a rise that it climbs, and over a fall that it falls. */
function arrow(points: readonly Pt[], u: number): string {
  const i = Math.floor(points.length / 2), [ax, ay] = points[i - 1]!, [bx, by] = points[i + 1]!, l = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / l, dy = (by - ay) / l, [x, y] = points[i]!;
  const at = (f: number, s: number): string => `${n1(x + (dx * f - dy * s) * u)} ${n1(y + (dy * f + dx * s) * u)}`;
  return `M${at(-3, -6)}L${at(4, 0)}L${at(-3, 6)}`;
}

export function Roads(props: { readonly area: Area; readonly roads: readonly Road[]; readonly wide: number; readonly u: number; /** Over the dimmed night, by what is pointed at. */ readonly over?: boolean }): ReactNode {
  const { area, roads, wide, u } = props, ink = props.over === true ? { ...BEDS[area], ...OVER } : BEDS[area], of = (...how: readonly Going[]) => roads.filter((r) => how.includes(r.how));
  const lay = (all: readonly Road[], stroke: string, w: number, more: object = {}): ReactNode => all.map((r) => <path key={r.key} d={r.street.d} stroke={stroke} strokeWidth={n1(w)} {...more} />);
  const gone = of("gone"), open = of("ahead", "walked"), walked = of("walked"), next = of("next"), marked = roads.filter((r) => r.marked === true);
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {lay(gone, ink.lost, wide * 0.92)}
      {/* Its edges: a wall of field stones under snow, the snow the plough left, the kerb. */}
      {lay(open, "var(--k)", wide + 9.5 * u)}
      {lay(open, ink.edge, wide + 5 * u)}
      {area === "village" && lay(open, "var(--k)", wide + 5 * u, { strokeDasharray: `${n1(1.6 * u)} ${n1(8.4 * u)}`, strokeLinecap: "butt" })}
      {lay(open, "var(--k)", wide + 1.6 * u)}
      {open.map((r) => <path key={r.key} data-path={r.key} d={r.street.d} stroke={ink.bed} strokeWidth={n1(wide)} />)}
      {area === "city" && lay(open, ink.line, 1.7 * u, { strokeDasharray: `${n1(9 * u)} ${n1(8 * u)}`, strokeLinecap: "butt" })}
      {area === "city" && [...new Map(of("ahead").filter((r) => r.street.from !== "").map((r) => [r.street.from, r.street.points[0]!])).values()].map((at, i) => <g key={i} strokeLinecap="butt"><path d={`M${n1(at[0] - wide * 0.34)} ${n1(at[1])}h${n1(wide * 0.68)}`} stroke={ink.bed} strokeWidth={n1(wide * 0.9)} /><path d={crossing(at, wide)} stroke={ink.edge} strokeWidth={n1(wide * 0.13)} /></g>)}
      {open.filter((r) => r.how === "ahead").map((r) => <path key={r.key} d={arrow(r.street.points, u)} stroke={ink.edge} strokeWidth={n1(2.6 * u)} />)}
      {/* What he has driven: the two runners' lines. */}
      {lay(walked, "var(--sheet)", 13 * u)}
      {lay(walked, ink.bed, 8 * u)}
      {lay(next, "var(--k)", wide + 11 * u)}
      {lay(next, NEXT.line, wide + 6 * u)}
      {lay(next, "var(--k)", wide + 2 * u)}
      {next.map((r) => <path key={r.key} data-path={r.key} d={r.street.d} stroke={NEXT.bed} strokeWidth={n1(wide)} />)}
      {lay(marked, "var(--sheet)", 9.5 * u)}
      {lay(marked, "#d3262e", 5.5 * u)}
    </g>
  );
}

/** Strokes of the wind on the open snow. */
export const Drifts = (props: { readonly at: readonly Pt[]; readonly u: number }): ReactNode => (
  <g fill="none" strokeLinecap="round" stroke="var(--night-deep)" strokeWidth={n1(1.5 * props.u)} opacity="0.34">
    {props.at.map(([x, y], i) => { const l = (7 + ((i * 37) % 17)) * props.u; return <path key={i} d={i % 5 === 0 ? `M${n1(x - l)} ${n1(y)}q${n1(l * 0.5)} ${n1(-4 * props.u)} ${n1(l)} 0q${n1(l * 0.5)} ${n1(-4 * props.u)} ${n1(l)} 0` : `M${n1(x - l / 2)} ${n1(y)}q${n1(l * 0.5)} ${n1(-3 * props.u)} ${n1(l)} 0`} />; })}
  </g>
);
