// Something on a page carried to the one place there that takes it: a piece of clothing onto him (dress.tsx), a card onto
// his list (pages.tsx `OfferPage`). The place takes it by its whole face and a little round it, and the page says what would
// come of it before it is let go (the owner's rule for every drag, BRIEF 5.218). Let go anywhere else it is where it was.
// A press that hardly moves stays the press it is.

import type { PointerEvent as Pointer, RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { designPoint } from "../../../packages/shell/src/ui/drag.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";

/** How far a press may stray and still be a press. */
const STRAYS = 6;
/** What is carried, its middle in design pixels, and whether letting go now gives it. */
export type Held = { readonly id: string; readonly x: number; readonly y: number; readonly over: boolean };

/** No explanation opens over what is carried, and one that is open closes. */
export const useQuiet = (on: boolean): void => useEffect(() => (tips.quiet(on), () => tips.quiet(false)), [on]);

/** `round`: how far beyond its edge the place still takes it, in px of the window. */
export function useCarry(to: RefObject<HTMLElement | null>, { can, give, round = 0 }: { readonly can: (id: string) => boolean; readonly give: (id: string) => void; readonly round?: number }) {
  const [held, setHeld] = useState<Held | null>(null);
  const from = useRef<{ readonly id: string; readonly x: number; readonly y: number } | null>(null), dragged = useRef(false), gives = useRef(give);
  gives.current = give;
  useEffect(() => {
    const over = (e: PointerEvent): boolean => ((r) => r !== undefined && e.clientX >= r.left - round && e.clientX <= r.right + round && e.clientY >= r.top - round && e.clientY <= r.bottom + round)(to.current?.getBoundingClientRect());
    const move = (e: PointerEvent): void => {
      const f = from.current;
      if (f === null || (!dragged.current && Math.hypot(e.clientX - f.x, e.clientY - f.y) < STRAYS)) return;
      dragged.current = true;
      setHeld({ id: f.id, ...designPoint(e.clientX, e.clientY), over: over(e) });
    };
    const up = (e: PointerEvent): void => {
      const f = from.current;
      from.current = null;
      setHeld(null);
      if (f !== null && dragged.current && over(e)) gives.current(f.id);
    };
    const away = (): void => void ((from.current = null), setHeld(null));
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", away);
    return () => (window.removeEventListener("pointermove", move), window.removeEventListener("pointerup", up), window.removeEventListener("pointercancel", away));
  }, [to, round]);
  useQuiet(held !== null);
  const takes = (id: string) => ({
    onPointerDownCapture: (e: Pointer) => void (e.button === 0 && can(id) && ((from.current = { id, x: e.clientX, y: e.clientY }), (dragged.current = false))),
    // The press that ends a drag is no press on the thing.
    onClickCapture: (e: { stopPropagation(): void; preventDefault(): void }) => void (dragged.current && (e.stopPropagation(), e.preventDefault(), (dragged.current = false))),
  });
  return { held, takes };
}
