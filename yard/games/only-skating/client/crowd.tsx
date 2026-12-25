// The Last Park's crowd (mechanics/line/crowd.ts), on the page.
//
// - `CrowdAsk`: as the last fight opens, over the stage and never over her hand, since what she holds is half the answer:
//   Velvet's line, what the crowd asks, and the four kinds as four signs on paper, the one her deck holds most of first, each
//   with how many of it she has. Under them, what a call is worth.
// - `AskOver`: the ground of that, which the Receiver's question on Hard stands on too (tolls.tsx): the same place, the same
//   paper, so whoever has answered the one knows the other.
// - `CrowdSign`: from then on, the sign they hold up: the kind she called, what its tricks add to the multiplier now and
//   what one more would. It lights with each trick of that kind, and the crowd under it stands taller each time.
//
// Every number is the line's view of the crowd, the same the sum and the hit are made of.

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useLargest } from "../../../packages/shell/src/ui/largest.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { TIP_OFFER, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { capitalize } from "../../../packages/core/src/index.ts";
import { crowdCards } from "../mechanics/line/crowd.ts";
import type { CrowdView } from "../mechanics/types.ts";
import { Deed, DeedSign } from "./cost.tsx";
import { KIND_NAME, useTermTip } from "./line.tsx";
import { underCorner } from "./margins.ts";
import { MARK_H } from "./marks.tsx";
import type { Kind } from "./shape.tsx";
import { TERM, kindGlyph } from "./shape.tsx";
import { Slip } from "./slip.tsx";
import { figure } from "./sum.tsx";
import { u, unitOf } from "./unit.ts";

export const CROWD_ASKS = "Everyone who chased you came to watch. What do they get?";

/** What a call is worth, in the fight's own steps. */
export const crowdRule = (step: number): string => `Each card of that kind in a landing adds more than the last: +${figure(step)}, +${figure(step * 2)}, +${figure(step * 3)}, and on up.`;

const INK: Readonly<Record<Kind, string>> = { spin: "var(--game-spin)", grind: "var(--game-grind)", hands: "var(--game-hands)", flip: "var(--game-flip)" };

/** The four signs, in px of the page as drawn: how wide one is at most, its name on its band, its sign and the number under that. */
export const ANSWER = { desk: { w: 232, name: 34, sign: 84, n: 26, gap: 16, side: 40 }, phone: { w: 190, name: 20, sign: 42, n: 16, gap: 8, side: 12 }, low: { w: 190, name: 17, sign: 24, n: 16, gap: 8, side: 12 } } as const;

/** One of the four signs, on paper as all she presses: the kind, and how many cards of it her deck has; `beside`: that stands beside its sign and not under it. */
function Answer(props: { readonly ask: NonNullable<CrowdView["asks"]>[number]; readonly step: number; readonly z: (typeof ANSWER)[keyof typeof ANSWER]; readonly w: number; readonly beside: boolean }) {
  const { kind, tricks, key } = props.ask, { z } = props, name = KIND_NAME[kind];
  const tip = useTip({ title: capitalize(name.many), line: `${tricks === 0 ? `No card of your deck puts ${name.many} on the bar.` : `${crowdCards(tricks)} of your deck ${tricks === 1 ? "puts" : "put"} ${name.many} on the bar.`} ${crowdRule(props.step)}` }, { focusable: false, page: "t:the-crowd" });
  return (
    <ActionButton actionKey={key} tip={tip} control={`call:${kind}`} attrs={{ "data-answer": "", ...TIP_OFFER }} style={{ display: "block", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, background: "none", textTransform: "none", textAlign: "center" }}>
      <Slip name={capitalize(name.many)} w={props.w} f={z.name} words={z.n} middle>
        <span data-on-paper="" style={{ display: "flex", flexDirection: props.beside ? "row" : "column", alignItems: "center", gap: u(props.beside ? 12 : 4) }}>
          <Glyph name={kindGlyph(kind)} style={{ width: u(z.sign), height: u(z.sign) }} />
          <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: u(4), lineHeight: 1 }}>
            <Glyph name="deck" style={{ width: "1em", height: "1em" }} />
            {tricks}
          </span>
        </span>
      </Slip>
    </ActionButton>
  );
}

