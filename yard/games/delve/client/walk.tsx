// Wren's walk over the act's map (2026-12-23, as asked: "how one page becomes the next", in Delve!'s own hand: "she steps
// on"). A stop pressed is walked to before its page comes: she goes down her tunnel from the room she stands in to the
// one chosen (hillmap.tsx draws it), a step heard each time her boots come down, and the stop answers as she gets there. A press while she walks takes her there at once.

import { useLayoutEffect, useRef } from "react";
import type { Beat, MotionLevel, SoundAsk } from "../../../packages/shell/src/game.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { Walk } from "./hillmap.tsx";
import { useLively } from "./lively.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { DelveObs, Model, WalkEvent } from "./shape.tsx";
import { TURN_IN } from "./turns.ts";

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

/** Her boots on the way from a reward or a stall straight into a fight (turns.ts `walksOn`), while the page closes in on it. Nothing at Instant and with motion off, as on the map. */
export function onSounds(m: Model): readonly SoundAsk[] {
  const { motion, speed } = m.shell.settings, pace = levelOf(motion) === "off" ? 0 : speedFactor[speed];
  if (pace === 0) return [];
  return footfalls.map((ms, i) => ({ sound: "walk.step", after: Math.round((ms / WALK.ms) * (TURN_IN - 60) * pace), real: true, ...(i % 2 === 0 ? {} : { rate: 0.92, gain: -1.5 }) }));
}

/** The way out of a page's picture, in parts of the window, for its turn to close in on (turns.ts); its middle where it shows none. */
export function useWayOut(at: Point | null): void {
  const x = at?.x ?? 0.5, y = at?.y ?? 0.5;
  useLayoutEffect(() => {
    document.documentElement.style.setProperty("--on-x", `${Math.round(x * 100)}%`);
    document.documentElement.style.setProperty("--on-y", `${Math.round(y * 100)}%`);
  }, [x, y]);
}

/** Writes the middle of `el` in the window on the page's root as `--<name>-x` and `-y`, for the page's turn to read (turns.ts). */
function tellsTurn(name: "stop" | "here", el: Element | null | undefined): void {
  const r = el?.getBoundingClientRect();
  if (r === undefined || r.width === 0) return;
  document.documentElement.style.setProperty(`--${name}-x`, `${Math.round(r.left + r.width / 2)}px`);
  document.documentElement.style.setProperty(`--${name}-y`, `${Math.round(r.top + r.height / 2)}px`);
}

/** The room she stands in, `at`: what she comes back from goes into it as the map comes (turns.ts). */
export function StandsIn(props: { readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } }) {
  const { x, y, w, h } = props.at, room = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => tellsTurn("here", room.current), [x, y, w, h]);
  return <span ref={room} aria-hidden="true" style={{ position: "absolute", left: x, top: y, width: w, height: h, pointerEvents: "none" }} />;
}

/** Her walk as the hill's picture takes it (hillmap.tsx), at the player's speed; null while she goes nowhere and with motion off. */
export function useWalk(walk: WalkEvent | null | undefined): Walk | null {
  const lively = useLively(), pace = speedFactor[useSnap().shell.settings.speed];
  return walk == null || !lively || pace === 0 ? null : { to: walk.to, ms: Math.round(WALK.ms * pace), steps: WALK.steps };
}

/** The stop answers as she gets there: a ring opens round its middle, `at`, from its size on. */
export function Arrives(props: { readonly at: Point; readonly size: number }) {
  const { at, size } = props, pace = speedFactor[useSnap().shell.settings.speed], ring = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => tellsTurn("stop", ring.current?.parentElement), [at.x, at.y]);
  return (
    <span aria-hidden="true" data-arrives="" style={{ position: "absolute", left: at.x - size / 2, top: at.y - size / 2, width: size, height: size, pointerEvents: "none", zIndex: 3 }}>
      <style>{"@keyframes delve-walk-there { 0% { transform: scale(0.9); opacity: 0; } 30% { opacity: 1; } 100% { transform: scale(1.7); opacity: 0; } }"}</style>
      <span ref={ring} style={{ position: "absolute", inset: 0, boxSizing: "border-box", border: "4px solid var(--focus)", borderRadius: "50%", opacity: 0, animation: `delve-walk-there ${300 * pace}ms ease-out ${(WALK.ms - 60) * pace}ms both` }} />
    </span>
  );
}
