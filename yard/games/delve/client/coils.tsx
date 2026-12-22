// The Lake Serpent's health as the coils it is (2026-12-22, the foes' round): its bar is cut in six (table.tsx `cutOf`),
// and the coils no one card can reach yet lie in shade behind the one it is in. The bar is the shell's; this lies over it.

import type { CSSProperties, ReactNode } from "react";
import { INK } from "./skin.tsx";

/** Where the coil it is in ends, in health: what one card can take it down to. A whole coil's end is the next one's start. */
export const coilEnd = (hp: number, coil: number): number => Math.max(0, Math.ceil(hp / coil) - 1) * coil;

const CSS = `[data-coils] [data-hp-bar]::after{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--coils);background:${INK.coal};opacity:.42}`;

/** A plate whose bar is cut in coils of `coil` health. */
export function Coiled(props: { readonly hp: number; readonly max: number; readonly coil: number; readonly children: ReactNode }) {
  const end = coilEnd(props.hp, props.coil);
  return (
    <span data-coils={end} style={{ display: "contents", "--coils": `${(100 * end) / props.max}%` } as CSSProperties}>
      <style>{CSS}</style>
      {props.children}
    </span>
  );
}
