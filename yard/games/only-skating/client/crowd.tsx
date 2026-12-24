// The Last Park's crowd (mechanics/line/crowd.ts), on the page.
//
// - `CrowdAsk`: as the last fight opens, over the stage and never over her hand, since what she holds is half the answer:
//   Velvet's line, what the crowd asks, and the four kinds as four big signs, the one her deck holds most of first, each
//   with how many of it she has and what they shout for it. Under them, what a call is worth.
// - `CrowdSign`: from then on, the sign they hold up: the kind she called, what its tricks add to the multiplier now and
//   what one more would. It lights with each trick of that kind, and the crowd under it stands taller each time.
//
// Every number is the line's view of the crowd, the same the sum and the hit are made of.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { capitalize } from "../../../packages/core/src/index.ts";
import { crowdCards } from "../mechanics/line/crowd.ts";
import type { CrowdView } from "../mechanics/types.ts";
import { Deed, DeedSign } from "./cost.tsx";
import { KIND_NAME, useTermTip } from "./line.tsx";
import { MARK_H } from "./marks.tsx";
import type { Kind } from "./shape.tsx";
import { TERM, kindGlyph } from "./shape.tsx";
import { figure } from "./sum.tsx";

export const CROWD_ASKS = "Everyone who chased you came to watch. What do they get?";

/** What a call is worth, in the fight's own steps. */
export const crowdRule = (step: number): string => `Each card of that kind in a landing adds more than the last: +${figure(step)}, +${figure(step * 2)}, +${figure(step * 3)}, and on up.`;

/** Dark iron with bone letters. */
const TILE: CSSProperties = { background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" };
const INK: Readonly<Record<Kind, string>> = { spin: "var(--game-spin)", grind: "var(--game-grind)", hands: "var(--game-hands)", flip: "var(--game-flip)" };

/** One of the four signs: the kind, and how many of it her deck has; `low`, its glyph beside its name. */
function Tile(props: { readonly ask: NonNullable<CrowdView["asks"]>[number]; readonly first: boolean; readonly step: number; readonly phone: boolean; readonly low: boolean }) {
  const { kind, tricks, key } = props.ask;
  const p = props.phone;
  const name = KIND_NAME[kind];
  const tip = useTip({ title: capitalize(name.many), line: `${tricks === 0 ? `No card of your deck puts ${name.many} on the bar.` : `${crowdCards(tricks)} of your deck ${tricks === 1 ? "puts" : "put"} ${name.many} on the bar.`} ${crowdRule(props.step)}` }, { focusable: false, page: "t:the-crowd" });
  return (
    <ActionButton
      actionKey={key}
      tip={tip}
      control={`call:${kind}`}
      style={{ ...TILE, flex: "1 1 0", maxWidth: p ? 190 : 232, minWidth: 0, minHeight: 0, padding: p ? "6px 6px 7px" : "16px 12px 14px", borderRadius: 8, borderColor: props.first ? "var(--hot)" : undefined, display: "flex", flexDirection: "column", alignItems: "center", gap: p ? 2 : 6, textTransform: "none", whiteSpace: "nowrap", lineHeight: 1.1 }}
    >
      <span className="display" style={{ display: "flex", flexDirection: props.low ? "row" : "column", alignItems: "center", gap: props.low ? 6 : "inherit", fontSize: props.low ? "var(--fs-md)" : p ? "var(--fs-lg)" : "var(--fs-xl)", color: INK[kind] }}>
        <Glyph name={kindGlyph(kind)} size={props.low ? 24 : p ? 40 : 84} />
        {capitalize(name.many)}
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: p ? "var(--fs-sm)" : "var(--fs-lg)" }}>
        <Glyph name="deck" size={p ? 14 : 22} />
        {tricks}
      </span>
    </ActionButton>
  );
}

/** A phone's stage less tall than this has no room for signs with a glyph over their words: the last line lay on her hand. */
const LOW = 205;

