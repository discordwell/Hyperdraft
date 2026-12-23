// A number of the fight's page while a card is under the pointer: what it would be with that card played stands in its
// place, in the page's own light, and what it is steps aside, small and struck out, so that both are read at once and
// which way it goes with them. Nothing else on the page moves for it. What the numbers are is would.ts's.

import type { CSSProperties, ReactNode } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";

/** What hangs on a card nobody has seen: no number, but the sign that a hidden move has. */
export const UNSURE = "unsure";
/** A number after the card, where it can be known. */
export type N = number | typeof UNSURE;

/** How long a number takes to change, in ms: none with motion off. The fight's page sets it once (`wouldPace`). */
const PACE = "var(--would-ms, 0ms)";
export const wouldPace = (still: boolean): CSSProperties => ({ ["--would-ms" as string]: still ? "0ms" : "90ms" });
export const WOULD_FRAMES = "@keyframes skate-would { from { opacity: 0; transform: translateY(0.18em) } }";

/** What a card would change, on the page's iron, and on a landing's paper. */
export const WOULD_INK = "var(--hot)";
export const WOULD_ON_PAPER = "color-mix(in srgb, var(--hot) 46%, #000)";
/** A sign that comes with the card. */
export const wouldCome = (ink: string = WOULD_INK): CSSProperties => ({ color: ink, animation: `skate-would ${PACE} ease-out` });
/** What the card would take away: struck out where it stands. */
export const WOULD_GO: CSSProperties = { opacity: 0.45, textDecoration: "line-through" };

/** Where a number steps aside to: left or right of its place, or over it. `gap`: how far past its own edge. */
export type Aside = { readonly to: "left" | "right" | "over"; readonly size: number; readonly gap?: number };
const aside = ({ to, size, gap = 0 }: Aside): CSSProperties =>
  to === "left" ? { transform: `translateX(calc(-100% - ${gap}px)) scale(${size})`, transformOrigin: "100% 60%" } : to === "over" ? { transform: `translateY(calc(-74% - ${gap}px)) scale(${size})`, transformOrigin: "50% 60%" } : { transform: `translateX(calc(100% + ${gap}px)) scale(${size})`, transformOrigin: "0% 60%" };

/**
 * A number, `now` as the page writes it. `would`: what it would be, as the page would write it; the same or none changes
 * nothing. `anew`: what stands before it changes, so it is told again though it reads the same. `size`: the px it is
 * written at with the card, where it is not the size it has. `holds`: another number stands right after it, so it takes
 * the room of the longer of the two.
 */
export function Num(props: { readonly now: string; readonly would?: string | undefined; readonly by: Aside; readonly anew?: boolean; readonly ink?: string; readonly size?: number; readonly holds?: boolean; readonly attrs?: Readonly<Record<string, string | undefined>>; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const { now, would, by, ink = WOULD_INK } = props;
  const changes = would !== undefined && (would !== now || props.anew === true);
  // It grows to the right where the old one goes left or another stands after it, else both ways.
  const from = props.holds === true || by.to === "left" ? ({ left: 0, justifyContent: "flex-start" } as const) : ({ left: "50%", justifyContent: "center" } as const);
  return (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap", ...(props.holds === true && changes && would !== UNSURE ? { minWidth: `${Math.max(now.length, would.length)}ch` } : {}), ...props.style }}>
      <span {...props.attrs} {...(changes ? { "data-was": "" } : {})} style={{ display: "inline-block", transition: `transform ${PACE} ease-out, opacity ${PACE} ease-out`, ...(changes ? { ...aside(by), opacity: 0.75, textDecoration: "line-through", textDecorationThickness: "0.09em" } : {}) }}>
        {now}
      </span>
      {changes && (
        <span aria-hidden="true" data-would={would} style={{ position: "absolute", top: 0, bottom: 0, width: 0, display: "flex", alignItems: "center", ...from, ...(props.size === undefined ? {} : { fontSize: props.size }) }}>
          <span style={{ flex: "none", ...wouldCome(ink) }}>{would === UNSURE ? <Glyph name="unknown" size={18} style={{ width: "0.9em", height: "0.9em" }} /> : would}</span>
        </span>
      )}
      {props.children}
    </span>
  );
}
