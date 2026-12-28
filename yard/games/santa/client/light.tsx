// The tokens: a row of round chips, one for each, that go out one after another as cards are paid for and come on in a row at a reset. The same strip stands over the hand, on a card's cost, on the sleeper's screen and at the end of the game. Drawn in the skin's own
// colours by name, so that the skin can draw a cost with it.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { CardMark } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";

const LIMIT = 10, WINDOW = 3;
const c = (name: string): string => `var(--game-${name})`;

type Lit = "on" | "off" | "going";

/** One token (the owner, 2026-12-25: tokens, not lights): a plain round chip with a ring in it. `going`: it would go for the card pointed at, so half of it is dark already. */
function Chip({ is, h, late, shrinks }: { readonly is: Lit; readonly h: number; readonly late: number; readonly shrinks: boolean }) {
  const w = Math.round(h * 0.82), line = Math.max(1, Math.round(h / 14)), ring = h > 14 ? { boxShadow: `inset 0 0 0 ${line * 2}px ${c("light")}, inset 0 0 0 ${line * 3}px ${c("light-dark")}` } : {};
  const size: CSSProperties = shrinks ? { flex: "0 1 auto", minWidth: 0, aspectRatio: "1" } : { flex: "none", height: w };
  return (
    <span className="santa-pane" data-on={is !== "off"} data-going={is === "going" ? "" : undefined} style={{ position: "relative", ...size, alignSelf: "center", width: w, borderRadius: "50%", background: c("room"), outline: is === "going" ? `${line + 0.5}px solid ${c("snow")}` : undefined, "--late": `${late}ms` } as CSSProperties}>
      <i style={{ position: "absolute", inset: 0, borderRadius: "50%", background: c("light"), ...ring, opacity: is === "off" ? 0 : 1, clipPath: is === "going" ? "polygon(0 0, 100% 0, 0 100%)" : undefined }} />
    </span>
  );
}

/**
 * The strip: `left` tokens of `of`, in a row `h` px high. `cost`: what the card pointed at would use, whose tokens are half gone. What
 * changes goes out from the right and comes on from the left, one after another. Nothing in it is told but the number: a page that shows it
 * alone names it by `label`. `shrinks`: in a row with no room for all of it the tokens are smaller.
 */
export function LimitStrip({ left, of = LIMIT, h = 34, cost = 0, label, shrinks = false, style }: { readonly left: number; readonly of?: number; readonly h?: number; readonly cost?: number; readonly label?: string; readonly shrinks?: boolean; readonly style?: CSSProperties }) {
  // What stood before the last change, for as long as nothing else changes: a delay that changed under a light just lit put it out again.
  const was = useRef({ left, before: left });
  if (was.current.left !== left) was.current = { left, before: was.current.left };
  const { before } = was.current;
  const n = Math.max(of, left), gap = Math.max(1, Math.round(h / 9)), pad = Math.max(2, Math.round(h / 6));
  // As they are heard (music/heard.ts `lights`).
  const late = (i: number): number => (left > before ? Math.max(0, i - before) * 38 : Math.max(0, before - 1 - i) * 62);
  return (
    <span {...(label === undefined ? { "aria-hidden": true } : { role: "img", "aria-label": label })} style={{ display: "inline-flex", gap, padding: pad, background: c("ink"), ...(shrinks ? { flex: "0 1 auto", minWidth: 0 } : {}), ...style }}>
      {Array.from({ length: n }, (_, i) => <Chip key={i} h={h} shrinks={shrinks} late={late(i)} is={i >= left ? "off" : i >= left - cost ? "going" : "on"} />)}
    </span>
  );
}