/** What the crowd asks, over the stage; `says` is the fight's own line, which her answer would take off the page. On a phone `guest` keeps the right end free for whoever has turned up in the crowd (trace.tsx), who would stand on the last answer. */
export function CrowdAsk(props: { readonly crowd: CrowdView; readonly says: Said | null; readonly rect: Rect; readonly phone?: boolean; readonly guest?: boolean }) {
  const asks = props.crowd.asks;
  const p = props.phone === true;
  if (asks === null) return null;
  const low = p && props.rect.h < LOW;
  return (
    <div data-region="crowd" role="group" aria-label={CROWD_ASKS} style={{ ...at(props.rect), zIndex: "calc(var(--z-live) + 1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: low ? 4 : p ? 6 : 18, padding: p ? "4px 12px" : "0 40px", boxSizing: "border-box", background: "color-mix(in srgb, var(--ink) 72%, transparent)", color: "var(--paper)" }}>
      {props.says !== null && <Captions lines={[props.says]} />}
      <p data-words="prompt" className="display" style={{ margin: 0, display: "flex", alignItems: "center", gap: 12, fontSize: low ? "var(--fs-md)" : p ? "var(--fs-lg)" : 34, lineHeight: 1.1, textAlign: "center" }}>
        <Glyph name="crowd" size={p ? 22 : 44} />
        {CROWD_ASKS}
      </p>
      <div style={{ display: "flex", gap: p ? 8 : 16, width: "100%", justifyContent: "center", alignItems: "stretch", ...(p && props.guest === true ? { boxSizing: "border-box", paddingRight: 76 } : {}) }}>
        {asks.map((a, i) => (
          <Tile key={a.kind} ask={a} first={i === 0} step={props.crowd.step} phone={p} low={low} />
        ))}
      </div>
      <p data-words="prompt" style={{ margin: 0, fontSize: p ? "var(--fs-sm)" : "var(--fs-lg)", textAlign: "center" }}>{crowdRule(props.crowd.step)}</p>
    </div>
  );
}

const FRAMES = `@keyframes skate-cheer { 0% { transform: none } 25% { transform: translateY(-9px) rotate(-4deg) scale(1.16) } 55% { transform: translateY(0) rotate(3deg) scale(1.05) } 100% { transform: none } }`;

/** The sign the crowd holds up all fight, a deed on the iron; nothing until she has called. */
export function CrowdSign(props: { readonly crowd: CrowdView; readonly phone?: boolean }) {
  const { called, n, adds, next } = props.crowd;
  const name = called === null ? null : KIND_NAME[called];
  const { tip, attrs } = useTermTip(TERM.crowd, () => ({ title: name === null ? "The crowd" : `The crowd wants ${name.many}`, line: name === null ? "" : `${n === 0 ? `No card with a ${name.one} in your line yet.` : `${crowdCards(n)} with a ${name.one} in your line: +${figure(adds)} to its multiplier.`} The next adds ${figure(next)}, and the one after more. There is no limit.` }));
  if (called === null) return null;
  const phone = props.phone === true, lit = n > 0;
  return (
    <span {...tip} {...attrs} data-crowd={called} data-crowd-n={n} role="img" aria-label={`The crowd wants ${name!.many}: +${figure(adds)} now, the next adds ${figure(next)}`} style={signBox(phone)}>
      <style>{FRAMES}</style>
      <span key={n} style={{ display: "inline-flex", ...(lit ? { animation: "skate-cheer 420ms ease-out" } : {}) }}>
        <Deed h={MARK_H[phone ? "phone" : "desk"]}>
          <DeedSign name="crowd" />
          <span style={{ display: "inline-flex", ...(lit ? { color: INK[called] } : {}) }}><DeedSign name={kindGlyph(called)} /></span>
          {/* What they add, and before they do, faint, what the first would. */}
          <span style={lit ? { color: "var(--game-spin)" } : { opacity: 0.65 }}>+{figure(lit ? adds : next)}</span>
        </Deed>
      </span>
    </span>
  );
}
/** A sign on the iron, a tap high on a phone. */
export const signBox = (phone: boolean): CSSProperties => ({ display: "inline-flex", alignItems: "center", flex: "none", ...(phone ? { minHeight: PHONE.tap, padding: "0 3px" } : {}) });
