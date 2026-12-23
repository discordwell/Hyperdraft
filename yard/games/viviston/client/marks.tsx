// The small drawings: hands, containers, the marks of rules and stops, the Orders' ships in outline, and people.

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { StopKind } from "../rules/types.ts";
import { hullPicture } from "../ship-painted/hulls.ts";
import { painted } from "./art.ts";
import { nameOf } from "./engine.ts";
import { HEADS } from "./heads.ts";
import { boxPaint } from "./racks.ts";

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
  lamp: <><path d="M8 8H15V15H8ZM20.5 8H27.5V15H20.5ZM33 20.5H40V27.5H33ZM8 20.5H15V27.5H8ZM20.5 20.5H27.5V27.5H20.5ZM20.5 33H27.5V40H20.5ZM33 33H40V40H33Z" fill="currentColor" /><path d="M33 8H40V15H33ZM8 33H15V40H8Z" fill="currentColor" fillOpacity={0.28} /></>,
  day: <><circle cx={24} cy={24} r={17} {...S} /><path d="M24 7A17 17 0 0 1 24 41A24 24 0 0 0 24 7Z" fill="currentColor" stroke="currentColor" strokeWidth={2.6} strokeLinejoin="round" /></>,
  gate: <path d="M9 5V43M39 5V43M9 24H17M39 24H31" {...S} strokeWidth={4.4} strokeLinecap="butt" />,
  port: <><path d="M18 6H7V42H18M30 6H41V42H30" {...S} strokeWidth={4.4} strokeLinecap="butt" strokeLinejoin="miter" /><path d="M17 17H31V31H17Z" fill="currentColor" /></>,
  quiet: <circle cx={24} cy={24} r={17} fill="none" stroke="currentColor" strokeWidth={4.2} strokeDasharray="7.6 5.75" />,
  lifeboat: <path d="M24 29V13M12.6 34L5.4 23.6M35.4 34L42.6 23.6" {...S} strokeWidth={8.8} />,
  graveyard: <path d="M21 6L5 23L13 32L18 25L14 19L23 11ZM28 9L43 26L26 44L20 37L29 28L25 20Z" {...S} strokeWidth={3.4} strokeLinejoin="miter" />,
  signal: <path d="M2 36H13L16 29L19 36H21L26 4L31 36H35L38 30L41 36H46" {...S} strokeWidth={3.6} />,
  fight: <path d="M24 4L42 24L24 44L6 24Z" fill="currentColor" />,
  hard: <><path d="M24 4.5L43.5 24L24 43.5L4.5 24Z" {...S} strokeWidth={5} strokeLinejoin="miter" /><circle cx={24} cy={24} r={6.6} fill="currentColor" /></>,
  boss: <><path d="M4 9V39M44 9V39M4 24H44" {...S} strokeWidth={4.6} strokeLinecap="butt" /><path d="M24 9L38 24L24 39L10 24Z" fill="currentColor" /></>,
  undo: <path d="M17 9L7 18L17 27M8 18H28A12 12 0 0 1 28 42H20" {...S} strokeWidth={4} />,
  go: <path d="M8 24H38M27 12L39 24L27 36" {...S} strokeWidth={4} />,
  close: <path d="M12 12L36 36M36 12L12 36" {...S} strokeWidth={4} />,
  sound: <><path d="M6 18V30H14L25 39V9L14 18Z" fill="currentColor" /><path d="M31 17A10 10 0 0 1 31 31M36 11A18 18 0 0 1 36 37" {...S} strokeWidth={3.4} /></>,
  mute: <><path d="M6 18V30H14L25 39V9L14 18Z" fill="currentColor" /><path d="M32 18L43 30M43 18L32 30" {...S} strokeWidth={3.4} /></>,
  settings: <path d="M8 14H40M8 24H40M8 34H40M17 9V19M31 19V29M20 29V39" {...S} strokeWidth={3.6} />,
  her: <><path d="M3 25C12 14 32 13 45 23C34 34 13 35 3 25Z" fill="currentColor" /><path d="M14 17V9M23 15.5V6M32 17V11M18 32V39M28 32V37" {...S} strokeWidth={3} /></>,
  lock: <><rect x={11} y={21} width={26} height={20} fill="currentColor" /><path d="M16 21V15A8 8 0 0 1 32 15V21" {...S} strokeWidth={3.6} /></>,
  own: <><path d="M25 43A15 15 0 1 1 33.4 16.6A15 15 0 0 1 25 43Z" fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={3} /><circle cx={35.5} cy={12.5} r={8.5} fill="currentColor" /><circle cx={21.5} cy={29} r={4.6} fill="currentColor" /></>,
  metal: <><path d="M24 3L37 14L33 38L24 45L13 36L11 14Z" fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={3} strokeLinejoin="round" /><path d="M24 3L20 18L24 45M20 18L11 14M20 18L37 14" {...S} strokeWidth={2.4} /></>,
  home: <><path d="M33 10.5A17 17 0 1 0 33 37.5" {...S} strokeWidth={3.2} /><path d="M18 24H43M35 15.5L43.5 24L35 32.5" {...S} strokeWidth={3.6} /></>,
} as const satisfies Record<string, ReactNode>;
export type MarkName = keyof typeof MARKS;