/** What pays for so many cards and no more (content/deeds.ts `paying`), each by its sign: antlers, a suitcase, a candle, the tag of a card that costs nothing. */
type Payer = "haiku" | "suitcase" | "candle" | "first" | "free";
const SIGN: Readonly<Record<Payer, string>> = {
  haiku: "M12 21V14M12 15C6 15 4 11 4.500 3M12 15C18 15 20 11 19.500 3M4.800 8.500L1.500 6M6.500 12.500L9.500 7M19.200 8.500L22.500 6M17.500 12.500L14.500 7",
  suitcase: "M3 8H21V20H3ZM9 8V4H15V8M8 8V20M16 8V20", candle: "M8 11H16V21H8ZM12 11V8.500M12 2.500C14.500 5.500 14 8 12 8C10 8 9.500 5.500 12 2.500Z",
  first: "M3 12L10 4H21V20H10ZM10 12H10.500", free: "M3 12L10 4H21V20H10ZM10 12H10.500",
};
/** One of its marks, `h` px high: here still, about to go for the card pointed at, or gone. */
export const Mark = ({ by, h, is = "on" }: { readonly by: Payer; readonly h: number; readonly is?: Lit }) => (
  <svg data-mark={is} width={h * 1.08} height={h} viewBox="-3 -2 30 28" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke={c(is === "off" ? "mid" : "ink")} strokeWidth="2.800" strokeLinejoin="round" strokeLinecap="round" style={{ display: "block", flex: "none", background: is === "off" ? "transparent" : c("ice"), outline: `2px ${is === "off" ? "dashed" : "solid"} ${c(is === "going" ? "snow" : is === "off" ? "mid" : "ink")}`, ...(is === "going" ? { transform: "translateY(-3px)" } : {}) }}><path d={SIGN[by]} /></svg>
);
/** A card's face as the hand gives it: with what would pay for it now (fight.tsx). */
export type PaidFace = { readonly paid?: Payer; /** It stays in the hand from turn to turn. */ readonly pin?: true; /** Why it costs what it does and until when, while it is pointed at. */ readonly why?: readonly string[] };

/** A card's cost: the number and as many tokens, dark where the card cannot be played (the shell marks the face; skin.tsx). `paid`: the mark that would go to it hangs under it. */
export function Cost({ n, paid, pin, gives = null }: { readonly n: number | string | null; readonly paid?: Payer | undefined; readonly pin?: true | undefined; /** Under it (`Gives`). */ readonly gives?: ReactNode }) {
  if (n === null) return null;
  // As many tokens as the number says, or one that says what it counts: twelve were five (a player, 2026-12-27).
  const lights = typeof n === "number" ? (n > 5 ? 1 : n) : 0;
  return (
    <span className="santa-cost display" style={{ position: "relative", flex: "none", display: "inline-flex", alignItems: "center", gap: 3, height: 27, padding: "0 5px", background: c("ink"), color: n === 0 ? c("snow") : c("light"), fontSize: 25, lineHeight: 1 }}>
      {n}
      {lights > 0 && <span aria-hidden="true" style={{ display: "grid", gridTemplateRows: "8px 8px", gridAutoFlow: "column", alignItems: "center", gap: 2 }}>{Array.from({ length: lights }, (_, i) => <i key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "currentColor", ...(lights === 1 ? { gridRow: "span 2" } : {}) }} />)}</span>}
      {pin === true && <svg role="img" aria-label="stays in your hand" width="12" height="19" viewBox="0 0 12 19" style={{ flex: "none" }}><path d="M2 1H10L9 7L11.500 11H0.500L3 7Z" fill={c("snow")} /><path d="M6 11V19" stroke={c("snow")} strokeWidth="2" /></svg>}
      {paid !== undefined && <span role="img" aria-label="costs 0 now" style={{ position: "absolute", left: 2, top: 30, zIndex: 2 }}><Mark by={paid} h={20} /></span>}
      {gives}
    </span>
  );
}

/** Across the foot of the card pointed at: why it costs what it does, and until when. Two lines have room there; more go up over the card. */
export const WhyCost = ({ why }: { readonly why: readonly string[] }) => (
  <span data-region="why-cost" style={{ position: "absolute", left: 0, right: 0, bottom: 0, minHeight: "100%", boxSizing: "border-box", display: "grid", alignContent: "center", padding: "1px 6px 2px", background: c("shade"), borderTop: `2px solid ${c("ink")}`, color: c("ink"), fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, lineHeight: 1.05, letterSpacing: 0, textTransform: "none", textAlign: "center", whiteSpace: "normal" }}>{why.map((w) => <span key={w}>{w}</span>)}</span>
);

/** What a card gives, on its picture where its words have no room (a newcomer, 2026-12-27: "a line or a number on each card"). */
export const Gives = ({ rows, beside }: { readonly rows: readonly (readonly CardMark[])[]; /** The mark of what pays for it hangs there too. */ readonly beside: boolean }) => (rows.length === 0 ? null : (
  <span aria-hidden="true" className="santa-gives display" style={{ position: "absolute", left: beside ? 26 : 0, top: 30, gap: 6, alignItems: "center", padding: "0 4px 1px", background: c("snow"), color: c("ink"), border: `2px solid ${c("ink")}`, fontSize: 16, lineHeight: 1.05, whiteSpace: "nowrap" }}>
    {rows.flat().slice(0, 2).map((m, i) => <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(m.glyph === "hit" ? { color: c("redDark") } : {}) }}><Glyph name={m.glyph ?? "act"} size={13} />{m.text}</span>)}
  </span>
));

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
