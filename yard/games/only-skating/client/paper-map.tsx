// The sheet of paper the act's map is (the owner's sheet, 2026-12-24, section 11; docs/yard/only-skating/frame.md): the
// act's ground printed on it, folded in eight, hung on the wall over the kerb, and under each stop the black base whoever
// waits there stands on: its rim is bone where she can go now, mint where she is, red round a hard fight. Pictures, never
// controls: grid.tsx has the stops and the roads.
//
// The print is a picture of its own (skin/render/prints.ts), grey and light, for the paper to be laid over in one ground:
// drawn once, with no filter and no mask of its own on the page.

import type { CSSProperties } from "react";
import { memo } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useThing } from "./cost.tsx";
import { COSTS, MAP } from "./skin/palette.ts";

/** What is left round the sheet, on a page 1728 wide: 26 at either side, 14 over it and 10 to the kerb. A phone's has the page to its last few px, and its stops keep all of it. */
const ROUND = { w: 1728, side: 26, top: 14, foot: 10, phone: { side: 5, top: 3, foot: 4 } } as const;
/** Where the sheet lies in a room of `w` by `h`. */
export function sheetOf(w: number, h: number, phone: boolean): Rect {
  const k = phone ? 1 : w / ROUND.w, { side, top, foot } = phone ? ROUND.phone : ROUND;
  return { x: side * k, y: top * k, w: w - 2 * side * k, h: h - (top + foot) * k };
}

/** What of the paper is seen round the bases at its edges, on a page 1728 wide (the lead, 2026-12-24: the boss's stood half on the wall), and what the worn edge takes of the sheet at its sides and its foot, shares of it. */
const HAND = { px: 30, side: 0.005, foot: 0.011 } as const;
/** How far within the room an act is laid out in (the sheet; on a phone all of the page) the bases keep, and the signs by them: at its sides, and at its foot. */
export function handOf(w: number, h: number, phone: boolean): { readonly side: number; readonly foot: number } {
  const { side, foot } = phone ? ROUND.phone : { side: 0, foot: 0 }, sheet = w - 2 * side, px = (sheet * HAND.px) / (ROUND.w - 2 * ROUND.side);
  return { side: side + px + sheet * HAND.side, foot: foot + px + h * HAND.foot };
}

/** The sheet's edge, in hundredths of it: along the top to where the piece is torn out of its corner, and round the rest. */
const TOP: readonly Point[] = [[0.2, 1.2], [12, 0.3], [25, 1], [38, 0.2], [50, 0.9], [63, 0.3], [75, 1.1], [88, 0.2]];
const REST: readonly Point[] = [[99.9, 26], [99.5, 50], [100, 74], [99.6, 99.2], [88, 99.7], [75, 98.9], [62, 99.8], [50, 99], [37, 99.7], [25, 99], [12, 100], [0.3, 99.1], [0.6, 74], [0, 50], [0.5, 25]];
type Point = readonly [number, number];
/** The tear under the four signs at the page's corner (corner.tsx), which are bone and stand on what is dark: from its left end to the sheet's edge, in shares of its length and height. */
const TEAR: readonly Point[] = [[-0.035, 0], [-0.02, 0.4], [-0.026, 0.72], [0.012, 1], [0.13, 0.95], [0.29, 1.05], [0.46, 0.97], [0.61, 1.06], [0.8, 0.98], [1, 1.03]];
type Signs = { /** Where the four signs begin, and how low they hang, in what the sheet lies in; null where they stand beside it, and it is whole. */ readonly signs: number | null; readonly foot: number; readonly phone: boolean };
/** The sheet's edge with that piece gone. */
function edgeOf(sheet: Rect & Signs): string {
  const said = (all: readonly Point[]): string => `polygon(${all.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`;
  if (sheet.signs === null) return said([...TOP, [99.7, 1], ...REST]);
  const from = ((sheet.signs - sheet.x) / sheet.w) * 100, foot = ((sheet.foot + (sheet.phone ? 1 : 3) - sheet.y) / sheet.h) * 100;
  const tear = TEAR.map(([x, y]): Point => [Math.min(99.8, from + x * (100 - from)), y * foot]);
  return said([...TOP.filter(([x]) => x < tear[0]![0]), ...tear, ...REST]);
}
const dent = (a: number): string => `rgba(${MAP.dent},${a})`;
/** Folded across the middle and three times down: each fold a dent with a lit edge. */
const folds = (crease: (a: number) => string): readonly string[] => [
  `linear-gradient(90deg, transparent 24.4%, ${dent(0.34)} 25%, ${crease(0.3)} 25.15%, transparent 26%, transparent 49.3%, ${crease(0.26)} 49.9%, ${dent(0.36)} 50.1%, transparent 51%, transparent 74.4%, ${dent(0.34)} 75%, ${crease(0.3)} 75.15%, transparent 76%)`,
  `linear-gradient(transparent 48.8%, ${dent(0.32)} 50%, ${crease(0.26)} 50.3%, transparent 51.5%)`,
];
/** The act's ground, printed. */
export const printOf = (act: number): string => `map_print${act}`;

