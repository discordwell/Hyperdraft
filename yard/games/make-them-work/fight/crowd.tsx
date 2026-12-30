// The people of the fight, a few at a time: up to sixteen of them live side by side, and one drawing of one of them takes some
// thousandths of a second. So each way somebody can look is a short loop, drawn once, a frame or two in each turn of the one clock
// they all share, and after that only copied. He is drawn anew each time, for no day of his is like another.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Painted, dotOf, useSharp } from "../client/figure/canvas.tsx";
import { HERO, MOW_SHEET, POSES_DRAWN, drawPerson } from "../client/figure/drawn/index.js";
import type { Looks } from "../client/figure/index.tsx";
import { isSeveral } from "./people.ts";

/** What somebody 1 dot to the point is high, and the sheet they are drawn on: how wide, how high, where their feet are. */
const MAN = 98, SHEET = { w: 132, h: 158, feet: 148 } as const;
/** Frames a second, and how many make a loop. */
const RATE = 6, LOOP = 16;
/** So long may the drawing of new frames take in one turn of the clock, in ms: at most one more is begun after it. */
const BUDGET = 6;

export type Look = {
  readonly who: string;
  readonly pose: "work" | "wait" | "signed" | "mows" | "sleeps";
  /** How long somebody on a chair has been waiting, from 0 to 1: the knee goes faster. */
  readonly wait: number;
  /** How much of the colour is gone. */
  readonly grey: number;
  /** Which of the ways they are at it, for those who come in numbers: beside each other each is at something else. */
  readonly way?: number;
  /** How long the Rule Keeper's list is by now, from 1 to 4. */
  readonly long?: number;
};
/** In so many ways whoever comes in numbers is drawn at work (figure/drawn/strivers-6.js). */
const WAYS = 3;
/** Whoever works for the others has turned away from him, in degrees. */
const AWAY = -72;
/** The second of the pose of sitting at which somebody has nodded off. */
const ASLEEP = 3;
/** In quarters, so that a week that fills changes a few pictures and not a hundred. */
const quarter = (n: number): number => Math.round(Math.max(0, Math.min(1, n)) * 4) / 4;

type Loop = { readonly frames: (HTMLCanvasElement | null)[]; readonly ask: Look; readonly zoom: number };
const loops = new Map<string, Loop>();
/** So many loops are kept: the least lately seen go first. */
const KEPT = 160;
function loopOf(look: Look, zoom: number): Loop {
  const ask = { ...look, wait: look.pose === "wait" ? quarter(look.wait) : 0, grey: quarter(look.grey) }, key = `${ask.who} ${ask.pose} ${ask.wait} ${ask.grey} ${ask.way ?? 0} ${ask.long ?? 0} ${zoom.toFixed(3)}`;
  const had = loops.get(key) ?? { frames: Array.from({ length: LOOP }, () => null), ask, zoom };
  loops.delete(key);
  loops.set(key, had);
  if (loops.size > KEPT) loops.delete(loops.keys().next().value!);
  return had;
}
function drawn({ frames, ask, zoom }: Loop, i: number): HTMLCanvasElement {
  const had = frames[i];
  if (had) return had;
  const sheet = document.createElement("canvas");
  // Asleep on a chair is the middle of sitting down for good: the chin is on the chest and the eyes are shut.
  if (ask.pose === "sleeps") drawPerson(sheet, ask.who, { pose: "sit", grey: ask.grey, zoom, t: ASLEEP });
  else if (ask.pose === "mows") drawPerson(sheet, ask.who, { pose: "mow", grey: ask.grey, seed: 0, zoom, t: i / RATE });
  else drawPerson(sheet, ask.who, { pose: ask.pose, wait: ask.wait, grey: ask.grey, zoom, t: i / RATE, ...(ask.pose === "work" ? { yaw: AWAY } : {}), ...(ask.way === undefined ? {} : { seed: ask.way }), ...(ask.long === undefined ? {} : { long: ask.long }) });
  return (frames[i] = sheet);
}
/** The nearest frame there is already. */
const nearest = (loop: Loop, i: number): HTMLCanvasElement | null => {
  for (let d = 1; d < LOOP; d++) {
    const f = loop.frames[(i + LOOP - d) % LOOP];
    if (f) return f;
  }
  return null;
};

