// The cards of a list as this game draws them (the shell's `CardList`): Ruth's page, the take-out at the shop, the deck and
// the piles of a fight.

import type { CSSProperties } from "react";
import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import type { ListSizes } from "../../../packages/shell/src/ui/CardList.tsx";
import { Copies } from "./fight.tsx";
import { Card } from "./pictured.tsx";
import { TAG_ABOVE } from "./skin.tsx";
import { ThisFight } from "./views.tsx";

/** A card's height over its width, as the shell's frame draws a hand card (120 by 170). */
export const ASPECT = 170 / 120;

/** The least a card stands wide in a list is where its words still stand whole at a size that is read (skin.tsx `readsAt`). A card's tag and its count hang over its top. */
export const LIST: ListSizes = { listed: { least: 150, most: 200 }, large: { least: 184, most: 264 }, tall: ASPECT, apart: { x: 10, y: TAG_ABOVE + 6 }, between: 40, aside: 32 };

/** A card of a list: its face with its words, and how many equal ones it stands for. Pointed at anywhere, its noise and its tag too, it is the card that is asked about. */
export function ListFace(props: { readonly face: CardFace; readonly n: number; readonly at: Size; readonly zone: string; readonly selected?: boolean; readonly fight?: string | null; readonly style?: CSSProperties }) {
  const { w, h } = props.at, { n } = props, fight = props.fight ?? null;
  return (
    <span data-copies={n} style={{ position: "relative", display: "block", pointerEvents: "none", ...props.style }}>
      <Card face={props.face} w={w} h={h} zone={props.zone} selected={props.selected === true} />
      {(n > 1 || fight !== null) && (
        <span style={{ position: "absolute", left: 4, bottom: "calc(100% - 4px)", display: "flex", gap: 4 }}>
          {n > 1 && <Copies n={n} small />}
          {fight !== null && <ThisFight tag={fight} />}
        </span>
      )}
    </span>
  );
}
