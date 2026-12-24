// A card in his fingers as the page draws it: it follows the pointer by itself, frame by frame, and slides into whatever
// takes it (carry.ts). The hand's cards (DragLayer.tsx) and a scry's (ScryPanel.tsx) are carried alike.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import type { Place } from "./carry.ts";
import { Carry } from "./carry.ts";

/** Where it belongs now: its middle and size there, the word for that place, and how long it slides as that changes. */
export type Belongs = { readonly to: Place; readonly where: string; readonly slide: number };

/** Draws the box of a card `card` large, taken up from `took`, where `belongs` says; `drawn` is told each frame. */
export function useCarried(card: { readonly w: number; readonly h: number }, took: Rect, belongs: () => Belongs, drawn?: (at: Place & { readonly lean: number }) => void): RefObject<HTMLDivElement | null> {
  const store = useStore();
  const box = useRef<HTMLDivElement>(null);
  const carry = useRef<Carry | null>(null);
  if (carry.current === null) carry.current = new Carry({ x: took.x + took.w / 2, y: took.y + took.h / 2, k: took.h / card.h }, store.clock.now());
  const latest = useRef({ card, belongs, drawn });
  latest.current = { card, belongs, drawn };
  const draw = () => {
    const { card: { w, h }, belongs: of, drawn: tell } = latest.current;
    const { to, where, slide } = of();
    const s = carry.current!.step(to, where, store.clock.now(), slide);
    tell?.(s);
    if (box.current !== null) box.current.style.transform = `translate(${s.x - w / 2}px, ${s.y - h / 2}px) rotate(${s.lean}deg) scale(${s.k})`;
  };
  useLayoutEffect(draw);
  useLayoutEffect(() => {
    let on = true;
    store.clock.loop(() => {
      if (on) draw();
      return on;
    });
    return () => void (on = false);
    // One loop for as long as the card is held; it reads the newest place.
  }, []);
  return box;
}
