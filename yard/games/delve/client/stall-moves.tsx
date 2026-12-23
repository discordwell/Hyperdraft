// What a hand does at the stall by the road, seen and heard together (2026-12-23, as asked: "the stall's own moments, by
// mouse, picture and sound together ... Each has a start, a contact and a consequence, 300 to 500 ms, shorter at Fast, and
// the next press hurries it"). Every length is ms at Normal; `pace` is lively.ts `usePace`.

import { usePace } from "./lively.ts";

// ---- a ware under the pointer --------------------------------------------------------------------------------------------

/** How far a ware comes up off its shelf, and how far it stands up while it is pressed, in px. */
const UP = 8, PRESSED = 3;
const COMES_UP = { up: 220, down: 160, press: 60 } as const;

/** On what comes up of a ware's button: the thing, and not its price, which stands on the shelf's board. `over`: a card held is over it. */
export const comesUp = (over = false) => ({ "data-comes-up": over ? "over" : "" });

const moves = (ms: number, easing: string): string => `transition:translate ${ms}ms ${easing},filter ${ms}ms ${easing}`;
const stands = (on: string, by: number, ms: number, easing: string): string => `${on}{translate:0 ${-by}px;filter:drop-shadow(0 ${by}px 0 rgb(0 0 0/.42));${moves(ms, easing)}}`;

/** A ware the pointer, the keys or a card held comes to rises a little from its shelf, its shadow left on the board, and is set down again as they go. */
export function WaresComeUp() {
  const pace = usePace();
  if (pace === 0) return null;
  const thing = (state: string): string => `button:enabled${state}>[data-comes-up]`, rises = [UP, COMES_UP.up * pace, "cubic-bezier(.2,1.5,.4,1)"] as const;
  return (
    <style>
      {`[data-comes-up]{${moves(COMES_UP.down * pace, "cubic-bezier(.5,0,.8,.6)")}}` +
        `@media(hover:hover){${stands(thing(":hover"), ...rises)}}` +
        stands(`${thing(":focus-visible")},button>[data-comes-up=over]`, ...rises) +
        stands(thing(":active"), PRESSED, COMES_UP.press * pace, "ease-out")}
    </style>
  );
}
