// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts): each by its own figure and the health it
// comes with, beside the boss on the act's map and on the page after a fight. Their words are a tooltip.

import type { CSSProperties } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { ArrivalView } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { figureAspect, look } from "./art.tsx";
import type { AtBoss } from "./shape.tsx";

/** One that waits, in words: where it waits, the turn it comes in, and how heavy. */
export function waitWords(boss: string, a: ArrivalView, i: number): { readonly title: string; readonly line: string } {
  const turn = NOISE_TUNING.waitFirst + i * NOISE_TUNING.waitEvery;
  return { title: `${a.name} waits with ${boss}`, line: `It steps in front of him on turn ${turn}, with ${a.hp} health${a.rise > 0 ? `, each hit ${a.rise} harder` : ""}.` };
}

/** All who wait, in one tooltip, for the phone's one mark after a fight (`+3` beside the boss's sign). */
export function waitsWords(at: AtBoss): { readonly title: string; readonly line: string } {
  const hp = at.who.map((a) => String(a.hp));
  const list = hp.length > 1 ? `${hp.slice(0, -1).join(", ")} and ${hp.at(-1)!}` : hp[0]!;
  return at.who.length === 1
    ? waitWords(at.boss, at.who[0]!, 0)
    : { title: `${at.who.length} wait with ${at.boss}`, line: `One steps in front of ${at.boss} each turn from turn ${NOISE_TUNING.waitFirst}, with ${list} health.` };
}

/** One that waits, `h` tall: its figure, and its health on a chip at its feet, or at its side (`beside`) where a small figure would stand behind it. */
export function WaitMark(props: { readonly boss: string; readonly a: ArrivalView; readonly i: number; readonly h: number; readonly beside?: boolean }) {
  const { a, h } = props;
  const words = waitWords(props.boss, a, props.i);
  const tip = useTip(words, { focusable: false });
  const art = look.figureArt(a.kind);
  const w = Math.round(Math.min(h * 1.15, h * figureAspect(art)));
  return (
    <span {...tip} data-boss-wait={String(props.i)} role="img" aria-label={`${words.title}. ${words.line}`} style={{ position: "relative", display: "inline-block", width: w, height: h, flex: "none", ...(props.beside === true ? { marginRight: 26 } : {}) }}>
      <Art artKey={art} w={w} h={h} fit="contain" />
      <span aria-hidden="true" className="small num" style={{ position: "absolute", ...(props.beside === true ? { left: w - 3, bottom: 2 } : { left: "50%", bottom: -6, transform: "translateX(-50%)" }), display: "inline-flex", alignItems: "center", gap: 2, padding: "0 4px", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-hair) solid var(--ink)", borderRadius: 4, lineHeight: 1.25, whiteSpace: "nowrap", fontSize: 12 }}>
        <Glyph name="health" size={11} />
        {a.hp}
      </span>
    </span>
  );
}

/** All who wait, side by side (or down a column), the first to come in first. */
export function WaitMarks(props: { readonly at: AtBoss; readonly h: number; readonly gap?: number; readonly column?: boolean; readonly style?: CSSProperties }) {
  return (
    <span data-boss-waits={String(props.at.who.length)} style={{ display: "inline-flex", flexDirection: props.column === true ? "column" : "row", alignItems: props.column === true ? "center" : "flex-end", gap: props.gap ?? 6, ...props.style }}>
      {props.at.who.map((a, i) => (
        <WaitMark key={i} boss={props.at.boss} a={a} i={i} h={props.h} beside={props.column === true} />
      ))}
    </span>
  );
}

/** On the page after a fight: the boss's sign, and those who wait with him. */
export function WaitsAhead(props: { readonly at: AtBoss; readonly h: number }) {
  return (
    <span data-waits-ahead="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Glyph name="boss" size={Math.round(props.h * 0.62)} />
      <WaitMarks at={props.at} h={props.h} gap={4} />
    </span>
  );
}
