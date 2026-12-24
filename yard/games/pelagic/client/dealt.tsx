// A drawn card on its way into her hand, and into the sand there. It comes in past the pile's own sign, face down, turns
// over as it goes (stage/fx/fx.ts carries it), and sinks into the ground at its place with its weight: the hole and the heap
// at its foot are there with it, not before it, and what it presses out flies up. Regression (the first ten minutes as film,
// 2026-12-24): a card as small as the pile's sign crossed the hand in an eighth of a second, to a hole that waited for it.

import { useEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { bedOf, grainsOf } from "./ground.tsx";
import { ZONE } from "./shape.tsx";

/** How long a drawn card is on its way, and how soon the next sets out, in ms at Normal. */
export const DRAWN = { flies: 300, apart: 90 } as const;
/** How it goes into the sand: that long, so deep. */
const SINKS = { ms: 260, deep: 9 } as const;

/** Where the drawn ones come from: just off the page's edge, beside the sign of the pile, somewhat smaller than they lie. */
const comesFrom = (hand: Rect, card: { readonly w: number; readonly h: number }): Rect => ({ x: -card.w * 0.86, y: hand.y - card.h * 0.62, w: card.w * 0.8, h: card.h * 0.8 });

/** `spots`: where each card of the hand lies in its row, by its uid. */
export function Dealt(props: { readonly hand: Rect; readonly spots: ReadonlyMap<number, Rect>; readonly card: { readonly w: number; readonly h: number }; readonly backdrop: string; readonly pace: number }) {
  const { fx } = useStore();
  const latest = useRef(props);
  latest.current = props;
  const sand = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const flew = new Set<number>();
    return fx.subscribe(() => {
      const { spots, pace, backdrop } = latest.current;
      for (const uid of [...flew]) if (!spots.has(uid)) flew.delete(uid);
      for (const [uid, spot] of spots) {
        if (fx.flying(uid)) flew.add(uid);
        else if (flew.delete(uid) && pace > 0) sinks(uid, spot, sand.current, backdrop, pace);
      }
    });
  }, [fx]);
  return (
    <>
      <i data-zone={ZONE.comes} aria-hidden="true" style={{ ...at(comesFrom(props.hand, props.card)), pointerEvents: "none" }} />
      <div ref={sand} data-dealt="" aria-hidden="true" style={{ ...at(props.hand), pointerEvents: "none", zIndex: 1 }} />
    </>
  );
}

/** A card that has just come goes down into the sand, and some of that flies up at its foot. */
function sinks(uid: number, spot: Rect, sand: HTMLElement | null, backdrop: string, pace: number): void {
  const face = document.querySelector<HTMLElement>(`[data-hand-card="${uid}"] [data-aside]`)?.firstElementChild;
  const { ms, deep } = SINKS;
  face?.animate([{ translate: "0 0", easing: "cubic-bezier(.5, 0, .9, .6)" }, { translate: `0 ${deep}px`, offset: 0.34, easing: "cubic-bezier(.2, .7, .3, 1)" }, { translate: "0 0" }], { duration: ms * pace });
  if (sand === null) return;
  const { heap, lit } = bedOf(backdrop);
  for (const g of grainsOf(uid)) {
    const el = document.createElement("i");
    Object.assign(el.style, { position: "absolute", left: `${spot.x + g.x * spot.w}px`, top: `${spot.y + spot.h - 4}px`, width: `${g.r * 1.3}px`, height: `${g.r * 1.1}px`, borderRadius: "50%", background: g.lit ? lit : heap, opacity: "0" });
    sand.append(el);
    const [x, up] = [g.dx * 1.6, 10 + g.dy * 0.9];
    const flies = el.animate(
      [
        { opacity: 0, transform: "none", offset: 0 },
        { opacity: 1, transform: "none", offset: 0.02, easing: "cubic-bezier(.1, .7, .5, 1)" },
        { opacity: 1, transform: `translate(${x * 0.6}px, ${-up}px)`, offset: 0.45, easing: "cubic-bezier(.5, 0, .9, .6)" },
        { opacity: 0, transform: `translate(${x}px, 8px)`, offset: 1 },
      ],
      { duration: (g.ms + 120) * pace, delay: (ms * 0.3 + g.late * 0.4) * pace },
    );
    flies.onfinish = flies.oncancel = () => el.remove();
  }
}
