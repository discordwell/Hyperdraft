// The climb of a lost run (2026-12-23, as asked: "a lost run: the picture climbs the shaft she dug, past every place of
// this run, to her house with dark windows, DEFEND THE HOUSE AGAIN lights them"). The fight she fell in draws back until
// it is the lowest room of her shaft (skin/climb.ts), the page goes up past every room of the run, and comes to rest as the
// last page: its sky with the words, her house in the dark, and under the grass the run's dig, which opens from the top
// down as the shaft goes. The page is whole from the first frame, over the way there, and a page that comes from anywhere but
// the fight is at rest.
//
// A won run's page climbs the same way since 2026-12-24, out of the King's hall and up to her lit house (as asked: "by the same
// way as after a lost run and no longer than it ... no crowd, no confetti, no new words"). What is heard of the win is heard
// once she is up.
//
// 2026-12-23, as asked: "A press on one of the three buttons during the climb does what the button says, at once; a press
// anywhere else ends the climb at the top. No second press for anybody." The buttons stand still at the foot (views.tsx
// `Ending`), outside what climbs, and the press that ends it goes on to what it was made on. "The climb is heard: her steps
// on the ladders in the time of the page, softer than a blow, with the wind of the meadow coming as the grass comes. Nothing
// sad on top": the run's own knell is not heard over it, and the page's music waits until she is up (skin/quiet.ts).

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Send, Speed } from "../../../packages/shell/src/game.ts";
import type { Size } from "../../../packages/shell/src/layout/screens.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { DigMeasure } from "./lastdig.tsx";
import { pictured } from "./lastdig.tsx";
import { useLively } from "./lively.ts";
import type { Picture } from "./painted.tsx";
import { Cells, Painted, comes, isPainted, paintAhead } from "./painted.tsx";
import type { Shape } from "./shape.tsx";
import type { Shaft } from "./skin/climb.ts";
import { climbUp, downThere, shaftOf } from "./skin/climb.ts";
import { B } from "./skin/cut.ts";
import type { Dug, Frame } from "./skin/lastdig.ts";
import { grassAt, homeLamp, litHouse } from "./skin/lastdig.ts";
import { climbs, stirs } from "./skin/quiet.ts";
import { INK } from "./skin.tsx";

/**
 * How long the climb takes at Normal, in ms: what every one does, so much more for each room, and the most (2026-12-23, as
 * asked: "A run of one place: the climb is short, 0.6 s at least. A run of thirty: never over 3 s at Normal, a third of it at
 * Fast, none at Instant and under reduced motion"). In it the fight draws back, and at its end the dig opens.
 */
export const CLIMB = { least: 620, room: 130, most: 3000, back: 520, opens: 380 } as const;
const PACE: { readonly [S in Speed]: number } = { normal: 1, fast: 1 / 3, instant: 0 };
/** How long a run's climb takes, in ms; 0 where the page is at the top at once. */
const climbMs = (rooms: number, speed: Speed): number => Math.round(Math.min(CLIMB.most, CLIMB.least + CLIMB.room * rooms) * PACE[speed]);
/** From one of her steps to the next, in ms, at any speed: over a longer way, or a slower page, she takes more of them. And how long before the grass is there its wind comes. */
const STEP = 190, WIND = 220;

/** How high a room of the shaft is, of the page. */
const HIGH = { desk: 0.19, phone: 0.27 } as const;
const highOf = (f: Frame, form: "desk" | "phone"): number => Math.round((f.h * HIGH[form]) / B) * B;

const shaftPicture = (f: Frame, dug: Dug, high: number): Picture => ({ region: "climb", of: JSON.stringify([f, dug, high]), parts: () => climbUp(f, dug, high) });
/** The pictures a climb goes by, asked for under the fight it begins in; none where the page will be at the top at once. */
let ahead: readonly Picture[] = [];
/** Paints the run's last page while the last turn of its last fight is still played: its dig, and the shaft it climbs. */
export function useEndingAhead(measure: DigMeasure | null, dug: Dug | null, form: "desk" | "phone"): void {
  const lively = useLively(), { speed } = useSnap().shell.settings;
  useEffect(() => {
    if (measure === null || dug === null) return;
    const dig = pictured(measure.frame, dug);
    ahead = lively && PACE[speed] > 0 && downThere(dug).length > 0 ? [dig, shaftPicture(measure.frame, dug, highOf(measure.frame, form))] : [];
    for (const p of [dig, ...ahead.slice(1)]) paintAhead(p);
  });
}
/** Comes once the page has all it climbs by, to begin in the fight's last picture and not in bare ground (index.tsx `needs`); null where it has. */
export function climbComes(): Promise<unknown> | null {
  const on = ahead.map(comes).filter((x) => x !== null);
  return on.length === 0 ? null : Promise.all(on);
}

