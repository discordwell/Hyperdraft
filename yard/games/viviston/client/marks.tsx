// The small drawings: hands, containers, the marks of rules and stops, the Orders' ships in outline, and people.

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { StopKind } from "../rules/types.ts";
import { hullPicture } from "../ship-painted/hulls.ts";
import { painted } from "./art.ts";
import { nameOf } from "./engine.ts";
import { IN_PHOTO, IN_WHOLE } from "./heads.ts";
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
  own: <><path d="M25 43A15 15 0 1 1 33.4 16.6A15 15 0 0 1 25 43Z" fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={3} /><circle cx={35.5} cy={12.5} r={8.5} fill="currentColor" /><circle cx={21.5} cy={29} r={4.6} fill="currentColor" /></>,
  metal: <><path d="M24 3L37 14L33 38L24 45L13 36L11 14Z" fill="currentColor" fillOpacity={0.3} stroke="currentColor" strokeWidth={3} strokeLinejoin="round" /><path d="M24 3L20 18L24 45M20 18L11 14M20 18L37 14" {...S} strokeWidth={2.4} /></>,
  home: <><path d="M33 10.5A17 17 0 1 0 33 37.5" {...S} strokeWidth={3.2} /><path d="M18 24H43M35 15.5L43.5 24L35 32.5" {...S} strokeWidth={3.6} /></>,
} as const satisfies Record<string, ReactNode>;
export type MarkName = keyof typeof MARKS;

export const Mark = ({ name, size = 20 }: { readonly name: MarkName; readonly size?: number }) => <svg className="hf-mark" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{MARKS[name]}</svg>;
/** The mark of a kind of stop; a fight has the ships that stand there instead. */
export const STOP_MARK: Readonly<Record<Exclude<StopKind, "fight" | "hard" | "boss">, MarkName>> = { gate: "gate", port: "port", quiet: "quiet", lifeboat: "lifeboat", graveyard: "graveyard", signal: "signal" };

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
// People: the whole of them, or small, their face cut out of it. Of somebody who is not painted yet there is the old
// photograph out of their papers, and without that their first letter.

/** Somebody's face, small. */
export function Face({ id, size }: { readonly id: string; readonly size: number }) {
  const whole = painted(`whole/${id}`);
  const url = whole ?? painted(`face/${id}`);
  const style = { width: size, height: size };
  if (url === null) return <span className="hf-photo hf-photo-back" style={{ ...style, fontSize: size * 0.5 }}><b>{nameOf(id).replace(/^The /, "").charAt(0)}</b></span>;
  const [x, y, wide] = whole === null ? (IN_PHOTO[id] ?? IN_PHOTO.anybody) : (IN_WHOLE[id] ?? IN_WHOLE.anybody);
  const w = size / wide;
  // A photograph has edges, which are not to be seen.
  const from = (at: number): number => (whole === null ? Math.min(0, size / 2 - at * w) : size / 2 - at * w);
  return <span className="hf-photo" data-old={whole === null || undefined} style={style}><img src={url} alt="" style={{ position: "absolute", maxWidth: "none", width: w, left: from(x), top: from(y) }} /></span>;
}
/** Somebody as large as `w` by `h` lets them be: from head to foot where they are painted so. */
export function Figure({ id, w, h }: { readonly id: string; readonly w: number; readonly h: number }) {
  const url = painted(`whole/${id}`);
  return url === null ? <Face id={id} size={Math.min(w, h) * 0.8} /> : <img className="hf-figure" src={url} alt="" style={{ display: "block", width: w, height: h, objectFit: "contain" }} />;
}
/** The whole photograph, out of their papers. */
export function Portrait({ id, w }: { readonly id: string; readonly w: number }) {
  const url = painted(`face/${id}`);
  const size = { width: w, height: w * 1.25 };
  return url === null ? <span className="hf-portrait hf-photo-back" style={{ ...size, fontSize: w * 0.1 }}><b>{nameOf(id)}</b></span> : <span className="hf-portrait" style={{ ...size, backgroundImage: `url("${url}")` }} />;
}
