// The light of the windows of a foe's train that runs beside hers (rail/diner.ts), along the foot of her own: under each of
// her places beside it, from the first to the last. Only the carriages in it can hit him. It goes a place on or back as
// the lever is pointed at, before anything is done; and as he drops back along her whole train (rail/diner.ts) it runs out
// under all of it.

import type { CSSProperties } from "react";
import { DROPS_BACK_MS } from "./blow.ts";
import type { TrainLayout } from "./shape.tsx";

/** How far under the rail it reaches, and how much of the engine's height it lights over it. */
const UNDER = 7;
const LIGHTS = 0.44;
/** As he goes (the stage's own way to a new place). */
const SMOOTH = "cubic-bezier(.65, 0, .35, 1)";

/** `now`: her places beside him; `then`: how many as the lever stands, null while a turn plays out. `drops`: he drops back to there now, at this share of its time at Normal. */
export function BesideLight(props: { readonly l: TrainLayout; readonly now: number; readonly then: number | null; readonly drops: number | null; readonly style?: CSSProperties }) {
  const { l, now, drops } = props;
  const n = Math.max(1, Math.min(l.cars.length, props.then ?? now));
  const [first, last] = [l.cars[0], l.cars[n - 1]];
  if (first === undefined || last === undefined) return null;
  const high = l.engine.box.h * LIGHTS;
  const [from, to] = [first.box.x, last.box.x + last.box.w];
  const lamp = "var(--game-ink-lemon)";
  return (
    <div data-beside={n} aria-hidden="true" style={{ ...props.style, position: "absolute", left: from, top: l.rail - high, width: to - from, height: high + UNDER, pointerEvents: "none", transition: drops !== null ? `width ${DROPS_BACK_MS.drops * drops}ms ${SMOOTH} ${DROPS_BACK_MS.points * drops}ms` : "width 160ms cubic-bezier(.2, .8, .3, 1)" }}>
      <span style={{ position: "absolute", inset: `0 0 ${UNDER}px`, background: `linear-gradient(to top, color-mix(in srgb, ${lamp} 13%, transparent), transparent)` }} />
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, borderRadius: 2, background: lamp }} />
      {/* Its end, as a bracket closes. */}
      <span style={{ position: "absolute", right: 0, bottom: 0, width: 9, height: high * 0.8, boxSizing: "border-box", border: `4px solid ${lamp}`, borderLeft: "none", borderRadius: "0 5px 5px 0" }} />
    </div>
  );
}
