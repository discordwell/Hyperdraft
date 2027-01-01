// ONLY SKATING, sprayed on the title by the hand that sprayed the board over the Stash: two lines a little askew, paint
// with pores in it and a mist round it, and three runs where the can stood too long. It is a drawing of a few kilobytes,
// so the build prints it with the first page (packages/shell/node/early.ts) and it stands before the script has come.

import type { CSSProperties } from "react";
import { PALETTE } from "./skin/inks.ts";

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
  D: { wide: 0.74, strokes: [[[0.01, 0], [0, 1]], [[-0.04, 0.01], [0.4, 0.04], [0.72, 0.32], [0.7, 0.7], [0.4, 0.98], [-0.03, 1]]] },
  R: { wide: 0.7, strokes: [[[0, 0], [0.02, 1.01]], [[-0.03, 0.01], [0.42, 0], [0.64, 0.2], [0.5, 0.46], [0.04, 0.52]], [[0.3, 0.52], [0.72, 1.02]]] },
  B: { wide: 0.7, strokes: [[[0, 0], [0.02, 1.01]], [[-0.03, 0.01], [0.38, 0], [0.58, 0.19], [0.44, 0.43], [0.05, 0.47]], [[0.05, 0.47], [0.5, 0.5], [0.7, 0.74], [0.48, 0.98], [-0.02, 1.01]]] },
  E: { wide: 0.64, strokes: [[[0.02, 0], [0, 1]], [[-0.03, 0.01], [0.62, -0.02]], [[0.02, 0.49], [0.5, 0.47]], [[-0.01, 0.99], [0.65, 0.97]]] },
  P: { wide: 0.68, strokes: [[[0, 0], [0.02, 1.02]], [[-0.03, 0.01], [0.42, 0], [0.66, 0.24], [0.46, 0.53], [0.04, 0.55]]] },
  // Small ones, as high as .6 over the line they stand on.
  a: { wide: 0.48, strokes: [[[0.44, 0.52], [0.24, 0.4], [0.04, 0.58], [0.05, 0.86], [0.22, 1.01], [0.43, 0.84]], [[0.45, 0.4], [0.47, 1.01]]] },
  c: { wide: 0.43, strokes: [[[0.42, 0.5], [0.24, 0.4], [0.03, 0.58], [0.04, 0.87], [0.24, 1.01], [0.44, 0.9]]] },
  e: { wide: 0.48, strokes: [[[0.04, 0.72], [0.46, 0.67], [0.42, 0.46], [0.22, 0.4], [0.03, 0.6], [0.06, 0.9], [0.26, 1.01], [0.48, 0.89]]] },
  f: { wide: 0.32, strokes: [[[0.38, 0.05], [0.21, -0.01], [0.12, 0.16], [0.12, 1.01]], [[-0.02, 0.43], [0.31, 0.41]]] },
  h: { wide: 0.44, strokes: [[[0, -0.02], [0.01, 1.01]], [[0.01, 0.62], [0.21, 0.41], [0.41, 0.53], [0.43, 1.01]]] },
  l: { wide: 0.06, strokes: [[[0.01, -0.02], [0.03, 1.01]]] },
  n: { wide: 0.44, strokes: [[[0, 0.42], [0.01, 1.01]], [[0.01, 0.62], [0.21, 0.41], [0.41, 0.53], [0.43, 1.01]]] },
  o: { wide: 0.48, strokes: [Array.from({ length: 15 }, (_, i): Point => [0.24 + 0.23 * Math.cos(-1.1 - i * 0.47), 0.7 + 0.3 * Math.sin(-1.1 - i * 0.47)])] },
  p: { wide: 0.46, strokes: [[[0, 0.42], [0.01, 1.36]], [[0.01, 0.56], [0.22, 0.4], [0.45, 0.6], [0.42, 0.88], [0.2, 1.01], [0.01, 0.86]]] },
  q: { wide: 0.48, strokes: [[[0.44, 0.52], [0.24, 0.4], [0.04, 0.58], [0.05, 0.86], [0.22, 1.01], [0.43, 0.84]], [[0.45, 0.4], [0.47, 1.36]]] },
  r: { wide: 0.3, strokes: [[[0, 0.42], [0.01, 1.01]], [[0.01, 0.64], [0.14, 0.45], [0.33, 0.43]]] },
  s: { wide: 0.4, strokes: [[[0.38, 0.48], [0.2, 0.4], [0.04, 0.5], [0.1, 0.66], [0.32, 0.74], [0.39, 0.88], [0.2, 1.01], [-0.01, 0.92]]] },
  t: { wide: 0.32, strokes: [[[0.12, 0.12], [0.13, 0.86], [0.21, 1], [0.35, 0.95]], [[-0.02, 0.43], [0.32, 0.41]]] },
  u: { wide: 0.45, strokes: [[[0, 0.42], [0.02, 0.87], [0.2, 1.01], [0.42, 0.82]], [[0.43, 0.42], [0.45, 1.01]]] },
  y: { wide: 0.46, strokes: [[[0, 0.42], [0.23, 0.98]], [[0.46, 0.41], [0.22, 1.12], [0, 1.36]]] },
  b: { wide: 0.46, strokes: [[[0, -0.02], [0.01, 1.01]], [[0.01, 0.6], [0.22, 0.41], [0.45, 0.6], [0.42, 0.88], [0.2, 1.01], [0.01, 0.88]]] },
  d: { wide: 0.48, strokes: [[[0.44, 0.54], [0.24, 0.4], [0.04, 0.58], [0.05, 0.86], [0.22, 1.01], [0.43, 0.86]], [[0.45, -0.02], [0.47, 1.01]]] },
  g: { wide: 0.48, strokes: [[[0.44, 0.52], [0.24, 0.4], [0.04, 0.58], [0.05, 0.86], [0.22, 1], [0.43, 0.84]], [[0.45, 0.4], [0.46, 1.14], [0.26, 1.36], [0.02, 1.27]]] },
  i: { wide: 0.07, strokes: [[[0.02, 0.42], [0.03, 1.01]], [[0.02, 0.16], [0.05, 0.19]]] },
  k: { wide: 0.43, strokes: [[[0, -0.02], [0.01, 1.01]], [[0.4, 0.42], [0.03, 0.74]], [[0.13, 0.66], [0.43, 1.01]]] },
  m: { wide: 0.74, strokes: [[[0, 0.42], [0.01, 1.01]], [[0.01, 0.62], [0.19, 0.41], [0.35, 0.53], [0.36, 1.01]], [[0.36, 0.62], [0.54, 0.41], [0.71, 0.53], [0.73, 1.01]]] },
  v: { wide: 0.44, strokes: [[[0, 0.42], [0.22, 1.01]], [[0.44, 0.41], [0.22, 1.01]]] },
  w: { wide: 0.68, strokes: [[[0, 0.42], [0.17, 1.01]], [[0.17, 1.01], [0.34, 0.5]], [[0.34, 0.5], [0.51, 1.01]], [[0.51, 1.01], [0.68, 0.41]]] },
  "'": { wide: 0.08, strokes: [[[0.07, -0.02], [0.03, 0.21]]] },
  "?": { wide: 0.44, strokes: [[[0, 0.18], [0.2, -0.02], [0.43, 0.15], [0.24, 0.46], [0.21, 0.68]], [[0.19, 0.98], [0.22, 1]]] },
  "!": { wide: 0.08, strokes: [[[0.05, -0.02], [0.04, 0.68]], [[0.02, 0.98], [0.05, 1]]] },
  ",": { wide: 0.1, strokes: [[[0.08, 0.95], [0.08, 1.04], [0, 1.2]]] },
  ".": { wide: 0.06, strokes: [[[0.02, 0.98], [0.05, 1]]] },
  H: { wide: 0.74, strokes: [[[0, -0.02], [0.02, 1.02]], [[0.72, -0.03], [0.74, 1.01]], [[0, 0.5], [0.74, 0.46]]] },
  W: { wide: 1, strokes: [[[0, -0.02], [0.24, 1.01]], [[0.24, 1.01], [0.5, 0.2]], [[0.5, 0.2], [0.75, 1.02]], [[0.75, 1.02], [1, -0.03]]] },
  F: { wide: 0.62, strokes: [[[0.02, 0], [0, 1.02]], [[-0.03, 0.01], [0.62, -0.02]], [[0.01, 0.48], [0.48, 0.46]]] },
  M: { wide: 0.9, strokes: [[[0, 1.01], [0.06, 0]], [[0.06, 0], [0.45, 0.66]], [[0.45, 0.66], [0.84, -0.02]], [[0.84, -0.02], [0.9, 1.02]]] },
  U: { wide: 0.72, strokes: [[[0, -0.01], [0.02, 0.7], [0.34, 1.01], [0.68, 0.72], [0.72, -0.03]]] },
  C: { wide: 0.7, strokes: [[[0.68, 0.14], [0.4, 0], [0.1, 0.2], [0.02, 0.55], [0.18, 0.9], [0.46, 1.01], [0.71, 0.84]]] },
  "-": { wide: 0.4, strokes: [[[0, 0.53], [0.4, 0.5]]] },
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

