// The cards a page offers stay in sight while the act's map lies over it (the owner, 2026-12-24): small, by their pictures,
// names and costs, in a column at the page's left, each with its explanation under the pointer. They are looked at only:
// a card is taken on its page. The map gives up the column's room, and only while a page offers cards (`useCardsBeside`). A
// map with room of its own for them draws `OfferedCards` there, or leaves the page's own in sight (game.ts `Views.keepsOffers`).

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useState } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import { CORNER_CONTROL } from "../app/corner.ts";
import type { CardFace, DesignBox, Size, Skin } from "../game.ts";
import { ATTR } from "../page.ts";
import { Card } from "./card/Card.tsx";
import { cardFaceOf } from "./card/faces.ts";
import { besideDrawer, drawerWidth, fullOf } from "./Drawer.tsx";
import { TIP_SPARE } from "./Tip.tsx";

/** What a page offers: the cards that say so themselves (page.ts `data-card-zone`), and those in a place of its that does (`data-zone`), as the ones a page draws itself are (ui/card/page.tsx `CardOf`). */
const OFFERS = ["reward", "offer", "shop"].flatMap((zone) => [`[${ATTR.cardZone}="${zone}"]`, `[data-zone="${zone}"] [data-card]`]).join(", ");

/** The faces of the cards the page offers now, in its order; a card drawn twice (in its row, and large beside it) once. */
export function offeredNow(root: ParentNode = document): readonly CardFace[] {
  const by = new Map<string, CardFace>();
  for (const el of root.querySelectorAll(OFFERS)) {
    const face = cardFaceOf(el)?.face;
    if (face !== undefined && !by.has(`${face.uid}`)) by.set(`${face.uid}`, face);
  }
  return [...by.values()];
}

const NONE: readonly CardFace[] = [];
const said = (faces: readonly CardFace[]): string => faces.map((f) => [f.uid, f.title, f.upgraded, f.cost, f.text].join("|")).join("\n");

/**
 * Whether what `over` finds lies over one of them: over more of it than its edge. Of one a page draws itself, what stands on
 * the page is the thing it names (`CardOf` has no size of its own).
 */
export function covers(over: string): boolean {
  const by = document.querySelector(over)?.getBoundingClientRect();
  return by !== undefined && [...document.querySelectorAll(OFFERS)].some((el) => {
    const r = (el.hasAttribute("data-card-small") ? el.parentElement! : el).getBoundingClientRect(), w = Math.min(r.right, by.right) - Math.max(r.left, by.left), h = Math.min(r.bottom, by.bottom) - Math.max(r.top, by.top);
    return w > 0.1 * r.width && h > 0.1 * r.height;
  });
}

/** The cards offered on the page under what is drawn here, read anew as often as this is drawn; none while `on` is false, nor while what `over` finds covers none of them. */
export function useOffered(on = true, over: string | null = null): readonly CardFace[] {
  const read = (): readonly CardFace[] => (on && typeof document !== "undefined" && (over === null || covers(over)) ? offeredNow() : NONE);
  const [faces, setFaces] = useState(read);
  useLayoutEffect(() => {
    const now = read();
    if (said(now) !== said(faces)) setFaces(now);
  });
  return on ? faces : NONE;
}

/** A small face's width, the least it is tall, and the room round it and between two, design px. */
const SMALL = {
  desk: { w: 124, least: 84, pad: 12, gap: 10 },
  phone: { w: 88, least: 48, pad: 6, gap: 5 },
} as const;
/** How tall a small card is for its width: as a card is where the game draws its cards whole itself; the shell's (Brief.tsx) as its picture, its name and its foot need. */
const TALL = { whole: 1.4, brief: 1.15 } as const;
/** Which of them a game's small cards are, by its skin. */
export const tallOf = (skin: Skin): number => TALL[skin.card?.whole === undefined ? "brief" : "whole"];
/** A card as small as one is still read by its picture, its cost and its name. */
export const smallCard = (phone: boolean, tall: number): Size => (({ w }) => ({ w, h: Math.round(w * tall) }))(SMALL[phone ? "phone" : "desk"]);

