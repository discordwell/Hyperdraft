// Keepsakes lying in the place they were left in: the hoard before an old octopus's door (the Treasure), and the ground a
// boss or a hard hunter went down on. The place fills the page under the bar (skin/stops/), and each keepsake lies in it as
// itself, a plate under it with its name and what it does; the thing and its plate are the one button that takes it.

import type { ReactNode } from "react";
import type { ActionKey, DesignBox, Send } from "../../../packages/shell/src/game.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { crest, nearer } from "../skin/stops/frame.ts";
import { RunBar, lostNow } from "./bar.tsx";
import { Place } from "./place.tsx";
import type { Out } from "./reward.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ART, THING, pageObs } from "./shape.tsx";
import type { KeepsakeOffer } from "./stops.tsx";
import { Foot, MoveOn, STOP_WORDS, at, isWide, stopLayout } from "./stops.tsx";

const DRESS = `
button[data-lying]:disabled { opacity: 1; }
[data-lying]:disabled > .plate, [data-lying]:disabled > [data-it] > :first-child { opacity: 0; transition: opacity 160ms ease-out; }
button[data-lying]:is(:hover, :focus-visible):not(:disabled) { outline: none; box-shadow: none; }
[data-lying] > [data-it] { transition: transform 140ms ease-out; }
[data-lying]:is(:hover, :focus-visible):not(:disabled) > [data-it] { transform: translateY(-6%); }
[data-lying]:is(:hover, :focus-visible):not(:disabled) > [data-it] > :last-child { filter: drop-shadow(0 0 2px var(--focus)) drop-shadow(0 0 2px var(--focus)) drop-shadow(0 0 18px var(--focus)); }
[data-lying]:is(:hover, :focus-visible):not(:disabled) > .plate { background: var(--hot); color: var(--on-hot); border-color: var(--hot); }
`;

/** Where `n` things lie on this page: how wide each one's place is, how large it is drawn, and the line they lie on. `bank`: smaller and lower, under who lies on the bank behind them. */
export function lying(box: DesignBox, window: { readonly w: number; readonly h: number }, n: number, bank = false) {
  const phone = box.form === "phone";
  const pad = phone ? PHONE.edge : 24;
  const gap = phone ? PHONE.gap : 16;
  const most = phone ? 280 : isWide(box) ? 390 : 320;
  const w = Math.min(most, Math.floor((window.w - 2 * pad - (n - 1) * gap) / Math.max(1, n)));
  return { w, gap, pic: phone ? (bank ? 62 : 92) : Math.round(Math.min(window.h * (bank ? 0.19 : 0.24), w * 0.7)), line: Math.round(window.h * (bank ? nearer : crest)(phone ? 700 : 1000)) };
}

/** A place's page, with what lies in it: `art`, the place by its art key; `bank`, whether who was beaten lies on a bank behind them, over which a phone has no room for the title in the middle; `leave`, the key that takes none; `others`, the keys that have no place here. */
export function Lying(props: { readonly m: Model; readonly box: DesignBox; readonly send: Send<Shape>; readonly region: string; readonly art: string; readonly bank?: boolean; /** Under her, where she is not at the page's foot. */ readonly her?: Point | undefined; readonly title: ReactNode; readonly offers: readonly KeepsakeOffer[]; readonly leave: ActionKey | null; readonly others: readonly ActionKey[]; /** How each comes out of the one that was beaten, where it does not only lie there (reward.tsx). */ readonly out?: Out; readonly children?: ReactNode }) {
  const { box, offers } = props;
  const l = stopLayout(box, pageObs(props.m), true);
  const window = { w: l.body.w, h: box.size.h - l.body.y };
  const { bank = false } = props;
  const d = lying(box, window, offers.length, bank);
  const phone = box.form === "phone";
  return (
    <>
      <style>{DRESS}</style>
      <div data-region={props.region} style={{ position: "absolute", left: l.body.x, top: l.body.y, width: window.w, height: window.h, overflow: "hidden" }}>
        <div aria-hidden="true" data-region="lain" style={{ position: "absolute", inset: 0 }}>
          <Place art={props.art} w={window.w} h={window.h} level={levelOf(props.m.shell.settings.motion)} lit lost={lostNow(props.m)} />
        </div>
        <div className="col" style={{ position: "absolute", left: 0, right: 0, top: phone ? 4 : 14, alignItems: phone && bank ? "flex-start" : "center", padding: `0 ${PHONE.edge}px`, pointerEvents: "none" }}>
          <span className="plate" style={{ pointerEvents: "auto", padding: phone ? "0 14px" : "4px 22px" }}>{props.title}</span>
        </div>
        <div data-region="options" className="row" style={{ position: "absolute", left: 0, right: 0, top: d.line - d.pic, gap: d.gap, justifyContent: "center", alignItems: "flex-start", flexWrap: "nowrap" }}>
          {offers.map((r, i) => (
            <Thing key={r.relic} r={r} w={d.w} pic={d.pic} box={box} out={props.out?.(i) ?? null} />
          ))}
        </div>
      </div>
      <RunBar m={props.m} box={box} send={props.send} her={props.her} />
      {props.children}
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

/** One of them: as itself in a light of its own, and the plate with its name and what it does. */
function Thing(props: { readonly r: KeepsakeOffer; readonly w: number; readonly pic: number; readonly box: DesignBox; readonly out: ReturnType<Out> }) {
  const { r, w, pic } = props;
  const tip = useTip(STOP_WORDS.takeKeepsake(r.name), { page: THING.relic(r.relic) });
  const phone = props.box.form === "phone";
  const wide = isWide(props.box);
  return (
    <span data-offer={ART.relic(r.relic)} {...props.out} style={{ flex: `0 0 ${w}px`, display: "flex", ...props.out?.style }}>
      <ActionButton actionKey={r.key} tip={tip} moveOn="relic" attrs={{ "data-lying": "" }} style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, textTransform: "none", whiteSpace: "normal" }}>
        <span aria-hidden="true" data-it="" style={{ width: pic, height: pic, flex: "none", position: "relative" }}>
          <span style={{ position: "absolute", inset: "-22%", background: "radial-gradient(closest-side, #fffbe0ee 0%, #fff3b8b0 46%, #fff3b800 100%)" }} />
          <span data-home={ART.relic(r.relic)} style={{ position: "relative", display: "block" }}>
            <Art artKey={ART.relic(r.relic)} w={pic} h={pic} fit="contain" />
          </span>
        </span>
        <span className="plate col" style={{ position: "relative", width: "100%", alignItems: "center", gap: phone ? 0 : 4, padding: phone ? "4px 8px 6px" : wide ? "10px 16px 14px" : "8px 12px 10px" }}>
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
