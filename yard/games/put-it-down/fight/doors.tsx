// What hangs at the doors of a floor. Who is still behind them (beam.ts `nextOnes`): the next one with his number, and those after him small, at the end where the next
// one gets on. It hangs under the bar, out of the way of whoever stands on the landing, and not at all where nobody waits. And on the red door at the left the note of
// the man underneath, which is why they come out of them (../under.md): it falls off as the last of them goes home.

import { type CSSProperties, Fragment, useRef } from "react";
import { useHere } from "../../../packages/shell/src/art/use-coming.ts";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { figureOf, painted } from "../client/art.tsx";
import { BAR_H, usePace } from "../client/parts.tsx";
import { type Fit, phoneFight } from "../client/phone.ts";
import { INK } from "../client/skin.tsx";
import { NOTE } from "../content/says.ts";
import { type Fight, comesNow, isThing, over, onFloor } from "./beam.ts";
import { saysOf } from "./behind.ts";
import { KINDS } from "./foes.ts";
import { noteAt } from "./landings.ts";
import { layIn } from "./moves.ts";

/** One of them, as he is painted standing, his feet cut off by the plate. */
function Head({ id, h }: { readonly id: string; readonly h: number }) {
  const p = figureOf(id, "stands");
  if (p === null) return null;
  const k = (h * 1.75) / p.h;
  return <span style={{ display: "inline-block", position: "relative", width: Math.min(p.w * k, h * 1.15), height: h, overflow: "hidden" }}><img src={p.url} alt="" draggable={false} style={{ position: "absolute", left: "50%", top: 2, width: p.w * k, maxWidth: "none", height: p.h * k, transform: "translateX(-50%)" }} /></span>;
}

/** How it falls: it lets go at one corner, swings on the other, and comes down like a leaf. In ms from the moment in which the last of them turns to go, all of it over before the two throw their arms up. */
const FALLS = { from: 700, ms: 1150 } as const;
const FALLS_CSS = "@keyframes pid-note-falls { 0% { transform: rotate(-3deg) } 9% { transform: rotate(23deg) } 17% { transform: rotate(15deg) } 25% { transform: translate(6px, 8px) rotate(19deg) } 48% { transform: translate(46px, 32%) rotate(-24deg) } 72% { transform: translate(8px, 66%) rotate(20deg) } 100% { transform: translate(30px, calc(100% + var(--lies))) rotate(-8deg) scale(1, .34) } }";

/** The note of the man underneath. It hangs where no number ever is; and while somebody stands before it who has one over his head, or `goes` in this moment and leaves it in the air, it is not seen. */
function Note({ f, goes, top, fit }: { readonly f: Fight; readonly goes: number; readonly top: number; readonly fit: Fit }) {
  const box = useDesignBox()?.size, { busy } = useSnap().shell, pace = usePace(1), p = painted("note.house"), here = useHere(p === null ? [] : [p.url]), tip = useTip({ title: NOTE, line: "" });
  /** An end that is only tried may send the last of them home too: nothing falls before it is so. */
  const fell = useRef(false), won = over(f) === "won";
  fell.current = won && (fell.current || busy);
  // No fight waits for it (the shell's app/whole.ts): it is seen from the moment its picture is here.
  if (box === undefined || p === null || !here) return null;
  const phone = fit.k < 1, rect = phone ? phoneFight(box).rect : { x: 16, y: BAR_H + 12 + (f.lesson ? 96 : 0), w: box.w - 32, h: box.h - 286 - BAR_H - 24 };
  const l = layIn(rect), at = noteAt({ floor: l.floor, wide: rect.w + 2 * rect.x, under: top + 52 * fit.q + 6, q: fit.q, stand: f.who.filter((w) => onFloor(w) && w.side === 0 && !isThing(w) && w.hung !== true).length + goes }, p.w / p.h);
  const down = l.floor + 34 - at.y - at.h, falls: CSSProperties = !fell.current ? {} : pace === 0 ? { opacity: 0 } : { animation: `pid-note-falls ${FALLS.ms * pace}ms cubic-bezier(.4, .1, .6, 1) ${FALLS.from * pace}ms both` };
  return (
    <>
      <style>{FALLS_CSS}</style>
      {/* The box is as high as the note falls, so that the shares of the way down are shares of it. */}
      <div style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: down, pointerEvents: "none", transformOrigin: `50% ${at.h * 0.08}px`, transform: "rotate(-3deg)", ["--lies" as string]: `${at.h * 0.6}px`, ...falls }}>
        <span {...tip} data-note={fell.current ? "falls" : "hangs"} role="img" aria-label={NOTE} style={{ display: "block", width: at.w, height: at.h, pointerEvents: at.seen && !fell.current ? "auto" : "none", opacity: at.seen ? 1 : 0, transition: pace === 0 ? undefined : "opacity .16s", filter: `drop-shadow(-2px 3px 1px rgb(23 22 27 / .45))` }}><img src={p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%" }} /></span>
      </div>
    </>
  );
}

export const Behind = (props: Parameters<typeof Waits>[0]) => <><Note {...props} /><Waits {...props} /></>;
function Waits({ f, was, wide, top, fit }: { readonly f: Fight; /** Without what is held. */ readonly was: Fight; /** How many go by the red door in this moment. */ readonly goes: number; /** From its left edge to its right one. */ readonly wide: readonly [number, number]; readonly top: number; readonly fit: Fit }) {
  const [one, ...rest] = f.waits, tip = useTip(one === undefined ? { title: "", line: "" } : saysOf(f));
  if (one === undefined) return null;
  /** IF HE GOES, I GO: at which end each will come out, for that is whom he goes with; and whose number falls by what is held. */
  const follows = f.stay.third + f.stay.half > 0, at = (w: (typeof f.waits)[number]) => follows && <Glyph name="go" size={17} style={w.side === 0 ? { transform: "scaleX(-1)" } : {}} />;
  const less = (i: number): boolean => f.waits.length === was.waits.length && f.waits[i]!.want < was.waits[i]!.want;
  return (
    <span {...tip} data-behind={f.waits.length} role="img" aria-label={`${KINDS[one.id]!.name} comes out ${comesNow(f) ? "as this turn ends" : "next"} and wants it ${one.want}. ${rest.length} more after that.`} style={{ position: "absolute", top, ...(one.side === 0 ? { left: wide[0] } : { right: `calc(100% - ${wide[1]}px)` }), transform: fit.q === 1 ? undefined : `scale(${fit.q})`, transformOrigin: one.side === 0 ? "0 0" : "100% 0", pointerEvents: "auto", zIndex: 1, display: "inline-flex", alignItems: "center", gap: 8, height: 52, padding: "0 10px 0 8px", borderRadius: 8, background: INK.ivory, color: INK.lacquer }}>
      <Glyph name={comesNow(f) ? "geton" : "door"} size={24} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: "100%" }}><Head id={one.id} h={52} /><b className="display" data-behind-want="0" style={{ fontSize: 22, fontWeight: 400, color: less(0) ? "var(--hot)" : undefined }}>{one.want}</b>{at(one)}</span>
      {rest.map((w, i) => <Fragment key={i}><span style={{ height: 36, alignSelf: "flex-end", opacity: 0.55, filter: "grayscale(1)" }}><Head id={w.id} h={36} /></span>{follows && <span style={{ display: "inline-flex", alignItems: "center", gap: 2, marginLeft: -6 }}><b className="display" data-behind-want={i + 1} style={{ fontSize: 17, fontWeight: 400, color: less(i + 1) ? "var(--hot)" : undefined }}>{w.want}</b>{at(w)}</span>}</Fragment>)}
    </span>
  );
}
