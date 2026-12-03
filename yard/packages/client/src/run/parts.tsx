// Pieces the run screens share (SPEC §7): the screen frame with its run bar,
// the deck strip, the hanging bulb and the title's rain. Drawn in code from
// the skin's tokens; images come through the asset catalog (Art).

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { CardSymbol, CardView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { Glyph } from "../shared/ui/Glyph.tsx";
import { RunBar } from "../shared/ui/RunBar.tsx";
import { hashId, pick } from "../shared/assets/draw/seed.ts";
import "./style.ts";

/** Symbols in rule order (rule 1), wilds last: the deck strip's order. */
export const SYMBOL_ORDER: readonly CardSymbol[] = ["boot", "lens", "lips", "key", "book", "wild"];

/** Printed symbols across the deck, wilds apart (SPEC §7.1: a count, the client's only arithmetic on cards). */
export function symbolCounts(deck: readonly Pick<CardView, "symbols">[]): ReadonlyMap<CardSymbol, number> {
  const counts = new Map<CardSymbol, number>();
  for (const c of deck) for (const s of c.symbols) counts.set(s, (counts.get(s) ?? 0) + 1);
  return counts;
}

/** Whether the run screens animate: off under reduced motion (the setting, or the system's when it says so) and at Instant. */
export function useAnim(): boolean {
  const s = useSnap().settings;
  const [systemReduced] = useState(() => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true);
  const reduced = s.motion === "reduced" || (s.motion === "system" && systemReduced);
  return !reduced && s.speed !== "instant";
}

/** A run screen: the run bar over a body that fills the rest (SPEC §7: every run screen keeps the run bar). */
export function RunScreen(props: { readonly region: string; readonly barHeight?: number; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const anim = useAnim();
  return (
    <div data-region={props.region} data-anim={anim ? "on" : "off"} className="run-screen" style={props.style}>
      <RunBar style={{ height: props.barHeight ?? 36 }} />
      <div className="run-body">{props.children}</div>
    </div>
  );
}

/** "YOUR DECK" and each symbol's count; `ghost` adds an offer's symbols, drawn dotted (SPEC §7.3). */
export function DeckStrip(props: { readonly deck: readonly Pick<CardView, "symbols">[]; readonly ghost?: readonly CardSymbol[] | null; readonly style?: CSSProperties }) {
  const counts = symbolCounts(props.deck);
  const extra = symbolCounts(props.ghost === undefined || props.ghost === null ? [] : [{ symbols: props.ghost }]);
  return (
    <div data-region="deck-strip" className="deck-strip" style={props.style}>
      <span>YOUR DECK</span>
      {SYMBOL_ORDER.map((s) => {
        const n = counts.get(s) ?? 0;
        const plus = extra.get(s) ?? 0;
        return (
          <span key={s} className={plus > 0 ? "sym ghost" : "sym"} data-count={s} aria-label={`${s} ${n + plus}`}>
            <Glyph glyph={{ set: "symbol", name: s }} size={18} title={s} />
            {n + plus}
          </span>
        );
      })}
    </div>
  );
}

/** A hanging bulb and its hard-edged cone of light (packet A: one lamp, overhead), the cone in paper or the act's spot. */
export function Bulb(props: { readonly width: number; readonly height: number; readonly cone?: "paper" | "spot" }) {
  const w = props.width;
  const h = props.height;
  const cx = w / 2;
  const fill = props.cone === "spot" ? "var(--spot)" : "var(--paper)";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={`M${cx - 14} ${h * 0.2} L${cx + 14} ${h * 0.2} L${cx + w * 0.34} ${h} L${cx - w * 0.34} ${h} Z`} fill={fill} />
      <line x1={cx} y1={0} x2={cx} y2={h * 0.15} stroke="var(--paper)" strokeWidth={3} />
      <path d={`M${cx - 22} ${h * 0.2} a 22 14 0 0 1 44 0 z`} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2} />
      <circle cx={cx} cy={h * 0.2 + 5} r={6} fill="var(--paper)" stroke="var(--ink)" strokeWidth={2} />
    </svg>
  );
}

/** Rain drawn in code over the title's plate (SPEC §7.9): seeded streaks, falling unless motion is off. */
export function Rain(props: { readonly width: number; readonly height: number; readonly drops?: number }) {
  const n = props.drops ?? 90;
  const lines = Array.from({ length: n }, (_, i) => {
    const h = hashId(`rain${i}`);
    const x = pick(h, 1, 0, props.width + 120);
    const y = pick(h, 2, -120, props.height);
    const len = pick(h, 3, 14, 46);
    return <line key={i} x1={x} y1={y} x2={x - len * 0.35} y2={y + len} />;
  });
  return (
    <svg className="rain" width={props.width} height={props.height} viewBox={`0 0 ${props.width} ${props.height}`} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g>{lines}</g>
      <g style={{ animationDelay: "-450ms" }}>{lines}</g>
    </svg>
  );
}
