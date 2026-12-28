// The small drawings: hands, containers, the marks of rules and stops, ships in outline, and people.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { StopKind } from "../rules/types.ts";
import { wanted } from "../look/wanted.ts";
import { Node } from "./node.tsx";
import { url } from "../look/art.ts";
import { FACES, shotOf } from "../look/people.ts";
import { useSoftly } from "../look/softly-page.ts";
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

/** A container that is not there: its side is two doors, and behind them it is hollow. */
const Hollow = ({ paint, size }: { readonly paint: string; readonly size: number }) => (
  <svg className="hf-box" viewBox="0 0 34 20" width={size * 1.7} height={size} aria-hidden="true" data-lacks="true">
    <rect x={0.6} y={0.6} width={32.8} height={18.8} rx={0.8} fill="#0b1013" />
    <path d="M1.4 18.8L8.4 13.8H25.6L32.6 18.8Z" fill="#34444a" /><path d="M8.4 5.2H25.6V13.8H8.4Z" fill="#172024" /><path d="M1 1L8.4 5.2M33 1L25.6 5.2" stroke="#4a5b61" strokeWidth={0.7} />
    <rect x={1} y={1} width={32} height={18} fill="none" stroke={paint} strokeWidth={1.3} />
    {[0, 1].map((n) => <g key={n} className="hf-leaf" data-side={n}><rect x={0.6 + 16.4 * n} y={0.6} width={16.4} height={18.8} fill={paint} /><path d={[4, 7.6, 11.2, 14.8].map((x) => `M${x + 16.2 * n} 3.5V16.5`).join("")} stroke="#00000038" strokeWidth={1.3} /><path d={`M${0.6 + 16.4 * n} 1.6h16.4`} stroke="#ffffff50" strokeWidth={1.6} /></g>)}
  </svg>
);
/** A container as it lies in the bar, long, with its doors at the right end. */
export const Lying = ({ paint, w, h }: { readonly paint: string; readonly w: number; readonly h: number }) => (
  <svg className="hf-box" viewBox="0 0 66 26" width={w} height={h} preserveAspectRatio="none" aria-hidden="true">
    <rect width={66} height={26} fill={paint} /><path d="M0 2.4H66" stroke="#ffffff50" strokeWidth={3} /><path d="M7 6V21M13.5 6V21M20 6V21M26.5 6V21M33 6V21M39.5 6V21M46 6V21" stroke="#00000040" strokeWidth={2.4} /><path d="M53 1V25M59.5 5V21" stroke="#00000058" strokeWidth={1.8} />
  </svg>
);
/** A shipping container, seen from its side: the one in this rack of so many. */
export function Box({ i, racks, paint: own, size = 20, gone = false, lacks = false }: { readonly i: number; readonly racks?: number | undefined; /** Not the colour of that rack but this one. */ readonly paint?: string | undefined; readonly size?: number; readonly gone?: boolean; /** She has not got it (`short.tsx`). */ readonly lacks?: boolean }) {
  const paint = own ?? boxPaint(i, racks);
  if (lacks) return <Hollow paint={paint} size={size} />;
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
const dot = (x: number, y: number, r: number, faint?: number): ReactNode => <path d={`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`} fill="currentColor" fillOpacity={faint} />;
const MARKS = {
  blood: <path d="M24 4C31 15 38 22 38 31A14 14 0 0 1 10 31C10 22 17 15 24 4Z" fill="currentColor" />,
  lamp: <><path d="M8 8H15V15H8ZM20.5 8H27.5V15H20.5ZM33 20.5H40V27.5H33ZM8 20.5H15V27.5H8ZM20.5 20.5H27.5V27.5H20.5ZM20.5 33H27.5V40H20.5ZM33 33H40V40H33Z" fill="currentColor" /><path d="M33 8H40V15H33ZM8 33H15V40H8Z" fill="currentColor" fillOpacity={0.28} /></>,
  day: <><circle cx={24} cy={24} r={17} {...S} /><path d="M24 7A17 17 0 0 1 24 41A24 24 0 0 0 24 7Z" fill="currentColor" stroke="currentColor" strokeWidth={2.6} strokeLinejoin="round" /></>,
  gate: <path d="M10 6V42M38 6V42M10 24H17M38 24H31" {...S} strokeWidth={4} />,
  port: <><path d="M24 4V10M24 10L9 21M24 10L39 21" {...S} /><rect x={6} y={21} width={36} height={20} rx={1.6} fill="currentColor" fillOpacity={0.22} {...{ stroke: "currentColor", strokeWidth: 2.8 }} /><path d="M14 26V36M20.7 26V36M27.3 26V36M34 26V36" {...S} /></>,
  quiet: <><path d="M29 7A17.4 17.4 0 1 0 41.6 30.6A14.6 14.6 0 0 1 29 7Z" fill="currentColor" fillOpacity={0.22} stroke="currentColor" strokeWidth={2.8} strokeLinejoin="round" />{dot(37.5, 14, 1.9)}{dot(42.5, 21, 1.3)}</>,
  lifeboat: <><rect x={3} y={13} width={42} height={22} rx={11} fill="currentColor" fillOpacity={0.18} stroke="currentColor" strokeWidth={2.8} />{dot(13.5, 24, 4)}{dot(24, 24, 4)}{dot(34.5, 24, 4)}</>,
  graveyard: <path d="M29.6 3.4L33.4 16.6L28.8 20.6L25.6 16.4L22.6 21.4L23.6 13.4ZM15.2 25.4L19.2 22.4L22.6 28.4L27 24L30.4 27.6L41 41.6L28.6 37.4L26.4 44L22 39.8L17 42.8L15.6 35.8L3.6 37.4Z" fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />,
  signal: <>{dot(24, 24, 4.6)}<path d="M15.4 15.4A12.2 12.2 0 0 0 15.4 32.6M32.6 15.4A12.2 12.2 0 0 1 32.6 32.6M9.2 9.2A21 21 0 0 0 9.2 38.8M38.8 9.2A21 21 0 0 1 38.8 38.8" {...S} strokeWidth={3.2} /></>,
  fight: <path d="M24 3L28.4 20.4L43 37.4L30.4 34.6L28.6 41.4L24 37.6L19.4 41.4L17.6 34.6L5 37.4L19.6 20.4Z" fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />,
  hard: <>{dot(24, 20.4, 5, 0.5)}<path d="M13.6 40C13.6 26 34.4 26 34.4 40Z" fill="currentColor" fillOpacity={0.5} /><rect x={6.4} y={6.4} width={35.2} height={35.2} rx={3.4} {...S} strokeWidth={3.6} /><path d="M15.2 7V41M24 7V41M32.8 7V41" {...S} strokeWidth={3} /></>,
  boss: <><path d="M5 5V43M43 5V43" {...S} strokeWidth={4} /><path d="M24 8L27.2 20.6L37.4 33L28.6 31L27.4 36L24 33.2L20.6 36L19.4 31L10.6 33L20.8 20.6Z" fill="currentColor" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" /></>,
  undo: <path d="M17 9L7 18L17 27M8 18H28A12 12 0 0 1 28 42H20" {...S} strokeWidth={4} />,
  go: <path d="M8 24H38M27 12L39 24L27 36" {...S} strokeWidth={4} />,
  close: <path d="M12 12L36 36M36 12L12 36" {...S} strokeWidth={4} />,
  sound: <><path d="M6 18V30H14L25 39V9L14 18Z" fill="currentColor" /><path d="M31 17A10 10 0 0 1 31 31M36 11A18 18 0 0 1 36 37" {...S} strokeWidth={3.4} /></>,
  mute: <><path d="M6 18V30H14L25 39V9L14 18Z" fill="currentColor" /><path d="M32 18L43 30M43 18L32 30" {...S} strokeWidth={3.4} /></>,
  map: <><path d="M10 37L20 22L38 31M20 22L33 9" {...S} strokeWidth={3.2} />{dot(10, 37, 5.4)}{dot(20, 22, 5.4)}{dot(38.4, 31.4, 5.4)}{dot(33.6, 9, 5.4)}</>,
  settings: <path d="M8 14H40M8 24H40M8 34H40M17 9V19M31 19V29M20 29V39" {...S} strokeWidth={3.6} />,
  // Her outline: a blunt head to the right and two sails at the stern, nothing else. Ribs or arms on it, small and dark, make an insect (seen so by a fresh player, 2026-12-23).
  her: <path d="M9 25.4L18 20.4C25 16.4 36 15.4 43 17.4C46.6 18.4 47.4 21 47.4 25.4S46.6 32.4 43 33.4C36 35.4 25 34.4 18 30.4ZM17 20.4L1 7L25 16.8ZM17 30.4L1 43.8L25 34Z" fill="currentColor" />,
  lock: <><rect x={11} y={21} width={26} height={20} fill="currentColor" /><path d="M16 21V15A8 8 0 0 1 32 15V21" {...S} strokeWidth={3.6} /></>,
  /** One more hand of hers. */
  hand: <g transform="translate(3 1)">{HAND}</g>,
  own: <><path d="M25 43A15 15 0 1 1 33.4 16.6A15 15 0 0 1 25 43Z" fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={3} /><circle cx={35.5} cy={12.5} r={8.5} fill="currentColor" /><circle cx={21.5} cy={29} r={4.6} fill="currentColor" /></>,
  metal: <><path d="M24 3L37 14L33 38L24 45L13 36L11 14Z" fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={3} strokeLinejoin="round" /><path d="M24 3L20 18L24 45M20 18L11 14M20 18L37 14" {...S} strokeWidth={2.4} /></>,
  home: <><path d="M33 10.5A17 17 0 1 0 33 37.5" {...S} strokeWidth={3.2} /><path d="M18 24H43M35 15.5L43.5 24L35 32.5" {...S} strokeWidth={3.6} /></>,
} as const satisfies Record<string, ReactNode>;
export type MarkName = keyof typeof MARKS;

export const Mark = ({ name, size = 20 }: { readonly name: MarkName; readonly size?: number }) => <svg className="hf-mark" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{MARKS[name]}</svg>;
/**
 * The mark of a kind of stop, in the same soft hand: a warship seen from above where they fight, somebody behind bars on a
 * prison ship, the same warship in two where wrecks lie and between two posts on the way out; a container on its hook at a
 * dock, a moon for the drift, a pod with three in it, a call that goes out both ways.
 */
export const STOP_MARK: Readonly<Record<StopKind, MarkName>> = { gate: "gate", fight: "fight", hard: "hard", port: "port", quiet: "quiet", lifeboat: "lifeboat", graveyard: "graveyard", signal: "signal", boss: "boss" };
const FOUGHT: ReadonlySet<StopKind> = new Set(["fight", "hard", "boss"]);
/** That mark on its round badge, wine where they fight and sea-green elsewhere: on the chart, and wherever the wiki shows a stop. A page may set another `--rim` and `--ring` round it. */
export function StopBadge({ kind, size, className, whose }: { readonly kind: StopKind; readonly size: number; readonly className?: string; readonly whose?: string | undefined }) {
  // Painted, as they lie on the way in this look (asked for so, 2026-12-23).
  if (wanted) return <Node kind={kind} size={size} className={className} whose={whose} />;
  const [ink, rim] = FOUGHT.has(kind) ? ["#6f1d3b", "rgb(111 29 59 / .75)"] : ["#1c6863", "rgb(28 104 99 / .7)"];
  const style: CSSProperties = { display: "inline-grid", placeItems: "center", flex: "none", width: size, height: size, borderRadius: "52% 48% 50% 50%", color: ink, background: "radial-gradient(circle at 36% 28%, #fff, #ebe4d8 70%)", boxShadow: `0 0 0 var(--ring, 1.6px) var(--rim, ${rim}), 0 4px 9px rgb(20 33 31 / .36)` };
  return <span className={className} data-whose={whose} style={style}><Mark name={STOP_MARK[kind]} size={size * 0.62} /></span>;
}

// ---------------------------------------------------------------------------
// People: the whole of them, or small, their face cut out of it. Whoever is not painted yet is a dark pod with the name on it
// (asked for by the lead, 2026-12-23).

/** The picture of somebody, and where their head is in it. The new look has its own of some (look/people.ts). */
export function seen(id: string): { readonly src: string | null; readonly head: (typeof HEADS)[string] | undefined } {
  const shot = wanted ? shotOf(id) : null;
  return shot === null ? { src: painted(`whole/${id}`), head: HEADS[id] } : { src: url(shot.file), head: shot.round };
}
const Cut = ({ src, size, style }: { readonly src: string; readonly size: number; readonly style: CSSProperties }) => <span className="hf-photo" style={{ width: size, height: size }}><img src={src} alt="" draggable={false} style={{ position: "absolute", maxWidth: "none", ...style }} /></span>;
/** A face that is cut out already (`look/people.ts` FACES). */
export function Small({ id, size }: { readonly id: string; readonly size: number }) { const [src] = useSoftly([url(`face-${id}`)]); return <Cut src={src!} size={size} style={{ inset: 0, width: size, height: size }} />; }
/** Somebody's face, small. */
export function Face({ id, size }: { readonly id: string; readonly size: number }) {
  if (wanted && id in FACES) return <Small id={id} size={size} />;
  const { src, head } = seen(id);
  if (src === null || head === undefined) return <span className="hf-photo hf-photo-back" style={{ width: size, height: size, fontSize: size * 0.46 }}><b>{nameOf(id).replace(/^The /, "").charAt(0)}</b></span>;
  const [x, y, wide] = head, w = size / wide;
  return <Cut src={src} size={size} style={{ width: w, left: size / 2 - x * w, top: size / 2 - y * w }} />;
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
/** Somebody as large as `w` by `h` lets them be: whole, on whatever they are before, or down to the waist in the window of their pod. */
export function Figure({ id, w, h }: { readonly id: string; readonly w: number | string; readonly h: number | string }) {
  const { src: url, head } = seen(id), style = { width: w, height: h };
  if (url === null) return <Pod id={id} w={w} h={h} />;
  if (head?.[3] === "waist") return <span className="hf-figure hf-window" style={style}><span><img src={url} alt="" draggable={false} /></span></span>;
  return <img className="hf-figure" src={url} alt="" draggable={false} style={style} />;
}
