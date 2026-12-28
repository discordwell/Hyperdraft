// The nine seats of the lid, and the piano with its lid open: whoever is in it has his legs out of it (beam.ts `Inside`).

import { INK } from "../client/skin.tsx";
import { type Painted, figureOf, painted } from "../client/art.tsx";
import { IDLE, boxAt } from "../client/moving.ts";
import { type Body, PLACES, SEAT } from "./beam.ts";
import { BODY, LEGS_UP, type Lay, type Spot, type Two, onLid, stand } from "./moves.ts";
import { when } from "./times.ts";

/** How far the lid's front edge is under the feet of whoever sits on it, how far its back edge is over them, and how wide the opening is. */
const RIM = 9, BACK = 12, WIDE = 88;
const hole = `M${BODY / 2 - WIDE / 2} ${BODY + RIM}L${BODY / 2 - WIDE / 2 + 9} ${BODY - BACK}H${BODY / 2 + WIDE / 2 - 9}L${BODY / 2 + WIDE / 2} ${BODY + RIM}Z`;
const inner = { position: "absolute", left: 0, top: 0, transformOrigin: "50% 100%", overflow: "visible", pointerEvents: "none" } as const;

/** The part of the lid that has dropped open, up behind the opening; and in it the strings. In the px of the box he stands in. */
const Opening = ({ mark }: { readonly mark: object }) => (
  <svg aria-hidden="true" width={BODY} height={BODY} viewBox={`0 0 ${BODY} ${BODY}`} style={inner} {...mark}>
    <g data-flap="" style={{ transformOrigin: `${BODY / 2}px ${BODY - BACK}px` }}>
      <path d={`M${BODY / 2 - WIDE / 2 + 9} ${BODY - BACK}L${BODY / 2 - WIDE / 2 + 2} ${BODY - BACK - 50}H${BODY / 2 + WIDE / 2 - 2}L${BODY / 2 + WIDE / 2 - 9} ${BODY - BACK}Z`} fill={INK.lacquer} stroke={INK.brass} strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M${BODY / 2 - WIDE / 2 + 17} ${BODY - BACK - 6}L${BODY / 2 - WIDE / 2 + 12} ${BODY - BACK - 42}H${BODY / 2 + WIDE / 2 - 12}L${BODY / 2 + WIDE / 2 - 17} ${BODY - BACK - 6}Z`} fill={INK.stone} />
    </g>
    <path d={hole} fill={INK.hole} stroke={INK.lacquer} strokeWidth={3} strokeLinejoin="round" />
    <g data-strings="" stroke={INK.brass} strokeWidth={1.6}>{[-32, -21, -10, 1, 12, 23, 34].map((x) => <path key={x} d={`M${BODY / 2 + x * 0.82} ${BODY - BACK + 2}L${BODY / 2 + x} ${BODY + RIM - 2}`} />)}</g>
  </svg>
);
/** Where it would open, pale, while the key that opens it is held. */
export const WouldOpen = ({ spot }: { readonly spot: Spot }) => <div aria-hidden="true" data-would-open="" style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(stand(spot)), opacity: 0.8, zIndex: 1, pointerEvents: "none" }}><Opening mark={{}} /></div>;
/** What of a picture is over the front edge of the opening. */
const over = { position: "absolute", left: -BODY, width: 3 * BODY, top: -BODY, height: 2 * BODY + RIM - 4, overflow: "hidden", pointerEvents: "none" } as const;
/** He with his head down among the strings, as far as he is out of it. */
const Legs = ({ p }: { readonly p: Painted }) => <img src={p.url} alt="" draggable={false} style={{ position: "absolute", left: BODY + BODY / 2 - (p.w - (p.mid ?? p.w / 2)), top: 2 * BODY - LEGS_UP, width: p.w, height: p.h, maxWidth: "none", transform: "rotate(180deg)" }} />;

/** Somebody in the piano. `falls`: it is the moment in which it opens under him, and he is seen on it first. */
export function InPiano({ w, falls }: { readonly w: Body; readonly falls: boolean }) {
  const legs = painted(`foe.${w.id}.stands`) ?? figureOf(w.id, "stands"), sat = falls ? (painted(`foe.${w.id}.sits`) ?? painted(`foe.${w.id}.stands`)) : null, slides = falls ? (painted(`foe.${w.id}.falls`) ?? painted(`foe.${w.id}.slides`) ?? sat) : null;
  const { wind, at } = when({ t: "in", uid: w.uid });
  const seen = (p: Painted, from: number, mark: object) => <div key={from} data-from={from} data-tall={p.h - (p.low ?? 0)} style={{ ...over, opacity: 0 }}><img {...mark} src={p.url} alt="" draggable={false} style={{ position: "absolute", left: BODY + BODY / 2 - (p.mid ?? p.w / 2), bottom: RIM - 10 - (p.low ?? 0), width: p.w, height: p.h, maxWidth: "none" }} /></div>;
  return (
    <div data-inside={w.uid} style={{ position: "absolute", inset: 0 }}>
      <Opening mark={{ "data-opens": "" }} />
      {sat !== null && seen(sat, 0, {})}
      {slides !== null && seen(slides, wind, { "data-drops": "" })}
      <div {...(falls ? { "data-from": at, "data-tall": LEGS_UP } : {})} style={over}><div data-legs="" style={{ position: "absolute", inset: 0 }}><div className={IDLE.kicks} style={{ position: "absolute", inset: 0, transformOrigin: `50% ${2 * BODY}px`, animationDelay: `${-(Number(w.uid.slice(1)) * 0.37) % 1.1}s` }}>
        {legs === null ? <svg width={3 * BODY} height={2 * BODY} style={inner}>{[-13, 13].map((x) => <path key={x} d={`M${1.5 * BODY + x} ${2 * BODY}V${2 * BODY - LEGS_UP + 8}h12`} fill="none" stroke={INK.shade} strokeWidth={15} strokeLinejoin="round" />)}</svg> : <Legs p={legs} />}
      </div></div></div>
    </div>
  );
}
/** Whoever was in it is out of it: the opening is seen until it has shut. */
export const Shuts = ({ spot }: { readonly spot: Spot }) => <div aria-hidden="true" data-shuts="" style={{ position: "absolute", left: 0, top: 0, width: BODY, height: BODY, transformOrigin: "50% 100%", transform: boxAt(stand(spot)), opacity: 0, zIndex: 1, pointerEvents: "none" }}><Opening mark={{}} /></div>;

/**
 * The nine seats, as thin marks on the lid, and gold where one counts (asked for so by the owner, 2026-12-24). `marks`: the ones that count, while a key is held that
 * speaks of seats; null while none is. `held`: those that count for as long as something holds, which are gold all the time; `best`: from how many of them a slide counts so many times.
 */
export function Seats({ l, h, marks, held, best, q }: { readonly l: Lay; readonly h: Two; readonly marks: readonly number[] | null; readonly held: readonly number[]; readonly best: (place: number) => boolean; readonly q: number }) {
  const gold = new Set([...held, ...(marks ?? [])]), wide = ((l.x[1] - l.x[0]) / PLACES) * 0.74, high = 13;
  return (
    <>
      {Array.from({ length: PLACES }, (_, p) => p).filter((p) => marks !== null || gold.has(p)).map((p) => (({ x, y, turn }, is) => (
        <span key={p} aria-hidden="true" data-seat={p} data-counts={is ? "" : undefined} style={{ position: "absolute", left: x - wide / 2, top: y - high / 2, width: wide, height: high, boxSizing: "border-box", borderRadius: high / 2, border: `${is ? 3 : 2}px solid ${is ? "var(--focus)" : INK.ivory}`, background: is ? "color-mix(in srgb, var(--focus) 55%, transparent)" : "rgb(23 22 27 / .28)", boxShadow: `0 0 0 1.5px ${INK.lacquer}`, transform: `rotate(${turn}deg)`, opacity: is ? 1 : 0.85, zIndex: 1, pointerEvents: "none" }}>
          {/* On the piano's front under it, so that nobody who sits there is before it. */}
          {best(p) && <span className="display" data-times={SEAT} style={{ position: "absolute", left: "50%", top: high + (q === 1 ? 0 : -2), transform: `translateX(-50%) scale(${q})`, transformOrigin: "50% 0", padding: "0 6px", borderRadius: 6, background: "var(--focus)", color: INK.lacquer, border: `2px solid ${INK.lacquer}`, fontSize: 17, lineHeight: 1.15, whiteSpace: "nowrap" }}>{`\u00d7 ${SEAT}`}</span>}
        </span>
      ))(onLid(l, h, p), gold.has(p)))}
    </>
  );
}