/** `heard`: her steps and the wind, each `at` so many ms of the climb. */
type Way = { readonly ms: number; readonly css: string; readonly shaft: Shaft; readonly picture: Picture; readonly grass: number; readonly heard: readonly { readonly at: number; readonly ask: Parameters<typeof stirs>[0] }[] };

const smooth = (u: number) => u * u * (3 - 2 * u);
/** How far a thing is that sets out at rest, goes on at one pace and comes to rest: `on` and `off`, the shares of its time it takes to get there. */
function glide(u: number, on: number, off: number): number {
  const v = 1 / (1 - on / 2 - off / 2);
  return u <= 0 ? 0 : u >= 1 ? 1 : u < on ? (v * u * u) / (2 * on) : u > 1 - off ? 1 - (v * (1 - u) ** 2) / (2 * off) : v * (u - on / 2);
}

/**
 * The page's way from her last room up to the grass: how it lies at each moment, the fight's picture as it draws back into
 * the room, written out for the page's sheet, and what is heard on it.
 */
function wayUp(f: Frame, cell: number, dug: Dug, form: "desk" | "phone", box: DesignBox, body: Size & { readonly top: number }, speed: Speed): Way {
  const high = highOf(f, form), shaft = shaftOf(f, dug, high), low = shaft.rooms.at(-1)!, grass = grassAt(f, 0), { w, h } = body;
  const ms = climbMs(dug.hollows.length, speed), back = Math.min(CLIMB.back * PACE[speed], ms * 0.4), opens = Math.round(Math.min(CLIMB.opens * PACE[speed], ms * 0.35));
  // The middle of her last room on the page at rest, from its left and top.
  const x = (low.x + low.w / 2) * cell, y = h - (grass - shaft.h + low.y + low.h / 2) * cell, near = Math.max(w / (low.w * cell), h / (low.h * cell));
  const climbed = (t: number) => glide((t - back * 0.5) / (ms - back * 0.5), 0.16, 0.3);
  const PARTS = 40, page: string[] = [], fight: string[] = [];
  for (let i = 0; i <= PARTS; i++) {
    const t = (ms * i) / PARTS, s = near ** (1 - smooth(Math.min(1, t / back)));
    const cx = w / 2 + (x - w / 2) * (near === 1 ? 0 : (1 - 1 / s) / (1 - 1 / near)), cy = y + (h / 2 - y) * climbed(t);
    const [left, top] = [w / 2 - s * cx, h / 2 - s * cy], at = ((100 * i) / PARTS).toFixed(1);
    page.push(`${at}% { transform: translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) scale(${s.toFixed(4)}); }`);
    // Where the room is in the window, and the fight's page about it, as large against the window as the room is against the page.
    const k = s / near, X = (1 - k) * box.offset.x + (left + s * x - (k * w) / 2) * box.scale, Y = (1 - k) * box.offset.y + (body.top + top + s * y - k * (h / 2 + body.top)) * box.scale;
    fight.push(`${at}% { transform: translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) scale(${k.toFixed(4)}); opacity: ${Math.max(0, Math.min(1, (0.85 - t / back) / 0.4)).toFixed(2)}; }`);
  }
  // A step each time she has climbed as far again; and the grass is there once its edge has come down to the window's top.
  const steps = Math.max(2, Math.round((ms - back * 0.5) / STEP)), far = y - h / 2, there = far <= 0 ? 0 : (far - (h - grass * cell)) / far;
  const when = (part: number) => { let t = 0; while (t < ms && climbed(t) < part) t += 4; return Math.round(t); };
  const heard: Way["heard"][number][] = Array.from({ length: steps }, (_, i) => ({ at: when((i + 0.6) / steps), ask: { sound: "walk.step", gain: i % 2 ? -6.5 : -5, ...(i % 2 ? { rate: 0.92 } : {}) } }));
  heard.push({ at: Math.max(0, when(there) - WIND), ask: { sound: "climb.wind" } });
  // Her lamp goes home by the ladders, from the King's floor to the grass by her house, a little faster than the page: it is home as that comes to rest.
  const lamp = homeLamp(f), from = grass - shaft.h, start = from + low.y + low.h / 2, home: string[] = [];
  const passes = (at: number) => Math.min(ms, when((from + at - start) / (lamp.y - start)));
  const stands = (t: number, x: number, at: number) => home.push(`${((100 * t) / ms).toFixed(2)}% { transform: translate(${(x * cell).toFixed(1)}px, ${(-at * cell).toFixed(1)}px); }`);
  for (let i = shaft.downs.length - 1, t = 0; i >= 0; i--) {
    const d = shaft.downs[i]!, x = d.x + B - lamp.pic.w / 2, up = passes(d.y + d.h);
    stands(t, x, from + d.y);
    stands(up, x, Math.min(lamp.y, from + d.y + d.h));
    // Across the next room's floor to its ladder.
    t = Math.min(ms, up + Math.max(0, (passes(shaft.downs[i - 1] === undefined ? shaft.h : shaft.downs[i - 1]!.y + shaft.downs[i - 1]!.h) - up) * 0.3));
  }
  stands(ms, lamp.x, lamp.y);
  // Her lamp on the scale at the page's edge climbs as she does (frame.tsx `Depth`).
  const scale = Array.from({ length: PARTS + 1 }, (_, i) => `${((100 * i) / PARTS).toFixed(1)}% { transform: translateY(calc(var(--deep) * ${(1 - climbed((ms * i) / PARTS)).toFixed(3)})); }`);
  const css = `@keyframes delve-climb { ${page.join(" ")} }
@keyframes delve-climb-back { ${fight.join(" ")} }
@keyframes delve-lamp-home { ${home.join(" ")} }
@keyframes delve-climb-scale { ${scale.join(" ")} }
@keyframes delve-climb-opens { to { clip-path: inset(${(grass * cell).toFixed(1)}px 0 0 0); } }
[data-climbs] { transform-origin: 0 0; animation: delve-climb ${ms}ms linear both; will-change: transform; }
[data-climbs] [data-shaft] { animation: delve-climb-opens ${opens}ms steps(${Math.ceil(grass / B)}) ${ms - opens}ms both; }
[data-climbs] [data-lamp-home] { animation: delve-lamp-home ${ms}ms linear both; }
[data-depth-lamp="home"] { animation: delve-climb-scale ${ms}ms linear both; }
html[data-turn-from="fight"][data-turn-to="ending"]::view-transition-old(root) { transform-origin: 0 0; animation: delve-climb-back ${ms}ms linear both; mix-blend-mode: normal; }`;
  return { ms, css, shaft, picture: shaftPicture(f, dug, high), grass, heard: heard.sort((a, b) => a.at - b.at) };
}