/** A phone's room less tall than this has its signs smaller, and in larger words sooner: the last line lay on her hand. */
const LOW = 215;
/** What whoever has turned up in the crowd takes of a phone's right end, in px of the page as drawn. */
const GUEST = 76;

type AnswerSize = (typeof ANSWER)[keyof typeof ANSWER];
/** On a phone `guest` keeps the right end free for whoever has turned up in the crowd (trace.tsx), who would stand on the last answer. */
type Over = { readonly rect: Rect; readonly phone?: boolean; readonly guest?: boolean };
/** What somebody asks, over the stage, and `n` answers on paper under it, each `w` px wide at size `z`; `foot`: what an answer means, in a line under them. */
export function AskOver(props: Over & { readonly region: string; readonly sign: string; readonly asks: string; readonly foot: string; readonly says: Said | null; readonly n: number; readonly children: (z: AnswerSize, w: number) => ReactNode }) {
  const page = useDesignBox(), p = props.phone === true, text = useTextFactor(), box = useRef<HTMLDivElement>(null);
  useLargest(box);
  const low = p && props.rect.h < LOW * text, z = ANSWER[low ? "low" : p ? "phone" : "desk"], k = page === null ? 1 : unitOf(page);
  const guest = p && props.guest === true ? GUEST : 0, w = Math.min(z.w, (props.rect.w / k - 2 * z.side - guest - z.gap * (props.n - 1)) / props.n);
  // On a phone both lines lie over what stands there, a foe's number or the kerb's iron: on a ground of their own, as what is said has.
  const ground: CSSProperties = p ? { padding: "0 10px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))" } : {};
  return (
    <div ref={box} data-region={props.region} role="group" aria-label={props.asks} style={{ ...at(props.rect), zIndex: "calc(var(--z-live) + 1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: low ? 2 : p ? 6 : 18, /* A phone's signs in the corner are not under what is said. */ padding: p ? `${underCorner(props.rect.w, true)}px 12px 4px` : "0 40px 26px", boxSizing: "border-box", background: "color-mix(in srgb, var(--ink) 72%, transparent)", color: "var(--paper)" }}>
      {props.says !== null && <Captions lines={[props.says]} />}
      <p data-words="prompt" className="display" style={{ margin: 0, display: "flex", alignItems: "center", gap: 12, fontSize: low ? "var(--fs-md)" : p ? "var(--fs-lg)" : asText(34), lineHeight: 1.1, textAlign: "center", ...ground }}>
        <Glyph name={props.sign} size={p ? 22 : 44} />
        {props.asks}
      </p>
      <div style={{ display: "flex", gap: u(z.gap), justifyContent: "center", alignItems: "stretch", paddingRight: u(guest) }}>
        {props.children(z, w)}
      </div>
      <p data-words="prompt" style={{ margin: 0, fontSize: p ? "var(--fs-sm)" : "var(--fs-lg)", textAlign: "center", lineHeight: p ? 1.15 : undefined, ...ground }}>{props.foot}</p>
    </div>
  );
}

/** What the crowd asks; `says` is the fight's own line, which her answer would take off the page. */
export function CrowdAsk({ crowd, ...over }: Over & { readonly crowd: CrowdView; readonly says: Said | null }) {
  const { asks, step } = crowd;
  return asks === null ? null : (
    <AskOver {...over} region="crowd" sign="crowd" asks={CROWD_ASKS} foot={crowdRule(step)} n={asks.length}>
      {(z, w) => asks.map((a) => <Answer key={a.kind} ask={a} step={step} z={z} w={w} beside={over.phone === true} />)}
    </AskOver>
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
