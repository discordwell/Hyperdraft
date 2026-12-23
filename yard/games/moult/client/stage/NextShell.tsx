// The plate of Perkin Loy in the open: the health on it is the next shell's. So its picture stands before the number, its bar has
// the blue of a shell. Three of ten who played him tried to kill him there (2026-12-23). The quarter that nothing takes is ruled off,
// on his bar and on that of every other foe that keeps one.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { HpNumbers } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { PICTURES } from "./pictures.ts";

/** The part of a foe's bar that no hit takes now, ruled off. */
export function Kept(props: { readonly figure: FigureId; readonly max: number; readonly keeps: number }) {
  const own = `[data-plate-of="${props.figure}"]`;
  return (
    <style>{`${own} [data-hp-bar] { overflow: visible !important; }
${own} [data-hp-bar]::before, ${own} [data-hp-bar]::after { content: ""; position: absolute; left: 0; width: ${(100 * props.keeps) / props.max}%; z-index: 1; }
${own} [data-hp-bar]::before { top: 0; bottom: 0; background: repeating-linear-gradient(-55deg, var(--plate-frame) 0 3px, transparent 3px 6px); }
${own} [data-hp-bar]::after { top: -5px; bottom: -5px; border-right: 3px solid var(--plate-frame); }`}</style>
  );
}

/** Its foot is the line's: what is written stands close under it. At 46 px it lay over the first word there (2026-12-23). */
export function NextShell(props: { readonly figure: FigureId; readonly shell: string; readonly hp: number; readonly max: number; readonly keeps: number; readonly phone: boolean }) {
  const own = `[data-plate-of="${props.figure}"]`, high = props.phone ? 24 : 32;
  return (
    <>
      <style>{`${own} { --hp-enemy: var(--hp-hero); }`}</style>
      <Kept figure={props.figure} max={props.max} keeps={props.keeps} />
      <span style={{ flex: "none", width: high, height: high, margin: `${24 - high}px 2px 0 0`, display: "grid", placeItems: "center" }}>
        <img src={PICTURES[`foe/${props.shell.replace(/^loy_/, "").replaceAll("_", "-")}/empty`]?.url} alt="" draggable={false} style={{ maxWidth: "100%", maxHeight: "100%" }} />
      </span>
      <HpNumbers figure={props.figure} hp={props.hp} max={props.max} u={1} />
    </>
  );
}