/** The act's sheet, `u` a px of the page as drawn. */
export const PaperMap = memo(function PaperMap(props: Rect & Signs & { readonly act: number; readonly u: number }) {
  const { act, u } = props, [light, most, corners, crease] = MAP.sheet[act]!;
  const ground = [...folds((a) => `rgba(${crease},${a})`), `${useThing("paper")} 0 0 / ${512 * u}px`, `${useThing(printOf(act))} 50% 50% / cover no-repeat`, `radial-gradient(75% 80% at 46% 42%, ${light}, ${most} 62%, ${corners})`];
  // A layer of its own (`will-change`): what moves over it never has it painted again.
  return (
    <div data-region="map-paper" data-print={act} aria-hidden="true" style={{ position: "absolute", left: props.x, top: props.y, width: props.w, height: props.h, pointerEvents: "none", willChange: "transform" }}>
      {/* Its shadow on the wall: a box's, a little within its edge. */}
      <div style={{ position: "absolute", inset: `${1.2}% ${0.6}%`, boxShadow: `0 ${8 * u}px ${16 * u}px ${2 * u}px #000, 0 0 ${6 * u}px #000` }} />
      <div style={{ position: "absolute", inset: 0, clipPath: edgeOf(props), background: ground.join(", "), backgroundBlendMode: "normal, normal, multiply, multiply, normal" }} />
    </div>
  );
});

/** How far under a stop's middle its base's is, and how far the feet and the roads are, as shares of a plain stop's size: the feet stand before the middle of the base. */
export const BASE = { feet: 0.34, up: 5 / 80 } as const;
type Rim = "open" | "her" | "hard" | "been" | "plain";
/** A base, in px where a plain stop is 80: how wide and high, and its rim. */
const BASES: Readonly<Record<Rim, { readonly w: number; readonly h: number; readonly rim: number; readonly ink: string }>> = {
  open: { w: 104, h: 37, rim: 4, ink: COSTS.bone },
  her: { w: 104, h: 37, rim: 4, ink: COSTS.hers },
  hard: { w: 98, h: 34, rim: 3.5, ink: COSTS.theirs },
  been: { w: 86, h: 30, rim: 2.5, ink: COSTS.hers },
  plain: { w: 86, h: 30, rim: 2.5, ink: MAP.edge },
};
/** How far under a stop's middle its base ends, its side with it: a stop of `size` px where a plain one is `stop`. */
export const baseEnds = (size: number, stop: number, foot: number = BASE.feet, wide = 1): number => size * foot - stop * BASE.up + baseSize("her", stop, wide).h / 2 + (6 * stop) / 80;
/** How large a base is where a plain stop is `stop` px, `wide` times as broad as others. */
export function baseSize(rim: Rim, stop: number, wide = 1): { readonly w: number; readonly h: number } {
  const { w, h } = BASES[rim], k = (stop / 80) * wide;
  return { w: w * k, h: h * k };
}
/** The base of a stop `size` px large, a plain one of its page `stop`. `hard`: under an open one too, its red within the bone. `wide`: so much broader than others, for the one at the road's end. */
export function Base(props: { readonly rim: Rim; readonly hard?: boolean; readonly size: number; readonly stop: number; readonly wide?: number; /** How far under the middle his feet are, where not as everybody's. */ readonly foot?: number }) {
  const { rim, ink } = BASES[props.rim], k = props.stop / 80, { w: broad, h: high } = baseSize(props.rim, props.stop, props.wide), thick = (props.rim === "plain" || props.rim === "been" ? 5 : 6) * k;
  const line = Math.max(props.rim === "plain" ? 1 : 1.6, rim * k), within = props.hard === true && props.rim !== "hard" ? `, inset 0 0 0 ${Math.max(1.5, 3.5 * k)}px ${COSTS.theirs}` : "";
  return (
    <span
      aria-hidden="true"
      data-base={props.rim}
      style={{
        position: "absolute", zIndex: -1, left: `calc(50% - ${broad / 2}px)`, top: `calc(50% + ${props.size * (props.foot ?? BASE.feet) - props.stop * BASE.up - high / 2}px)`, width: broad, height: high, boxSizing: "border-box", borderRadius: "50%", pointerEvents: "none",
        background: `radial-gradient(60% 60% at 45% 40%, ${MAP.top}, ${MAP.side})`, border: `${line}px solid ${ink}`, boxShadow: `0 ${thick}px 0 ${MAP.edge}, 0 ${2.1 * thick}px ${10 * k}px rgba(${MAP.shade},.72)${within}`,
      }}
    />
  );
}
/** Where a stop has nobody left to meet: its place on the paper, worn. */
export function Worn(props: { readonly size: number; readonly stop: number }) {
  const k = props.stop / 80, w = 78 * k, h = 27 * k;
  return <span aria-hidden="true" data-base="gone" style={{ position: "absolute", zIndex: -1, left: `calc(50% - ${w / 2}px)`, top: `calc(50% + ${props.size * BASE.feet - props.stop * BASE.up - h / 2}px)`, width: w, height: h, boxSizing: "border-box", borderRadius: "50%", pointerEvents: "none", border: `${Math.max(1, 2 * k)}px dashed ${MAP.road}`, opacity: 0.45 }} />;
}

/** What is written on the paper itself. */
export const WRITTEN: CSSProperties = { color: MAP.name, textShadow: "none" };
/** Round a stop she plans to go by: her marker. `wide` and `foot` as its base has them. */
export function Planned(props: { readonly size: number; readonly stop: number; readonly wide?: number; readonly foot?: number }) {
  const k = (props.stop / 80) * (props.wide ?? 1), w = 124 * k, h = 54 * k;
  return (
    <svg aria-hidden="true" data-planned="" viewBox="0 0 124 54" style={{ position: "absolute", zIndex: -2, left: `calc(50% - ${w / 2}px)`, top: `calc(50% + ${props.size * (props.foot ?? BASE.feet) - props.stop * BASE.up - h / 2}px)`, width: w, height: h, overflow: "visible", pointerEvents: "none" }}>
      <path d="M18 14C40 -2 92 -1 113 15C130 32 98 52 58 51C20 50 -6 34 9 19C22 8 60 1 88 6" fill="none" stroke={MAP.mark} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
}
