// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts), and who waits in the next fight (an event
// that is dug woke him): his own figure and the health he comes with, beside the boss or the next fights on the act's map,
// and on the page after a fight. His words are a tooltip.

import type { CSSProperties } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { figureAspect, look } from "./art.tsx";
import type { AtBoss, AtNext } from "./shape.tsx";

/** He who waits, in words: with whom, the turn he comes in, and how heavy. */
export function waitWords({ boss, who }: AtBoss): { readonly title: string; readonly line: string } {
  return { title: `${who.name} waits with ${boss}`, line: `It steps in front of him on turn ${NOISE_TUNING.waitTurn}, with ${who.hp} health${who.rise > 0 ? `, each hit ${who.rise} harder` : ""}.` };
}

/** He who waits in the next fight, in words. */
export function nextWords(who: AtNext["who"]): { readonly title: string; readonly line: string } {
  return { title: `${who.name} in your next fight`, line: `It comes in on turn ${NOISE_TUNING.waitTurn}, with ${who.hp} health${who.rise > 0 ? `, each hit ${who.rise} harder` : ""}.` };
}

/**
 * His figure `h` tall, and his health on a chip at his feet, or at his side (`beside`) where a small figure would stand
 * behind it. `to`: the health he goes up to.
 */
export function WaitFigure(props: { readonly who: AtBoss["who"]; readonly h: number; readonly to?: number | null; readonly beside?: boolean }) {
  const { h, who } = props;
  const to = props.to ?? null;
  const art = look.figureArt(who.kind);
  const w = Math.round(Math.min(h * 1.15, h * figureAspect(art)));
  return (
    <span data-wait-hp={who.hp} data-wait-to={to ?? undefined} style={{ position: "relative", display: "inline-block", width: w, height: h, flex: "none", ...(props.beside === true ? { marginRight: 26 } : {}) }}>
      <Art artKey={art} w={w} h={h} fit="contain" />
      <span aria-hidden="true" className="small num" style={{ position: "absolute", ...(props.beside === true ? { left: w - 3, bottom: 2 } : to !== null ? { right: -4, bottom: -4 } : { left: "50%", bottom: -6, transform: "translateX(-50%)" }), display: "inline-flex", alignItems: "center", gap: 2, padding: "0 4px", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-hair) solid var(--ink)", borderRadius: 4, lineHeight: 1.25, whiteSpace: "nowrap", fontSize: 12 }}>
        <Glyph name="health" size={11} />
        {to === null ? who.hp : `${who.hp} → ${to}`}
      </span>
    </span>
  );
}

/** He who waits, `h` tall, with his words in a tooltip. */
export function WaitMark(props: { readonly at: AtBoss | AtNext; readonly h: number; readonly beside?: boolean; readonly style?: CSSProperties }) {
  const boss = "boss" in props.at;
  const words = "boss" in props.at ? waitWords(props.at) : nextWords(props.at.who);
  const tip = useTip(words, { focusable: false });
  return (
    <span {...tip} {...(boss ? { "data-boss-wait": "" } : { "data-next-wait": "" })} role="img" aria-label={`${words.title}. ${words.line}`} style={{ display: "inline-flex", ...props.style }}>
      <WaitFigure who={props.at.who} h={props.h} {...(props.beside === true ? { beside: true } : {})} />
    </span>
  );
}

/** On the page after a fight: the boss's sign, and he who waits with him. */
export function WaitsAhead(props: { readonly at: AtBoss; readonly h: number }) {
  return (
    <span data-waits-ahead="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Glyph name="boss" size={Math.round(props.h * 0.62)} />
      <WaitMark at={props.at} h={props.h} />
    </span>
  );
}
