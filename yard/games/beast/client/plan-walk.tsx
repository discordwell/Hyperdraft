// He walks the plan (2026-12-23, as asked: "his face runs along the line to the room, chalk squeaking and pink behind it, and
// lands in the room with one beat; then the page swings to the fight"). A room pressed on the act's plan is gone to before
// its page comes, by the clock of the step's own replay (stops.ts `STOPS.walks`), so it goes at the player's speed and a
// press goes past it. The desk's plan and the phone's (grid.tsx) lay the line and pin his face; this moves both.

import type { ReactNode, RefObject } from "react";
import type { Point } from "../../../packages/shell/src/page.ts";
import type { CorridorLine } from "./grid.tsx";
import { useStop } from "./stop-moves.ts";
import { STOPS } from "./stops.ts";

/** A way over the plan: the corridor's corners in order, and the middle of his face where it is pinned before and after. `least`: how far left that may stand, clear of the row numbers. */
export type Way = { readonly least?: number; readonly to: string; readonly line: CorridorLine; readonly from: Point; readonly pinned: Point };

const RAN = "data-walked";
const long = (a: readonly [number, number], b: readonly [number, number]): number => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Where his face is, `u` of the way there (0 to 1), and how much of the corridor's line is behind it. */
export function along(way: Way, u: number): { readonly at: Point; readonly chalked: number } {
  const corners = [[way.from.x, way.from.y] as const, ...way.line, [way.pinned.x, way.pinned.y] as const];
  const legs = corners.slice(1).map((c, i) => long(corners[i]!, c)), chalk = legs.slice(1, -1).reduce((n, x) => n + x, 0);
  const gone = u * legs.reduce((n, x) => n + x, 0);
  let left = gone, i = 0;
  while (i < legs.length - 1 && left > legs[i]!) left -= legs[i++]!;
  const [a, b] = [corners[i]!, corners[i + 1]!], part = legs[i] === 0 ? 1 : Math.min(1, left / legs[i]!);
  return { at: { x: Math.max(way.least ?? 0, a[0] + (b[0] - a[0]) * part), y: a[1] + (b[1] - a[1]) * part }, chalked: chalk === 0 ? 1 : Math.max(0, Math.min(1, (gone - legs[0]!) / chalk)) };
}

/** Runs his face (`data-here-face`) and the chalk behind it over the plan in `host`; nothing with no way. */
export function useWalks(host: RefObject<HTMLElement | null>, way: Way | null): void {
  useStop(host, way === null ? null : `walks:${way.to}`, (el, hands) => {
    const face = el.querySelector<HTMLElement>("[data-here-face]"), line = el.querySelector<SVGElement>(`[${RAN}]`), { runs, ends } = STOPS.walks;
    return (t) => {
      if (way === null || face === null) return;
      const v = Math.min(1, t / runs), u = v * v * (3 - 2 * v), { at, chalked } = along(way, u), lands = Math.max(0, Math.min(1, (t - runs) / (ends - runs)));
      hands.takes(face).style.transform = `translate(${at.x - way.from.x}px, ${at.y - way.from.y}px) scale(${1 + 0.4 * Math.sin(Math.PI * lands)})`;
      line?.setAttribute("stroke-dashoffset", String(1 - chalked));
    };
  });
}

/** The chalk behind him, in the plan's svg: none of it yet. */
export function Walked(props: { readonly way: Way | null; readonly ink: string; readonly wide: number }): ReactNode {
  if (props.way === null) return null;
  return <polyline {...{ [RAN]: props.way.to }} points={props.way.line.map((c) => c.join(",")).join(" ")} pathLength={1} fill="none" stroke={props.ink} strokeWidth={props.wide} strokeDasharray="1 1" strokeDashoffset={1} strokeLinejoin="round" strokeLinecap="butt" />;
}
