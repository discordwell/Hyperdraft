// The star on a card of her hand that brings one of the god tricks as it is played now: her fourth spin, or the fourth of
// what she would ride away on. It is the star that then stands by the line's sum (kerb-line.tsx), so the leap that sum
// makes is seen in the hand first, without a card being pointed at. Which cards: would.ts `useLeaps`.

import { useLayoutEffect, useRef } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useCardPart } from "../../../packages/shell/src/ui/Words.tsx";
import { GOD_TRICK_WORDS, ULTIMATE } from "./line.tsx";
import type { Kind } from "./shape.tsx";
import { cutAt } from "./stickers.ts";

/** How large it is where the picture has the room for it, the least it is, and how far inside the card's edge it stands. */
const STAR = { desk: { px: 34, least: 22, in: 5 }, phone: { px: 24, least: 15, in: 2 } } as const;
/** How far down the lowest picture's plate of signs begins, in shares of the card's width. */
const OVER_PLATE = 0.3;

/** `w`: how wide the card is; `inSight`: how much of that the next one leaves; `top`: where the card's own top is in its place; `cut`: the kinds it is cut by, for its corner. */
export function Leap(props: { readonly kinds: readonly Kind[]; readonly w: number; readonly inSight?: number | undefined; readonly top: number; readonly cut: readonly Kind[]; readonly phone?: boolean }) {
  const at = props.phone === true ? STAR.phone : STAR.desk, end = Math.min(props.w, props.inSight ?? props.w) - at.in;
  // Under the cut, at whichever of its own ends the edge lies lower.
  const under = (right: number): number => Math.max(...[right - at.px, right].map((x) => cutAt(props.cut, x / props.w))) * props.w;
  // A whole card of two signs has them on a plate in its picture's lower corner: the star goes left along the cut until it stands over that.
  let right = end;
  if (props.cut.length > 1 && props.inSight === undefined) for (let x = end; x > props.w / 2; x -= 2) if (under(x) + at.in + at.px <= OVER_PLATE * props.w) { right = x; break; }
  const tip = useCardPart({ title: ULTIMATE, line: props.kinds.map((k) => GOD_TRICK_WORDS[k]).join(" ") });
  const star = useRef<HTMLSpanElement>(null), top = props.top + under(right) + at.in;
  // On a slim card it ends with the picture: under that is the name, and the larger its letters (hand-slim.tsx fits them before this), the lower the picture.
  useLayoutEffect(() => {
    const el = star.current, card = el?.parentElement?.querySelector<HTMLElement>("[data-slim]"), picture = card?.querySelector<HTMLElement>(".card-window");
    if (el == null || card == null || picture == null) return;
    let foot = picture.offsetHeight + props.top;
    for (let x: HTMLElement | null = picture; x !== null && x !== card; x = x.offsetParent as HTMLElement | null) foot += x.offsetTop;
    const px = Math.max(at.least, Math.min(at.px, foot - top));
    Object.assign(el.style, { width: `${px}px`, height: `${px}px`, left: `${right - px}px` });
  });
  if (props.kinds.length === 0) return null;
  return (
    <span {...tip} ref={(el) => (tip.ref(el), void (star.current = el))} role="img" aria-label={props.kinds.map((k) => GOD_TRICK_WORDS[k]).join(" ")} data-leap={props.kinds.join(" ")} style={{ position: "absolute", left: right - at.px, top, width: at.px, height: at.px, color: "var(--game-bone)", filter: "drop-shadow(0 0 1px var(--game-ink)) drop-shadow(0 0 1px var(--game-ink)) drop-shadow(0 2px 2px var(--game-ink))", zIndex: 2 }}>
      <Glyph name="ultimate" size={at.px} style={{ width: "100%", height: "100%", display: "block" }} />
    </span>
  );
}
