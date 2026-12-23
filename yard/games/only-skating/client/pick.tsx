// Cards to pick from on a page that holds nothing else (a won fight's, a Stash's three things), on the desk and on a phone:
// as large as the page carries, since this is the choice a run is made of. A card is drawn at the size its face is laid out
// for and grown whole, so its words grow with its picture; the closer look (closer.tsx) brings a card up the same way.

import type { CSSProperties } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { CardBarred } from "./barred.tsx";
import { PAGE_CARD } from "./page-card.ts";
import type { Size } from "./shop.tsx";
import { askew, tallIn } from "./stickers.ts";

/** A card on a page, at its own size or grown. */
export function PageCard(props: { readonly face: CardFace; readonly size: Size; readonly zone: string }) {
  const { face, size, zone } = props;
  // The dearer the taller, all of a row on one line.
  const lies = (h: number) => ({ h: tallIn(h, face.cost), style: { marginTop: h - tallIn(h, face.cost), "--askew": `${askew(face.uid)}deg` } as CSSProperties });
  if (size.w <= PAGE_CARD.w)
    return (
      <CardBarred face={face} w={size.w}>
        <span style={{ display: "flow-root", width: size.w, height: size.h, flex: "none" }}>
          <Card face={face} w={size.w} {...lies(size.h)} zone={zone} tips kindWord={false} />
        </span>
      </CardBarred>
    );
  return (
    <CardBarred face={face} w={size.w}>
      <span style={{ display: "block", width: size.w, height: size.h, flex: "none" }}>
        <span style={{ display: "flow-root", width: PAGE_CARD.w, height: PAGE_CARD.h, transformOrigin: "0 0", transform: `scale(${size.w / PAGE_CARD.w})` }}>
          <Card face={face} w={PAGE_CARD.w} {...lies(PAGE_CARD.h)} zone={zone} tips kindWord={false} />
        </span>
      </span>
    </CardBarred>
  );
}