type Body = { readonly canvas: HTMLCanvasElement; loop: Loop; readonly shift: number; still: boolean; shown: HTMLCanvasElement | null };
const bodies = new Set<Body>();
let running = 0, was = 0;
function show(b: Body, f: HTMLCanvasElement | null): void {
  if (f === null || b.shown === f) return;
  if (b.canvas.width !== f.width || b.canvas.height !== f.height) ((b.canvas.width = f.width), (b.canvas.height = f.height));
  const c = b.canvas.getContext("2d")!;
  c.clearRect(0, 0, f.width, f.height);
  c.drawImage(f, 0, 0);
  b.shown = f;
}
function turn(now: number): void {
  running = requestAnimationFrame(turn);
  if (now - was < 1000 / RATE / 2) return;
  was = now;
  const at = Math.floor((now / 1000) * RATE), began = performance.now(), all = [...bodies];
  // Each turn begins with somebody else, so that nobody waits for a picture until all before him have theirs.
  first = (first + 1) % Math.max(1, all.length);
  for (let k = 0; k < all.length; k++) {
    const b = all[(first + k) % all.length]!, i = b.still ? 0 : (at + b.shift) % LOOP;
    show(b, b.loop.frames[i] ?? (performance.now() - began < BUDGET ? drawn(b.loop, i) : nearest(b.loop, i)));
  }
}
let first = 0;
function join(b: Body): () => void {
  bodies.add(b);
  if (bodies.size === 1) running = requestAnimationFrame(turn);
  return () => {
    bodies.delete(b);
    if (bodies.size === 0) cancelAnimationFrame(running);
  };
}

/** How wide a dot is on this page: about two points on a desk and one on a phone, and always whole on the screen. */
export const useDot = (about: number): number => dotOf(useSharp(), about);

/** One of them, `h` high as a man stands, their feet at the foot of the box and in its middle. `still`: they do not move (a window far up). */
export function One(props: Look & { readonly h: number; readonly dot: number; readonly seed: number; readonly still?: boolean; /** Only their shape is seen, behind glass. */ readonly shape?: boolean }) {
  const { who, pose, wait, grey, h, dot } = props, canvas = useRef<HTMLCanvasElement>(null), body = useRef<Body | null>(null);
  const off = levelOf(useSnap().shell.settings.motion) === "off", still = props.still === true || off, zoom = h / (dot * MAN), loop = loopOf({ who, pose, wait, grey, ...(isSeveral(who) && pose === "work" ? { way: props.seed % WAYS } : {}), ...(props.long === undefined ? {} : { long: props.long }) }, zoom);
  useLayoutEffect(() => {
    const b = body.current;
    if (b === null) return;
    const other = b.loop !== loop;
    b.loop = loop;
    b.still = still;
    // Whoever is new, or takes up something else, is seen so at once, and not when the clock comes round.
    if (other || b.shown === null) show(b, loop.frames.find((x) => x !== null) ?? drawn(loop, still ? 0 : b.shift % LOOP));
  });
  useEffect(() => {
    const b: Body = { canvas: canvas.current!, loop, shift: (props.seed * 7) % LOOP, still, shown: null };
    body.current = b;
    show(b, drawn(b.loop, b.still ? 0 : b.shift % LOOP));
    return join(b);
  }, []);
  return <canvas ref={canvas} aria-hidden="true" style={{ ...sheetAt(zoom, dot, pose === "mows" ? MOW_SHEET.w : SHEET.w), imageRendering: "pixelated", pointerEvents: "none", ...(props.shape === true ? { filter: "brightness(0)", opacity: 0.5 } : {}) }} />;
}
/** Where the sheet lies for the feet to stand at the foot of the box and in its middle. */
function sheetAt(zoom: number, dot: number, wide: number = SHEET.w): CSSProperties {
  const size = (n: number): number => Math.round(n * zoom) * dot;
  return { position: "absolute", left: "50%", marginLeft: -size(wide) / 2, bottom: size(SHEET.feet) - size(SHEET.h), width: size(wide), height: size(SHEET.h) };
}

const SECONDS: Readonly<Record<string, number>> = Object.fromEntries(POSES_DRAWN.map((x) => [x.id, x.seconds]));
/** Him: on his feet, doing what he does on such a day or `pose` once, or on his chair for as long as he sits. */
export function Me(props: { readonly looks: Looks; readonly h: number; readonly dot: number; readonly sits: boolean; readonly pose: string; readonly act: string; readonly sign: boolean }) {
  const { looks: { far, gear, slippers, signed }, h, dot, sits, pose, act, sign } = props, zoom = h / (dot * MAN), ends = SECONDS[pose] ?? Infinity;
  const looks = { day: far, gear, grey: 1, zoom, ...(slippers === undefined ? {} : { slippers }), ...(signed === undefined ? {} : { lanyards: signed }) };
  return (
    <Painted
      act={sits ? "sits" : act} style={sheetAt(zoom, dot)}
      // Sitting down and getting up are the ends of that pose; he stays in its middle.
      paint={(c, t) => drawPerson(c, HERO, sits ? { ...looks, pose: "sit", sign: false, t: 1.5 + ((Math.floor(t * 4) / 4) % 4) } : { ...looks, ...(sign ? {} : { sign }), ...(t < ends ? { pose, t } : { pose: "idle", t: t - ends }) })}
    />
  );
}