/** The climb of the page now drawn, or null where it is at rest: one with motion off or at Instant, one that comes from anywhere but its fight, and once it has got there or a press has ended it. */
export function useClimb(dug: Dug | null, measure: DigMeasure | null, box: DesignBox, body: Size & { readonly top: number }): { readonly way: Way; readonly over: boolean } | null {
  const { speed } = useSnap().shell.settings, form = box.form ?? "desk";
  const [way] = useState(() => {
    // Asked for under its fight's last turn: a page come back to finds it gone.
    const asked = ahead.at(-1);
    ahead = [];
    if (asked === undefined || dug === null || measure === null) return null;
    const { of } = shaftPicture(measure.frame, dug, highOf(measure.frame, form));
    return asked.of === of && isPainted(asked) ? wayUp(measure.frame, measure.cell, dug, form, box, body, speed) : null;
  });
  const [over, ends] = useState(false);
  useEffect(() => {
    if (way === null || over) return;
    const end = () => ends(true), arrived = (e: AnimationEvent) => e.animationName === "delve-climb" && end();
    // Heard on its way down to what is pressed, and left to it.
    window.addEventListener("pointerdown", end, true);
    window.addEventListener("keydown", end, true);
    window.addEventListener("animationend", arrived);
    return () => {
      window.removeEventListener("pointerdown", end, true);
      window.removeEventListener("keydown", end, true);
      window.removeEventListener("animationend", arrived);
    };
  }, [way, over]);
  useLayoutEffect(() => {
    if (way !== null) climbs(over ? "up" : "under", dug?.won === true);
  }, [way, over]);
  useLayoutEffect(() => () => climbs(null), []);
  return way === null ? null : { way, over };
}

