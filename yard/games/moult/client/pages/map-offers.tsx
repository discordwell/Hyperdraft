// The cards of the page under the map, beside the map: at a choice of cards the roads ahead are half of what decides it. Each
// is its initial, its name and, on a desk, its picture, under the list of signs; on a phone they have a column of their own
// at the left, which the map gives up. Its words stand where it is pointed at (packages/shell/src/ui/Offered.tsx).

import type { ReactNode } from "react";
import type { CardFace, Size } from "../../../../packages/shell/src/game.ts";
import { wordsOf } from "../../../../packages/shell/src/ui/card/faces.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import type { OfferedLay } from "../../../../packages/shell/src/ui/Offered.tsx";
import { OfferedCards } from "../../../../packages/shell/src/ui/Offered.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cardPage } from "../../../../packages/shell/src/wiki/pages.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { withArt } from "../pack.tsx";
import { Initial, Named, nameOf, useFace } from "./entry.tsx";
import { grown } from "./grown.ts";
import type { Room } from "./spots.ts";

const { initial } = MANNER.book;

/** How wide the column is that a phone's map gives up, and the room at its foot. */
const PHONE = { w: 116, foot: 8 } as const;
/** Where the desk's begins, under the list; how wide it is, as the list is, and how tall one is there at the most; in the list's own measure. */
const DESK = { top: 448, w: 272, most: 112, foot: 20 } as const;

/** How they stand in the map's room, and what of its width they take; none offered, null. */
export function offersIn({ h, u, phone }: Pick<Room, "h" | "u" | "phone">, n: number): { readonly lay: OfferedLay; readonly top: number; readonly takes: number } | null {
  if (n === 0) return null;
  const gap = phone ? 4 : 8 * u, top = phone ? 0 : DESK.top * u, high = h - top - (phone ? PHONE.foot : DESK.foot * u);
  const card = { w: phone ? PHONE.w - 10 : DESK.w * u, h: Math.floor(Math.min(phone ? 72 : DESK.most * u, (high - (n - 1) * gap) / n)) };
  return { lay: { card, rows: n, pad: 0, gap, w: card.w }, top, takes: phone ? PHONE.w : 0 };
}

function Small({ face: f, size, phone }: { readonly face: CardFace; readonly size: Size; readonly phone: boolean }) {
  const face = withArt(f), tip = useTip({ title: nameOf(face), line: wordsOf(face) }, { focusable: false, page: cardPage(face) });
  return (
    <span ref={useFace(face)} {...tip} className="m-map-offer" data-card={nameOf(face)} style={{ width: size.w, height: size.h, ["--kind" as string]: initial[face.kind as keyof typeof initial] ?? INK.iron }}>
      <Initial cost={face.cost} />
      <b><Named face={face} /></b>
      {!phone && <span className="m-entry-mini" data-kind={face.kind} data-rarity={face.rarity} style={{ height: size.h - 12, width: Math.min(size.w * 0.42, (size.h - 12) * 1.5) }}><Art artKey={face.art ?? ""} w={300} h={200} fit="cover" style={{ objectPosition: "50% 6%" }} /></span>}
    </span>
  );
}

export function Offers(props: { readonly faces: readonly CardFace[]; readonly room: Room }): ReactNode {
  const { faces, room } = props, at = offersIn(room, faces.length);
  if (at === null) return null;
  return (
    <div className="m-map-offers" data-form={room.phone ? "phone" : "desk"} style={{ top: at.top, ["--u" as string]: `${room.u}px` }}>
      <OfferedCards faces={faces} lay={at.lay} draw={(face, size) => <Small face={face} size={size} phone={room.phone} />} />
    </div>
  );
}

export const MAP_OFFERS_CSS = `
.m-map-offers { position: absolute; left: calc(30 * var(--u)); } .m-map-offers[data-form="phone"] { left: 8px; }
.m-map-offer { box-sizing: border-box; display: flex; align-items: center; gap: calc(10 * var(--u)); border-bottom: 1px solid ${INK.line}; color: ${INK.iron}; }
.m-map-offer .m-initial { flex: none; width: calc(38 * var(--u)); height: calc(38 * var(--u)); font-size: calc(28 * var(--u)); }
.m-map-offer b { flex: 1; min-width: 0; font-family: var(--font-display); font-weight: 700; font-size: ${grown("calc(21 * var(--u))", 6)}; line-height: 1.05; }
.m-map-offer .m-entry-mini { flex: none; }
.m-map-offers[data-form="phone"] .m-map-offer { gap: 6px; } .m-map-offers[data-form="phone"] .m-initial { width: 26px; height: 26px; font-size: 19px; } .m-map-offers[data-form="phone"] b { font-size: 14px; }`;
