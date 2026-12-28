// She herself on the map, small, where she is; and on her way: the replay holds the map for WALK_MS (beats.tsx) while she
// goes along the road to the stop that was pressed. A press ends it, as it does any hold.

import { useLayoutEffect, useRef } from "react";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { PLATES, SHAPES } from "./pictures.ts";
import { WALK_MS, WALK_STEPS } from "./times.ts";
import type { Point } from "./spots.ts";

const HER = "page/her", TALL = 84;

/** Where she stands at a stop: on it, or at the side of it where what lies ahead is least in her way. `clear`: the other stops. */
function standsAt(at: Point, clear: readonly Point[], u: number): Point {
  const w = TALL * u * 0.7, h = TALL * u, r = 24 * u;
  // At the highest stops of a phone's map her head was over the edge of the page (a player, 2026-12-27).
  const low = (y: number): number => Math.max(y, h + 5 * u);
  const spots = [{ x: at.x, y: low(at.y + 15 * u) }, { x: at.x - 44 * u, y: low(at.y + 24 * u) }, { x: at.x + 44 * u, y: low(at.y + 24 * u) }];
  const over = (p: Point): number => clear.reduce((n, c) => {
    const dx = w / 2 + r - Math.abs(c.x - p.x), dy = h / 2 + r - Math.abs(c.y - (p.y - h / 2));
    return dx > 0 && dy > 0 ? n + dx * dy : n;
  }, 0);
  return spots.reduce((a, b) => (over(b) < over(a) - 1 ? b : a));
}

export function Walker(props: { /** The stop she is at, or none before the first. */ readonly at: Point | null; readonly root: Point; readonly to: { readonly road: string; readonly at: Point } | null; readonly clear: readonly Point[]; readonly u: number }) {
  const { at, root, to, clear, u } = props, el = useRef<HTMLSpanElement>(null), speed = useSnap().shell.settings.speed;
  const from = at === null ? root : standsAt(at, clear, u), tall = TALL * u;
  useLayoutEffect(() => {
    const her = el.current, ms = WALK_MS * speedFactor[speed];
    if (her === null || to === null || ms === 0) return;
    const road = her.parentElement?.querySelector<SVGPathElement>(`[data-path="${CSS.escape(to.road)}"]`), long = road?.getTotalLength() ?? 0;
    const way = Array.from({ length: 13 }, (_, i) => {
      const k = i / 12, p = road == null ? { x: from.x + (to.at.x - from.x) * k, y: from.y + (to.at.y - from.y) * k } : road.getPointAtLength(long * k);
      // From where she stands onto the road in the first steps.
      const on = Math.min(1, k * 4), foot = p.y + 8 * u;
      return { transform: `translate(${(from.x + (p.x - from.x) * on).toFixed(1)}px, ${(from.y + (foot - from.y) * on).toFixed(1)}px)` };
    });
    const goes = her.animate(way, { duration: ms, easing: "cubic-bezier(.3, 0, .6, 1)", fill: "forwards" });
    const steps = her.firstElementChild!.animate([{ transform: "none" }, { transform: `translateY(${-5 * u}px) rotate(-4deg)` }, { transform: "none" }, { transform: `translateY(${-5 * u}px) rotate(4deg)` }, { transform: "none" }], { duration: (ms * 2) / WALK_STEPS, iterations: WALK_STEPS / 2 });
    return () => { goes.cancel(); steps.cancel(); };
  }, [to?.road, speed]);
  const back = to !== null && to.at.x < from.x - 2;
  return (
    <span ref={el} className="m-walker" aria-hidden="true" style={{ transform: `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px)` }}>
      <span style={{ width: tall * SHAPES[HER]!, height: tall }}><img src={PLATES[HER]} alt="" draggable={false} style={back ? { scale: "-1 1" } : undefined} /></span>
    </span>
  );
}
