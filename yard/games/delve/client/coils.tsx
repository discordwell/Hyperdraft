// The Lake Serpent's health as the coils it is (2026-12-22, the foes' round): its bar is cut in six, and the coil a card
// can still take of it stands bright before the ones no card can reach yet. The bar is the shell's; this lies over it.

import type { CSSProperties, ReactNode } from "react";
import { INK } from "./skin.tsx";

/** How many coils its health is (the foe's own rule: each a sixth of its most). */
export const COILS = 6;

/** Where the coil it is in ends, in health: what one card can take it down to. A whole coil's end is the next one's start. */
export const coilEnd = (hp: number, max: number): number => Math.max(0, Math.ceil(hp / (max / COILS)) - 1) * (max / COILS);

/** The cuts over the bar, each bowed as a coil lies over the next, and the shade over the coils behind the one it is in. */
export function coilsOver(hp: number, max: number): string {
  const end = (60 * coilEnd(hp, max)) / max;
  const cut = (x: number): string => `M${x} -1Q${x + 2.4} 5 ${x} 11`;
  const cuts = Array.from({ length: COILS - 1 }, (_, i) => cut((60 / COILS) * (i + 1))).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 10" preserveAspectRatio="none">${end > 0 ? `<path d="M0 0H${end}Q${end + 2.4} 5 ${end} 10H0Z" fill="${INK.coal}" fill-opacity=".42"/>` : ""}<path d="${cuts}" fill="none" stroke="${INK.coal}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`;
}

const CSS = `[data-coils] [data-hp-bar]::after{content:"";position:absolute;inset:0;background:var(--coils) 0 0/100% 100% no-repeat}`;

/** A plate whose bar is cut in coils. */
export function Coiled(props: { readonly hp: number; readonly max: number; readonly children: ReactNode }) {
  return (
    <span data-coils={coilEnd(props.hp, props.max)} style={{ display: "contents", "--coils": `url("data:image/svg+xml,${encodeURIComponent(coilsOver(props.hp, props.max))}")` } as CSSProperties}>
      <style>{CSS}</style>
      {props.children}
    </span>
  );
}
