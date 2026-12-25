// The fight's hand in its row (fight.tsx): every card keeps its place, and with it its number key, until END TURN. A card
// that leaves the hand leaves its place empty, one that comes back has its own again, and one drawn takes the first empty
// place, or a new one at the end (the shell's ui/hand/places.ts). Regression (a stranger's run, 2026-12-24): the hand had
// closed up after a card was played, and Buckshot was taken for the Mail Car that had stood there.

import { useRef } from "react";
import type { HandProps } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import type { Seated } from "../../../packages/shell/src/ui/hand/places.ts";
import { placesOf, seated } from "../../../packages/shell/src/ui/hand/places.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { HandTabs } from "./phone/fight.tsx";
import { phoneHandTabs } from "./phone/fight.tsx";

export type Seats<C> = {
  /** The cards from left to right, and which place each has: what the shell's hand is told. */
  readonly cards: readonly C[];
  readonly keeps: NonNullable<HandProps["keeps"]>;
  /** Whose each place is, or whose it was last. */
  readonly whose: readonly number[];
};

/** The cards of the hand by their places, for as long as `turn` names the same turn of the same fight. */
export function useSeats<C extends { readonly uid: number }>(turn: string, hand: readonly C[]): Seats<C> {
  const ref = useRef<Seated | null>(null);
  const now = (ref.current = seated(ref.current, turn, hand.map((c) => c.uid)));
  const placed = placesOf(now);
  return { cards: placed.map(({ uid }) => hand.find((c) => c.uid === uid)!), keeps: { nth: now.nth, at: placed.map((p) => p.at) }, whose: now.whose };
}

/** What a tab has to hold: its card's name, and how wide the first sign of what it gives is. */
export type TabHolds = { readonly name: string; readonly sign: number };

/** A phone's hand by its places: a tab for each, an empty one as wide as its last card's was. While every name has room in its place they stay where they are. */
export function useTabs(row: Pick<Rect, "w" | "h"> | null, { keeps, whose, cards }: Seats<{ readonly uid: number }>, holds: (at: number) => TabHolds): HandTabs | null {
  const held = useRef(new Map<number, TabHolds>());
  const was = useRef<{ readonly of: string; readonly tabs: HandTabs } | null>(null);
  if (row === null) return null;
  cards.forEach((c, i) => held.current.set(c.uid, holds(i)));
  const all = whose.map((uid) => held.current.get(uid) ?? { name: "", sign: 0 });
  const of = `${keeps.nth} ${row.w} ${row.h}`;
  const tabs = phoneHandTabs(row, all.map((t) => t.name), all.map((t) => t.sign), was.current?.of === of ? was.current.tabs : null);
  was.current = { of, tabs };
  return tabs;
}
