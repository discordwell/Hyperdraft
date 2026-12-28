// A painted picture that does what it says once, as it comes up, and lies still after it (what each does: acts.ts); and
// how one gives way to the next in the same frame: the figures go off to the left and the next come in behind them, on
// the field that stays; or, where it is the same place, only who is in it changes. Nothing waits for any of it.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Act, At, Part } from "./acts.ts";
import { stillOf } from "../../../../packages/shell/src/art/coming.ts";
import { usePainting } from "../book/Painting.tsx";
import { soon } from "../stage/ahead.ts";
import { LEAVES } from "../stage/leaves.ts";
import { ACTS, lasts } from "./acts.ts";
import { usePace } from "./goes.tsx";
import { Lively } from "./lively.tsx";
import { LIVES } from "./lives.ts";
import { PLATES, SHAPES } from "./pictures.ts";
import { PASSES } from "./times.ts";

/** The measure a picture is cut in: so wide, and as high as it is for that. */
const W = 2000;
const at = ([x, y]: At, h: number): string => `${((100 * x) / W).toFixed(3)}% ${((100 * y) / h).toFixed(3)}%`;
export const cutTo = (h: number, ...loops: readonly (readonly At[])[]): string => `polygon(evenodd, ${loops.flat().map((p) => at(p, h)).join(", ")})`;

export const pinned = (pin: At, h: number): CSSProperties => ({ transformOrigin: at(pin, h) });

/** The picture, how high it is in its own measure, that measure in px, how fast it goes, and whether it is there to go at all. */
export const Playing = createContext<{ readonly url: string; readonly h: number; readonly u: number; readonly pace: number; readonly on: boolean }>({ url: "", h: W, u: 1, pace: 1, on: false });

/** The painted picture that a picture of the story is, or is made out of. */
export const paintedAs = (picture: string): string => ACTS[picture]?.on ?? picture;
const laidIn = (p: Part): readonly string[] => [...(p.lays === undefined ? [] : [LEAVES[p.lays.of]!.url]), ...(p.parts ?? []).flatMap(laidIn)];
/** The files of a picture of the story: the painted one, and what of the fight is laid into it. */
export const filesOf = (picture: string): readonly (string | undefined)[] => [PLATES[paintedAs(picture)], ...(ACTS[picture]?.parts ?? []).flatMap(laidIn)];

/** What of the fight lies in it. */
function Laid({ lays: { of, at: [x, y], w, turned }, h }: { readonly lays: NonNullable<Part["lays"]>; readonly h: number }): ReactNode {
  const pic = LEAVES[of]!;
  return <img src={pic.url} alt="" draggable={false} style={{ inset: "auto", left: `${(100 * x) / W}%`, top: `${(100 * y) / h}%`, width: `${(100 * w) / W}%`, height: `${(100 * w * pic.h) / pic.w / h}%`, ...(turned === true ? { transform: "scaleX(-1)" } : {}) }} />;
}

/** How far down the picture a piece begins (0) or ends (1), in percent. */
const bared = (cut: readonly At[], end: 0 | 1, h: number): number => (100 * (end === 0 ? Math.min : Math.max)(...cut.map(([, y]) => y))) / h;

export function Piece({ part, children }: { readonly part: Part; readonly children?: ReactNode }): ReactNode {
  const { url, h, u, pace, on } = useContext(Playing), el = useRef<HTMLDivElement>(null), { cut, from, pin, does, within, bares } = part;
  useLayoutEffect(() => {
    if (el.current === null || pace === 0 || (does === undefined && bares === undefined)) return;
    const px = (how: string): string => how.replace(/(-?[\d.]+)u\b/g, (_, n: string) => `${Number(n) * u}px`);
    const frames: Keyframe[] = does !== undefined ? does.frames.map((f) => (typeof f === "string" ? { transform: px(f) } : { offset: f[0], transform: px(f[1]) })) : [{ clipPath: `inset(${bared(cut!, 0, h)}% 0 0 0)` }, { clipPath: `inset(${bared(cut!, 1, h)}% 0 0 0)` }];
    const { after, ms } = (does ?? bares)!, a = el.current.animate(frames, { delay: after * pace, duration: ms * pace, easing: does?.ease ?? "linear", fill: "both", ...(does?.over === undefined ? {} : { iterations: Infinity, direction: "alternate" as const }) });
    if (!on) a.pause();
    return () => a.cancel();
  }, [on, u, pace]);
  const style: CSSProperties = { ...(pin === undefined ? {} : { transformOrigin: at(pin, h) }), ...(within === undefined ? {} : { clipPath: cutTo(h, within) }) };
  return (
    <div ref={el} style={style}>
      {cut !== undefined && <div style={{ clipPath: cutTo(h, cut) }}><img src={url} alt="" draggable={false} {...(from === undefined ? {} : { style: { transform: `translate(${(-100 * from[0]) / W}%, ${(-100 * from[1]) / h}%)` } })} /></div>}
      {part.lays !== undefined && <Laid lays={part.lays} h={h} />}
      {part.parts?.map((p, i) => <Piece key={i} part={p} />)}
      {children}
    </div>
  );
}

