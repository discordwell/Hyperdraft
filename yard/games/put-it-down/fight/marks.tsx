// What five keys of 12-24 show on the landing: how many times a hit of his counts, beside his number; what noise each crate would make that falls off; the floor
// under an end that can be put down there; and beside the rungs of both ladders whoever would be halved if one stopped at that one.

import { useMemo } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { INK } from "../client/skin.tsx";
import type { Fit } from "../client/phone.ts";
import { type Body, ENDS, type End, type Fight, blowOf, halvedAt, isThing, lowest } from "./beam.ts";
import { Head } from "./lift.tsx";
import { type Lay, type Two, lain, onLid, yOf } from "./moves.ts";

/** An iron weight with how many times it counts. In a box of 36 by 36. */
export const iron = (n: number): string => `<path d="M18 2.5a5 5 0 0 1 4.6 7H27.5L34 33.5H2L8.5 9.5H13.4a5 5 0 0 1 4.6-7Z" fill="${INK.lacquer}" stroke="${INK.ivory}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="18" cy="7.4" r="1.9" fill="${INK.ivory}"/><text x="17.5" y="28.5" text-anchor="middle" font-family="var(--font-display, inherit)" font-size="17" fill="${INK.ivory}">${"\u00d7"}${n}</text>`;
/** How many times a hit of his counts now, for whoever is on the lid; null where it counts once. */
export const blows = (f: Fight, w: Body): number | null => (f.just.heavy === 0 || w.place < 0 || blowOf(f, w) < 2 ? null : blowOf(f, w));
/** At the corner of what he says, or on a crate. */
export const Iron = ({ n, x, y, size = 38 }: { readonly n: number; readonly x: number | string; readonly y: number | string; readonly size?: number }) => <span aria-hidden="true" data-iron={n} className="display" style={{ position: "absolute", left: x, top: y, width: size, height: size, zIndex: 1, pointerEvents: "none" }}><svg width={size} height={size} viewBox="0 0 36 36" style={{ display: "block", overflow: "visible" }} dangerouslySetInnerHTML={{ __html: iron(n) }} /></span>;

/** `crashes`: what each crate would take off everybody that falls off with what is held. */
export function Marks({ l, f, now, lies, fit, acts, crashes }: { readonly l: Lay; readonly f: Fight; /** With the key in the hand, or what is held. */ readonly now: Fight; /** How high both ends stand as they are drawn. */ readonly lies: Two; readonly fit: Fit; /** The player can act. */ readonly acts: boolean; readonly crashes: readonly { readonly uid: string; readonly n: number }[] }) {
  const { q } = fit, h: Two = lain({ h: lies }), on = (w: Body): { readonly x: number; readonly y: number } => onLid(l, h, w.place);
  /** Before the throw it is asked with the key in the hand too; once a throw is held there is none left, and it stands as it was. */
  const asks = now.just.halves > 0 && now.tips > 0 ? now : f, stops = useMemo(() => (acts ? halvedAt(asks) : []), [acts, asks]);
  return (
    <>
      {f.who.filter((w) => isThing(w) && w.place >= 0).map((w) => ((at, n) => n !== null && <Iron key={w.uid} n={n} x={at.x - 17 * q} y={at.y - 50 * q} size={34 * q} />)(on(w), blows(now, w)))}
      {crashes.map(({ uid, n }) => ((w) => w !== undefined && (({ x, y }) => (
        <span key={uid} data-crash={uid} aria-hidden="true" className="display" style={{ position: "absolute", left: x, top: y - 34, transform: `translate(-50%, -50%) scale(${q})`, display: "inline-flex", alignItems: "center", gap: 3, height: 32, padding: "0 8px 0 5px", borderRadius: 16, background: INK.lacquer, color: INK.ivory, border: `3px solid ${INK.ivory}`, fontSize: 21, lineHeight: 1, whiteSpace: "nowrap", zIndex: 8, pointerEvents: "none" }}><Glyph name="racket" size={22} />{n}</span>
      ))(on(w)))(f.who.find((w) => w.uid === uid && w.place >= 0)))}
      {ENDS.filter((e) => lowest(now, e) === 0 && (lies[e] === 0 || (acts && now.tips > 0))).map((e) => <Ground key={e} l={l} e={e} n={now.just.floor} lies={lies[e] === 0} q={q} />)}
      {ENDS.map((e) => <Stops key={e} l={l} e={e} stops={stops.filter((s) => s.end === e)} f={asks} fit={fit} />)}
    </>
  );
}