/** The pulls of the can that make a word, from its first letter's top left corner, `high` high and `gap` of that between two letters: each its curve, and how long it is. */
function pullsOf(text: string, x: number, y: number, high: number, gap: number): readonly { readonly d: string; readonly long: number }[] {
  const pulls: { d: string; long: number }[] = [];
  for (const c of text) {
    if (c === " ") {
      x += high * 0.42;
      continue;
    }
    const { wide, strokes } = LETTERS[c as keyof typeof LETTERS];
    const top = y + loose() * high * 0.03;
    for (const s of strokes) {
      const at = s.map(([a, b]): Point => [x + a * high * 0.72, top + b * high]);
      pulls.push({ d: through(at), long: at.slice(1).reduce((sum, p, n) => sum + Math.hypot(p[0] - at[n]![0], p[1] - at[n]![1]), 0) });
    }
    x += (wide * 0.72 + gap) * high;
  }
  return pulls;
}
/** A word in one curve. */
export const word = (...as: Parameters<typeof pullsOf>): string => pullsOf(...as).map((p) => p.d).join("");
/** How far a word goes, and where in it a can that stood too long would run: at the foot of every letter with a stem. */
export function measured(text: string, x: number, high: number, gap: number): { readonly wide: number; readonly stems: readonly number[] } {
  const from = x, stems: number[] = [];
  for (const c of text) {
    if (c === " ") {
      x += high * 0.42;
      continue;
    }
    if ("bhiklmnrt".includes(c)) stems.push(Math.round(x + 2));
    x += (LETTERS[c as keyof typeof LETTERS].wide * 0.72 + gap) * high;
  }
  return { wide: Math.ceil(x - from), stems };
}

