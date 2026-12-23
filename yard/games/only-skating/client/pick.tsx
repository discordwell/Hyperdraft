// Cards to pick from on a page that holds nothing else (a won fight's, a Stash's three things), on the desk and on a phone:
// as large as the page carries, since this is the choice a run is made of. A card is drawn at the size its face is laid out
// for and grown whole, so its words grow with its picture; the closer look (closer.tsx) brings a card up the same way.

import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { CardBarred } from "./barred.tsx";
import type { Size } from "./shop.tsx";

/** The size a card's face is laid out for on a page. */
export const PAGE_CARD = { w: 152, h: 212 } as const;

/** A card on a page, at its own size or grown. */
export function PageCard(props: { readonly face: CardFace; readonly size: Size; readonly zone: string }) {
  const { face, size, zone } = props;
  if (size.w <= PAGE_CARD.w)
    return (
      <CardBarred face={face} w={size.w}>
        <Card face={face} w={size.w} h={size.h} zone={zone} tips kindWord={false} />
      </CardBarred>
    );
  return (
    <CardBarred face={face} w={size.w}>
      <span style={{ display: "block", width: size.w, height: size.h, flex: "none" }}>
        <span style={{ display: "block", width: PAGE_CARD.w, height: PAGE_CARD.h, transformOrigin: "0 0", transform: `scale(${size.w / PAGE_CARD.w})` }}>
          <Card face={face} w={PAGE_CARD.w} h={PAGE_CARD.h} zone={zone} tips kindWord={false} />
        </span>
      </span>
    </CardBarred>
  );
}

/** The most of a page's height a card takes, in px on the owner's page of 934 and in its share on a taller one: past it a card says nothing more. */
export const cardMost = (page: number): number => Math.max(418, Math.round(page * 0.45));

/** The size of `n` cards side by side in a room, none taller than `most`. */
export function pickSize(n: number, room: Size, gap: number, most: number): Size {
  const w = Math.floor(Math.min((room.w - (n - 1) * gap) / Math.max(1, n), (Math.min(most, room.h) * PAGE_CARD.w) / PAGE_CARD.h));
  return { w, h: Math.round((w * PAGE_CARD.h) / PAGE_CARD.w) };
}
