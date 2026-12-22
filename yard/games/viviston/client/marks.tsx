// The small drawings: hands, containers, lamps, the marks of a chart, the Orders' ships in outline, and faces.

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { StopKind } from "../rules/types.ts";
import { hullPicture } from "../ship-painted/hulls.ts";
import type { Pt } from "./shapes.ts";
import { dealt, smooth } from "./shapes.ts";
import { painted } from "./art.ts";
import { PAINTS, ink } from "./theme.ts";

const HAND = <><path d="M13.4 25V12.2M20.4 24V7.4M27.4 24V8.4M34 26V13.6" fill="none" stroke="currentColor" strokeWidth={5.4} strokeLinecap="round" /><path d="M11.4 31.5C8.2 28.4 5.6 25.8 3.6 24.6" fill="none" stroke="currentColor" strokeWidth={5.2} strokeLinecap="round" /><path d="M10.7 23.5H36.7V32C36.7 40.5 31.6 45.4 24 45.4S10.7 40.5 10.7 32Z" fill="currentColor" /></>;

/** One of her hands. `open`: it is free, and only its outline is drawn. */
export const Hand = ({ size = 20, open = false }: { readonly size?: number; readonly open?: boolean }) => (
  <svg className="hf-hand" viewBox="0 2 42 46" width={size * 0.91} height={size} aria-hidden="true" style={open ? { opacity: 0.32 } : undefined}>{HAND}</svg>
);
/** What a thing wants, in hands. */
export const Hands = ({ n, size = 20 }: { readonly n: number | null; readonly size?: number }) =>
  n === null ? null : <span className="hf-hands" data-n={n} aria-label={`${n} ${n === 1 ? "hand" : "hands"}`}>{n === 0 ? <><b style={{ fontSize: size * 0.95 }}>0</b><Hand size={size} open /></> : Array.from({ length: n }, (_, i) => <Hand key={i} size={size} />)}</span>;

