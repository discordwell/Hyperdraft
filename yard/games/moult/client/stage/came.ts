// Whether the mouse came onto a figure, or the figure under the mouse. A card is let go over a foe and the hand rests
// there: whatever moves the mouse by a hair then opened his words over her and over whoever stood beside him (player 10,
// 2026-12-24). His words open to a mouse that comes to him, and after that not until it has gone and come back.

import type { PointerEvent } from "react";
import { useRef } from "react";
import type { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";

let last: { readonly x: number; readonly y: number } | null = null;
// It is told of a move after whatever the move has entered.
if (typeof window !== "undefined") window.addEventListener("pointermove", (e) => void (last = { x: e.clientX, y: e.clientY }), { passive: true });

const lay = (el: Element): boolean => {
  if (last === null) return false;
  const r = el.getBoundingClientRect();
  return last.x > r.left && last.x < r.right && last.y > r.top && last.y < r.bottom;
};
/** It comes from another thing with words of its own that lies on the figure: a sign, a plate. */
const fromWords = (from: EventTarget | null): boolean => from instanceof Element && from.isConnected && from.closest("[data-tip]") !== null;

type Tip = ReturnType<typeof useTip>;
/** The same words, silent while the mouse only lies there. A right click and a finger open them as ever. */
export function useCame(tip: Tip): Tip {
  const lies = useRef(false), mouse = (e: PointerEvent<HTMLElement>): boolean => e.pointerType === "mouse";
  return {
    ...tip,
    onPointerEnter: (e) => {
      lies.current = mouse(e) && lay(e.currentTarget) && !fromWords(e.relatedTarget);
      if (!lies.current) tip.onPointerEnter(e);
    },
    onPointerMove: (e) => { if (!lies.current) tip.onPointerMove(e); },
    onPointerDown: (e) => {
      if (mouse(e) && e.button === 0) lies.current = true;
      tip.onPointerDown(e);
    },
    onPointerLeave: (e) => {
      lies.current = false;
      tip.onPointerLeave(e);
    },
  };
}
