// The drawers her cards are read in, in one list (card-list.tsx): the deck, the pile she draws from and the one her cards
// go to. They are looked at and nothing is done to them. A drawer is as wide as its cards ask for, up to the page less a
// strip of it, which a press on shuts the drawer as its mark, Escape and its key do.

import type { ComponentType } from "react";
import type { DesignBox, View, ViewProps } from "../../../packages/shell/src/game.ts";
import { CardList, drawerListW, pilesOf } from "./card-list.tsx";
import type { Listed } from "./card-list.tsx";
import { cornerSizes } from "./margins.ts";
import type { Model, Shape } from "./shape.tsx";
import { DRAWER, ZONE, mechOf } from "./shape.tsx";
import { listedShut, shutsNext } from "./shut-out.tsx";
import { byKind, faceOf, pileOf } from "./table.tsx";

type Of = (typeof DRAWER)["deck" | "draw" | "discard"];

const listed = (faces: readonly Listed["face"][]): readonly Listed[] => faces.map((face) => ({ uid: face.uid, face }));

/** With what whoever steps in next shuts out of it. */
const told = (m: Model, of: "draw" | "played") => (c: Listed): Listed => {
  const stamp = listedShut(shutsNext(mechOf(m.obs)?.line, undefined), of, c.uid);
  return stamp === null ? c : { ...c, stamp };
};

/** What each holds, and the zone its cards are drawn in: no pile's own, where a card that is drawn or spent flies to. */
const HOLDS: Readonly<Record<Of, { readonly zone: string; readonly cards: (m: Model) => readonly Listed[] }>> = {
  [DRAWER.deck]: { zone: ZONE.deck, cards: (m) => listed((m.obs?.run.deck ?? []).map((c) => faceOf(c))) },
  // By kind and name, never in the order they come up in, which nobody knows.
  [DRAWER.draw]: { zone: ZONE.inDraw, cards: (m) => listed([...pileOf(m, "draw")].sort(byKind)).map(told(m, "draw")) },
  [DRAWER.discard]: { zone: ZONE.inDiscard, cards: (m) => listed([...pileOf(m, "discard")].sort(byKind)).map(told(m, "played")) },
};
const holds = (name: string) => (HOLDS as Readonly<Record<string, (typeof HOLDS)[Of]>>)[name] ?? null;

function cardsIn(of: Of): View<Shape> {
  return function CardsIn(props: ViewProps<Shape>) {
    const cards = HOLDS[of].cards(props.model), { size } = props.box, w = roomOf(cards, props.box);
    return (
      <>
      <style>{headOf(of, props.box)}</style>
      <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <CardList cards={cards} zone={HOLDS[of].zone} room={{ w: w - DRAWER_EDGES, h: size.h - DRAWER_HEAD }} />
      </div>
      </>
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

/** What the signs at the page's corner (corner.tsx), which stand over an open drawer, take of its head from the right. */
const signsOver = (box: DesignBox): number => box.size.w - cornerSizes(box.size.w, box.form === "phone").x;
/** On a desk too a drawer has the page's whole height, its head in one row with them and ending before them (the shell hangs it under them there). `HEAD`: the least its name and its mark take. */
const headOf = (of: Of, box: DesignBox): string => `[data-form="desk"] [data-region="drawer-${of}"] { top: 0 !important; } [data-form="desk"] [data-region="drawer-${of}"] > .row:first-child { padding-right: ${Math.round(signsOver(box))}px; }`;
const HEAD = 190;

function roomOf(cards: readonly Listed[], box: DesignBox): number {
  const phone = box.form === "phone";
  return Math.max(HEAD + signsOver(box), DRAWER_EDGES + drawerListW(pilesOf(cards).length, { w: box.size.w - DRAWER_EDGES - (phone ? BESIDE.phone : BESIDE.desk), h: box.size.h - DRAWER_HEAD }, phone));
}
/** The room each of them asks of the shell (game.ts `Views.drawerRoom`); the map lies over the page whole (map-over.tsx). */
export const drawerRoom = (name: string, m: Model, box: DesignBox): number | null => (holds(name) === null ? null : roomOf(holds(name)!.cards(m), box));
