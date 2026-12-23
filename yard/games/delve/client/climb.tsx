// The climb of a lost run (2026-12-23, as asked: "a lost run: the picture climbs the shaft she dug, past every place of
// this run, to her house with dark windows, DEFEND THE HOUSE AGAIN lights them"). The fight she fell in draws back until
// it is the lowest room of her shaft (skin/climb.ts), the page goes up past every room of the run, and comes to rest as the
// last page: its sky with the words, her house in the dark, and under the grass the run's dig, which opens from the top
// down as the shaft goes. The page is whole from the first frame, over the way there: a press anywhere ends the climb and
// does what it does, the buttons stand at the foot meanwhile, and a page that comes from anywhere but the fight is at rest.

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Send, Speed } from "../../../packages/shell/src/game.ts";
import type { Size } from "../../../packages/shell/src/layout/screens.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { DigMeasure } from "./lastdig.tsx";
import { useLively } from "./lively.ts";
import type { Picture } from "./painted.tsx";
import { Cells, Painted, isPainted, paintAhead } from "./painted.tsx";
import type { Shape } from "./shape.tsx";
import type { Shaft } from "./skin/climb.ts";
import { climbUp, shaftOf } from "./skin/climb.ts";
import { B } from "./skin/cut.ts";
import type { Dug, Frame } from "./skin/lastdig.ts";
import { grassAt, litHouse } from "./skin/lastdig.ts";

/** How long the climb takes at Normal, in ms: what every one does, so much more for each room, and the most (2026-12-23, as asked: "Three seconds at the most at Normal for a whole run, shorter for a short one"). In it the fight draws back, and at its end the dig opens. */
export const CLIMB = { least: 1100, room: 110, most: 3000, back: 520, opens: 380 } as const;
/** As asked: "a third of that at Fast, at Instant only the last picture". */
const PACE: { readonly [S in Speed]: number } = { normal: 1, fast: 1 / 3, instant: 0 };

/** How high a room of the shaft is, of the page. */
const HIGH = { desk: 0.19, phone: 0.27 } as const;
const highOf = (f: Frame, form: "desk" | "phone"): number => Math.round((f.h * HIGH[form]) / B) * B;

const shaftPicture = (f: Frame, dug: Dug, high: number): Picture => ({ region: "climb", of: JSON.stringify([f, dug, high]), parts: () => climbUp(f, dug, high) });
/** Paints the shaft while the last turn is still played, after the page it leads to. */
export function paintClimbAhead({ frame }: DigMeasure, dug: Dug, form: "desk" | "phone"): void {
  if (dug.won || dug.hollows.length === 0) return;
  const picture = shaftPicture(frame, dug, highOf(frame, form));
  fresh.add(picture.of);
  paintAhead(picture);
}
/** The shafts painted under a fight whose page has not come yet. */
const fresh = new Set<string>();

type Way = { readonly ms: number; readonly css: string; readonly shaft: Shaft; readonly picture: Picture; readonly grass: number };

const smooth = (u: number) => u * u * (3 - 2 * u);
/** How far a thing is that sets out at rest, goes on at one pace and comes to rest: `on` and `off`, the shares of its time it takes to get there. */
function glide(u: number, on: number, off: number): number {
  const v = 1 / (1 - on / 2 - off / 2);
  return u <= 0 ? 0 : u >= 1 ? 1 : u < on ? (v * u * u) / (2 * on) : u > 1 - off ? 1 - (v * (1 - u) ** 2) / (2 * off) : v * (u - on / 2);
}