export type OfferedLay = { readonly card: Size; readonly rows: number; readonly pad: number; readonly gap: number; /** How wide they stand, with the room round them. */ readonly w: number };

/** How `n` cards stand in a column `high`: as tall as a card is where they have the room, lower where they are more, and in two columns or three where they would be too low to be read. */
export function offeredLay(n: number, high: number, phone: boolean, tall: number = TALL.whole): OfferedLay {
  const { w, least, pad, gap } = SMALL[phone ? "phone" : "desk"];
  for (let cols = 1; ; cols++) {
    const rows = Math.ceil(n / cols), h = Math.min(Math.round(w * tall), Math.floor((high - 2 * pad - (rows - 1) * gap) / rows));
    if (h >= least || rows === 1) return { card: { w, h }, rows, pad, gap, w: 2 * pad + cols * w + (cols - 1) * gap };
  }
}

const plain = (face: CardFace, { w, h }: Size): ReactNode => <Card face={face} w={w} h={h} brief tips={false} />;

/**
 * The offered cards, small, as `lay` lays them. `draw`: a game's own face of a card, where the shell's is not what its pages
 * show. None has the uid or the zone of the page's own, by which effects and presses find that one.
 */
export function OfferedCards(props: { readonly faces: readonly CardFace[]; readonly lay: OfferedLay; readonly draw?: (face: CardFace, size: Size) => ReactNode }) {
  const { card, rows, pad, gap } = props.lay;
  return (
    <div role="list" aria-label="The cards you choose from" {...{ [TIP_SPARE]: "offered" }} style={{ display: "grid", gridAutoFlow: "column", gridTemplateRows: `repeat(${rows}, ${card.h}px)`, gridAutoColumns: card.w, gap, padding: pad }}>
      {props.faces.map((f) => (
        <div key={f.uid} role="listitem" style={{ pointerEvents: "auto" }}>
          {(props.draw ?? plain)({ ...f, uid: -1 }, card)}
        </div>
      ))}
    </div>
  );
}

/** The box a map has beside a column `w` wide at the page's left. */
function boxBeside(box: DesignBox, w: number): DesignBox {
  const { bleed, ...rest } = box;
  return { ...rest, size: { w: box.size.w - w, h: box.size.h }, offset: { x: box.offset.x + w * box.scale, y: box.offset.y }, ...(bleed === undefined ? {} : { bleed: { ...bleed, left: 0 } }) };
}

/**
 * The offered cards beside the drawer `name`, and the box what is in it is drawn in: with the act's map open over a page that
 * offers cards, a column of them, and the box beside it where the map takes the page. Beside a map in an
 * ordinary drawer the column has its room as it is, and stands there where the drawer covers one of the page's own cards.
 */
export function useCardsBeside(name: string, box: DesignBox): { readonly box: DesignBox; readonly column: { readonly w: number; readonly drawn: ReactNode } | null } {
  const { game: { views }, skin } = useStore(), { model } = useSnap(), phone = box.form === "phone", full = fullOf(views.full, name, box);
  const faces = useOffered(name === CORNER_CONTROL.map && views.keepsOffers?.(model, box) !== true, full === null ? `[data-region="drawer-${name}"]` : null);
  const at = faces.length === 0 ? null : besideDrawer(full, box.size, phone), lay = at === null ? null : offeredLay(faces.length, at.h, phone, tallOf(skin));
  const w = lay?.w ?? 0, left = useMemo(() => (w === 0 || full === null ? box : boxBeside(box, w)), [box, w, full === null]);
  if (at === null || lay === null) return { box, column: null };
  return {
    box: left,
    column: {
      w,
      drawn: (
        <div className="ink" data-region="offered" style={{ position: "absolute", ...(full === null ? { right: drawerWidth(phone) } : { left: 0 }), top: at.y, width: w, height: at.h, zIndex: "var(--z-dialog)", display: "flex", flexDirection: "column", justifyContent: "center", borderRadius: 0, pointerEvents: "none" }}>
          <OfferedCards faces={faces} lay={lay} />
        </div>
      ),
    },
  };
}
