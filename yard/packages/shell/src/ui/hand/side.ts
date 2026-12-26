// The place beside the hand for the one card that stays as the turn ends (asked for by the owner, 2026-12-25: "there were a
// place to the side of your hand you could drag the fable card to"). The card in it is in the hand for the rules and is
// played from there; it only lies apart, whole, until it is played or taken back into the row. A game says that there is such
// a place, what it is called and what putting a card there does (`HandProps.side`); the hand does the rest: it takes any card
// of the row by a drag, a click, a tap and the keys, is marked while one is held, and changes the card in it for another.

import type { ReactNode } from "react";
import type { Rect } from "../../game.ts";
import type { HandSpot } from "./lay.ts";
import type { Place } from "./plays.ts";

export type Side = Pick<Place, "name" | "says" | "line" | "near"> & {
  /** Where it stands on the page, at the right of the row, in design px: of a card's size. */
  readonly rect: Rect;
  /** It is too small for a card's words: the card in it shows its cost, its picture and its name, as in a row where they lie over one another. */
  readonly narrow?: boolean;
  /** The places of `n` cards in the row (`HandProps.spots`): one fewer lies there than are in the hand, and all of them while the one from here is held over it. */
  readonly lay: (n: number) => readonly HandSpot[];
  /** The card that lies there, or null. */
  readonly holds: number | null;
  /** Lays this card there, in the place of the one that lies there; and takes that one back into the hand. */
  readonly put: (uid: number) => void;
  readonly back: () => void;
  /** The place as it is drawn while it is empty, and what is said of the card in it, over the card. */
  readonly empty: ReactNode;
  readonly sign?: ReactNode;
};

/** The place as one of the row's, in the row's px. */
export const spotOf = (side: Side, row: Rect): HandSpot => ({ x: side.rect.x - row.x, y: side.rect.y - row.y, w: side.rect.w, h: side.rect.h, narrow: side.narrow === true, inSight: side.rect.w });

/** The place as a card is held over it: it takes what is let go on it, and never one that is only let go on the open table. */
export const placeOf = ({ name, rect, says, line, near }: Side): Place => ({ name, rect, says, exact: true, ...(line === undefined ? {} : { line }), ...(near === undefined ? {} : { near }) });
