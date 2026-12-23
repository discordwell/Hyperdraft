// The foe the pointer is over while a card is held: what the card would do is then said of that play alone.

import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import type { Rect } from "../../../../packages/shell/src/game.ts";

type Spot = { readonly id: string; readonly rect: Rect };
/** `page` goes on the element that is the whole page, `wide` its design width; `over`: the first of `spots` (set by whoever draws them) the pointer is in, while `on`. */
export function useOver(on: boolean, wide: number): { readonly page: RefObject<HTMLDivElement | null>; readonly spots: { current: readonly Spot[] }; readonly over: string | null } {
  const page = useRef<HTMLDivElement>(null), spots = useRef<readonly Spot[]>([]);
  const [over, setOver] = useState<string | null>(null);
  useEffect(() => {
    if (!on) return;
    const moved = (e: PointerEvent) => {
      const r = page.current?.getBoundingClientRect();
      if (r === undefined || r.width === 0) return;
      const k = wide / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      setOver(spots.current.find(({ rect }) => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h)?.id ?? null);
    };
    window.addEventListener("pointermove", moved);
    return () => {
      window.removeEventListener("pointermove", moved);
      setOver(null);
    };
  }, [on, wide]);
  return { page, spots, over };
}
