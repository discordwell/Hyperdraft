// What a hand on the water needs, whatever it takes hold of: where the pointer is, in the stage's units, and a tooltip's
// handlers with the page's own beside them.

import type { TipProps } from "../../../../packages/shell/src/ui/Tip.tsx";
import type { Measure, Pt } from "./measure.ts";

/** The pointer's place on the water, in the stage's units. */
export function onWater(el: Element | null, e: { readonly clientX: number; readonly clientY: number }, m: Measure): Pt {
  const r = el?.getBoundingClientRect() ?? { left: 0, top: 0, width: m.W, height: m.H };
  return { x: ((e.clientX - r.left) / (r.width || 1)) * m.W, y: ((e.clientY - r.top) / (r.height || 1)) * m.H };
}

/** How far a press moves before what it is on goes with it, in CSS px; how high that rides over a finger, in units. */
export const MOVED = 7;
const OVER_FINGER = 56;
export const overFinger = (m: Measure): number => OVER_FINGER / Math.max(0.4, m.k * 2);

/** A tooltip's handlers with the page's own beside them. */
export function besides(tip: TipProps, more: Partial<Pick<TipProps, "onPointerEnter" | "onPointerMove" | "onPointerLeave" | "onPointerDown" | "onFocus" | "onBlur">>): TipProps {
  const out: Record<string, unknown> = { ...tip };
  for (const [name, fn] of Object.entries(more) as [string, (e: unknown) => void][]) {
    const was = (tip as unknown as Record<string, ((e: unknown) => void) | undefined>)[name];
    out[name] = (e: unknown) => {
      was?.(e);
      fn(e);
    };
  }
  return out as unknown as TipProps;
}
