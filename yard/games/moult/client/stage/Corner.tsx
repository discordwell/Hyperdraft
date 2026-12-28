// End turn at a desk is the lower corner of the leaf (the lead, 2026-12-23). While she has something left to do it lies low; with
// nothing left it stands open, its fold in gold; under the pointer it lifts a little further. What shows under it is painted, as is
// whatever she can do. While the foes have their turn the leaf lies flat, its words in ink.

import type { ReactNode } from "react";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import type { EndCost } from "../../mechanics/ends.ts";
import { MANNER } from "../book/manner.ts";
import { EndButton, OnEndTurn } from "../ends.tsx";
import { INK } from "../inks.ts";
import { frameOf } from "../pages/frame.ts";

/** How far along the leaf's foot and at the most up its edge the corner is lifted, and how far from the leaf's edge and its foot Undo stands before it, px: past the hand's end (table.tsx `END_COLUMN`). It lay on the last card's words (a player, 2026-12-27). */
export const CORNER = { w: 190, h: 112, undo: { right: 184, bottom: 30 } } as const;
/** It comes as high as the lowest tab hangs, and hides none of its word. */
export const cornerHigh = (box: DesignBox): number => ((tab) => Math.min(CORNER.h, box.size.h - tab.top - tab.h + 2))(frameOf(box).tabs.settings);

const n = (x: number): string => x.toFixed(1), W = CORNER.w;

export function Corner(props: { /** What stands on it. */ readonly says: string; readonly end: ActionKey | null; /** What it costs her. */ readonly cost: EndCost | null; readonly onPeek: (on: boolean) => void; /** Nothing is left that she could do. */ readonly spent: boolean; /** The foes have their turn. */ readonly flat: boolean; readonly right: number; readonly h: number }): ReactNode {
  const H = props.h, FOLD = Math.hypot(W, H);
  /** The triangle under the fold, moved in by `by` from the leaf's edges and by `off` from the fold. */
  const under = (by: number, off: number): string => ((k) => `M ${n(W * (k - 1 + by / H))} ${n(H - by)} L ${n(W - by)} ${n(H * (k - 1 + by / W))} L ${n(W - by)} ${n(H - by)} Z`)(1 + (off * FOLD) / (W * H));
  /** What is turned back, seen along the fold: from one end of it over its tip to the other. */
  const flap = `M 0 0 Q ${n(FOLD * 0.26)} ${n(-H * 0.455)} ${n(FOLD * 0.5)} ${n(-H * 0.643)} Q ${n(FOLD * 0.81)} ${n(-H * 0.25)} ${n(FOLD)} 0 Z`;
  const { flake, iron } = INK, { lit, gold } = MANNER.book.fillet;
  return (
    <EndButton cost={props.cost} onPeek={props.onPeek} actionKey={props.end} className="m-corner" attrs={{ ...(props.spent ? { "data-spent": "" } : {}), ...(props.flat || props.end === null ? { "data-flat": "" } : {}), ...(props.cost?.dies === "yes" ? { "data-dies": "" } : {}) }} style={{ position: "absolute", right: props.right, bottom: 0, width: W, height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs><linearGradient id="c-curl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-72"><stop offset="0" stopColor="#b9a67c" /><stop offset=".4" stopColor="#e6d8b4" /><stop offset="1" stopColor={flake} /></linearGradient></defs>
        <path className="c-press" d={`M -4 ${H} L ${W * 0.46} ${H * 0.44} L ${W} -4 L ${W} ${H} Z`} fill="transparent" />
        <g className="c-next"><path className="c-ground" d={under(0, 0)} fill={MANNER.book.initial.skill} stroke={iron} strokeWidth={1.8} strokeLinejoin="round" /><path className="c-line" d={under(5, 7)} fill="none" strokeLinejoin="round" /></g>
        <g transform={`translate(0 ${H}) rotate(${n((Math.atan2(-H, W) * 180) / Math.PI)})`}>
          <g className="c-curl">
            <path d={flap} transform="translate(-7 -5)" fill={iron} opacity={0.16} />
            <path className="c-press" d={flap} fill="url(#c-curl)" stroke={iron} strokeWidth={1.6} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
          <g className="c-gilt" strokeLinecap="round"><path d={`M 0 0 H ${n(FOLD)}`} stroke={iron} strokeWidth={7.6} /><path d={`M 0 0 H ${n(FOLD)}`} stroke={gold} strokeWidth={5} /><path d={`M 0 0 H ${n(FOLD)}`} stroke={lit} strokeWidth={1.6} /></g>
        </g>
        <g className="c-ring" fill="none" strokeLinejoin="round"><path d={under(1, -1)} stroke={flake} strokeWidth={8} /><path d={under(1, -1)} stroke="var(--focus)" strokeWidth={4} /></g>
      </svg>
      <span style={{ right: Math.round(H / 10), bottom: Math.round(H * 0.09) }}><OnEndTurn cost={props.cost} size={Math.round(H * 0.215)} />{props.says}</span>
    </EndButton>
  );
}

const C = 'button[data-control="end-turn"].m-corner.m-corner', FLAT = `${C}[data-flat]`;
export const CORNER_CSS = `
${C}, ${C}:not(:disabled) { padding: 0; min-width: 0; min-height: 0; background: none; border: none; border-image: none; outline: none; opacity: 1; pointer-events: none; text-transform: none; }
${C} > svg { position: absolute; inset: 0; overflow: visible; } ${C} .c-press { pointer-events: all; }
${C} > span { position: absolute; font-size: 24px; line-height: 1; white-space: nowrap; color: ${INK.flake}; display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
/* What it costs her reaches over the gold line inside the fold where the leaf is small: the line gives way round it. */
${C} [data-region="end-costs"] { --under: ${MANNER.book.initial.skill}; text-shadow: ${[[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, y]) => `${x}px ${y}px 0 var(--under)`).join(", ")}; }
${C}[data-dies] [data-region="end-costs"] { --under: ${MANNER.book.initial.attack}; }
${C}[data-dies] .c-ground { fill: ${MANNER.book.initial.attack}; }
${C} .c-line { stroke: ${INK.flake}; stroke-width: 1.2; } ${C}[data-spent] .c-line { stroke: ${MANNER.book.fillet.lit}; stroke-width: 2.2; }
${C} .c-curl { transform: scaleY(.42); } ${C}:hover .c-curl { transform: scaleY(.6); } ${C}[data-spent] .c-curl { transform: scaleY(.9); } ${C}[data-spent]:hover .c-curl { transform: scaleY(1); }
${C} .c-gilt { opacity: 0; } ${C}[data-spent] .c-gilt { opacity: 1; }
${FLAT} .c-curl.c-curl { transform: scaleY(0); opacity: .3; } ${FLAT} :is(.c-next, .c-gilt) { opacity: 0; } ${FLAT} > span { color: ${INK.iron}; }
${C} :is(.c-curl, .c-next, .c-gilt), ${C} > span { transition: transform calc(.18s * var(--pace, 1)) ease-out, opacity calc(.18s * var(--pace, 1)) linear, color calc(.18s * var(--pace, 1)) linear; }
/* The lesson's ring and the keyboard's go round what is lifted, not round the box it is in. */
${C} .c-ring { opacity: 0; } ${C}:focus-visible .c-ring, body:has([data-region="lesson"][data-waits="end"]) ${C}:not(:disabled) .c-ring { opacity: 1; }
`;
