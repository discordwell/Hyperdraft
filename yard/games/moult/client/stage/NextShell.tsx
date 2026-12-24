// The plate of Perkin Loy in the open: the health on it is the next shell's. So its picture stands before the number, its bar has
// the blue of a shell. Three of ten who played him tried to kill him there (2026-12-23). The quarter that nothing takes is ruled off,
// on his bar and on that of every other foe that keeps one. Pointed at, the shell says every rule it has: that a hit of his which
// misses strikes again in the last of them was read only by whoever stood in front of it already (2026-12-23).

import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import { HpNumbers } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { rulesOf } from "../pages/meaning.tsx";
import { PICTURES } from "./pictures.ts";
import { emptyShell } from "./reach.ts";

/** A shell he is still to get into: what he is called in it, and each rule he has there. */
export type Ahead = { readonly name: string; readonly own: Parameters<typeof rulesOf>[0] };
const useAhead = (ahead: Ahead) => useTip({ title: ahead.name, line: "The next of Loy's own shells. The health under Loy is this one's.", extra: rulesOf(ahead.own) });

/** That shell where it stands behind him on the stage. */
export function ShellAway(props: { readonly ahead: Ahead; readonly rect: Rect }) {
  return <span {...useAhead(props.ahead)} data-next-shell="away" aria-hidden="true" style={at(props.rect)} />;
}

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
export function NextShell(props: { readonly figure: FigureId; readonly shell: string; readonly ahead: Ahead; readonly hp: number; readonly max: number; readonly keeps: number; readonly phone: boolean }) {
  const own = `[data-plate-of="${props.figure}"]`, high = props.phone ? 24 : 32, tip = useAhead(props.ahead);
  return (
    <>
      <style>{`${own} { --hp-enemy: var(--hp-hero); }`}</style>
      <Kept figure={props.figure} max={props.max} keeps={props.keeps} />
      <span {...tip} data-next-shell="plate" role="img" aria-label={props.ahead.name} style={{ flex: "none", width: high, height: high, margin: `${24 - high}px 2px 0 0`, display: "grid", placeItems: "center" }}>
        <img src={PICTURES[emptyShell(props.shell)]?.url} alt="" draggable={false} style={{ maxWidth: "100%", maxHeight: "100%" }} />
      </span>
      <HpNumbers figure={props.figure} hp={props.hp} max={props.max} u={1} />
    </>
  );
}
