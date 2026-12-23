// The oyster, which is pulled open as its page comes, and shuts on the first thing she takes out of it (beats.tsx holds the
// page for as long). Its upper shell is cut out of the open picture along the hinge and springs up, and falls; before the one
// and after the other the painter's shut one lies there.

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { hasCome } from "../../../../packages/shell/src/art/coming.ts";
import { imageOf } from "../stage/fetched.ts";
import { PLATES } from "./pictures.ts";
import { OPENS } from "./times.ts";

const OPEN = PLATES["page/chest-1"]!, SHUT = PLATES["page/chest-shut"]!;
/** Between the two shells, over the hinge from left to right, and the hinge itself; px of the painter's sheet. */
const SHEET = 1254, HINGE = [108, 704] as const;
const BETWEEN = [[0, 684], [28, 684], [70, 691], [94, 702], [150, 706], [188, 699], [214, 686], [254, 658], [291, 646], [329, 637], [357, 628], [564, 635], [924, 480], [1254, 400]] as const;
/** Where the shut one's two shells meet, from left to right, and its own hinge. */
const LIP = [[0, 960], [60, 962], [110, 972], [165, 985], [205, 1010], [250, 1000], [300, 1030], [330, 1015], [385, 1008], [450, 1034], [520, 1039], [600, 1022], [650, 1032], [720, 1049], [790, 1041], [850, 1010], [890, 1002], [960, 1015], [1020, 1000], [1090, 980], [1120, 955], [1180, 925], [1254, 890]] as const, SHUT_HINGE = [70, 950] as const;
const pct = (n: number): string => `${((n / SHEET) * 100).toFixed(2)}%`;
const cut = (edge: number, along: readonly (readonly [number, number])[] = BETWEEN): string => `polygon(${[...along, [SHEET, edge], [0, edge]].map(([x, y]) => `${pct(x!)} ${pct(y!)}`).join(", ")})`;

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
.m-beside:has(.m-oyster) > .m-picture { visibility: hidden; } .m-beside:has(.m-oyster:not([data-opens])) > .m-picture { animation: m-was 1ms ${FALLS_MS}ms reverse both, m-lands .14s ${FALLS_MS}ms ease-out backwards; }
@keyframes m-not-yet { from, to { visibility: hidden; } }
@keyframes m-pulled { 12% { rotate: -.5deg; } 20% { rotate: -.35deg; } 40% { rotate: -1deg; } 48% { rotate: -.8deg; } 72% { rotate: -1.7deg; } 78% { rotate: -1.5deg; } to { rotate: -2.5deg; } }
@keyframes m-springs { from { transform: rotate(24deg) scaleY(.76); } 50% { transform: rotate(-4.5deg) scaleY(1.02); } 78% { transform: rotate(1.4deg); } to { transform: none; } }
@keyframes m-comes-out { from { opacity: 0; transform: translateX(calc(90 * var(--u))); } 45% { opacity: 1; } to { transform: none; } }
.m-oyster[data-opens] img:nth-child(1) { animation: m-not-yet ${OPENS.gives}ms; }
.m-oyster[data-opens] img:nth-child(2) { animation: m-not-yet ${OPENS.gives}ms, m-springs ${OPENS.springs}ms ${OPENS.gives}ms ease-out backwards; }
.m-oyster[data-opens] img:nth-child(n + 3) { animation: m-was ${OPENS.gives}ms both; }
/* In the gap it is pulled open by it is dark. */
.m-oyster[data-opens] img:nth-child(n + 4) { clip-path: ${cut(0, LIP)}; filter: brightness(.16); }
.m-oyster[data-opens] img:nth-child(5) { filter: none; transform-origin: ${pct(SHUT_HINGE[0])} ${pct(SHUT_HINGE[1])}; animation: m-was ${OPENS.gives}ms both, m-pulled ${OPENS.gives - OPENS.pulled}ms ${OPENS.pulled}ms ease-in-out both; }
main:has([data-opens]) .m-thing-entry { animation: m-comes-out ${OPENS.comes}ms calc(${OPENS.gives + 50}ms + var(--nth, 0) * ${OPENS.apart}ms) cubic-bezier(.2, .7, .3, 1) backwards; }
.m-thing-entry:nth-child(2) { --nth: 1; } .m-thing-entry:nth-child(3) { --nth: 2; } .m-thing-entry:nth-child(4) { --nth: 3; }
`;

/** Fetched while the map is up (coming.ts), and with its page at the latest: it has to lie there as that comes, and in the moment she takes something. */
export const fetchOyster = (): void => [SHUT, OPEN].forEach((url) => void imageOf(url));
const here = (): boolean => typeof document !== "undefined" && hasCome(SHUT) && hasCome(OPEN);

/** The one that was opened last: she comes back to it from the map or her deck, and it stands open. */
let opened = "";
/** Whether the oyster `which` is being opened before her. A press opens it at once, and does what it is on; but while it is shut one on a thing that is in it takes nothing: she has not seen it. */
export function useOpens(which: string | null): boolean {
  const [opens, setOpens] = useState(() => which !== null && which !== opened && here());
  useEffect(() => {
    if (which !== null) opened = which;
    if (!opens) return;
    const gives = performance.now() + OPENS.gives, end = new AbortController();
    let passed = false;
    const drop = (e: Event): void => { e.preventDefault(); e.stopImmediatePropagation(); };
    const press = (e: Event): void => {
      if (e.type === "pointerdown" ? performance.now() < gives && (e.target as Element).closest(".m-thing-entry") !== null : passed) { passed = true; drop(e); }
      // The rest of the same press goes with it: a click follows at once, or not at all.
      if (!passed || e.type === "click") end.abort();
      else if (e.type === "pointerup") setTimeout(() => end.abort(), 60);
      setOpens(false);
    };
    const key = (e: KeyboardEvent): void => {
      if (["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key)) return;
      if (performance.now() < gives && /^([0-9 ]|Enter)$/.test(e.key)) drop(e);
      end.abort();
      setOpens(false);
    };
    for (const type of ["pointerdown", "pointerup", "click"]) window.addEventListener(type, press, { capture: true, signal: end.signal });
    window.addEventListener("keydown", key, { capture: true, signal: end.signal });
    const t = setTimeout(() => { end.abort(); setOpens(false); }, OPENS.gives + 50 + 3 * OPENS.apart + OPENS.comes);
    return () => { clearTimeout(t); end.abort(); };
  }, []);
  return opens;
}
/** It is pulled open, and springs. `room`: the picture's, px. */
export const Opens = ({ room }: { readonly room: { readonly w: number; readonly h: number } }): ReactNode => (
  <span className="m-oyster" data-opens=""><span style={{ width: Math.max(room.w, room.h) }}>{[OPEN, OPEN, SHUT, SHUT, SHUT].map((url, i) => <img key={i} src={url} alt="" draggable={false} decoding="sync" />)}</span></span>
);

/** The open one, over the shut one, till its shell has fallen. `room`: the picture's, px. */
export const Falls = ({ room }: { readonly room: { readonly w: number; readonly h: number } }): ReactNode => (
  <span className="m-oyster"><span style={{ width: Math.max(room.w, room.h) }}><img src={OPEN} alt="" draggable={false} /><img src={OPEN} alt="" draggable={false} /></span></span>
);
