// Where a card that takes several things (No Vacancy, Feel Around, One Body) goes with those it has: a bubble on the open
// bed with the card's own picture, and how many it has now. The open water still takes it anywhere (play.ts `putDone`);
// this is where that is seen. It stands where a Young one's two ways in stand (ways.tsx), and the hand's words of where
// the card goes are gone meanwhile, for they speak of the next thing alone.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PLATE } from "./board/skin-paint.ts";
import { RING_COMES } from "./hand.tsx";
import { ART } from "./shape.tsx";
import { MARK } from "./ways.tsx";

/** `card`: whose picture it is; `n`: how many it has; `over`: let go now, it goes. */
export function Done(props: { readonly card: string; readonly n: number; readonly rect: Rect; readonly over: boolean }) {
  const { rect } = props;
  const size = Math.max(15, Math.round(rect.w * 0.17));
  const inner = Math.round(rect.w * 0.78);
  return (
    <div data-done={props.n} aria-hidden="true" style={{ ...at(rect), zIndex: 12, pointerEvents: "none", borderRadius: "50%", boxSizing: "border-box", display: "grid", placeItems: "center", ...PLATE.aimed, ...(props.over ? PLATE.landing : {}), background: PLATE.bubble, animation: `${RING_COMES} var(--pg-ring) ease-out` }}>
      <style>{"[data-where-it-goes]{visibility:hidden}"}</style>
      <span style={{ width: inner, height: inner, borderRadius: "50%", overflow: "hidden" }}>
        <Art artKey={ART.card(props.card)} w={inner} h={inner} fit="cover" />
      </span>
      <span style={{ ...MARK, left: "50%", bottom: 0, transform: "translate(-50%, 22%)", gap: 5, fontSize: size, padding: "4px 11px" }}>
        <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="var(--game-glow)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8.6 6.4 12.4 13.5 4" /></svg>
        {props.n}
      </span>
    </div>
  );
}
