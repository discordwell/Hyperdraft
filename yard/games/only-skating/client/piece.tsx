// The multiplier and its pieces. The multiplier stands at the line's end in ink on the gold of the points it takes. What a
// card would bring to it, or brought, is a piece: ink on the light the page tells everything in that a card would change
// (num.tsx `WOULD_INK`), so that on a card it is in neither ink of the card's own number (signs.tsx: gold for a trick's,
// bone for a plain card's), and a × after it, for that is the number it goes to. The more it is the larger it is. The one
// that makes four of a kind has those four signs over it: they are why it is so large. A piece that takes from the
// multiplier is on the red of whatever gets worse.

import type { CSSProperties, ReactNode, Ref } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { WORSE_INK, WOULD_INK } from "./num.tsx";
import type { Kind } from "./shape.tsx";
import { kindGlyph } from "./shape.tsx";
import { figure } from "./sum.tsx";
import { u } from "./unit.ts";

/** How large a piece is written, in px of the page as drawn. */
export const piecePx = (adds: number): number => Math.min(52, 13 + 15 * Math.abs(adds) ** 0.62);
/** How large the multiplier is: a great one is more than twice a small one. */
export const timesPx = (n: number): number => Math.min(62, 23 + 5.5 * Math.max(0, n - 1) ** 0.8);

/** How wide each of the page's letters is that a number is written in, as a share of their size (skin.tsx draws them a quarter larger than a size says); any other figure is as wide as `any`. */
const LETTER: Readonly<Record<string, number>> = { "+": 0.68, "\u2212": 0.68, "×": 0.57, "1": 0.33, ".": 0.23, M: 0.64, any: 0.48 };
export const wideOf = (text: string): number => [...text].reduce((n, x) => n + (LETTER[x] ?? LETTER["any"]!), 0);
/** The ground at both ends of the letters, together, and how high it is, in shares of their size. */
const ENDS = 0.26, HIGH = 1.02;
/** How wide this is on its ground, in shares of its size. */
export const groundWide = (says: string): number => wideOf(says) + ENDS;
/** The + and the × of a piece, in shares of its number's size: the number is what she looks for, and that it is added is said louder than to what (read as "times 0.75" at first, it seems to make a line smaller). */
const PLUS = 0.9, TIMES = 0.62;
/** The four signs over the number, each and what is between two of them, in shares of its size. */
const FOUR = { sign: 0.4, gap: 0.05, under: 0.03 } as const;
/** What goes off the line with a piece that takes: each of its signs, over the number. */
const OFF = { sign: 0.54, gap: 0.08, under: 0.16 } as const;
const offWide = (n: number): number => ENDS + n * OFF.sign + (n - 1) * OFF.gap;
/** Each of them where they hang two by two. */
const HANGS = 0.5;
const fourWide = ENDS + 4 * FOUR.sign + 3 * FOUR.gap;

const pieceOf = (adds: number): readonly [string, string, string] => [adds < 0 ? "\u2212" : "+", figure(Math.abs(adds)), "\u00d7"];
export const pieceSays = (adds: number): string => pieceOf(adds).join("");
const pieceWide = (adds: number, bare: boolean): number => (([sign, n, times]) => (bare ? 0 : wideOf(sign) * PLUS + wideOf(times) * TIMES) + wideOf(n) + ENDS)(pieceOf(adds));
/** How large a piece is in shares of its letters' size, with the four signs of each kind it brings to its four. `bare`: its number alone, where there is no room for the + and the ×. */
export const pieceBox = (adds: number, four: readonly Kind[], bare = false): { readonly w: number; readonly h: number } => ({ w: Math.max(adds === 0 ? 0 : pieceWide(adds, bare), four.length === 0 ? 0 : fourWide), h: (adds === 0 ? 0 : HIGH) + four.length * (FOUR.sign + FOUR.under) + (four.length > 0 ? 0.1 : 0) });