const holes = (p: Part): readonly (readonly At[])[] => (p.hole !== undefined ? [p.hole] : p.cut !== undefined ? (p.from === undefined ? [p.cut] : []) : (p.parts ?? []).flatMap(holes));
/** A hair, in dots of the screen, and in the picture's own measure at most. */
const HAIR = 0.6, HAIR_MOST = 6;
/**
 * A loop a hair smaller all round, or with `out` two larger; `u`: the picture's own measure in px. Where two are cut to the same
 * line, what lies behind both shines through between them: a pale slit across a neck, a line across Loy's shins, the outline of
 * a shell that was carried off (2026-12-28). So a hole is a hair smaller than what lies in it, or what shows in it is larger.
 */
export function hair(cut: readonly At[], u: number, out = false): readonly At[] {
  const by = Math.min(HAIR_MOST, ((out ? 2 : 1) * HAIR) / u / (globalThis.devicePixelRatio || 1)), next = (i: number): At => cut[(i + 1) % cut.length]!;
  const round = (out ? -1 : 1) * Math.sign(cut.reduce((s, [x, y], i) => s + x * next(i)[1] - y * next(i)[0], 0));
  /** Square to each side, and into the loop. */
  const into = cut.map(([x, y], i): At => { const [x1, y1] = next(i), l = Math.hypot(x1 - x, y1 - y) || 1; return [(-round * (y1 - y)) / l, (round * (x1 - x)) / l]; });
  return cut.map(([x, y], i): At => { const [ax, ay] = into[(i || cut.length) - 1]!, [bx, by1] = into[i]!, k = by / Math.max(0.6, 1 + ax * bx + ay * by1); return [x + k * (ax + bx), y + k * (ay + by1)]; });
}
/** The picture without its pieces: a sheet of its size with their holes in it. */
export const left = (out: readonly (readonly At[])[], h: number): string => cutTo(h, [[0, 0], [W, 0], [W, h], [0, h], [0, 0]], ...out.map((hole) => [...hole, hole[0]!, [0, 0] as const]));

function Pieces({ act, url, h, u }: { readonly act: Act; readonly url: string; readonly h: number; readonly u: number }): ReactNode {
  return (
    <Piece part={act.all ?? {}}>
      {act.under.map((p, i) => <Piece key={`u${i}`} part={p} />)}
      <div style={{ clipPath: left(act.parts.flatMap(holes).map((hole) => hair(hole, u)), h) }}><img src={url} alt="" draggable={false} /></div>
      {act.parts.map((p, i) => <Piece key={i} part={p} />)}
    </Piece>
  );
}
/** A picture as it lies when it has done what it does. */
function Done({ of, url, w }: { readonly of: string; readonly url: string; readonly w: number }): ReactNode {
  const act = ACTS[of], h = W / SHAPES[paintedAs(of)]!;
  if (act?.on === undefined) return <img src={url} alt="" draggable={false} />;
  return <Playing.Provider value={{ url, h, u: 0, pace: 0, on: false }}><Pieces act={act} url={url} h={h} u={w / W} /></Playing.Provider>;
}

