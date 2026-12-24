// The light of the windows of a foe's train that runs beside hers (rail/diner.ts), along the foot of her own: under each of
// her places beside it, from the first to the last. Only the carriages in it can hit him. It goes a place on or back as
// the lever is pointed at, before anything is done; and as he drops back along her whole train (rail/diner.ts) it runs out
// under all of it, and his plates go with him.

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { DROPS_BACK_MS } from "./blow.ts";
import type { TrainLayout } from "./shape.tsx";

/** How far under the rail it reaches, and how much of the engine's height it lights over it. */
const UNDER = 7;
const LIGHTS = 0.44;
/** As the ground goes by him (rail/diner.ts `behind`). */
const SMOOTH = "cubic-bezier(.37, 0, .63, 1)";

/** Whether he drops back between two numbers of her places beside him: a Highball or a card brings up one at a time. */
const dropsBack = (was: number, now: number): boolean => now - was > 1;

/** What was given the render before this one. */
function useBefore<T>(now: T): T {
  const kept = useRef(now);
  const was = kept.current;
  useLayoutEffect(() => void (kept.current = now));
  return was;
}

/** For what holds his plates: as he drops back they go from where they stood, at `x`, to where they are laid out now. `pace`: as `paceOf` says it. */
export function useDropsBack(x: number, beside: number | undefined, pace: number): RefObject<HTMLDivElement | null> {
  const plates = useRef<HTMLDivElement>(null);
  const was = useBefore({ x, beside });
  useLayoutEffect(() => {
    if (pace === 0 || beside === undefined || was.beside === undefined || !dropsBack(was.beside, beside)) return;
    plates.current?.animate([{ translate: `${was.x - x}px 0` }, { translate: "0 0" }], { duration: DROPS_BACK_MS.drops * pace, delay: DROPS_BACK_MS.points * pace, easing: SMOOTH, fill: "backwards" });
  }, [beside]);
  return plates;
}

/** `now`: her places beside him; `then`: how many as the lever stands, null while a turn plays out. `pace`: as `paceOf` says it. */
export function BesideLight(props: { readonly l: TrainLayout; readonly now: number; readonly then: number | null; readonly pace: number; readonly style?: CSSProperties }) {
  const { l, now, pace } = props;
  const n = Math.max(1, Math.min(l.cars.length, props.then ?? now));
  const was = useBefore(n);
  const [first, last] = [l.cars[0], l.cars[n - 1]];
  if (first === undefined || last === undefined) return null;
  const high = l.engine.box.h * LIGHTS;
  const [from, to] = [first.box.x, last.box.x + last.box.w];
  const lamp = "var(--game-ink-lemon)";
  return (
    <div data-beside={n} aria-hidden="true" style={{ ...props.style, position: "absolute", left: from, top: l.rail - high, width: to - from, height: high + UNDER, pointerEvents: "none", transition: props.then === null && dropsBack(was, n) ? `width ${DROPS_BACK_MS.drops * pace}ms ${SMOOTH} ${DROPS_BACK_MS.points * pace}ms` : "width 160ms cubic-bezier(.2, .8, .3, 1)" }}>
      <span style={{ position: "absolute", inset: `0 0 ${UNDER}px`, background: `linear-gradient(to top, color-mix(in srgb, ${lamp} 13%, transparent), transparent)` }} />
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, borderRadius: 2, background: lamp }} />
      {/* Its end, as a bracket closes. */}
      <span style={{ position: "absolute", right: 0, bottom: 0, width: 9, height: high * 0.8, boxSizing: "border-box", border: `4px solid ${lamp}`, borderLeft: "none", borderRadius: "0 5px 5px 0" }} />
    </div>
  );
}
