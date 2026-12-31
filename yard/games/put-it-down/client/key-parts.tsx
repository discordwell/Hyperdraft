// What a key is made of wherever one is drawn: in the game (key.tsx) and on the wiki's page of its own (wiki-page.tsx), which has nothing else of it.

import type { ReactNode } from "react";
import { CARDS } from "../fight/cards.ts";
import { HUE, INK } from "./skin.tsx";

/** What a key says of its price: which it is, and how many black keys it costs. */
type Asked = { readonly id?: string | undefined; readonly cost: number | null };

/** How many black keys a card asks of the one at that end. Free: one flat key without a number says whose it is. */
export function asks(face: Asked, e: 0 | 1): { readonly n: number; readonly flat: boolean } {
  const by = CARDS[face.id ?? ""]?.by ?? "his", its = by === "both" || (by === "his") === (e === 0);
  return { n: !its ? 0 : by === "both" ? face.cost! / 2 : face.cost!, flat: its && face.cost === 0 };
}
export const Black = ({ e, w, h, flat, children }: { readonly e: 0 | 1; readonly w: number; readonly h: number; readonly flat: boolean; readonly children: ReactNode }) => (
  <span className="display" style={{ width: w, height: flat ? Math.round(h * 0.74) : h, boxSizing: "border-box", borderRadius: "0 0 5px 5px", background: INK.lacquer, borderBottom: `${Math.round(h * (flat ? 0.2 : 0.3))}px solid ${HUE[e]}`, boxShadow: "2px 3px 5px rgb(0 0 0 / 0.5), inset 2px 0 0 #4a4852", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 3, color: INK.ivory, fontSize: Math.round(w * 0.8), lineHeight: 1 }}>{children}</span>
);

/** What says how rare a key is: the felt behind it. */
export const RARE: Readonly<Record<string, string>> = { common: INK.bone, starter: INK.bone, uncommon: INK.tile, rare: INK.rust, special: INK.plum };

/** A key that has been tuned: the tuner's fork. */
export const Fork = () => (
  <svg role="img" aria-label="tuned" viewBox="0 0 12 20" style={{ width: "0.6em", height: "1em", marginLeft: "0.25em", verticalAlign: "-2px" }}><path d="M2 1v8q0 3 4 3t4-3V1M6 12v7" fill="none" stroke={INK.rust} strokeWidth="2.4" strokeLinecap="round" /></svg>
);