/** What moves as the page climbs: the last page's picture with its words, `children`, and under its grass the shaft. */
export function Climbs(props: { readonly climb: ReturnType<typeof useClimb>; readonly measure: DigMeasure; readonly children: ReactNode }) {
  const { climb, measure: { cell } } = props, page = useRef<HTMLDivElement>(null);
  // Her steps by the picture's own time, so that they are where it is; the first press that ends it ends them.
  const heard = climb === null || climb.over ? null : climb.way.heard;
  useEffect(() => {
    if (heard === null) return;
    let next = 0, frame = 0;
    const on = () => {
      const at = Number(page.current?.getAnimations?.()[0]?.currentTime ?? 0);
      for (; next < heard.length && heard[next]!.at <= at; next++) stirs(heard[next]!.ask);
      frame = requestAnimationFrame(on);
    };
    on();
    return () => cancelAnimationFrame(frame);
  }, [heard]);
  if (climb === null) return props.children;
  const { way, over } = climb, { shaft, picture } = way;
  return (
    <div ref={page} {...(over ? {} : { "data-climbs": "" })} style={{ position: "absolute", inset: 0 }}>
      <style>{over ? `html[data-turn-from="fight"][data-turn-to="ending"]::view-transition-old(root) { animation: none; opacity: 0; }` : way.css}</style>
      {props.children}
      {!over && (
        <div data-shaft="" style={{ position: "absolute", left: 0, bottom: (way.grass - shaft.h) * cell, width: shaft.w * cell, height: shaft.h * cell, pointerEvents: "none" }}>
          <Painted {...picture} w={shaft.w} h={shaft.h} cell={cell} bare="transparent" comes="with its page" />
        </div>
      )}
    </div>
  );
}

/** How far her lamp shines about itself, in cells. */
const SHINES = 34;
/** Her lamp on a won run's last page: it comes up out of the hill with the page (`wayUp`), and stands by her house. */
export function LampHome(props: { readonly measure: DigMeasure }) {
  const { frame, cell } = props.measure, { pic, x, y } = useMemo(() => homeLamp(frame), [frame]), wide = 2 * SHINES * cell;
  return (
    <span aria-hidden="true" data-lamp-home="" style={{ position: "absolute", left: 0, bottom: 0, zIndex: 1, pointerEvents: "none", transform: `translate(${x * cell}px, ${-y * cell}px)` }}>
      <span style={{ position: "absolute", left: (pic.w * cell - wide) / 2, bottom: -wide * 0.4, width: wide, height: wide, background: `radial-gradient(circle, ${INK.lamp}cc, ${INK.lamp}55 38%, transparent 68%)`, mixBlendMode: "overlay" }} />
      <Cells of={pic} cell={cell} />
    </span>
  );
}

/** How long the windows are lit before the page goes, ms at Normal. */
const LIGHTS = 340;

/** The way on after a loss: a new run asked for lights the house first, and begins a moment later. */
export function useLights(send: Send<Shape>): { readonly lit: boolean; readonly send: Send<Shape> } {
  const [asked, ask] = useState<Parameters<Send<Shape>>[0] | null>(null), pace = speedFactor[useSnap().shell.settings.speed];
  useEffect(() => {
    if (asked === null) return;
    const goes = setTimeout(() => send(asked), LIGHTS * pace);
    return () => clearTimeout(goes);
  }, [asked]);
  return { lit: asked !== null, send: (press) => (press.kind === "newRun" && pace > 0 ? ask((was) => was ?? press) : send(press)) };
}

/** Her house with its windows lit, over the last page's picture: from left to right, as the lamps are lit. */
export function LitHouse(props: { readonly measure: DigMeasure }) {
  const { frame, cell } = props.measure, lit = useMemo(() => litHouse(frame), [frame]);
  return (
    <span aria-hidden="true" data-lit="" style={{ position: "absolute", left: 0, bottom: 0, pointerEvents: "none", animation: "delve-lights 220ms steps(4) backwards" }}>
      <style>{"@keyframes delve-lights { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }"}</style>
      <Cells of={lit} cell={cell} />
    </span>
  );
}