/** The box the name is sprayed in. */
export const SPRAYED = { w: 960, h: 520 } as const;
const ONLY = pullsOf("ONLY", 44, 58, 164, 0.2);
const SKATING = pullsOf("SKATING", 40, 278, 184, 0.165);
/** Where the can stood too long, it runs. */
const RUNS = ["M442 226v44", "M148 452v26", "M474 462v36"] as const;
/** The can writes the name in this time, ms, lifted for a moment between two pulls and a longer one between the words; then it runs for so long. */
const WRITES = 1150, LIFT = 14, NEXT_LINE = 130, RUN = 700;
/** Each pull over the name: how wide, and when it begins and how long it takes, ms from the first (opening.tsx has it written). */
const PULLS: readonly { readonly wide: number; readonly d: string; readonly from: number; readonly for: number }[] = (() => {
  const all = [...ONLY.map((p) => ({ ...p, wide: 25 })), ...SKATING.map((p) => ({ ...p, wide: 29 }))], long = all.reduce((sum, p) => sum + p.long, 0), pace = (WRITES - NEXT_LINE - LIFT * all.length) / long;
  let from = 0;
  const written = all.map((p, i) => {
    if (i === ONLY.length) from += NEXT_LINE;
    const it = { wide: p.wide, d: p.d, from: Math.round(from), for: Math.round(p.long * pace) };
    from += p.long * pace + LIFT;
    return it;
  });
  return [...written, ...RUNS.map((d, i) => ({ wide: 6, d, from: WRITES - 250 + i * 90, for: RUN }))];
})();
/** From the first pull until nothing runs any more. */
export const SPRAY_MS = Math.max(...PULLS.map((p) => p.from + p.for));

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
        {PULLS.map((p) => <path key={p.d} pathLength={1} strokeWidth={p.wide} d={p.d} style={{ "--from": `${p.from}ms`, "--for": `${p.for}ms` } as CSSProperties} />)}
      </g>
    </svg>
  );
}

/** Each stroke of the can, and how wide it is. */
type Strokes = readonly (readonly [wide: number, d: string])[];
/** A drawing of the can's as a picture of its own, `w` by `h`: printed once by the browser, and moved or uncovered as one. */
export function picture(w: number, h: number, soft: number, mist: number, strokes: Strokes, paint: string = PALETTE.spray): string {
  const m = `values='${WHITE} 0 0 0`;
  const can = `<filter id='c' x='-8%' y='-20%' width='116%' height='140%' color-interpolation-filters='sRGB'><feGaussianBlur in='SourceGraphic' stdDeviation='${soft}' result='s'/><feTurbulence type='fractalNoise' baseFrequency='.5 .9' numOctaves='2' seed='4'/><feColorMatrix ${m} -9 7.4' result='p'/><feComposite in='s' in2='p' operator='in' result='paint'/><feGaussianBlur in='SourceGraphic' stdDeviation='${mist}' result='w'/><feTurbulence type='fractalNoise' baseFrequency='.28' numOctaves='1' seed='11'/><feColorMatrix ${m} 26 -17.6' result='d'/><feComposite in='w' in2='d' operator='in' result='m'/><feMerge><feMergeNode in='m'/><feMergeNode in='m'/><feMergeNode in='paint'/></feMerge></filter>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${can}<g fill='none' stroke='${paint}' stroke-linecap='round' stroke-linejoin='round' filter='url(#c)'>${strokes.map(([wide, d]) => `<path stroke-width='${wide}' d='${d}'/>`).join("")}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
