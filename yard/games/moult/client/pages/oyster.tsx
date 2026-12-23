// The oyster, which shuts on the first thing she takes out of it (beats.tsx holds the page for as long). Its upper shell is
// cut out of the open picture along the hinge and falls; then the painter's shut one lies there.

import type { ReactNode } from "react";
import { useEffect } from "react";
import { imageOf } from "../stage/fetched.ts";
import { PLATES } from "./pictures.ts";

const OPEN = PLATES["page/chest-1"]!, SHUT = PLATES["page/chest-shut"]!;
/** Between the two shells, over the hinge from left to right, and the hinge itself; px of the painter's sheet. */
const SHEET = 1254, HINGE = [108, 704] as const;
const BETWEEN = [[0, 684], [28, 684], [70, 691], [94, 702], [150, 706], [188, 699], [214, 686], [254, 658], [291, 646], [329, 637], [357, 628], [564, 635], [924, 480], [1254, 400]] as const;
const pct = (n: number): string => `${((n / SHEET) * 100).toFixed(2)}%`;
const cut = (edge: number): string => `polygon(${[...BETWEEN, [SHEET, edge], [0, edge]].map(([x, y]) => `${pct(x!)} ${pct(y!)}`).join(", ")})`;

/** How long its upper shell falls, ms. */
export const FALLS_MS = 120;
export const OYSTER_CSS = `
@keyframes m-lid { to { transform: rotate(27deg) scaleY(.72); } }
@keyframes m-was { from, 99% { visibility: visible; } to { visibility: hidden; } }
@keyframes m-lands { from { translate: 0 7px; } to { translate: none; } }
.m-oyster { overflow: hidden; }
.m-oyster > span { position: absolute; bottom: 0; left: 50%; translate: -50% 0; aspect-ratio: 1; }
.m-oyster img { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none; }
.m-oyster img:nth-child(1) { animation: m-was ${FALLS_MS}ms both; clip-path: ${cut(SHEET)}; }
.m-oyster img:nth-child(2) { animation: m-was ${FALLS_MS}ms both, m-lid ${FALLS_MS}ms cubic-bezier(.5, 0, .9, .6) both; clip-path: ${cut(0)}; transform-origin: ${pct(HINGE[0])} ${pct(HINGE[1])}; }
.m-beside:has(.m-oyster) > .m-picture { visibility: hidden; animation: m-was 1ms ${FALLS_MS}ms reverse both, m-lands .14s ${FALLS_MS}ms ease-out backwards; }
`;

/** Fetched as the page opens: it has to lie there in the moment she takes something. */
export const useShut = (on: boolean): void => useEffect(() => void (on && imageOf(SHUT).decode().catch(() => undefined)), [on]);

/** The open one, over the shut one, till its shell has fallen. `room`: the picture's, px. */
export const Falls = ({ room }: { readonly room: { readonly w: number; readonly h: number } }): ReactNode => (
  <span className="m-oyster"><span style={{ width: Math.max(room.w, room.h) }}><img src={OPEN} alt="" draggable={false} /><img src={OPEN} alt="" draggable={false} /></span></span>
);
