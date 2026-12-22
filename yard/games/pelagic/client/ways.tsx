// The ways a card that may come young comes in (the contract's 3.3), while it is held over the water: a large bubble with
// the grown body and what it costs, a small one with the young's 1/1, its cost, and the food it still needs as empty dots.
// The card is dropped in either, or either is pressed. Where she can pay for one alone, that one stands by itself and all
// the water means it.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { HandView } from "../mechanics/fall/observe.ts";
import type { ManaCost } from "../mechanics/types.ts";
import { figureOf } from "../skin/roster.ts";
import { PLATE } from "./board/skin-paint.ts";
import { pipsOf } from "./cards.tsx";
import { DROP } from "./shape.tsx";

export type Way = "whole" | "young";

/** The bubbles' sizes and the places they stand in, on the open bed, clear of her life, the food and the kin. */
export function wayRects(stage: Rect, phone: boolean, ways: readonly Way[]): Readonly<Record<Way, Rect>> {
  const [big, small, gap] = phone ? [92, 70, 14] : [168, 118, 34];
  const y = stage.y + stage.h - (phone ? 12 : 34) - big;
  const cx = stage.x + stage.w * 0.555;
  const alone = ways.length === 1;
  const x0 = cx - (big + gap + small) / 2;
  return {
    whole: { x: alone ? cx - big / 2 : x0, y, w: big, h: big },
    young: { x: alone ? cx - small / 2 : x0 + big + gap, y: y + (big - small), w: small, h: small },
  };
}

const MARK: CSSProperties = { position: "absolute", display: "inline-flex", alignItems: "center", gap: 2, background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--line)", borderRadius: 99, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };

function Cost(props: { readonly cost: ManaCost; readonly size: number }) {
  return (
    <>
      {props.cost.generic > 0 && <><Glyph name="generic" size={props.size} />{props.cost.generic}</>}
      {pipsOf(props.cost).map((c, i) => <Glyph key={i} name={c} size={props.size} />)}
    </>
  );
}

function Bubble(props: { readonly way: Way; readonly card: string; readonly view: HandView; readonly rect: Rect; readonly over: boolean; readonly onPick: (() => void) | null }) {
  const { view, rect, way } = props;
  const young = way === "young";
  const body = young ? { power: 1, toughness: 1 } : view.body?.now;
  const food = young ? (view.young?.food ?? 0) : 0;
  const tip = useTip({ title: young ? `${view.name}, young` : view.name, line: young ? `It comes as a 1/1 for ${view.young?.cost ?? 0} mana, and is whole once it has eaten ${food} food.` : "It comes whole." });
  const size = Math.max(13, Math.round(rect.w * 0.15));
  const face = (
    <>
      <span style={{ position: "absolute", left: "15%", right: "15%", top: "24%", height: "48%", pointerEvents: "none" }}>
        <Art artKey={figureOf("follower", props.card)} w={Math.round(rect.w * 0.7)} h={Math.round(rect.h * 0.48)} fit="contain" />
      </span>
      <span style={{ ...MARK, left: "50%", top: 0, transform: "translate(-50%, -32%)", fontSize: size, padding: "3px 7px" }}>
        {young ? <><Glyph name="generic" size={size} />{view.young?.cost ?? 0}</> : view.cost !== null && <Cost cost={view.cost.now} size={size} />}
      </span>
      <span data-body={body === undefined ? undefined : `${body.power}/${body.toughness}`} style={{ ...MARK, left: "50%", bottom: 0, transform: "translate(-50%, 22%)", fontSize: Math.round(size * 1.15), padding: "3px 9px" }}>
        {body === undefined ? "" : `${body.power}/${body.toughness}`}
        {food > 0 && (
          <span aria-hidden="true" style={{ display: "inline-flex", gap: 2, marginLeft: 4 }}>
            {Array.from({ length: food }, (_, i) => <i key={i} style={{ width: size * 0.48, height: size * 0.48, borderRadius: "50%", border: "2px solid var(--game-glow)", boxSizing: "border-box" }} />)}
          </span>
        )}
      </span>
    </>
  );
  const look: CSSProperties = { position: "relative", width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, borderRadius: "50%", boxSizing: "border-box", overflow: "visible", ...PLATE.aimed, ...(props.over ? PLATE.landing : {}), background: "radial-gradient(circle at 36% 26%, rgba(252,255,245,.5), rgba(27,65,53,.62) 58%, rgba(27,65,53,.78))", textTransform: "none" };
  return (
    <div data-drop={DROP.way(way)} style={{ ...at(rect), zIndex: 12, pointerEvents: props.onPick === null ? "none" : "auto" }}>
      {props.onPick === null ? <div style={look}>{face}</div> : <UiButton control={DROP.way(way)} label={young ? `${view.name}, young` : `${view.name}, whole`} tip={tip} onClick={props.onPick} style={look}>{face}</UiButton>}
    </div>
  );
}

/** `onPick`: a press on a bubble, once the card is picked up; null while it is dragged, when it is dropped in one. */
export function Ways(props: { readonly ways: readonly Way[]; readonly card: string; readonly view: HandView; readonly stage: Rect; readonly phone: boolean; readonly over: string | null; readonly onPick: ((way: Way) => void) | null }) {
  const rects = wayRects(props.stage, props.phone, props.ways);
  const { onPick } = props;
  return (
    <div data-region="ways" style={{ display: "contents" }}>
      {props.ways.map((w) => (
        <Bubble key={w} way={w} card={props.card} view={props.view} rect={rects[w]} over={props.over === DROP.way(w) || (props.ways.length === 1 && props.over === DROP.stage)} onPick={onPick === null ? null : () => onPick(w)} />
      ))}
    </div>
  );
}
