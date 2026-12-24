// The arrow of a card that goes to a thing. As asked, 2026-12-24, for every game: such a card stays up in the hand
// and is never carried, and one arrow goes from it to the pointer; let go anywhere it can't go, it lies as before. How it looks is the shell's own
// (packages/shell/src/ui/AimLayer.tsx): his chalk, and the colour of the ring round the thing it is over once it would go there.

import { useLayoutEffect } from "react";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { AimLayer } from "../../../packages/shell/src/ui/AimLayer.tsx";
import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { DROP } from "./shape.tsx";

/** The point of `r`'s edge nearest to `p`, or `p` itself on it. */
const nearestOn = (r: Rect, p: Point): Point => ({ x: Math.max(r.x, Math.min(r.x + r.w, p.x)), y: Math.max(r.y, Math.min(r.y + r.h, p.y)) });

/**
 * `card`: the card as it stands in the hand, which it goes off from once it is played. `goes`: the ring round the thing it
 * goes to from what it is over (`DROP`), null where it goes to none. `rests`: the thing the keys are on, with no pointer to
 * aim. With one thing to go to, the whole floor takes the card for it, and the arrow stands on its ring from there (2026-12-24).
 */
export function CardArrow(props: { readonly uid: number; readonly card: Rect; readonly goes: (over: string) => Rect | null; readonly rests?: number | null; readonly small: boolean }) {
  const { card } = props;
  useLayoutEffect(() => drags.standsAt(card));
  const on = (over: string): Point | null => {
    const r = props.goes(over);
    return r === null ? null : { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  };
  const sent = (over: string, pointer: Point): Point | null => {
    const r = over === DROP.stage ? props.goes(over) : null;
    return r === null ? null : nearestOn(r, pointer);
  };
  return <AimLayer uid={props.uid} from={{ x: card.x + card.w / 2, y: card.y }} on={on} sent={sent} rests={props.rests == null ? null : DROP.thing(props.rests)} small={props.small} />;
}
