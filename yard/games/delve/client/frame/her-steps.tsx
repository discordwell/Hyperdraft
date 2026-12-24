// Wren as she comes onto a page where she stands at its side, and as she goes off the map (skin/her-ways.ts): in place of
// her still figure for as long as it takes (herself.tsx). Nothing waits for the one, and a press ends the other.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { usePixels } from "../card.tsx";
import { usePace } from "../lively.ts";
import { useReplayed } from "../replayed.ts";
import type { Stamp } from "../skin/batch.ts";
import { COMES, GOES } from "../her-times.ts";
import { HerWay } from "../skin/her-ways.ts";
import { comesOnFoot } from "../turns.ts";

type Feet = { readonly x: number; readonly y: number };

/** What draws on `el`, `size` px large on the page, from a clear canvas. */
function stampOn(el: HTMLCanvasElement, { w, h }: Pick<Rect, "w" | "h">, px: number): Stamp {
  const [width, height] = [Math.ceil(w * px), Math.ceil(h * px)], ctx = el.getContext("2d")!;
  if (el.width !== width || el.height !== height) [el.width, el.height] = [width, height];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.setTransform(px, 0, 0, px, 0, 0);
  ctx.imageSmoothingEnabled = false;
  return (image, x, y, w, h, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, x, y, w, h);
  };
}

/** Whether she is still on her way onto this page: from its first moment, where she comes to it on foot. */
export function useComing(there: boolean): readonly [boolean, () => void] {
  const pace = usePace(), [on, setOn] = useState(() => there && pace > 0 && comesOnFoot());
  return [on, () => setOn(false)];
}

/** Her on her way in from the page's left, to stand with her `feet` there, `tall` px high; `over`: she has got there. `up`: up onto a ledge of her own. */
export function StepsIn(props: { readonly feet: Feet; readonly tall: number; readonly cell: number; readonly up: boolean; readonly style?: CSSProperties | undefined; readonly over: () => void }) {
  const { feet, tall, cell, up } = props, el = useRef<HTMLCanvasElement>(null), { clock } = useStore(), pace = usePace(), px = usePixels();
  const box: Rect = { x: 0, y: feet.y - tall * 1.5, w: feet.x + tall, h: tall * 1.5 + 14 };
  useLayoutEffect(() => {
    const began = clock.now(), way = new HerWay(-COMES.off * cell, feet.x, COMES.after, COMES.ms, cell);
    let runs = true;
    const frame = (): boolean => {
      if (!runs || el.current === null) return false;
      const t = (clock.now() - began) / Math.max(pace, 0.01), goes = t < COMES.after || way.moving(t);
      if (goes) way.draw(stampOn(el.current, box, px), t, feet.y - box.y, up ? 5 : 0);
      else props.over();
      return goes;
    };
    if (frame()) clock.loop(frame);
    return () => void (runs = false);
  }, []);
  return <canvas ref={el} data-steps-in="" aria-hidden="true" style={{ ...at(box), imageRendering: "pixelated", ...props.style }} />;
}

/** Her on her way off the map into the rock at the right of the hollow she stood in, `hollow`, as she is sent to a stop: by the replay that takes her there. */
export function StepsOut(props: { readonly feet: Feet; readonly cell: number; readonly hollow: Rect }) {
  const { feet, cell, hollow } = props, el = useRef<HTMLCanvasElement>(null), way = useRef<HerWay | null>(null), px = usePixels();
  useReplayed((t) => {
    if (el.current === null) return;
    const x = feet.x - hollow.x;
    way.current ??= new HerWay(x, hollow.w + COMES.off * cell, GOES.after, GOES.ms, cell);
    const stamp = stampOn(el.current, hollow, px);
    if (t < way.current.ends) way.current.draw(stamp, t, feet.y - hollow.y);
  });
  return <canvas ref={el} data-steps-out="" aria-hidden="true" style={{ ...at(hollow), imageRendering: "pixelated" }} />;
}