export const Mark = ({ name, size = 20 }: { readonly name: MarkName; readonly size?: number }) => <svg className="hf-mark" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{MARKS[name]}</svg>;
/**
 * The mark of a kind of stop, as a plot has them, each another shape: theirs are diamonds, whole where they fight, hollow
 * with somebody in it where they hold one, broken where they are wrecks; a dock is two arms round a berth, the drift a ring
 * that is hardly there, pods are three, a signal is a spike out of the noise, and the way in two posts with a gap. The way out has a bar
 * and a ship across it.
 */
export const STOP_MARK: Readonly<Record<StopKind, MarkName>> = { gate: "gate", fight: "fight", hard: "hard", port: "port", quiet: "quiet", lifeboat: "lifeboat", graveyard: "graveyard", signal: "signal", boss: "boss" };

// ---------------------------------------------------------------------------
// The Orders' ships.

/** A ship as she is seen from far off: her outline and no more. */
export const FoeShape = ({ id, w = 90 }: { readonly id: string; readonly w?: number }) => {
  const url = painted(`foe/${id}`);
  return <span className="hf-foe hf-foe-shape" style={{ width: w, height: w * 0.56, maskImage: url === null ? "linear-gradient(transparent, transparent)" : `url("${url}")` }} />;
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
// People: the whole of them, or small, their face cut out of it. Whoever is not painted yet is a dark pod with the name on it
// (asked for by the lead, 2026-12-23).

/** Somebody's face, small. */
export function Face({ id, size }: { readonly id: string; readonly size: number }) {
  const url = painted(`whole/${id}`), head = HEADS[id];
  const style = { width: size, height: size };
  if (url === null || head === undefined) return <span className="hf-photo hf-photo-back" style={{ ...style, fontSize: size * 0.46 }}><b>{nameOf(id).replace(/^The /, "").charAt(0)}</b></span>;
  const [x, y, wide] = head, w = size / wide;
  return <span className="hf-photo" style={style}><img src={url} alt="" style={{ position: "absolute", maxWidth: "none", width: w, left: size / 2 - x * w, top: size / 2 - y * w }} /></span>;
}
/** The pod somebody lies in, shut and dark. */
const Pod = ({ id, w, h }: { readonly id: string; readonly w: number | string; readonly h: number | string }) => (
  <svg className="hf-pod" viewBox="0 0 220 300" style={{ width: w, height: h }} aria-hidden="true">
    <defs><linearGradient id="hf-pod-hull" x1="0.1" x2="0.95" y1="0.05" y2="0.4"><stop offset="0" stopColor="#c3ccd3" /><stop offset="0.05" stopColor="#77838e" /><stop offset="0.24" stopColor="#333c45" /><stop offset="0.6" stopColor="#141a20" /><stop offset="1" stopColor="#0a0d12" /></linearGradient></defs>
    <path d="M110 6C148 6 166 40 171 92L184 226C186 262 158 292 110 294C62 292 34 262 36 226L49 92C54 40 72 6 110 6Z" fill="url(#hf-pod-hull)" />
    <path d="M47 112H173M39 200H181M110 6V52M74 294V262M146 294V262M58 262H162" fill="none" stroke="#05070a" strokeWidth={2.4} /><path d="M47 114.4H173M39 202.4H181" fill="none" stroke="#ece5d8" strokeOpacity={0.12} strokeWidth={1} />
    <rect x={82} y={62} width={56} height={34} rx={15} fill="#040609" stroke="#6b7680" strokeOpacity={0.6} strokeWidth={2} /><path d="M88 84C90 70 98 66 108 66" fill="none" stroke="#a9c9d6" strokeOpacity={0.35} strokeWidth={2} />
    <circle cx={66} cy={216} r={2.6} fill="var(--game-heat)" />
    <text x={110} y={163} textAnchor="middle" fill="var(--game-bone)" fillOpacity={0.62} style={{ font: "600 15px var(--font-body)", letterSpacing: ".04em" }}>{nameOf(id)}</text>
  </svg>
);
/** Somebody as large as `w` by `h` lets them be, whole, on whatever they are before. */
export function Figure({ id, w, h }: { readonly id: string; readonly w: number | string; readonly h: number | string }) {
  const url = painted(`whole/${id}`);
  return url === null ? <Pod id={id} w={w} h={h} /> : <img className="hf-figure" src={url} alt="" draggable={false} style={{ width: w, height: h }} />;
}
