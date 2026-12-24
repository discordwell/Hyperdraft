// The ways a card that may come young comes in (the contract's 3.3), while it is held over the water: a large bubble with
// the grown body and what it costs, a small one with the young's 1/1, its cost, and the food it still needs as empty dots.
// Each is a place of the hand's (hand.tsx `placesOf`), drawn here. Where she can pay for one alone, that one stands by
// itself and all the water means it. Where she can pay for both, an empty place may mean either: let go on one, the card
// is up and the two stand there.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import type { HandView, JoinDeed } from "../mechanics/fall/observe.ts";
import type { ManaCost } from "../mechanics/types.ts";
import { figureOf } from "../skin/roster.ts";
import type { Measure } from "./board/measure.ts";
import { countedEnd } from "./board/measure.ts";
import { PLATE } from "./board/skin-paint.ts";
import { pipsOf } from "./cards.tsx";
import type { GlyphName } from "./shape.tsx";
import { DROP } from "./shape.tsx";

export type Way = "whole" | "young";

/**
 * The bubbles' sizes and the places they stand in, on the open bed, clear of her life, the food and the kin. `pays`: food
 * pays costs in this fight, so what the card takes is counted out over the heap, and they stand to the right of that.
 */
export function wayRects(u: Measure, stage: Rect, ways: readonly Way[], pays: boolean): Readonly<Record<Way, Rect>> {
  const [big, small, gap] = u.phone ? [92, 70, 14] : [168, 118, 34];
  const y = stage.y + stage.h - (u.phone ? 12 : 34) - big;
  const cx = stage.x + stage.w * 0.555;
  const alone = ways.length === 1;
  const free = (x: number): number => (pays ? Math.max(x, stage.x + countedEnd(u) * u.k + (u.phone ? 6 : 10)) : x);
  const x0 = free(cx - (big + gap + small) / 2);
  return {
    whole: { x: alone ? free(cx - big / 2) : x0, y, w: big, h: big },
    young: { x: alone ? free(cx - small / 2) : x0 + big + gap, y: y + (big - small), w: small, h: small },
  };
}

/**
 * The same two beside each other at one of her empty places, `at`, on which the card was let go: the hand is there. One
 * alone stands beside that place, where the card is seen already, a little higher: the raised card is under them.
 */
export function waysAt(u: Measure, stage: Rect, at: Rect, ways: readonly Way[]): Readonly<Record<Way, Rect>> {
  const [big, small, gap] = u.phone ? [74, 60, 8] : [136, 104, 10];
  const clear = (x: number, from: number, to: number): number => Math.max(from, Math.min(to, x));
  const x = clear(at.x + at.w / 2 - (big + gap + small) / 2, stage.x + 6, stage.x + stage.w - big - gap - small - 6);
  const y = clear(at.y + at.h / 2, stage.y + big / 2 + 12, stage.y + stage.h - big / 2 - 14);
  if (ways.length === 1) {
    const beside = (size: number): Rect => ({ x: clear(at.x + at.w + gap, stage.x + 6, stage.x + stage.w - size - 6), y: y - size * 0.62, w: size, h: size });
    return { whole: beside(big), young: beside(small) };
  }
  return { whole: { x, y: y - big / 2, w: big, h: big }, young: { x: x + big + gap, y: y - small / 2, w: small, h: small } };
}

/** Where a card that takes several things goes with those it has: where a Young one comes whole. */
export const doneRect = (u: Measure, stage: Rect, pays: boolean): Rect => wayRects(u, stage, ["whole"], pays).whole;

export const MARK: CSSProperties = { position: "absolute", display: "inline-flex", alignItems: "center", gap: 2, background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--line)", borderRadius: 99, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };

function Cost(props: { readonly cost: ManaCost; readonly size: number }) {
  return (
    <>
      {props.cost.generic > 0 && <><Glyph name="generic" size={props.size} />{props.cost.generic}</>}
      {pipsOf(props.cost).map((c, i) => <Glyph key={i} name={c} size={props.size} />)}
    </>
  );
}

const DEED: Readonly<Record<JoinDeed, GlyphName>> = { strike: "strike", grow: "grow", stings: "stung", calls: "crowd", again: "round", food: "fall" };

function Bubble(props: { readonly way: Way; readonly card: string; readonly view: HandView; readonly rect: Rect; readonly over: boolean }) {
  const { view, rect, way } = props;
  const young = way === "young";
  const body = young ? { power: 1, toughness: 1 } : view.body?.now;
  const food = young ? (view.young?.food ?? 0) : 0;
  const deed = view.young?.joins ?? null;
  const size = Math.max(13, Math.round(rect.w * 0.15));
  return (
    <div data-way={way} aria-hidden="true" style={{ ...at(rect), zIndex: 12, pointerEvents: "none", borderRadius: "50%", boxSizing: "border-box", ...PLATE.aimed, ...(props.over ? PLATE.landing : {}), background: PLATE.bubble }}>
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
        {/* What it does as it joins: whole now, young once that food is in it. */}
        {deed !== null && <span data-deed={young ? "later" : "now"} style={{ display: "inline-grid", marginLeft: 3, color: "var(--game-glow)", opacity: young ? 0.45 : 1 }}><Glyph name={DEED[deed]} size={Math.round(size * 1.1)} /></span>}
      </span>
    </div>
  );
}

/** `over`: the drop the held card is over; `marked`: on a full floor, the way it will come once she has said whose place it takes (play.ts `playsFull`): whole until she presses the small one; `all`: a card let go on the open water takes the one way there is. */
export function Ways(props: { readonly ways: readonly Way[]; readonly all: boolean; readonly card: string; readonly view: HandView; readonly u: Measure; readonly stage: Rect; /** Whether food pays costs (`wayRects`). */ readonly pays: boolean; /** The empty place it was let go on. */ readonly at: Rect | null; readonly over: string | null; readonly marked: Way | null }) {
  const rects = props.at === null ? wayRects(props.u, props.stage, props.ways, props.pays) : waysAt(props.u, props.stage, props.at, props.ways);
  return (
    <div data-region="ways" style={{ display: "contents" }}>
      {props.ways.map((w) => (
        <Bubble key={`${w}:${props.at?.x},${props.at?.y}`} way={w} card={props.card} view={props.view} rect={rects[w]} over={props.over === DROP.way(w) || props.marked === w || (props.ways.length === 1 && props.over === DROP.stage && props.all)} />
      ))}
    </div>
  );
}
