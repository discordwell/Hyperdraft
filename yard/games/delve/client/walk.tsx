// Wren's walk over the act's map (2026-12-23, as asked: "how one page becomes the next", in Delve!'s own hand: "she steps
// on"). A stop pressed is walked to before its page comes: her figure goes from the stop she stands on to the one chosen,
// a step heard at each time her boots come down, and the stop answers as she gets there. A press while she walks takes her there at once.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Beat, MotionLevel } from "../../../packages/shell/src/game.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { DelveObs, WalkEvent } from "./shape.tsx";

/** How long she walks and the page waits for her, ms at Normal, and in how many steps. */
export const WALK = { ms: 460, holds: 560, steps: 3 } as const;

/** When each of her boots comes down, ms after she sets out. */
export const footfalls: readonly number[] = Array.from({ length: WALK.steps }, (_, i) => Math.round((WALK.ms * (i + 1)) / WALK.steps));

/** The way a step took her over the map, from the page that shows it: null for a step that is no such walk. */
export function walkOf(before: DelveObs, after: DelveObs): WalkEvent | null {
  const from = before.inner.run.map, to = after.inner.run.map;
  if (before.inner.screen.view !== "board" || from === undefined || to === undefined || to.at === null || to.at === from.at) return null;
  return from.stops.some((s) => s.id === to.at) && before.inner.run.act === after.inner.run.act ? { e: "walk", from: from.at, to: to.at } : null;
}

/** The page waits while she walks, and each step is heard as it lands. With motion off she is there. */
export function walkBeats(level: MotionLevel): readonly Beat[] {
  if (level === "off") return [];
  return [{ beat: "hold", ms: WALK.holds, press: "ends" }, ...footfalls.map((after, i): Beat => ({ beat: "sound", sound: "walk.step", after, ...(i % 2 === 0 ? {} : { rate: 0.92, gain: -1.5 }) }))];
}

const CSS = `
@keyframes delve-walk { from { transform: translate(var(--walk-x), var(--walk-y)); } to { transform: none; } }
@keyframes delve-walk-step { 0%, 100% { transform: translateY(0) rotate(0deg); } 45% { transform: translateY(-17%) rotate(var(--walk-lean)); } }
@keyframes delve-walk-shade { 0%, 100% { transform: scale(1); opacity: 0.45; } 45% { transform: scale(0.7); opacity: 0.25; } }
`;

/** The stop she has come to, as the page's turn reads it (turns.ts): its middle in the window. */
const STOP_AT = ["--stop-x", "--stop-y"] as const;

const usePace = (): ((n: number) => string) => {
  const pace = speedFactor[useSnap().shell.settings.speed];
  return (n) => `${Math.round(n * pace)}ms`;
};

/** The stop answers as she gets there: a ring opens round its middle, `at`, from its size on. */
export function Arrives(props: { readonly at: Point; readonly size: number }) {
  const { at, size } = props, ms = usePace(), ring = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const r = ring.current?.parentElement?.getBoundingClientRect();
    if (r === undefined || r.width === 0) return;
    [r.left + r.width / 2, r.top + r.height / 2].forEach((n, i) => document.documentElement.style.setProperty(STOP_AT[i]!, `${Math.round(n)}px`));
  }, [at.x, at.y]);
  return (
    <span aria-hidden="true" data-arrives="" style={{ position: "absolute", left: at.x - size / 2, top: at.y - size / 2, width: size, height: size, pointerEvents: "none", zIndex: 3 }}>
      <style>{"@keyframes delve-walk-there { 0% { transform: scale(0.9); opacity: 0; } 30% { opacity: 1; } 100% { transform: scale(1.7); opacity: 0; } }"}</style>
      <span ref={ring} style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: "4px solid var(--focus)", borderRadius: "50%", opacity: 0, animation: `delve-walk-there ${ms(300)} ease-out ${ms(WALK.ms - 60)} both` }} />
    </span>
  );
}

/** Wren on her way: her feet go from `from` to `to`, `h` high. `from` null: she comes down to the first stop from over the map. */
export function Walks(props: { readonly art: string; readonly from: Point | null; readonly to: Point; readonly h: number }) {
  const { to, h } = props, w = Math.round(h * 0.6), from = props.from ?? { x: to.x, y: to.y - h * 1.6 }, ms = usePace();
  const steps = `delve-walk-step ${ms(WALK.ms / WALK.steps)} ease-in-out ${WALK.steps}`;
  const road: CSSProperties & Record<`--${string}`, string> = { "--walk-x": `${from.x - to.x}px`, "--walk-y": `${from.y - to.y}px`, "--walk-lean": to.x < from.x ? "-5deg" : "5deg" };
  return (
    <span aria-hidden="true" data-walks="" style={{ ...road, position: "absolute", left: to.x - w / 2, top: to.y - h, width: w, height: h, pointerEvents: "none", zIndex: 3, animation: `delve-walk ${ms(WALK.ms)} cubic-bezier(0.35, 0.1, 0.6, 1) both` }}>
      <style>{CSS}</style>
      <span style={{ position: "absolute", left: "12%", right: "12%", bottom: -h * 0.05, height: h * 0.12, borderRadius: "50%", background: "var(--ink)", opacity: 0.45, animation: steps.replace("walk-step", "walk-shade") }} />
      <span style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", animation: steps }}>
        {/* She faces the way she goes. */}
        <span style={{ display: "block", transform: to.x < from.x - 4 ? "scaleX(-1)" : undefined }}>
          <Art artKey={props.art} w={w} h={h} fit="contain" />
        </span>
      </span>
    </span>
  );
}
