// Cards to pick from on a page that holds nothing else (a won fight's, a Stash's three things), on the desk and on a phone:
// as large as the page carries, since this is the choice a run is made of. A card is drawn at the size its face is laid out
// for and grown whole, so its words grow with its picture; the closer look (closer.tsx) brings a card up the same way.

import type { CSSProperties } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { CardBarred } from "./barred.tsx";
import { PAGE_CARD } from "./page-card.ts";
import type { Size } from "./shop.tsx";
import { askew, lineFor, oneLine, tallIn } from "./stickers.ts";

/** How much wider than a page's card one may be made for its height, before its words stop growing with it. */
const BROAD = 1.16;

/** The px a page's card has its words' room laid out for, at its own size: the longest rule there is stands at that. */
const READS = 13;

/** A card on a page, at its own size or grown. `words`: the least px its words are drawn at, for the sake of which its picture gives. */
export function PageCard(props: { readonly face: CardFace; readonly size: Size; readonly zone: string; readonly words?: number }) {
  const { face, size, zone } = props, k = Math.min(size.w / PAGE_CARD.w, (size.h / PAGE_CARD.h) * BROAD), w = size.w / k, high = size.h / k;
  const line = lineFor(w, Math.max(READS, Math.ceil((props.words ?? 0) / Math.max(1, k))));
  // The dearer the taller, all of a row on one line.
  const lies = (h: number) => ({ h: tallIn(h, face.cost), style: { marginTop: h - tallIn(h, face.cost), "--askew": `${askew(face.uid)}deg` } as CSSProperties });
  if (k <= 1)
    return (
      <CardBarred face={face} w={size.w}>
        <span {...oneLine(line, { display: "flow-root", width: size.w, height: size.h, flex: "none" })}>
          <Card face={face} w={size.w} {...lies(size.h)} zone={zone} tips kindWord={false} />
        </span>
      </CardBarred>
    );
  return (
    <CardBarred face={face} w={size.w}>
      <span style={{ display: "block", width: size.w, height: size.h, flex: "none" }}>
        <span {...oneLine(line, { display: "flow-root", width: w, height: high, transformOrigin: "0 0", transform: `scale(${k})` })}>
          <Card face={face} w={w} {...lies(high)} zone={zone} tips kindWord={false} />
        </span>
      </span>
    </CardBarred>
  );
}
