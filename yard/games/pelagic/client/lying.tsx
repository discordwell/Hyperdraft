// Keepsakes lying in the place they were left in: before one that was beaten (reward.tsx), and in the hoard at an old
// octopus's door, the Treasure, whose place fills the page under the bar (skin/stops/). Each lies there as itself, an open
// shell under it with its name and what it does (shell.tsx); the thing and its shell are the one button that takes it.

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { ActionKey, DesignBox, Send } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { WorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import { crest } from "../skin/stops/frame.ts";
import { RunBar, lostNow } from "./bar.tsx";
import { PHONE_LINE_W } from "./frame.ts";
import { HOVER } from "./hover.ts";
import { Place } from "./place.tsx";
import { moreOf } from "../content/more.ts";
import type { Model, Shape } from "./shape.tsx";
import { ART, THING, pageObs } from "./shape.tsx";
import { Shell, toldIn } from "./shell.tsx";
import type { KeepsakeOffer } from "./stops.tsx";
import { Foot, MoveOn, ON_WATER, STOP_WORDS, at, isWide, stopLayout } from "./stops.tsx";

const DRESS = `${toldIn("button[data-lying]")}
button[data-lying]:disabled { opacity: 1; }
[data-lying]:disabled > [data-told], [data-lying]:disabled > [data-it] > :first-child { opacity: 0; transition: opacity 160ms ease-out; }
button[data-lying]:is(${HOVER}, :focus-visible):not(:disabled) { outline: none; box-shadow: none; }
[data-lying] > [data-it] { transition: transform 140ms ease-out; }
[data-lying]:is(${HOVER}, :focus-visible):not(:disabled) > [data-it] { transform: translateY(-6%); }
[data-lying]:is(${HOVER}, :focus-visible):not(:disabled) > [data-it] > :last-child { filter: drop-shadow(0 0 2px var(--focus)) drop-shadow(0 0 2px var(--focus)) drop-shadow(0 0 18px var(--focus)); }
`;

/** How each of a row comes to its place, where it does not only lie there: what its own element wears. */
export type Out = (i: number) => { readonly "data-out": ""; readonly style: CSSProperties } | null;
/** How wide each one's place is, the room between two, how large it is drawn, and the line they lie on. */
export type Lies = { readonly w: number; readonly gap: number; readonly pic: number; readonly line: number };

/** How much higher they lie on a phone, in px: the shell with four lines (Bit of Amber) cut through Maren's eyes under it (a player, 2026-12-28). */
const UP = 12;

/** Where `n` things lie on a place's page. */
export function lying(box: DesignBox, window: { readonly w: number; readonly h: number }, n: number): Lies {
  const phone = box.form === "phone";
  const pad = phone ? PHONE.edge : 24;
  const gap = phone ? PHONE.gap : 16;
  const most = phone ? 280 : isWide(box) ? 390 : 320;
  const w = Math.min(most, Math.floor((window.w - 2 * pad - (n - 1) * gap) / Math.max(1, n)));
  return { w, gap, pic: phone ? 92 : Math.round(Math.min(window.h * 0.24, w * 0.7)), line: Math.round(window.h * crest(phone ? 700 : 1000)) - (phone ? UP : 0) };
}

/** Keepsakes in a row, each the button that takes it. `each`: what the i-th's own element hears. */
/** Where what a page offers begins, on a phone right of the sounding line; a desk's page has it in its middle, clear of the line as it is. */
export const besideLine = (box: DesignBox): number => (box.form === "phone" ? PHONE_LINE_W : 0);

export function Things(props: { readonly offers: readonly KeepsakeOffer[]; readonly lies: Lies; readonly box: DesignBox; readonly out?: Out; readonly each?: (i: number) => HTMLAttributes<HTMLElement> }) {
  const { lies: d } = props;
  return (
    <>
      <style>{DRESS}</style>
      <div data-region="options" className="row" style={{ position: "absolute", left: besideLine(props.box), right: 0, top: d.line - d.pic, gap: d.gap, justifyContent: "center", alignItems: "flex-start", flexWrap: "nowrap" }}>
        {props.offers.map((r, i) => (
          <Thing key={r.relic} r={r} w={d.w} pic={d.pic} box={props.box} out={props.out?.(i) ?? null} hears={props.each?.(i)} />
        ))}
      </div>
    </>
  );
}

/** A place's page, with what lies in it: `art`, the place by its art key; `leave`, the key that takes none; `others`, the keys that have no place here. */
export function Lying(props: { readonly m: Model; readonly box: DesignBox; readonly send: Send<Shape>; readonly region: string; readonly art: string; readonly title: ReactNode; readonly offers: readonly KeepsakeOffer[]; readonly leave: ActionKey | null; readonly others: readonly ActionKey[] }) {
  const { box, offers } = props;
  const l = stopLayout(box, true);
  const window = { w: l.body.w, h: box.size.h - l.body.y };
  const phone = box.form === "phone";
  return (
    <>
      <div data-region={props.region} style={{ position: "absolute", left: 0, top: l.body.y, width: box.size.w, height: window.h, overflow: "hidden" }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          <Place art={props.art} w={box.size.w} h={window.h} level={levelOf(props.m.shell.settings.motion)} lit lost={lostNow(props.m)} />
        </div>
        <div className="col" style={{ position: "absolute", left: l.body.x, right: 0, top: phone ? 4 : 14, alignItems: "center", padding: `0 ${PHONE.edge}px`, pointerEvents: "none" }}>
          <span style={{ pointerEvents: "auto", padding: phone ? "0 14px" : "4px 22px", textShadow: ON_WATER }}>{props.title}</span>
        </div>
        <Things offers={offers} lies={lying(box, window, offers.length)} box={box} />
      </div>
      <RunBar m={props.m} box={box} send={props.send} />
      {l.foot !== null && (props.leave !== null || props.others.length > 0) && (
        <div data-region="foot" className="row" style={{ ...at(l.foot), alignItems: "center", justifyContent: phone ? "center" : "flex-end", gap: l.gap, padding: `0 ${l.pad}px`, flexWrap: "nowrap", pointerEvents: "none" }}>
          <span className="row" style={{ pointerEvents: "auto", gap: l.gap }}>
            <Foot box={box} others={props.others}>
              {props.leave !== null && <MoveOn k={props.leave} word={STOP_WORDS.leave} moveOn="leave" tip={STOP_WORDS.leaveKeepsakes} box={box} />}
            </Foot>
          </span>
        </div>
      )}
    </>
  );
}

/** One of them: as itself in a light of its own, and the shell with its name and what it does. */
function Thing(props: { readonly r: KeepsakeOffer; readonly w: number; readonly pic: number; readonly box: DesignBox; readonly out: ReturnType<Out>; readonly hears?: HTMLAttributes<HTMLElement> | undefined }) {
  const { r, w, pic } = props;
  const tip = useTip(STOP_WORDS.takeKeepsake(r.name, moreOf(THING.relic(r.relic))), { page: THING.relic(r.relic) });
  const phone = props.box.form === "phone";
  const wide = isWide(props.box);
  return (
    <span data-offer={ART.relic(r.relic)} {...props.hears} {...props.out} style={{ flex: `0 0 ${w}px`, display: "flex", ...props.out?.style }}>
      <ActionButton actionKey={r.key} tip={tip} moveOn="relic" attrs={{ "data-lying": "" }} style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, textTransform: "none", whiteSpace: "normal" }}>
        <span aria-hidden="true" data-it="" style={{ width: pic, height: pic, flex: "none", position: "relative" }}>
          <span style={{ position: "absolute", inset: "-22%", background: "radial-gradient(closest-side, #fffbe0ee 0%, #fff3b8b0 46%, #fff3b800 100%)" }} />
          <span data-home={ART.relic(r.relic)} style={{ position: "relative", display: "block" }}>
            <Art artKey={ART.relic(r.relic)} w={pic} h={pic} fit="contain" />
          </span>
          <WorksWith thing={r} style={{ top: 0, right: 0 }} />
        </span>
        <span className="col" data-told="" style={{ width: "100%", alignItems: "center", gap: phone ? 0 : 4, padding: phone ? "17px 20px 25px" : wide ? "18px 30px 31px" : "17px 24px 29px", paddingTop: `calc(${phone || !wide ? 17 : 18}px + 24px * var(--text-more, 0))`, paddingBottom: `calc(${phone ? 25 : wide ? 31 : 29}px + 24px * var(--text-more, 0))` }}>
          <Shell w={w} h={phone ? 108 : 118} seed={r.relic} />
          <span className="display" style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.2 }}>
            {r.name}
          </span>
          {/* A space, drawn as nothing in the column, so its name and what it does read apart. */}{" "}
          <span data-words="rules" style={{ fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: phone ? 1.22 : 1.35, textAlign: "center" }}>
            <RulesText text={r.text} size={phone ? PHONE.rules : 16} tips={!phone} />
          </span>
        </span>
      </ActionButton>
    </span>
  );
}
