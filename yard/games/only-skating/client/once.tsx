// A press that makes a move makes one: the second of a double click, or of two quick taps, goes to nothing of what comes
// to stand where the first was made. While a move plays the shell takes that second press itself (app/App.tsx `Presses`),
// and while a page turns too (ui/kept-press.ts); at the replay speed Instant neither does anything, and the next page, or
// the foe a card was in front of, is there at once.
//
// Regression (2026-12-24, a machine that fidgets): at Instant a double click that played a card on the stage landed the line
// on the foe behind it, which ended her turn; one on a stop of the map took up a card of the fight it led to.

import type { MouseEvent, ReactNode } from "react";
import { swallowAgain } from "../../../packages/shell/src/ui/click.ts";
import { TAKES_CLICKS } from "../../../packages/shell/src/ui/Tip.tsx";
import { usePageCame } from "./pointed.ts";

/** What makes a move when it is pressed: a control of one, and whatever stands over the stage while the stage waits for a card. */
const MAKES = `[data-action-key], [${TAKES_CLICKS}]`;

export function once(e: Pick<MouseEvent, "detail" | "clientX" | "clientY" | "timeStamp" | "target">, on?: EventTarget): void {
  if (e.detail === 0 || (e.target as Element).closest(MAKES) === null) return;
  swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp }, on);
}

/** A page of the game: its moves are each made once, and as it comes nobody points at what lies under the mouse (pointed.ts). */
export function Once(props: { readonly children: ReactNode }): ReactNode {
  usePageCame();
  return (
    <div style={{ display: "contents" }} onClickCapture={(e) => once(e)}>
      {props.children}
    </div>
  );
}
