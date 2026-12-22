// The small drawings: hands, containers, lamps, the marks of a chart, the Orders' ships in outline, and faces.

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { StopKind } from "../rules/types.ts";
import { hullPicture } from "../ship-painted/hulls.ts";
import type { Pt } from "./shapes.ts";
import { dealt, smooth } from "./shapes.ts";
import { painted } from "./art.ts";
import { nameOf } from "./engine.ts";
import { boxPaint } from "./racks.ts";
import { ink } from "./theme.ts";

const HAND = <><path d="M13.4 25V12.2M20.4 24V7.4M27.4 24V8.4M34 26V13.6" fill="none" stroke="currentColor" strokeWidth={5.4} strokeLinecap="round" /><path d="M11.4 31.5C8.2 28.4 5.6 25.8 3.6 24.6" fill="none" stroke="currentColor" strokeWidth={5.2} strokeLinecap="round" /><path d="M10.7 23.5H36.7V32C36.7 40.5 31.6 45.4 24 45.4S10.7 40.5 10.7 32Z" fill="currentColor" /></>;

/** One of her hands. `open`: it is free, and only its outline is drawn. */
export const Hand = ({ size = 20, open = false }: { readonly size?: number; readonly open?: boolean }) => (
  <svg className="hf-hand" viewBox="0 2 42 46" width={size * 0.91} height={size} aria-hidden="true" style={open ? { opacity: 0.32 } : undefined}>{HAND}</svg>
);
/** What a thing wants, in hands. */
export const Hands = ({ n, size = 20 }: { readonly n: number | null; readonly size?: number }) =>
  n === null ? null : <span className="hf-hands" data-n={n} aria-label={`${n} ${n === 1 ? "hand" : "hands"}`}>{n === 0 ? <><b style={{ fontSize: size * 0.95 }}>0</b><Hand size={size} open /></> : Array.from({ length: n }, (_, i) => <Hand key={i} size={size} />)}</span>;