const GROUND: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", borderRadius: "0.12em", color: "var(--game-ink)", lineHeight: 1, whiteSpace: "nowrap", textShadow: "none", letterSpacing: 0, boxShadow: "0 0.09em 0 rgba(9,11,16,.75), inset 0 0 0 0.05em rgba(255,255,255,.28)" };

const sized = (px: number | string): string => (typeof px === "number" ? u(px) : px);

/** The whole multiplier. `px` as a piece's. */
export function TimesPlate(props: { readonly says: ReactNode; readonly px: number | string; readonly plate?: Ref<HTMLSpanElement>; readonly style?: CSSProperties; readonly attrs?: object }) {
  return (
    <span ref={props.plate} className="display" {...props.attrs} style={{ ...GROUND, height: `${HIGH}em`, padding: `0 ${ENDS / 2}em`, background: "var(--game-spin)", fontSize: sized(props.px), ...props.style }}>
      {props.says}
    </span>
  );
}

/** One piece. `px`: how large its letters are, in px of the page as drawn, or as the page has it. `anew`: it is what it would be with the card she looks at played first, and is underlined as every number is that is not so yet. `off`: the signs the line loses for it. `hangs`: its four signs hang under its right end, two by two on a ground of their own that has this too. */
export function PieceMark(props: { readonly adds: number; readonly four?: readonly Kind[]; readonly off?: readonly Kind[]; readonly px: number | string; readonly anew?: boolean; readonly bare?: boolean; readonly hangs?: CSSProperties | undefined; readonly piece?: Ref<HTMLSpanElement>; readonly style?: CSSProperties; readonly attrs?: object }) {
  const { adds, bare = false, hangs } = props, four = props.four ?? [], off = props.off ?? [], own = pieceBox(adds, hangs === undefined ? four : [], bare), box = off.length === 0 ? own : { w: Math.max(own.w, offWide(off.length)), h: own.h + OFF.sign + OFF.under + 0.06 }, ground = adds < 0 ? WORSE_INK : WOULD_INK;
  const sign = (k: Kind, i: number, px: number): ReactNode => <Glyph key={i} name={kindGlyph(k)} style={{ width: `${px}em`, height: `${px}em`, filter: "brightness(0)" }} />;
  return (
    <span className="display" {...props.attrs} ref={props.piece} style={{ ...GROUND, flexDirection: "column", width: `${box.w}em`, height: `${box.h}em`, background: ground, fontSize: sized(props.px), ...props.style }}>
      {four.map((k) => hangs === undefined ? (
        <span key={k} data-four={k} style={{ display: "inline-flex", gap: `${FOUR.gap}em`, height: `${FOUR.sign}em`, marginBottom: `${FOUR.under}em` }}>{[0, 1, 2, 3].map((i) => sign(k, i, FOUR.sign))}</span>
      ) : (
        <span key={k} data-four={k} style={{ ...GROUND, position: "absolute", top: "100%", right: 0, flexWrap: "wrap", width: `${2 * HANGS + 0.12}em`, padding: "0.04em 0.05em 0.06em", background: ground, ...hangs }}>{[0, 1, 2, 3].map((i) => sign(k, i, HANGS))}</span>
      ))}
      {off.length > 0 && <span data-goes-off={off.join(" ")} style={{ display: "inline-flex", gap: `${OFF.gap}em`, height: `${OFF.sign}em`, marginBottom: `${OFF.under}em` }}>{off.map((k, i) => sign(k, i, OFF.sign))}</span>}
      {adds !== 0 && (
        <span style={{ display: "inline-flex", alignItems: "center", lineHeight: 0.92, ...(props.anew === true ? { boxShadow: "0 0.06em 0 currentColor" } : {}) }}>
          {pieceOf(adds).map((x, i) => (i === 1 ? <span key={i}>{x}</span> : !bare && <span key={i} style={{ fontSize: `${i === 0 ? PLUS : TIMES}em` }}>{x}</span>))}
        </span>
      )}
    </span>
  );
}