/** A shipping container, seen from its side. */
export function Box({ i, size = 20, gone = false }: { readonly i: number; readonly size?: number; readonly gone?: boolean }) {
  const paint = PAINTS[(i * 5 + 2) % PAINTS.length] ?? PAINTS[0];
  return (
    <svg className="hf-box" viewBox="0 0 34 20" width={size * 1.7} height={size} aria-hidden="true" data-gone={gone}>
      <rect x={0.6} y={0.6} width={32.8} height={18.8} rx={0.8} fill={paint} />
      <path d="M4 3.5V16.5M7.6 3.5V16.5M11.2 3.5V16.5M14.8 3.5V16.5M18.4 3.5V16.5M22 3.5V16.5" stroke="#00000038" strokeWidth={1.3} />
      <path d="M26.2 1V19M29.6 4V16" stroke="#00000048" strokeWidth={1} />
      <path d="M0.6 1.6H33.4" stroke="#ffffff50" strokeWidth={1.6} />
      <path d="M0.6 18.4H33.4" stroke="#0000003a" strokeWidth={1.8} />
    </svg>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const MARKS = {
  blood: <path d="M24 4C31 15 38 22 38 31A14 14 0 0 1 10 31C10 22 17 15 24 4Z" fill="currentColor" />,
  lamp: <><circle cx={24} cy={24} r={9} fill="currentColor" /><path d="M24 4V9M24 39V44M4 24H9M39 24H44M10 10L13.4 13.4M34.6 34.6L38 38M38 10L34.6 13.4M13.4 34.6L10 38" {...S} /></>,
  day: <><path d="M5 33H43M11 40H37" {...S} /><path d="M12 33A12 12 0 0 1 36 33Z" fill="currentColor" /><path d="M24 9V14M8 16L11.5 19.5M40 16L36.5 19.5" {...S} /></>,
  gate: <><path d="M24 6V12M24 12L33 35H15Z" {...S} /><path d="M9 38C14 34 18 42 24 38S34 34 39 38" {...S} /><circle cx={24} cy={6} r={3} fill="currentColor" /></>,
  port: <><circle cx={24} cy={9} r={4.4} {...S} /><path d="M24 13.4V42M14 20H34M8 28C9 37 16 42 24 42S39 37 40 28M8 28L4.6 33.4M8 28L13 32M40 28L43.4 33.4M40 28L35 32" {...S} /></>,
  quiet: <path d="M6 30C10 26 14 26 18 30S26 34 30 30S38 26 42 30M11 38C14 35 17 35 20 38S27 41 30 38S35 35 38 38M27 8A9.4 9.4 0 1 0 36 19A7.6 7.6 0 0 1 27 8Z" {...S} />,
  lifeboat: <><path d="M5 27H43C41 35 36 39 30 39H18C12 39 7 35 5 27Z" fill="currentColor" /><circle cx={15} cy={20} r={3.8} fill="currentColor" /><circle cx={24} cy={17.4} r={4.2} fill="currentColor" /><circle cx={33} cy={20} r={3.8} fill="currentColor" /></>,
  graveyard: <path d="M4 38C16 42 32 42 44 36M10 39C8 28 10 18 17 11M18 40.6C16 30 18 20 24 13M26 40.4C25 32 27 24 32 18M34 39C34 33 35 28 39 24" {...S} />,
  signal: <><path d="M10 4V45" {...S} /><path d="M12 5L40 7L33 12L40 17L12 19Z" fill="currentColor" /><path d="M12 21L36 22.4V33.6L12 35Z" {...S} strokeWidth={2.2} /><path d="M12 28.2L36 28" {...S} strokeWidth={4.4} strokeLinecap="butt" /><path d="M12 37L29 40.4L12 43.8Z" fill="currentColor" /></>,
  undo: <path d="M17 9L7 18L17 27M8 18H28A12 12 0 0 1 28 42H20" {...S} strokeWidth={4} />,
  go: <path d="M8 24H38M27 12L39 24L27 36" {...S} strokeWidth={4} />,
  close: <path d="M12 12L36 36M36 12L12 36" {...S} strokeWidth={4} />,
  sound: <><path d="M6 18V30H14L25 39V9L14 18Z" fill="currentColor" /><path d="M31 17A10 10 0 0 1 31 31M36 11A18 18 0 0 1 36 37" {...S} strokeWidth={3.4} /></>,
  mute: <><path d="M6 18V30H14L25 39V9L14 18Z" fill="currentColor" /><path d="M32 18L43 30M43 18L32 30" {...S} strokeWidth={3.4} /></>,
  settings: <path d="M8 14H40M8 24H40M8 34H40M17 9V19M31 19V29M20 29V39" {...S} strokeWidth={3.6} />,
  her: <><path d="M3 25C12 14 32 13 45 23C34 34 13 35 3 25Z" fill="currentColor" /><path d="M14 17V9M23 15.5V6M32 17V11M18 32V39M28 32V37" {...S} strokeWidth={3} /></>,
  lock: <><rect x={11} y={21} width={26} height={20} fill="currentColor" /><path d="M16 21V15A8 8 0 0 1 32 15V21" {...S} strokeWidth={3.6} /></>,
  own: <path d="M24 43V24M24 30C14 30 9 24 9 15C19 15 24 20 24 30ZM24 24C24 14 30 8 40 7C40 18 34 24 24 24Z" {...S} fill="currentColor" fillOpacity={0.35} />,
  metal: <path d="M14 6H34L42 14V34L34 42H14L6 34V14ZM24 16V32M16 24H32" {...S} strokeWidth={3.4} />,
  home: <path d="M6 24L24 8L42 24M12 20V40H36V20M20 40V29H28V40" {...S} strokeWidth={3.2} />,
} as const satisfies Record<string, ReactNode>;
export type MarkName = keyof typeof MARKS;

export const Mark = ({ name, size = 20 }: { readonly name: MarkName; readonly size?: number }) => <svg className="hf-mark" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{MARKS[name]}</svg>;
/** The mark of a kind of stop; a fight has the ships that stand there instead. */
export const STOP_MARK: Readonly<Record<Exclude<StopKind, "fight" | "hard" | "boss">, MarkName>> = { gate: "gate", port: "port", quiet: "quiet", lifeboat: "lifeboat", graveyard: "graveyard", signal: "signal" };

// ---------------------------------------------------------------------------
// The Orders' ships as a lookout's card shows them: the outline alone, black, from the side, bow to the left.

export function hull(id: string): string {
  const r = dealt(`foe/${id}`);
  const long = 74 + r() * 24;
  const x0 = (100 - long) / 2;
  const deck = 27 + r() * 2;
  const keel = deck + 5 + r() * 3.4;
  const rake = 5 + r() * 9;
  const out: Pt[] = [[x0, deck], [x0 + rake * (0.4 + r() * 0.8), keel], [x0 + long - 3 - r() * 5, keel], [x0 + long, deck]];
  // Along the deck from the stern: turrets with their barrels, houses, a tower, masts.
  let x = x0 + long;
  const many = 4 + Math.floor(r() * 4);
  const tower = Math.floor(many * (0.35 + r() * 0.3));
  const wide = long / (many + 0.6);
  for (let i = 0; i < many; i++) {
    const w = wide * (0.5 + r() * 0.28);
    const a = x - wide * 0.25;
    x -= wide;
    const what = i === tower ? "tower" : r() < 0.45 ? "gun" : r() < 0.6 ? "house" : "mast";
    if (what === "gun") {
      const h = 3 + r() * 1.6;
      const up = r() * 3;
      out.push([a, deck], [a - 0.8, deck - h], [a - w * 0.55, deck - h], [a - w * 0.6, deck - h * 0.72], [a - w * 1.35, deck - h * 0.72 - up], [a - w * 1.35, deck - h * 0.72 - up + 0.9], [a - w * 0.6, deck - h * 0.35], [a - w * 0.6, deck]);
    } else if (what === "house") {
      const h = 3.5 + r() * 4;
      out.push([a, deck], [a, deck - h * 0.6], [a - w * 0.3, deck - h * 0.6], [a - w * 0.3, deck - h], [a - w, deck - h], [a - w * 1.08, deck]);
    } else if (what === "mast") {
      const h = 9 + r() * 8;
      out.push([a, deck], [a - w * 0.3, deck - 2], [a - w * 0.42, deck - h * 0.7], [a - w * 0.2, deck - h * 0.7], [a - w * 0.2, deck - h * 0.76], [a - w * 0.44, deck - h * 0.76], [a - w * 0.46, deck - h], [a - w * 0.52, deck - h], [a - w * 0.62, deck - 2], [a - w * 0.8, deck]);
    } else {
      const h = 13 + r() * 9;
      out.push([a, deck], [a - w * 0.04, deck - h * 0.42], [a - w * 0.3, deck - h * 0.42], [a - w * 0.34, deck - h * 0.72], [a - w * 0.18, deck - h * 0.72], [a - w * 0.18, deck - h * 0.79], [a - w * 0.42, deck - h * 0.79], [a - w * 0.5, deck - h], [a - w * 0.58, deck - h], [a - w * 0.66, deck - h * 0.79], [a - w * 1.02, deck - h * 0.79], [a - w * 1.02, deck - h * 0.66], [a - w * 0.86, deck - h * 0.62], [a - w * 0.98, deck - h * 0.24], [a - w * 1.2, deck - h * 0.24], [a - w * 1.26, deck]);
    }
  }
  return `M${out.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;
}
/** A ship as a lookout sees her against the light: her outline and no more, of the painted one where there is one. */
export const FoeShape = ({ id, w = 90 }: { readonly id: string; readonly w?: number }) => {
  const d = useMemo(() => hull(id), [id]);
  const url = painted(`foe/${id}`);
  if (url !== null) return <span className="hf-foe hf-foe-shape" style={{ width: w, height: w * 0.56, maskImage: `url("${url}")` }} />;
  return <svg className="hf-foe" viewBox="0 0 100 38" width={w} height={w * 0.38} aria-hidden="true"><path d={d} fill="currentColor" /></svg>;
};
/** The same from near by, painted. */
export const FoePicture = ({ id, w }: { readonly id: string; readonly w: number }) => {
  const url = painted(`foe/${id}`);
  return url === null ? <FoeShape id={id} w={w} /> : <img className="hf-foe" src={url} alt="" style={{ width: w, height: w * 0.7, objectFit: "contain" }} />;
};
const broken = new Map<string, Promise<string>>();
/** What is left of her: the piece that was in the hands when the fight ended, `n` the wreck's number there. */
export function WreckShape({ id, n, w, h }: { readonly id: string; readonly n: number; readonly w: number; readonly h: number }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    const key = `${id}:${n}`;
    const it = broken.get(key) ?? hullPicture({ kind: id, id: `f${n}`, wreck: true, hurt: 1 }, w * 2, h * 2);
    broken.set(key, it);
    it.then((u) => live && setUrl(u), () => undefined);
    return () => { live = false; };
  }, [id, n]);
  return <span className="hf-foe" style={{ display: "block", width: w, height: h, ...(url === null ? {} : { background: `url("${url}") center / contain no-repeat` }) }} />;
}

// ---------------------------------------------------------------------------
// Faces: a passport picture of somebody whose edges have gone soft. Painted ones take their place (art.ts).

const HAIR = ["#3a2622", "#6e4a34", "#a8937f", "#1f1c22", "#8a3b2c", "#d9cdbd", "#54433c"] as const;
const TONE = [["#f0d3c1", "#b98577"], ["#d9a988", "#8f5a47"], ["#a8745a", "#5f3a32"], ["#7a4d3c", "#3d2420"], ["#e6c4ad", "#a3705f"]] as const;
const COAT = ["#3f5f63", "#6f1d3b", "#7b7a6d", "#46506a", "#8a6a4c", "#5b4a5e"] as const;
const from = <T,>(of: readonly T[], r: number): T => of[Math.floor(r * of.length) % of.length] as T;

/**
 * Where the head is in a photograph and how much of its width it takes: the middle from the left and from the top, each
 * as a share of its side. One that is not named here is a plain passport picture.
 */
const HEAD: Readonly<Record<string, readonly [x: number, y: number, wide: number]>> = {
  bashir: [0.5, 0.25, 0.62], keepDry: [0.49, 0.2, 0.36], lunt: [0.54, 0.37, 0.74], pim: [0.535, 0.145, 0.38], sixtieth: [0.5, 0.2, 0.5], tam: [0.52, 0.39, 0.82],
};
/** Somebody's face, small: out of their old identity photograph where there is one. */
export function Face({ id, size }: { readonly id: string; readonly size: number }) {
  const url = painted(`face/${id}`);
  if (url === null) return <DrawnFace id={id} size={size} />;
  const [x, y, wide] = HEAD[id] ?? [0.5, 0.3, 0.66];
  const [w, h] = [size / wide, (size / wide) * 1.25];
  const from = (at: number, all: number): number => -Math.max(0, Math.min(all - size, at * all - size / 2));
  return <span className="hf-photo" style={{ width: size, height: size, backgroundImage: `url("${url}")`, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${from(x, w)}px ${from(y, h)}px` }} />;
}
/** The whole photograph, out of their papers. */
export function Portrait({ id, w }: { readonly id: string; readonly w: number }) {
  const url = painted(`face/${id}`);
  return <span className="hf-portrait" style={{ width: w, height: w * 1.25, ...(url === null ? {} : { backgroundImage: `url("${url}")` }) }}>{url === null && <DrawnFace id={id} size={w * 1.3} whole />}</span>;
}
function DrawnFace({ id, size, whole = false }: { readonly id: string; readonly size: number; readonly whole?: boolean }) {
  const r = dealt(`face/${id}`);
  const [light, dark] = from(TONE, r());
  const hair = from(HAIR, r());
  const coat = from(COAT, r());
  const wide = 15 + r() * 4;
  const tall = 20 + r() * 4;
  const style = r();
  const turn = (r() - 0.5) * 5;
  const eye = 47 + r() * 3;
  const key = `face-${id.replace(/\W/g, "")}${whole ? "w" : ""}`;
  const top: Pt[] = [[50 - wide - 2, 50], [50 - wide - 1, 36], [50 - wide * 0.5, 50 - tall - 5], [50 + wide * 0.5, 50 - tall - 5], [50 + wide + 1, 36], [50 + wide + 2, 50], [50 + wide * 0.7, 40], [50 + turn, 50 - tall + 7 + r() * 5], [50 - wide * 0.7, 40]];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className="hf-face">
      <defs>
        <radialGradient id={`${key}g`} cx="38%" cy="30%" r="80%"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} /></radialGradient>
        <linearGradient id={`${key}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9c1b8" /><stop offset="1" stopColor="#7e8f8b" /></linearGradient>
        <filter id={`${key}s`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={1.5} /></filter>
        <clipPath id={`${key}c`}>{whole ? <rect width={100} height={100} /> : <ellipse cx={50} cy={50} rx={43} ry={48} />}</clipPath>
      </defs>
      <g clipPath={`url(#${key}c)`}>
        <rect width={100} height={100} fill={`url(#${key}b)`} />
        <g filter={`url(#${key}s)`}>
          {style > 0.62 && <path d={smooth([[50 - wide - 5, 40], [50, 50 - tall - 8], [50 + wide + 5, 40], [50 + wide + 6, 74], [50, 84], [50 - wide - 6, 74]])} fill={hair} />}
          <path d={smooth([[8, 104], [16, 84], [38, 76], [50, 80], [62, 76], [84, 84], [92, 104]])} fill={coat} />
          <path d={smooth([[41, 60], [59, 60], [60, 78], [50, 83], [40, 78]])} fill={dark} />
          <ellipse cx={50 + turn * 0.3} cy={50} rx={wide} ry={tall} fill={`url(#${key}g)`} />
          <path d={smooth(top)} fill={hair} />
          {style < 0.2 && <path d={smooth([[50 - wide + 1, 56], [50, 60], [50 + wide - 1, 56], [50 + wide * 0.6, 72], [50, 76], [50 - wide * 0.6, 72]])} fill={hair} />}
        </g>
        <g fill="none" stroke={ink("ink")} strokeLinecap="round" opacity={0.72}>
          <path d={`M${50 - wide * 0.62 + turn} ${eye}q${wide * 0.2} ${2.2} ${wide * 0.42} 0M${50 + wide * 0.2 + turn} ${eye}q${wide * 0.2} 2.2 ${wide * 0.42} 0`} strokeWidth={1.8} />
          <path d={`M${46 + turn} 63.5q4 ${1 + r() * 2.4} 8 0`} strokeWidth={1.4} />
          <path d={`M${50 + turn} 50q${turn > 0 ? 3 : -3} 6 0 7.6`} strokeWidth={1} opacity={0.6} />
        </g>
      </g>
      {!whole && <ellipse cx={50} cy={50} rx={43} ry={48} fill="none" stroke={ink("bone")} strokeWidth={2.6} />}
    </svg>
  );
}