/** The page's way from her last room up to the grass: how it lies at each moment, and the fight's picture as it draws back into the room, written out for the page's sheet. */
function wayUp(f: Frame, cell: number, dug: Dug, form: "desk" | "phone", box: DesignBox, body: Size & { readonly top: number }, pace: number): Way {
  const high = highOf(f, form), shaft = shaftOf(f, dug, high), low = shaft.rooms.at(-1)!, grass = grassAt(f, 0), { w, h } = body;
  const ms = Math.min(CLIMB.most, CLIMB.least + CLIMB.room * dug.hollows.length), back = Math.min(CLIMB.back, ms * 0.4);
  // The middle of her last room on the page at rest, from its left and top.
  const x = (low.x + low.w / 2) * cell, y = h - (grass - shaft.h + low.y + low.h / 2) * cell, near = Math.max(w / (low.w * cell), h / (low.h * cell));
  const STEPS = 40, page: string[] = [], fight: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = (ms * i) / STEPS, s = near ** (1 - smooth(Math.min(1, t / back)));
    const cx = w / 2 + (x - w / 2) * (near === 1 ? 0 : (1 - 1 / s) / (1 - 1 / near)), cy = y + (h / 2 - y) * glide((t - back * 0.5) / (ms - back * 0.5), 0.16, 0.3);
    const [left, top] = [w / 2 - s * cx, h / 2 - s * cy], at = ((100 * i) / STEPS).toFixed(1);
    page.push(`${at}% { transform: translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) scale(${s.toFixed(4)}); }`);
    // Where the room is in the window, and the fight's page about it, as large against the window as the room is against the page.
    const k = s / near, X = (box.offset.x ?? 0) + (left + s * x - (k * w) / 2) * box.scale, Y = (box.offset.y ?? 0) + (body.top + top + s * y - k * (h / 2 + body.top)) * box.scale;
    fight.push(`${at}% { transform: translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) scale(${k.toFixed(4)}); opacity: ${Math.max(0, Math.min(1, (0.85 - t / back) / 0.4)).toFixed(2)}; }`);
  }
  const long = Math.round(ms * pace), opens = Math.round(CLIMB.opens * pace);
  const css = `@keyframes delve-climb { ${page.join(" ")} }
@keyframes delve-climb-back { ${fight.join(" ")} }
@keyframes delve-climb-opens { to { clip-path: inset(${(grass * cell).toFixed(1)}px 0 0 0); } }
[data-climbs] { transform-origin: 0 0; animation: delve-climb ${long}ms linear both; will-change: transform; }
[data-climbs] [data-shaft] { animation: delve-climb-opens ${opens}ms steps(${Math.ceil(grass / B)}) ${long - opens}ms both; }
html[data-turn-from="fight"][data-turn-to="ending"]::view-transition-old(root) { transform-origin: 0 0; animation: delve-climb-back ${long}ms linear both; mix-blend-mode: normal; }`;
  return { ms: long, css, shaft, picture: shaftPicture(f, dug, high), grass };
}

/** The climb of the page now drawn, or null where it is at rest: a won run's, one with motion off or at Instant, one that comes from anywhere but its fight, and once it has got there or a press has ended it. */
export function useClimb(dug: Dug | null, measure: DigMeasure | null, box: DesignBox, body: Size & { readonly top: number }): { readonly way: Way; readonly over: boolean } | null {
  const lively = useLively(), pace = PACE[useSnap().shell.settings.speed], form = box.form ?? "desk";
  const [way] = useState(() => {
    if (dug === null || measure === null || dug.won || dug.hollows.length === 0 || !lively || pace === 0) return null;
    // Painted under its fight's last turn: a page come back to finds it gone.
    const { of } = shaftPicture(measure.frame, dug, highOf(measure.frame, form));
    return isPainted({ region: "climb", of }) && fresh.delete(of) ? wayUp(measure.frame, measure.cell, dug, form, box, body, pace) : null;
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
  return way === null ? null : { way, over };
}

/** What moves as the page climbs: the last page's picture with its words, `children`, and under its grass the shaft. */
export function Climbs(props: { readonly climb: ReturnType<typeof useClimb>; readonly measure: DigMeasure; readonly children: ReactNode }) {
  const { climb, measure: { frame, cell } } = props;
  if (climb === null) return props.children;
  const { way, over } = climb, { shaft, picture } = way;
  return (
    <div {...(over ? {} : { "data-climbs": "" })} style={{ position: "absolute", inset: 0 }}>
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
