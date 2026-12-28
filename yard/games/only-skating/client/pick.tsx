// Cards to pick from on a page that holds nothing else (a won fight's, a Stash's three things), on the desk and on a phone:
// as large as the page carries, since this is the choice a run is made of. A card is drawn at the size its face is laid out
// for and grown whole, so its words grow with its picture; the closer look (closer.tsx) brings a card up the same way.

import type { CSSProperties, ReactNode } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { CardBarred } from "./barred.tsx";
import { PAGE_CARD } from "./page-card.ts";
import type { Size } from "./shop.tsx";
import type { OneLine } from "./stickers.ts";
import { askew, lineFor, oneLine, roomier, tallIn } from "./stickers.ts";

/** How much wider than a page's card one may be made for its height, before its words stop growing with it. */
const BROAD = 1.16;

/** The px a page's card has its words' room laid out for, at its own size: the longest rule there is stands at that. */
const READS = 13;

/** One of a few that hang beside each other to be chosen from: all of one height, `lean` askew, in degrees; what of it is its words and its strip (`line`), or how long the longest rule of them is. */
export type Even = { readonly lean: number; readonly line?: OneLine; readonly letters?: number };

/** What lies over the upper edge of a card that is as tall in its place, `h` px high, as its cost has it (`PageCard` without `even`, card-list.tsx `ListFace`). */
export function OverEdge(props: { readonly h: number; readonly cost: number | null; readonly children: ReactNode }) {
  return <span style={{ position: "absolute", left: 0, right: 0, top: props.h - tallIn(props.h, props.cost) }}>{props.children}</span>;
}

/** A card on a page, at its own size or grown. `words`: the least px its words are drawn at, for the sake of which its picture gives. */
export function PageCard(props: { readonly face: CardFace; readonly size: Size; readonly zone: string; readonly words?: number; readonly even?: Even }) {
  const { face, size, zone } = props, k = Math.min(size.w / PAGE_CARD.w, (size.h / PAGE_CARD.h) * BROAD), w = size.w / k, high = size.h / k;
  const line = roomier(props.even?.line ?? lineFor(w, Math.max(READS, Math.ceil((props.words ?? 0) / Math.max(1, k))), props.even?.letters), tallIn(high, face.cost), useTextFactor());
  // The dearer the taller, all of a row on one line.
  const tall = (h: number): number => (props.even === undefined ? tallIn(h, face.cost) : h);
  const lies = (h: number) => ({ h: tall(h), style: { marginTop: h - tall(h), "--askew": `${props.even?.lean ?? askew(face.uid)}deg` } as CSSProperties });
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
