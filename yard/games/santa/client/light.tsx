// The limit as light: a row of small windows, one for each point of it, that go out one after another as cards use it up and come on in a row when
// it is whole. The same strip stands over the hand, on a card's cost, on the sleeper's screen and at the end of the game. Drawn in the skin's own
// colours by name, so that the skin can draw a cost with it.

import type { CSSProperties } from "react";
import { useRef } from "react";

const LIMIT = 10, WINDOW = 3;
const c = (name: string): string => `var(--game-${name})`;

type Lit = "on" | "off" | "going";

/** One window. `going`: it would go out for the card pointed at, so half of it is dark already. */
function Pane({ is, h, late }: { readonly is: Lit; readonly h: number; readonly late: number }) {
  const w = Math.round(h * 0.72), line = Math.max(1, Math.round(h / 17));
  const cross = (ink: string): string => (h > 14 ? `linear-gradient(${ink} 0 0) 50% 42% / 100% ${line}px no-repeat, linear-gradient(${ink} 0 0) 50% 50% / ${line}px 100% no-repeat, ` : "");
  return (
    <span className="santa-pane" data-on={is !== "off"} data-going={is === "going" ? "" : undefined} style={{ position: "relative", flex: "none", width: w, height: h, background: `${cross(c("night"))}${c("room")}`, outline: is === "going" ? `${line + 0.5}px solid ${c("snow")}` : undefined, "--late": `${late}ms` } as CSSProperties}>
      <i style={{ position: "absolute", inset: 0, background: `${cross(c("light-dark"))}${c("light")}`, opacity: is === "off" ? 0 : 1, clipPath: is === "going" ? "polygon(0 0, 100% 0, 0 100%)" : undefined }} />
    </span>
  );
}

/**
 * The strip: `left` lights on of `of`, the lights `h` px high. `cost`: what the card pointed at would use, whose lights are half out. What
 * changes goes out from the right and comes on from the left, one after another. Nothing in it is told but the number: a page that shows it
 * alone names it by `label`.
 */
export function LimitStrip({ left, of = LIMIT, h = 34, cost = 0, label, style }: { readonly left: number; readonly of?: number; readonly h?: number; readonly cost?: number; readonly label?: string; readonly style?: CSSProperties }) {
  // What stood before the last change, for as long as nothing else changes: a delay that changed under a light just lit put it out again.
  const was = useRef({ left, before: left });
  if (was.current.left !== left) was.current = { left, before: was.current.left };
  const { before } = was.current;
  const n = Math.max(of, left), gap = Math.max(2, Math.round(h / 5)), pad = Math.max(2, Math.round(h / 6));
  // As they are heard (music/heard.ts `lights`).
  const late = (i: number): number => (left > before ? Math.max(0, i - before) * 38 : Math.max(0, before - 1 - i) * 62);
  return (
    <span {...(label === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": label })} style={{ display: "inline-flex", gap, padding: pad, background: c("ink"), ...style }}>
      {Array.from({ length: n }, (_, i) => <Pane key={i} h={h} late={late(i)} is={i >= left ? "off" : i >= left - cost ? "going" : "on"} />)}
    </span>
  );
}

/** A card's cost: the number and as many lights, dark where the card cannot be played (the shell marks the face; skin.tsx). */
export function Cost({ n }: { readonly n: number | string | null }) {
  if (n === null) return null;
  const lights = typeof n === "number" ? Math.min(n, 5) : 0;
  return (
    <span className="santa-cost display" style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 3, height: 27, padding: "0 5px", background: c("ink"), color: n === 0 ? c("snow") : c("light"), fontSize: 25, lineHeight: 1 }}>
      {n}
      {lights > 0 && <span aria-hidden="true" style={{ display: "grid", gridTemplateRows: "8px 8px", gridAutoFlow: "column", gap: 2 }}>{Array.from({ length: lights }, (_, i) => <i key={i} style={{ width: 6, background: "currentColor", ...(lights === 1 ? { gridRow: "span 2" } : {}) }} />)}</span>}
    </span>
  );
}

/** Turns till the limit is whole again, this one counted, as words. */
export const wholeIn = (turns: number): string => (turns <= 1 ? "next turn" : `in ${turns} turns`);

/** The clock: three strokes, the full turn at the top, the middle and the dry one. What is gone of it is dark; the hand only ever goes on. */
export function Clock({ turn, left, size }: { readonly turn: number; readonly left: number; readonly size: number }) {
  const gone = WINDOW - left, at = (deg: number, r: number): string => `${24 + r * Math.sin((deg * Math.PI) / 180)} ${24 - r * Math.cos((deg * Math.PI) / 180)}`, to = gone * 120;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "none", overflow: "visible" }}>
      <circle cx="24" cy="24" r="21" fill={c("snow")} stroke={c("ink")} strokeWidth="4" />
      {gone > 0 && <path d={`M24 24L${at(0, 19)}A19 19 0 ${to > 180 ? 1 : 0} 1 ${at(to, 19)}Z`} fill={c("mid")} />}
      {[0, 120, 240].map((d) => <path key={d} d={`M${at(d, 12)}L${at(d, 19)}`} stroke={c("ink")} strokeWidth="4.5" />)}
      <path className="santa-hand" d="M20.500 30L24 5L27.500 30Z" fill={c("red")} stroke={c("ink")} strokeWidth="1.800" strokeLinejoin="round" style={{ transformOrigin: "24px 24px", transform: `rotate(${Math.max(0, turn - 1) * 120}deg)` }} />
      <circle cx="24" cy="24" r="3.4" fill={c("ink")} />
    </svg>
  );
}
