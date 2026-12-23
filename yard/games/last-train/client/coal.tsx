// The Cinders a highball drops. On the lever they lie as the lumps themselves; as its pass is over they come out of the
// engine's stack and fall into the ash pan, one after another, under what comes next, so the turn waits for none of them.
//
// Regression (a player's run, 2026-12-23): it was a digit beside a small sign on the lever and nothing was seen of it as it
// went, so a pull that threw four read as one that threw one, and a hand was full of Cinders from nowhere.

import { useEffect, useState } from "react";
import type { StampDrawn } from "../../../packages/shell/src/stage/fx/numbers.ts";
import { placeIn } from "../../../packages/shell/src/stage/fx/fx.ts";
import { FIG, VALUE, ZONE } from "./shape.tsx";
import { DRAW } from "./skin.tsx";

/** One lump, about 0, one across: broken coal, its body and the two faces the light lies on, the upper one brighter. */
const BODY = "M-.42 -.1L-.33 -.37L-.12 -.45L.06 -.33L.32 -.4L.44 -.16L.34 .13L.16 .23L.17 .43L-.12 .38L-.32 .45L-.46 .16Z";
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
const TURNS = [0, 140, 250, 60, 190, 310] as const;
/** The most lumps drawn at once, on a notch or in the air. A train of nine carriages, the longest, drops nine; the pan's number counts them all. */
const MOST = 12;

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

// ---- thrown -------------------------------------------------------------------------------------------------------------

/**
 * How long one lump is in the air, how long after it the next goes, how long after the first the last one goes at most
 * (many go closer together), and how long the pan gives under each, ms at Normal.
 */
export const COAL_MS = { flies: 520, each: 85, all: 425, gives: 130 } as const;
/** The mouth of the engine's stack, as shares of the engine and tender's length and height. */
const STACK = { x: 0.185, y: 0.02 } as const;
/** How high a lump goes over the mouth, and how large it is on its way, px in a window 934 high. */
const [UP, SIZE] = [86, 32];

/** Where a lump is at `u` of its way from `a` to `b`: up out of the stack and down, faster as it falls. */
export function lumpAt(a: { readonly x: number; readonly y: number }, b: { readonly x: number; readonly y: number }, up: number, u: number): { readonly x: number; readonly y: number } {
  // Thrown up at `v` with a fall of `g` it is `up` over the mouth at its highest, and at the pan at 1.
  const fall = b.y - a.y, v = 2 * up + 2 * Math.sqrt(up * Math.max(0, up + fall)), g = 2 * (fall + v);
  return { x: a.x + (b.x - a.x) * u, y: a.y - v * u + (g * u * u) / 2 };
}

const PAN = `[data-zone="${ZONE.pan}"]`;
const COUNT = `${PAN} [data-value-of="${VALUE.cinders}"]`;

export function CoalThrown(props: Pick<StampDrawn, "delta" | "age">) {
  const { delta, age } = props;
  // What was in the pan before these, as soon as its count has them.
  const [was, setWas] = useState<number | null>(null);
  useEffect(() => {
    const count = was === null ? document.querySelector(COUNT) : null;
    if (count !== null) setWas(Number(count.textContent) - delta);
  });
  const engine = document.querySelector(`[data-over="${FIG.engine}"]`), pan = document.querySelector(PAN), app = document.querySelector('[data-region="app"]');
  const [e, p, page] = [engine, pan, app].map((el) => (el === null ? null : placeIn(el)));
  if (e == null || p == null || page == null) return null;
  const k = Math.max(0.55, Math.min(1, page.h / 934));
  const [from, to] = [{ x: e.x + STACK.x * e.w, y: e.y + STACK.y * e.h }, { x: p.x + Math.min(p.w / 2, 14 * k), y: p.y + p.h / 2 }];
  const lumps = Math.min(MOST, delta), each = Math.min(COAL_MS.each, COAL_MS.all / Math.max(1, lumps - 1));
  const since = Array.from({ length: lumps }, (_, i) => age - each * i);
  const landed = since.map((t) => t - COAL_MS.flies).filter((t) => t >= 0);
  const down = landed.at(-1) ?? COAL_MS.gives;
  // The pan's count takes each as it lands; an empty pan's is not seen till the first does.
  const has = (was ?? 0) + Math.floor((delta * landed.length) / lumps);
  const says = landed.length === lumps ? null : has === 0 ? "" : String(has);
  return (
    <>
      {says !== null && <style>{`${COUNT}{visibility:hidden;position:relative}${COUNT}::after{content:"${says}";visibility:visible;position:absolute;left:0;top:0}`}</style>}
      {down < COAL_MS.gives && <style>{`${PAN}{scale:${(1 + 0.28 * (1 - down / COAL_MS.gives) ** 2).toFixed(3)}}`}</style>}
      <svg data-coal-thrown={delta} aria-hidden="true" width={page.w} height={page.h} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", color: DRAW.line }}>
        {since.map((t, i) => {
          if (t < 0 || t >= COAL_MS.flies) return null;
          const u = t / COAL_MS.flies, at = lumpAt(from, to, UP * k, u);
          return <Lump key={i} x={at.x} y={at.y} size={SIZE * k * (0.6 + 0.4 * Math.min(1, u / 0.2)) * (1 - 0.3 * u ** 3)} turn={TURNS[i % TURNS.length]! + 420 * u} />;
        })}
      </svg>
    </>
  );
}