/** A shipping container, seen from its side: the one in this rack of so many. */
export function Box({ i, racks, size = 20, gone = false }: { readonly i: number; readonly racks?: number | undefined; readonly size?: number; readonly gone?: boolean }) {
  const paint = boxPaint(i, racks);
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
  gate: <path d="M9 5V43M39 5V43M9 24H17M39 24H31" {...S} strokeWidth={4.4} strokeLinecap="butt" />,
  port: <><path d="M18 6H7V42H18M30 6H41V42H30" {...S} strokeWidth={4.4} strokeLinecap="butt" strokeLinejoin="miter" /><path d="M17 17H31V31H17Z" fill="currentColor" /></>,
  quiet: <circle cx={24} cy={24} r={17} fill="none" stroke="currentColor" strokeWidth={4.2} strokeDasharray="7.6 5.75" />,
  lifeboat: <path d="M24 29V13M12.6 34L5.4 23.6M35.4 34L42.6 23.6" {...S} strokeWidth={8.8} />,
  graveyard: <path d="M21 6L5 23L13 32L18 25L14 19L23 11ZM28 9L43 26L26 44L20 37L29 28L25 20Z" {...S} strokeWidth={3.4} strokeLinejoin="miter" />,
  signal: <path d="M2 36H13L16 29L19 36H21L26 4L31 36H35L38 30L41 36H46" {...S} strokeWidth={3.6} />,
  fight: <path d="M24 4L42 24L24 44L6 24Z" fill="currentColor" />,
  hard: <><path d="M24 4.5L43.5 24L24 43.5L4.5 24Z" {...S} strokeWidth={5} strokeLinejoin="miter" /><path d="M17.5 11.5V36.5M30.5 11.5V36.5" {...S} strokeWidth={4.4} strokeLinecap="butt" /></>,
  boss: <><path d="M4 9V39M44 9V39M4 24H44" {...S} strokeWidth={4.6} strokeLinecap="butt" /><path d="M24 9L38 24L24 39L10 24Z" fill="currentColor" /></>,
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
/**
 * The mark of a kind of stop, as a plot has them, each another shape: theirs are diamonds, whole where they fight, hollow
 * and barred where they hold somebody, broken where they are wrecks; a dock is two arms round a berth, the drift a ring that
 * is hardly there, pods are three, a signal is a spike out of the noise, and the way in two posts with a gap. The way out
 * has a bar and a ship across it.
 */
export const STOP_MARK: Readonly<Record<StopKind, MarkName>> = { gate: "gate", fight: "fight", hard: "hard", port: "port", quiet: "quiet", lifeboat: "lifeboat", graveyard: "graveyard", signal: "signal", boss: "boss" };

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
// Faces: old identity photographs. Of somebody who has no picture there is the back of one, with their name in pencil.

/**
 * Where the head is in a photograph and how much of its width it takes: the middle from the left and from the top, each
 * as a share of its side. One that is not named here is a plain passport picture.
 */
const HEAD: Readonly<Record<string, readonly [x: number, y: number, wide: number]>> = {
  abernathys: [0.6, 0.58, 0.8], agnieszka: [0.52, 0.32, 0.64], bashir: [0.5, 0.25, 0.62], colin: [0.57, 0.36, 0.66], esperanza: [0.49, 0.19, 0.46], fatoumata: [0.5, 0.41, 0.44],
  keepDry: [0.49, 0.2, 0.36], lucian: [0.52, 0.28, 0.6], luis: [0.505, 0.31, 0.62], lunt: [0.54, 0.37, 0.74], ngaire: [0.51, 0.2, 0.46], pim: [0.535, 0.145, 0.38],
  bernadette: [0.34, 0.13, 0.42], obuya: [0.43, 0.22, 0.52], usher: [0.48, 0.1, 0.34], wilf: [0.5, 0.2, 0.44], maud: [0.5, 0.14, 0.38], petty: [0.49, 0.27, 0.62], sunny: [0.49, 0.3, 0.7],
  junho: [0.5, 0.74, 0.44], wiebke: [0.485, 0.19, 0.5], norm: [0.48, 0.35, 0.8], adeyemi: [0.42, 0.23, 0.5], ifeoma: [0.47, 0.23, 0.54], provost: [0.49, 0.22, 0.52],
  doreen: [0.52, 0.28, 0.72], nasrin: [0.5, 0.15, 0.44],
  sixtieth: [0.5, 0.2, 0.5], szabo: [0.49, 0.18, 0.46], tam: [0.52, 0.39, 0.82], ulla: [0.5, 0.29, 0.6], warden: [0.48, 0.21, 0.5],
};
/** Somebody's face, small. */
export function Face({ id, size }: { readonly id: string; readonly size: number }) {
  const url = painted(`face/${id}`);
  if (url === null) return <span className="hf-photo hf-photo-back" style={{ width: size, height: size, fontSize: size < 120 ? size * 0.5 : size * 0.13 }}><b>{size < 120 ? nameOf(id).replace(/^The /, "").charAt(0) : nameOf(id)}</b></span>;
  const [x, y, wide] = HEAD[id] ?? [0.5, 0.3, 0.66];
  const [w, h] = [size / wide, (size / wide) * 1.25];
  const from = (at: number, all: number): number => -Math.max(0, Math.min(all - size, at * all - size / 2));
  return <span className="hf-photo" style={{ width: size, height: size, backgroundImage: `url("${url}")`, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${from(x, w)}px ${from(y, h)}px` }} />;
}
/** The whole photograph, out of their papers. */
export function Portrait({ id, w }: { readonly id: string; readonly w: number }) {
  const url = painted(`face/${id}`);
  const size = { width: w, height: w * 1.25 };
  return url === null ? <span className="hf-portrait hf-photo-back" style={{ ...size, fontSize: w * 0.1 }}><b>{nameOf(id)}</b></span> : <span className="hf-portrait" style={{ ...size, backgroundImage: `url("${url}")` }} />;
}
