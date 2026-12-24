// What the fight's showings share (Demo.tsx, Lessons.tsx): where things stand on the page, a pale card that is a picture
// of a real one, and when the fight is the player's to be shown something in.

import type { CardSymbol } from "@yard/core";
import type { Snapshot } from "../shared/app/store.ts";
import { CARD_SYMBOL } from "../shared/theme/symbols.ts";
import { Sym } from "../shared/ui/Sym.tsx";
import type { EncounterModel } from "./model.ts";

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** How far a beat has gone at `t`, eased: 0 before `from`, 1 after `to`. */
export const span = (t: number, from: number, to: number) => ease((t - from) / (to - from));
export const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

/** The light round the thing a showing means. */
export const GLOW = "0 0 0 3px var(--spot), 0 0 18px 6px color-mix(in srgb, var(--spot) 70%, transparent)";

/** Where an element stands in the encounter's own pixels; null when it is not drawn. */
export function boxesIn(root: HTMLElement): (el: Element | null) => Box | null {
  const base = root.getBoundingClientRect();
  const k = root.offsetWidth === 0 ? 1 : base.width / root.offsetWidth;
  return (el) => {
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return r.width === 0 ? null : { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k };
  };
}

/** The fight is the player's: not under the opening's freeze and panels, the act card or a case's name, whose presses would end a showing before it was seen. */
export const playersNow = (s: Snapshot, m: EncounterModel): boolean =>
  !s.busy && !s.inert && s.screen === "encounter" && m.live && s.prologue === null && s.caseName === null && s.actCard === null && s.beatPanel === null && s.seam === null;

/** A pale card: the card's shape in paper, its symbols on it. */
export function Ghost(props: { readonly symbols: readonly CardSymbol[]; readonly at: Box; readonly scale: number; readonly opacity: number }) {
  const { at } = props;
  return (
    <div
      data-demo-card="true"
      aria-hidden="true"
      style={{
        position: "absolute",
        left: at.x,
        top: at.y,
        width: at.w,
        height: at.h,
        transform: `scale(${props.scale})`,
        transformOrigin: "50% 0",
        opacity: props.opacity,
        borderRadius: "var(--radius)",
        background: "var(--paper)",
        border: "3px dashed var(--on-paper)",
        boxShadow: "0 8px 24px color-mix(in srgb, var(--ink) 45%, transparent)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: Math.min(6, at.w * 0.05),
        color: "var(--on-paper)",
        pointerEvents: "none",
      }}
    >
      {props.symbols.map((s, i) => (
        <Sym key={i} name={CARD_SYMBOL[s]} size={Math.min(at.w * 0.38, (at.w * 0.66) / props.symbols.length, 48)} />
      ))}
    </div>
  );
}
