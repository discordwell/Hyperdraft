// What shows the turn ahead for as long as she looks at a thing: the number a Dazzle would go to, one an Act names, a card at home,
// one whose place the ghost would take. A mouse that moves on it, or the keys. Neither a mouse that lay still where the thing came
// up nor the focus a finger leaves behind: she asked nothing then, and what it showed stood there for her turn. Regression (a player,
// 2026-12-28, three fights): her Dazzle lay on the 10, the page showed it on the 9 and no loss, and she lost 5.

import type { FocusEvent, PointerEvent } from "react";
import { inputKind } from "../../../packages/shell/src/app/input.ts";

type Pointing = {
  readonly onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  readonly onFocus: (e: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (e: FocusEvent<HTMLElement>) => void;
};

/** `show` may hear the same more than once. `finger`: it shows under a finger too, while that lies on it. */
export function pointing(show: (on: boolean) => void, finger = false): Pointing {
  return {
    onPointerEnter: (e) => finger && e.pointerType !== "mouse" && show(true),
    onPointerMove: (e) => e.pointerType === "mouse" && show(true),
    onPointerLeave: () => show(false),
    onFocus: () => inputKind() === "keys" && show(true),
    onBlur: () => show(false),
  };
}
