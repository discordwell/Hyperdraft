// A thing offered comes face down and is turned over, one after another down the row.

import type { ReactNode } from "react";
import { sound } from "../audio/door.ts";
import { usePace } from "../shared/app/pace.ts";
import { useHold } from "./hub/parts.tsx";

/** From the page's first frame, in ms at Normal: when the first is turned, how long after it the next is, and how long the back shows as it turns. */
const TURN = { first: 240, apart: 90, back: 80 } as const;
/** Keepsakes are fewer and larger, and are given longer each. */
export const KEEPSAKES_APART = 120;

export function TurnUp(props: { readonly nth: number; readonly apart?: number; readonly children: ReactNode }) {
  const pace = usePace();
  const at = TURN.first + (props.apart ?? TURN.apart) * props.nth;
  useHold(pace === 0 ? null : (at + TURN.back) * pace, () => sound("flip", { nth: props.nth }));
  return (
    <span className="turn-up" style={{ ["--turn-at" as string]: `${at}ms`, ["--turn-back" as string]: `${TURN.back}ms` }}>
      <span className="turn-face">{props.children}</span>
      <span className="turn-back" aria-hidden="true" />
    </span>
  );
}
