// ONLY SKATING, sprayed on the title by the hand that sprayed the board over the Stash: two lines a little askew, paint
// with pores in it and a mist round it, and three runs where the can stood too long. It is a drawing of a few kilobytes,
// so the build prints it with the first page (packages/shell/node/early.ts) and it stands before the script has come.

import type { CSSProperties } from "react";

type Point = readonly [x: number, y: number];
/** A letter in a box as high as 1: how wide it is, and the strokes of the can, each a curve through its points. */
type Letter = { readonly wide: number; readonly strokes: readonly (readonly Point[])[] };

const ROUND: readonly Point[] = Array.from({ length: 15 }, (_, i) => [0.37 + 0.36 * Math.cos(-1.1 - i * 0.47), 0.5 + 0.5 * Math.sin(-1.1 - i * 0.47)]);
const LETTERS = {
  O: { wide: 0.74, strokes: [ROUND] },
  N: { wide: 0.78, strokes: [[[0, 1], [0.02, 0]], [[0.02, 0], [0.74, 1]], [[0.74, 1], [0.77, -0.03]]] },
  L: { wide: 0.6, strokes: [[[0.01, -0.02], [0, 0.98]], [[0, 0.98], [0.62, 0.95]]] },
  Y: { wide: 0.76, strokes: [[[0, 0], [0.36, 0.5]], [[0.78, -0.04], [0.36, 0.5], [0.3, 1.02]]] },
  S: { wide: 0.7, strokes: [[[0.68, 0.13], [0.42, 0], [0.1, 0.13], [0.11, 0.37], [0.42, 0.5], [0.69, 0.66], [0.63, 0.92], [0.32, 1.01], [0, 0.88]]] },
  K: { wide: 0.7, strokes: [[[0, -0.02], [0.02, 1]], [[0.68, -0.02], [0.05, 0.55]], [[0.2, 0.43], [0.74, 1.02]]] },
  A: { wide: 0.74, strokes: [[[0, 1.01], [0.36, -0.02]], [[0.36, -0.02], [0.75, 1.01]], [[0.12, 0.68], [0.62, 0.66]]] },
  T: { wide: 0.7, strokes: [[[-0.05, 0.03], [0.74, -0.01]], [[0.34, 0.02], [0.35, 1.01]]] },
  I: { wide: 0.05, strokes: [[[0, -0.01], [0.02, 1.01]]] },
  G: { wide: 0.74, strokes: [[[0.69, 0.14], [0.4, 0], [0.1, 0.2], [0.02, 0.55], [0.18, 0.92], [0.46, 1.01], [0.71, 0.85], [0.72, 0.57]], [[0.73, 0.57], [0.42, 0.58]]] },
} as const satisfies Record<string, Letter>;

/** Her hand is never twice the same, and the same on every page: -1 to 1, mostly near 0. */
let seed = 7;
const loose = (): number => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += (seed = (seed * 16807) % 2147483647) / 2147483647;
  return n / 1.5 - 1;
};

const r = (n: number): number => Math.round(n * 10) / 10;

/** A curve through the points. */
function through(p: readonly Point[]): string {
  const at = (i: number): Point => p[Math.min(p.length - 1, Math.max(0, i))]!;
  return p.slice(1).reduce((d, to, i) => {
    const [before, from, after] = [at(i - 1), at(i), at(i + 2)];
    return `${d}C${r(from[0] + (to[0] - before[0]) / 6)} ${r(from[1] + (to[1] - before[1]) / 6)} ${r(to[0] - (after[0] - from[0]) / 6)} ${r(to[1] - (after[1] - from[1]) / 6)} ${r(to[0])} ${r(to[1])}`;
  }, `M${r(p[0]![0])} ${r(p[0]![1])}`);
}

/** A word from its first letter's top left corner, `high` high and `gap` of that between two letters. */
function word(text: string, x: number, y: number, high: number, gap: number): string {
  let d = "";
  for (const c of text) {
    const { wide, strokes } = LETTERS[c as keyof typeof LETTERS];
    const top = y + loose() * high * 0.03;
    for (const s of strokes) d += through(s.map(([a, b]) => [x + a * high * 0.72, top + b * high]));
    x += (wide * 0.72 + gap) * high;
  }
  return d;
}

/** The box the name is sprayed in. */
export const SPRAYED = { w: 960, h: 520 } as const;
const ONLY = word("ONLY", 44, 58, 164, 0.2);
const SKATING = word("SKATING", 40, 278, 184, 0.165);

const WHITE = "0 0 0 0 1 0 0 0 0 1 0 0 0 0 1";
/** Paint out of a can: a soft edge, pores in it, and a mist of drops round it. */
function Can(props: { readonly id: string; readonly mist: number }) {
  return (
    <filter id={props.id} x="-8%" y="-12%" width="116%" height="124%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="soft" />
      <feTurbulence type="fractalNoise" baseFrequency=".5 .9" numOctaves="2" seed="4" />
      <feColorMatrix values={`${WHITE} 0 0 0 -9 7.4`} result="pores" />
      <feComposite in="soft" in2="pores" operator="in" result="paint" />
      <feGaussianBlur in="SourceGraphic" stdDeviation={props.mist} result="wide" />
      <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="1" seed="11" />
      <feColorMatrix values={`${WHITE} 0 0 0 26 -17.6`} result="drops" />
      <feComposite in="wide" in2="drops" operator="in" result="mist" />
      <feMerge>
        <feMergeNode in="mist" />
        <feMergeNode in="mist" />
        <feMergeNode in="paint" />
      </feMerge>
    </filter>
  );
}

/** Her game's name, in a box of `SPRAYED`'s size times `scale`. */
export function SprayedName(props: { readonly scale: number; readonly style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" data-sprayed="" viewBox={`0 0 ${SPRAYED.w} ${SPRAYED.h}`} width={SPRAYED.w * props.scale} height={SPRAYED.h * props.scale} fill="none" stroke="var(--game-spray)" strokeLinecap="round" strokeLinejoin="round" style={{ overflow: "visible", pointerEvents: "none", transform: "rotate(-3deg)", transformOrigin: "0 100%", ...props.style }}>
      <Can id="skate-can" mist={15} />
      <g filter="url(#skate-can)">
        <path strokeWidth={25} d={ONLY} />
        <path strokeWidth={29} d={SKATING} />
        <path strokeWidth={6} d="M442 226v44M148 452v26M474 462v36" />
      </g>
    </svg>
  );
}
