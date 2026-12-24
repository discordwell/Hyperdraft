// The drawers her cards are read in, in one list (card-list.tsx): the deck, the pile she draws from and the one her cards
// go to. They are looked at and nothing is done to them. A drawer is as wide as its cards ask for, up to the page less a
// strip of it, which a press on shuts the drawer as its mark, Escape and its key do.

import type { ComponentType } from "react";
import type { DesignBox, View, ViewProps } from "../../../packages/shell/src/game.ts";
import { CardList, drawerListW, pilesOf } from "./card-list.tsx";
import type { Listed } from "./card-list.tsx";
import type { Model, Shape } from "./shape.tsx";
import { DRAWER, ZONE } from "./shape.tsx";
import { byKind, faceOf, pileOf } from "./table.tsx";

type Of = (typeof DRAWER)["deck" | "draw" | "discard"];

const listed = (faces: readonly Listed["face"][]): readonly Listed[] => faces.map((face) => ({ uid: face.uid, face }));

/** What each holds, and the zone its cards are drawn in: no pile's own, where a card that is drawn or spent flies to. */
const HOLDS: Readonly<Record<Of, { readonly zone: string; readonly cards: (m: Model) => readonly Listed[] }>> = {
  [DRAWER.deck]: { zone: ZONE.deck, cards: (m) => listed((m.obs?.run.deck ?? []).map((c) => faceOf(c))) },
  // By kind and name, never in the order they come up in, which nobody knows.
  [DRAWER.draw]: { zone: ZONE.inDraw, cards: (m) => listed([...pileOf(m, "draw")].sort(byKind)) },
  [DRAWER.discard]: { zone: ZONE.inDiscard, cards: (m) => listed([...pileOf(m, "discard")].sort(byKind)) },
};
const holds = (name: string) => (HOLDS as Readonly<Record<string, (typeof HOLDS)[Of]>>)[name] ?? null;

function cardsIn(of: Of): View<Shape> {
  return function CardsIn(props: ViewProps<Shape>) {
    const cards = HOLDS[of].cards(props.model), { size } = props.box, w = roomOf(cards, props.box);
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <CardList cards={cards} zone={HOLDS[of].zone} room={{ w: w - DRAWER_EDGES, h: size.h - DRAWER_HEAD }} />
      </div>
    );
  } as ComponentType<ViewProps<Shape>>;
}
export const DeckDrawer = cardsIn(DRAWER.deck);
export const DrawDrawer = cardsIn(DRAWER.draw);
export const DiscardDrawer = cardsIn(DRAWER.discard);

/** What the shell's drawer (ui/Drawer.tsx) takes of its own width for its edges, and of the page's height for its head. */
const DRAWER_EDGES = 28, DRAWER_HEAD = 76;
/** The page beside it, a finger wide at the least. */
const BESIDE = { desk: 96, phone: 48 } as const;

function roomOf(cards: readonly Listed[], box: DesignBox): number {
  const phone = box.form === "phone";
  return DRAWER_EDGES + drawerListW(pilesOf(cards).length, { w: box.size.w - DRAWER_EDGES - (phone ? BESIDE.phone : BESIDE.desk), h: box.size.h - DRAWER_HEAD }, phone);
}
/** The room each of them asks of the shell (game.ts `Views.drawerRoom`); the map has the shell's own. */
export const drawerRoom = (name: string, m: Model, box: DesignBox): number | null => (holds(name) === null ? null : roomOf(holds(name)!.cards(m), box));

/** The two piles by their keys, beside the E that ends the turn; an empty one does not open. */
const KEYS: Readonly<Record<string, "draw" | "discard">> = { a: DRAWER.draw, s: DRAWER.discard };
export function drawerKey(key: string, m: Model): string | null {
  const pile = KEYS[key.toLowerCase()];
  return pile === undefined || pileOf(m, pile).length === 0 ? null : pile;
}
