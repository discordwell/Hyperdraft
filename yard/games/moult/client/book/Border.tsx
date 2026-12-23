// The painted border of a miniature: a blue bar with small gold crosses on it, between two fillets of gold, each with its
// line of ink. It is drawn whole at the size it is shown at, so that its crosses stand evenly and its corners close.

import { useLayoutEffect, useRef, useState } from "react";
import { INK } from "../inks.ts";
import { MANNER } from "./manner.ts";
import { BORDER } from "./sheet.ts";

/** From the outside in: how thick, and in what. The last line lies over the picture's edge. */
const LINES = [["ink", 1.6], ["gold", 3.2], ["ink", 1.2], ["blue", 13.2], ["ink", 1.2], ["gold", 3.6], ["ink", 2]] as const;
const MID = 12.6, APART = 33;
/** The painted leaf in each corner, on a square of gold a little wider than the bar: an ivy leaf, its tip to the corner. */
const LEAF = "M0 12.6C-1 9 -2.4 7.6 -5 8.6C-8.4 9.6 -11.6 7 -11.4 3.6C-9 3.4 -8.2 1.8 -9 -0.6C-9.8 -3.4 -7.6 -6 -4.8 -5.4C-4.2 -8.2 -2.4 -10.6 0 -12.4C2.4 -10.6 4.2 -8.2 4.8 -5.4C7.6 -6 9.8 -3.4 9 -0.6C8.2 1.8 9 3.4 11.4 3.6C11.6 7 8.4 9.6 5 8.6C2.4 7.6 1 9 0 12.6Z";
const VEINS = "M0 12V-7M0 7.4C-2.6 6 -5 5.4 -7.8 5.6M0 7.4C2.6 6 5 5.4 7.8 5.6M0 2.6C-1.8 .6 -3.4 -.6 -5.4 -1.4M0 2.6C1.8 .6 3.4 -.6 5.4 -1.4";
const SQUARE = 34, OUT = 3;
/** How far a ruled line runs on past its corner. */
const RUN = 9;

/** `k`: how large it is painted; 1 round the miniature of a whole page. */
export function Border({ k = 1, drawn = false }: { readonly k?: number; /** Not painted yet: its lines are ruled, no more. */ readonly drawn?: boolean }) {
  const ref = useRef<SVGSVGElement>(null), [size, setSize] = useState<readonly [w: number, h: number]>([0, 0]);
  useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    if (el == null) return;
    const read = (): void => setSize((was) => (was[0] === el.offsetWidth && was[1] === el.offsetHeight ? was : [el.offsetWidth, el.offsetHeight]));
    read();
    const seen = new ResizeObserver(read);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const book = MANNER.book;
  if (book === null) return null;
  const [w, h] = [size[0] / k, size[1] / k], paint = { ink: INK.iron, gold: book.fillet.gold, blue: book.initial.skill };
  let from = 0;
  const along = (long: number): readonly number[] => { const n = Math.max(1, Math.round((long - 2 * MID) / APART)); return Array.from({ length: n + 1 }, (_, i) => MID + ((long - 2 * MID) * i) / n); };
  const crosses = [...along(w).flatMap((x) => [[x, MID], [x, h - MID]]), ...along(h).slice(1, -1).flatMap((y) => [[MID, y], [w - MID, y]])];
  const leaf = (x: number, y: number): string => `M${x - 2.1} ${y}a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0`;
  if (drawn) return (
    <svg ref={ref} className="b-border" aria-hidden="true" viewBox={w === 0 ? undefined : `0 0 ${w} ${h}`}>
      {w > 0 && [0.6, 20.4, 24].map((at) => <path key={at} d={`M${at - RUN} ${at}H${w - at + RUN}M${at - RUN} ${h - at}H${w - at + RUN}M${at} ${at - RUN}V${h - at + RUN}M${w - at} ${at - RUN}V${h - at + RUN}`} fill="none" stroke={INK.line} strokeWidth={1} opacity={0.75} />)}
    </svg>
  );
  const corners = [[-45, 0, 0], [45, w, 0], [-135, 0, h], [135, w, h]] as const;
  return (
    <svg ref={ref} className="b-border" aria-hidden="true" viewBox={w === 0 ? undefined : `0 0 ${w} ${h}`}>
      {w > 2 * BORDER && h > 2 * BORDER && LINES.map(([of, px], i) => { const at = from + px / 2; from += px; return <rect key={i} x={at} y={at} width={w - 2 * at} height={h - 2 * at} fill="none" stroke={paint[of]} strokeWidth={px + (of === "ink" ? 0 : 0.6)} />; })}
      {w > 0 && <path fill={paint.gold} d={crosses.map(([x, y]) => [[0, -3], [3, 0], [0, 3], [-3, 0]].map(([dx, dy]) => leaf(x! + dx!, y! + dy!)).join("")).join("")} />}
      {w > 0 && k > 0.8 && corners.map(([turn, x, y]) => (
        <g key={turn} transform={`translate(${x + (x === 0 ? 1 : -1) * (SQUARE / 2 - OUT)} ${y + (y === 0 ? 1 : -1) * (SQUARE / 2 - OUT)})`}>
          <rect x={-SQUARE / 2} y={-SQUARE / 2} width={SQUARE} height={SQUARE} fill={paint.gold} stroke={paint.ink} strokeWidth={1.8} />
          <g transform={`rotate(${turn}) scale(1.12)`} strokeLinejoin="round" strokeLinecap="round"><path d={LEAF} fill={INK.verdigris} stroke={paint.ink} strokeWidth={1.5} /><path d={VEINS} fill="none" stroke={book.fillet.lit} strokeWidth={1} /></g>
        </g>
      ))}
    </svg>
  );
}
