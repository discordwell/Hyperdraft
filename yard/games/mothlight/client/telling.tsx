// The story played on a stage of its own (skin/aloft.ts), by the times in opening.ts. It is made behind the title of whoever
// has not been told it yet; where it is late, or a screen has no graphics for it, the pictures stand in its place.

import type { ReactElement, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { useOwnStage } from "../../../packages/shell/src/cinema/available.ts";
import { play } from "./audio/hand.ts";
import type { SoundName } from "./audio/table.ts";
import { OUT_AT, aloftAt, settledAt } from "./opening.ts";
import type { AloftStage } from "./skin/aloft.ts";

const ALOFT = later(() => import("./skin/aloft.ts"));
type Stage = { readonly canvas: HTMLCanvasElement; readonly on: AloftStage };
let made: Promise<Stage | null> | null = null, stands: Stage | null = null;

const SHARP = 2, SHADOWS = 2048, SLOW_MS = 36;

/** Has it ready. A story read again later makes it anew: it is let go of once it is told. */
export function tellingAhead(): Promise<Stage | null> {
  return (made ??= (async () => {
    try {
      if (!(await ALOFT.want())) return null;
      const canvas = document.createElement("canvas"), on = ALOFT.now().it!.makeAloft(canvas, SHADOWS);
      on.size(innerWidth, innerHeight, 1);
      await on.ready();
      on.draw(aloftAt(0, null, null));
      return (stands = { canvas, on });
    } catch (error) {
      console.warn("The story is told in pictures", error);
      return null;
    }
  })());
}
function lets(it: Stage): void { it.on.drop(); if (stands === it) stands = made = null; }

/** What is heard, by the ms since its page came. */
const HEARD: readonly (readonly (readonly [at: number, sound: SoundName, rate?: number])[])[] = [
  [[320, "voice.eclipse", 0.85], [OUT_AT[0], "wick.out", 0.8], [OUT_AT[1], "wick.out", 0.92], [OUT_AT[2], "lantern.out"]],
  [[380, "flame.up"], [1000, "voice.lid", 0.7]],
];

export type Telling = { /** The page is left: it is played on in `copy`, which holds what of the page is seen till then. */ leaves(copy: HTMLElement, ms: number): void };

/** Whether the story can be played as it is opened; asked for if it is not. */
export function useTelling(): boolean {
  useLater(ALOFT);
  return useOwnStage() && stands !== null;
}

/** `page`: which of the story's it is. */
export function Told({ page, still, telling }: { readonly page: number; readonly still: boolean; readonly telling: RefObject<Telling | null> }): ReactElement {
  const host = useRef<HTMLDivElement>(null), at = useRef(page), second = useRef<number | null>(null), began = useRef(0);
  at.current = page;
  useLayoutEffect(() => {
    const el = host.current, it = stands;
    if (el === null || it === null) return;
    const { canvas, on } = it, now = (): number => performance.now();
    let frame = 0, left: number | null = null, share = 1, busy = 16, last = now(), gone = false;
    const heard = [0, 0];
    began.current = now();
    const size = (): void => { const { clientWidth: w, clientHeight: h } = el; if (w > 0 && h > 0) on.size(w, h, Math.min(SHARP, devicePixelRatio) * share); };
    const draw = (ms: number): void => on.draw(still ? settledAt(at.current) : aloftAt(ms - began.current, second.current === null ? null : ms - second.current, left === null ? null : ms - left));
    const sounds = (ms: number): void => {
      if (left !== null) return;
      const n = second.current === null ? 0 : 1, since = ms - (second.current ?? began.current);
      while (heard[n]! < HEARD[n]!.length && since >= HEARD[n]![heard[n]!]![0]) { const [, sound, rate = 1] = HEARD[n]![heard[n]!++]!; play(sound, { rate }); }
    };
    size();
    draw(now());
    el.replaceChildren(canvas);
    const goes = (): void => {
      if (gone) return;
      frame = requestAnimationFrame(goes);
      const ms = now(), gap = ms - last;
      last = ms;
      if (gap < 1000) busy += (gap - busy) * 0.08;
      if (busy > SLOW_MS && share > 0.5) { share *= 0.8; busy = 16; size(); }
      if (at.current > 0 && second.current === null) second.current = ms;
      sounds(ms);
      draw(ms);
    };
    if (!still) frame = requestAnimationFrame(goes);
    const over = (): void => { gone = true; cancelAnimationFrame(frame); lets(it); };
    let plays = false;
    telling.current = {
      leaves(copy, ms) {
        const into = copy.querySelector(".story-told");
        if (still || into === null) return;
        plays = true;
        left = now();
        into.replaceChildren(canvas);
        play("wings.open");
        play("lift", { rate: 0.85 });
        setTimeout(over, ms);
      },
    };
    // The page's own leaving is told after its parts': it says there whether this is played on.
    return () => void queueMicrotask(() => { if (!plays) over(); });
  }, [still]);
  useLayoutEffect(() => { if (still && page > 0) stands?.on.draw(settledAt(page)); }, [page, still]);
  return <div ref={host} className="story-told" aria-hidden="true" />;
}
