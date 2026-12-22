// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts): his own figure and the health he comes
// with, beside the boss on the act's map and on the page after a fight. His words are a tooltip.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { figureAspect, look } from "./art.tsx";
import { useLively } from "./lively.ts";
import type { AtBoss } from "./shape.tsx";

/** He who waits, in words: with whom, the turn he comes in, and how heavy. */
export function waitWords({ boss, who }: AtBoss): { readonly title: string; readonly line: string } {
  return { title: `${who.name} waits with ${boss}`, line: `It steps in front of him on turn ${NOISE_TUNING.waitTurn}, with ${who.hp} health${who.rise > 0 ? `, each hit ${who.rise} harder` : ""}.` };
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

/** Who the last map showed waiting, so that one who has come since, or comes heavier, is seen to come. */
let shown = "";
const COMES_CSS = `@keyframes delve-wait-comes{0%{opacity:0;translate:110px 0}15%{opacity:1}20%{translate:88px -9px}40%{translate:62px 0}60%{translate:34px -9px}80%{translate:10px 0}90%{translate:3px -5px}100%{translate:0 0}}`;

/** He who waits, `h` tall, with his words in a tooltip. `comes`: he is new here, or heavier, and trots up to his place. */
export function WaitMark(props: { readonly at: AtBoss; readonly h: number; readonly beside?: boolean; readonly comes?: true; readonly style?: CSSProperties }) {
  const words = waitWords(props.at);
  const tip = useTip(words, { focusable: false });
  const { boss, who } = props.at, now = `${boss}:${who.name}:${who.hp}`, lively = useLively();
  const [is] = useState(() => props.comes === true && lively && shown !== now);
  useEffect(() => {
    if (props.comes === true) shown = now;
  }, [now, props.comes]);
  return (
    <span {...tip} data-boss-wait="" role="img" aria-label={`${words.title}. ${words.line}`} style={{ display: "inline-flex", ...props.style }}>
      {is && <style>{COMES_CSS}</style>}
      <span style={{ display: "inline-flex", ...(is ? { animation: "delve-wait-comes calc(var(--t-slow) * 3) calc(var(--t-slow) * 0.8) linear backwards" } : {}) }}>
        <WaitFigure who={props.at.who} h={props.h} {...(props.beside === true ? { beside: true } : {})} />
      </span>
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
