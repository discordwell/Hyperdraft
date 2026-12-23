// The sailor's rope. Beside each end an iron pipe goes up through the house, and he lashes the end to it as it hangs: it moves neither up nor
// down then, for a whole turn. Pale where he ties the next one.

import { INK } from "../client/skin.tsx";
import { ENDS, type End, type Fight } from "./beam.ts";
import { type Lay, THICK, yOf } from "./moves.ts";

/** How far outside an end the pipe stands. */
const PIPE = 34;
/** The rope goes round the pipe and the end so often, from so far outside it. */
const ROUND = [8, 21, 34, 47] as const, FROM = -PIPE - 9;

export function Pipes({ l }: { readonly l: Lay }) {
  return <>{ENDS.map((e) => <div key={e} aria-hidden="true" data-pipe={e} style={{ position: "absolute", left: l.x[e] + (e === 0 ? -1 : 1) * PIPE - 6, top: -400, width: 12, height: l.floor + 400, background: `linear-gradient(90deg, ${INK.stone}, ${INK.slate} 45%, ${INK.stone})`, pointerEvents: "none" }}><div style={{ position: "absolute", left: -8, bottom: 0, width: 28, height: 9, borderRadius: 2, background: INK.stone }} /></div>)}</>;
}

/** `next`: he ties it there when this turn is over. */
export function Rope({ l, e, h, next = false }: { readonly l: Lay; readonly e: End; readonly h: number; readonly next?: boolean }) {
  // As it was painted round his shoulder: cream, laid in strands, with a brown edge.
  const ink = next ? INK.ivory : INK.ropes, edge = INK.strand;
  const lines = (width: number, stroke: string, dash?: string) => ROUND.map((y, i) => <path key={`${stroke}${i}`} d={`M${FROM} ${y + 5}L${next ? 88 : 60} ${y}`} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} />);
  return (
    <svg aria-hidden="true" {...(next ? { "data-ties": e } : { "data-tied": e })} width="1" height="1" style={{ position: "absolute", left: l.x[e], top: yOf(l, h) - THICK, overflow: "visible", pointerEvents: "none", zIndex: next ? 2 : 1, opacity: next ? 0.85 : 1 }}>
      <g transform={e === 0 ? undefined : "scale(-1 1)"} fill="none">
        {next ? lines(5, ink, "10 8") : <>{lines(12, edge)}{lines(9.5, ink)}{ROUND.map((y, i) => <path key={i} d={Array.from({ length: 11 }, (_, k) => ((x) => `M${x} ${y + 5 - ((x - FROM) / (60 - FROM)) * 5 + 4}q2 -5 6 -8`)(FROM + 2 + k * 9)).join("")} stroke={edge} strokeWidth={1.6} strokeLinecap="round" />)}</>}
        {/* The knot, and the two ends that are left over. */}
        {!next && <><path d={`M${FROM + 6} 40q-16 14 -8 40M${FROM + 10} 42q8 20 -2 48`} stroke={edge} strokeWidth={10} strokeLinecap="round" /><path d={`M${FROM + 6} 40q-16 14 -8 40M${FROM + 10} 42q8 20 -2 48`} stroke={ink} strokeWidth={7} strokeLinecap="round" /><circle cx={FROM + 8} cy={34} r={13} fill={ink} stroke={edge} strokeWidth={2} /><path d={`M${FROM} 30q8 10 17 2`} stroke={edge} strokeWidth={2.5} /></>}
      </g>
    </svg>
  );
}

/** One who ties is here, or a knot of his still holds. */
export const hasRope = (f: Fight): boolean => f.tied !== null || f.who.some((w) => w.id === "sailor");
