// The Last Park's light: it goes down as the last boss stands up again (mechanics/line/park.ts "its parts"), so how near the
// end is, is seen without reading a number. Over the set, under the plates; it takes no press.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { foe } from "../content/keys.ts";
import type { FightMech } from "./shape.tsx";

/** How dark the park's edges are: 0 before the last boss is out, deeper with each part it has lost, 1 on its last. */
export function darkOf(mech: FightMech | null, foes: readonly { readonly enemy: string }[]): number {
  if (mech === null || !foes.some((e) => e.enemy === foe("receiver"))) return 0;
  return 1 / (1 + (mech.line.management.getsUp.find((x) => x.times !== undefined)?.times ?? 0));
}

export const ParkDark = (props: { readonly dark: number; readonly rect: Rect }) => (
  <div aria-hidden="true" data-park-dark={props.dark.toFixed(2)} style={{ ...at(props.rect), pointerEvents: "none", opacity: props.dark * 0.85, transition: "opacity 1200ms ease", background: "radial-gradient(ellipse 60% 76% at 52% 58%, transparent 38%, var(--ink) 100%)" }} />
);
