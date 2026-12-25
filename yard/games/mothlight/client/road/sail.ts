// Pip's way over the chart to the stop pressed: he leans into it, his light goes with him, the course behind him is lit, and
// where he gets to rings out once before the page of it comes. A key, and a chart with nothing moving, are there at once.
//
//   data-sails: what goes with him, "pip" himself; data-sailed: the course as it is lit, a path; data-arrives: the ring at the stop.

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { setsOff } from "../../../../packages/shell/src/ui/under-way.ts";
import { play } from "../audio/hand.ts";
import type { Point } from "./skin/chart.ts";
import { paceOf } from "../pace.ts";

/** How long he is under way, and how long he is seen to be there before the page comes, in ms at the plain speed. */
export const SAIL_MS = 580, THERE_MS = 170;
const RING_MS = 420, LEAN = 7;
/** He gets under way slowly and comes in slowly. */
const eased = (t: number): number => t * t * (3 - 2 * t);

/** Puts everything on `chart` that goes with him where it is at `t` of the way, 0 to 1; null where nothing can move. */
function underWay(chart: HTMLElement, way: string, aside: Point, under: (p: Point) => void): ((t: number) => void) | null {
  const line = chart.querySelector<SVGPathElement>("[data-sailed]");
  if (line === null || typeof line.getPointAtLength !== "function") return null;
  line.setAttribute("d", way);
  const long = line.getTotalLength(), from = line.getPointAtLength(0), side = Math.sign(line.getPointAtLength(long).x - from.x) || 1, all = [...chart.querySelectorAll<HTMLElement>("[data-sails]")];
  return (t) => {
    const k = eased(t), p = line.getPointAtLength(k * long);
    under({ x: p.x, y: p.y });
    for (const el of all) Object.assign(el.style, { translate: `${p.x - from.x + (el.dataset["sails"] === "pip" ? k * aside.x : 0)}px ${p.y - from.y + (el.dataset["sails"] === "pip" ? k * aside.y : 0)}px`, rotate: `${side * LEAN * Math.sin(Math.PI * Math.min(1, t * 1.15))}deg` });
    Object.assign(line.style, { opacity: "1", strokeDashoffset: String(1 - k) });
  };
}

/** `wayTo`: the course from where he is to a stop, as a path. `aside`: how much further to its side than here he is drawn there. `there`: the stop he has got to, its page not here yet. `under`: told where he is as he goes, null once he is there. */
export function useSail(moving: boolean, wayTo: (id: string) => string, aside: (id: string) => Point = () => ({ x: 0, y: 0 }), under: (p: Point | null) => void = () => {}) {
  const store = useStore(), chart = useRef<HTMLDivElement>(null), sent = useRef(false);
  const [there, setThere] = useState<string | null>(null);
  // The course goes out only on a chart that stays: the copy of one that is left has it lit.
  useEffect(() => { if (there === null) chart.current?.querySelector("[data-sailed]")?.removeAttribute("style"); }, [there]);
  const sail = (id: string, key: ActionKey, byHand: boolean): void => {
    if (sent.current) return;
    const go = (): void => { sent.current = false; store.send({ kind: "act", key }); setThere(null); };
    const pace = moving && byHand ? paceOf(store.getSnapshot()) : 0, put = pace === 0 || chart.current === null ? null : underWay(chart.current, wayTo(id), aside(id), under);
    if (put === null) { play("sail.there"); return go(); }
    sent.current = true;
    const done = setsOff();
    play("sail.out", { rate: 1 / Math.max(0.7, pace) });
    const arrives = (): void => {
      play("sail.there");
      under(null);
      // The page that comes takes a copy of this one: he stands there in it, and is not only shown there.
      flushSync(() => setThere(id));
      for (const el of chart.current?.querySelectorAll<HTMLElement>("[data-sails]") ?? []) el.style.translate = el.style.rotate = "";
      chart.current?.querySelector("[data-arrives]")?.animate([{ opacity: 1, scale: 0.35 }, { opacity: 0, scale: 1.5 }], { duration: RING_MS * pace, easing: "cubic-bezier(0.1, 0.6, 0.4, 1)" });
      setTimeout(() => { done(); go(); }, THERE_MS * pace);
    };
    const began = performance.now();
    const goes = (): void => { const t = Math.min(1, (performance.now() - began) / (SAIL_MS * pace)); put(t); if (t < 1) requestAnimationFrame(goes); else arrives(); };
    goes();
  };
  return { chart, there, sail };
}