/** One picture: in pieces for as long as it is at it, and whole from then on, or stirring (lives.ts). */
function Once(props: { readonly of: string; readonly url: string; readonly act: Act; readonly w: number; readonly h: number }): ReactNode {
  const { url, act, w, h } = props, pace = usePace(), [on, setOn] = useState(false), here = usePainting(url, { fit: "fill" });
  // One whose small copy stood there first has been seen as it ends, and lies still.
  const [over, setOver] = useState(pace === 0 || (here.coming && stillOf(url, 0) !== null));
  useEffect(() => {
    let gone = false;
    const come = (file: string): Promise<void> => { const img = new Image(); img.src = file; return img.decode().catch(() => undefined); };
    void Promise.all([url, ...act.parts.flatMap(laidIn)].map(come)).then(() => { if (!gone) setOn(true); });
    return () => { gone = true; };
  }, [url]);
  useEffect(() => {
    if (!on || over) return;
    const t = setTimeout(() => setOver(true), lasts(act) * pace + 60);
    return () => clearTimeout(t);
  }, [on, over]);
  // On the page that stands before the script (packages/shell/src/app/early-story.ts) nothing acts: there it is whole, as it is
  // painted. In its pieces it stood as the act begins, and the King's shell had no crack (seen 2026-12-25).
  if (typeof document === "undefined") return <img src={url} alt="" draggable={false} />;
  const lives = LIVES[props.of];
  if (over && lives !== undefined) return <Lively of={props.of} url={url} w={w} limbs={lives.limbs} whole={lives.whole} style={{ transformOrigin: "50% 100%" }} />;
  // Never half of it: on a slow line each opening picture came down its page from the top, in its pieces (filmed, 2026-12-24).
  const made = act.on !== undefined;
  if (!made && (over || here.coming)) return <img ref={here.ref} src={here.src} alt="" draggable={false} onLoad={here.onLoad} onError={here.onError} style={here.style} />;
  return (
    <Playing.Provider value={{ url, h, u: w / W, pace, on }}>
      {/* One that is made of several is seen when all of them are here. */}
      <div style={made && !on ? { visibility: "hidden" } : undefined}><Pieces act={act} url={url} h={h} u={w / W} /></div>
    </Playing.Provider>
  );
}

export const ACTED_CSS = `
.m-acted { overflow: hidden; } .m-acted div, .m-acted img { position: absolute; inset: 0; width: 100%; height: 100%; }
@keyframes m-goes-off { to { transform: translateX(-100%); } } @keyframes m-comes-on { from { transform: translateX(100%); } } @keyframes m-gives-way { to { opacity: 0; } }
`;

/** The picture `of` in a frame `w` px wide within, after the one that was in it before. `next` is fetched while this one is looked at. */
export function Acted(props: { readonly of: string; readonly url: string; readonly w: number; readonly next?: string | null | undefined }): ReactNode {
  const { of, url, w, next } = props, pace = usePace(), now = useRef({ of, url }), [was, setWas] = useState<{ readonly of: string; readonly url: string } | null>(null);
  if (now.current.of !== of) {
    if (pace > 0) setWas(now.current);
    now.current = { of, url };
  }
  useEffect(() => {
    if (was === null) return;
    const t = setTimeout(() => setWas(null), PASSES.ms * pace);
    return () => clearTimeout(t);
  }, [was]);
  useEffect(() => soon(filesOf(next ?? "")), [next]);
  const act = ACTS[of], same = act?.same === true, how = (name: string): CSSProperties => (was === null || pace === 0 ? {} : { animation: `${name} ${(same ? PASSES.same : PASSES.ms) * pace}ms ${same ? "linear" : "cubic-bezier(.45,.05,.3,1)"} both` });
  return (
    <div className="m-acted" data-of={of}>
      {/* The one that goes lies under who comes in at another place, and over who comes in at the same. */}
      <div key={of} style={same ? {} : how("m-comes-on")}>{act === undefined ? <img src={url} alt="" draggable={false} /> : <Once of={of} url={url} act={act} w={w} h={W / SHAPES[paintedAs(of)]!} />}</div>
      {was !== null && <div key={`was ${was.of}`} style={how(same ? "m-gives-way" : "m-goes-off")}><Done of={was.of} url={was.url} w={w} /></div>}
    </div>
  );
}
