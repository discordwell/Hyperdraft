// Coal: a lump of it, as it lies in a heap on the lever and in the ash pan (pan.tsx), and in the air between the train, the
// pan and the draw pile (thrown.tsx).
//
// Regression (a player's run, 2026-12-23): the Cinders a highball drops were a digit beside a small sign on the lever, so a
// pull that threw four read as one that threw one. They are the lumps themselves.

import { DRAW } from "./skin.tsx";

/** One lump, about 0, one across: broken coal, its body and the two faces the light lies on, the upper one brighter. */
export const BODY = "M-.42 -.1L-.33 -.37L-.12 -.45L.06 -.33L.32 -.4L.44 -.16L.34 .13L.16 .23L.17 .43L-.12 .38L-.32 .45L-.46 .16Z";
const LIT = "M-.33 -.37L-.12 -.45L.06 -.33L-.13 -.08L-.36 -.14Z";
const SIDE = "M-.13 -.08L.06 -.33L.32 -.4L.23 -.11L.01 .06Z";

/** Its edge is the ink of what is written beside it (`currentColor`), so it stands off a light notch and a dark one. */
export const Lump = (props: { readonly x: number; readonly y: number; readonly size: number; readonly turn: number }) => (
  <g className="lump" transform={`translate(${props.x.toFixed(2)} ${props.y.toFixed(2)}) rotate(${props.turn.toFixed(0)}) scale(${props.size.toFixed(2)})`} strokeLinejoin="round">
    <path d={BODY} fill={DRAW.soot} />
    <path d={LIT} fill={DRAW.steel} />
    <path d={SIDE} fill={DRAW.iron} />
    <path d={BODY} fill="none" stroke="currentColor" strokeWidth={0.11} />
  </g>
);

/** How each lump lies, so no two beside each other are the same one. */
export const TURNS = [0, 140, 250, 60, 190, 310, 100, 20, 220, 170, 290, 80] as const;
/** The most lumps drawn at once, on a notch or in the air. A train of nine carriages, the longest, drops nine; the pan's number counts them all. */
export const MOST = 12;

/** `n` lumps as a heap, `size` each, about `x` on the ground at `foot`: a low, broad pile, each row on the one under it. */
export function Heap(props: { readonly n: number; readonly x: number; readonly foot: number; readonly size: number }) {
  const { x, foot } = props;
  const n = Math.min(MOST, props.n);
  // Three rows hold them all. Six lie three broad at their full size, and more of them lie smaller in the same room.
  const broad = Math.ceil(n / 3) + 1;
  const size = props.size * Math.min(1, 2.76 / (0.88 * broad + 0.12));
  const rows: number[] = [];
  for (let left = n, row = broad; left > 0; left -= row, row--) rows.push(Math.min(row, left));
  const lies = rows.flatMap((row, up) => Array.from({ length: row }, (_, i) => [0.88 * (i - (row - 1) / 2), -0.42 - 0.66 * up] as const));
  return lies.map(([dx, dy], i) => <Lump key={i} x={x + dx * size} y={foot + dy * size} size={size} turn={TURNS[i % TURNS.length]!} />);
}

/** A lump over the open ground, with the pale edge every figure has there. */
export const Flying = (p: { readonly x: number; readonly y: number; readonly size: number; readonly turn: number }) => (
  <g strokeLinejoin="round">
    <path transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.turn.toFixed(0)}) scale(${p.size.toFixed(2)})`} d={BODY} fill={DRAW.steel} stroke={DRAW.steel} strokeWidth={0.27} />
    <Lump {...p} />
  </g>
);

const FLAME = "M-.5 .1C-.62 -.3 -.5 -.55 -.42 -.82C-.3 -.7 -.24 -.6 -.22 -.45C-.22 -.8 -.1 -1.05 .18 -1.3C.12 -.95 .3 -.85 .38 -.58C.44 -.68 .46 -.78 .46 -.92C.7 -.6 .7 -.2 .5 .12Z";
/** A lump on fire, as it goes to a carriage that burns it or at a foe: the tongue streams away from where it goes (`deg`, 0 is up). */
export const Burning = (p: { readonly x: number; readonly y: number; readonly size: number; readonly turn: number; readonly deg: number }) => (
  <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`} strokeLinejoin="round">
    <g transform={`rotate(${p.deg.toFixed(0)}) scale(${p.size.toFixed(1)})`}>
      <path d={FLAME} fill={DRAW.lamp} stroke={DRAW.line} strokeWidth={0.12} />
      <path d={FLAME} transform="scale(.58)" fill={DRAW.white} />
    </g>
    <Flying x={0} y={0} size={p.size} turn={p.turn} />
  </g>
);