/** The floor under an end, gold as every place is that takes something, and how often a slide down to it counts. */
const Ground = ({ l, e, n, lies, q }: { readonly l: Lay; readonly e: End; readonly n: number; readonly lies: boolean; readonly q: number }) => (
  <span aria-hidden="true" data-ground={e} style={{ position: "absolute", left: e === 0 ? l.x[0] - 8 : l.x[1] - 132, top: l.floor - 1, width: 140, height: 9, borderRadius: 5, background: "var(--focus)", boxShadow: `0 0 0 2px ${INK.lacquer}`, zIndex: 1, pointerEvents: "none" }}>
    {!lies && <span style={{ position: "absolute", left: 0, right: 0, bottom: 9, height: 46, background: "linear-gradient(0deg, var(--focus), transparent)", opacity: 0.6 }} />}
    <span className="display" style={{ position: "absolute", ...(lies ? { top: -12, [e === 0 ? "left" : "right"]: 148, transform: `scale(${q})`, transformOrigin: e === 0 ? "0 50%" : "100% 50%" } : { left: "50%", top: -34, transform: `translateX(-50%) scale(${q})`, transformOrigin: "50% 100%" }), display: "inline-flex", alignItems: "center", gap: 4, padding: "0 8px 0 5px", height: 28, borderRadius: 7, background: "var(--focus)", color: INK.lacquer, border: `2px solid ${INK.lacquer}`, fontSize: 19, lineHeight: 1, whiteSpace: "nowrap" }}><Glyph name="stands" size={20} />{`\u00d7 ${n}`}</span>
  </span>
);

/** Beside the ladder, away from the piano: a line from the rung to the heads of those who would want it half as much if the end were pulled just there. The rungs lie closer than the heads are high, so those of the next rung stand further out. */
function Stops({ l, e, stops, f, fit }: { readonly l: Lay; readonly e: End; readonly stops: ReturnType<typeof halvedAt>; readonly f: Fight; readonly fit: Fit }) {
  const { q, k } = fit, wide = k === 1 ? 44 : 66, out = e === 0 ? -1 : 1, edge = e === 0 ? l.x[0] - 78 - wide - 8 : l.x[1] + 78 + wide + 8, size = 30 * q;
  let far = 10;
  return (
    <>
      {[...stops].sort((a, b) => b.to - a.to).map(({ to, uids }) => {
        const y = yOf(l, to), from = far, all = uids.flatMap((uid) => f.who.find((w) => w.uid === uid) ?? []), long = from + all.length * (size + 2);
        far = long + 6;
        return (
          <span key={to} data-stops={`${e}-${to}`} data-who={uids.join(" ")} aria-hidden="true" style={{ position: "absolute", left: edge, top: y, width: 0, height: 0, zIndex: 4, pointerEvents: "none" }}>
            <span style={{ position: "absolute", top: -2.5, [out < 0 ? "right" : "left"]: -wide - 6, width: wide + 6 + from + 2, height: 5, borderRadius: 3, background: "var(--focus)", boxShadow: `0 0 0 1.5px ${INK.lacquer}` }} />
            {all.map((w, i) => <span key={w.uid} style={{ position: "absolute", top: -size / 2, [out < 0 ? "right" : "left"]: from + i * (size + 2), width: size, height: size, boxSizing: "border-box", borderRadius: "50%", overflow: "hidden", background: INK.ivory, border: "3px solid var(--focus)", boxShadow: `0 0 0 1.5px ${INK.lacquer}`, display: "grid", placeItems: "center" }}><Head id={w.id} size={size - 5} /></span>)}
          </span>
        );
      })}
    </>
  );
}
