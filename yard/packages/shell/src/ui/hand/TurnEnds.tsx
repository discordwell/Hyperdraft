// Round the button that ends the turn, in a game whose button says what the turn would leave and counts a card held over a place
// in it. The number a player presses on is the one he gets: once the pointer or the keys are on the button its words are the
// turn's as it is, the card not counted. A finger comes with neither: its press on words that count a card lays the card back,
// and the next one ends the turn.
//
// From film (a game, 2026-12-23): at 7 health a card that blocks was lifted, the button said "-5 health", and the press on it
// ended the turn without the card, and the run by 11.

import type { ReactNode } from "react";
import { useState } from "react";
import { layBack } from "./now.ts";

/** `held`: whether a card held changes the button's words now. `children`: the button, told whether its words count that card. */
export function TurnEnds(props: { readonly held: boolean; readonly children: (counts: boolean) => ReactNode }) {
  const [on, setOn] = useState(false), counts = props.held && !on, off = () => setOn(false);
  return (
    <span
      style={{ display: "contents" }}
      onPointerEnter={(e) => setOn(e.pointerType !== "touch")}
      onPointerLeave={off}
      onFocus={(e) => setOn(e.target.matches(":focus-visible"))}
      onBlur={off}
      onClickCapture={(e) => {
        if (!counts) return;
        e.preventDefault();
        e.stopPropagation();
        layBack();
      }}
    >
      {props.children(counts)}
    </span>
  );
}
