// Pip's boat, moored in the lower left corner of every page of a run: the purse, the deck and the chart lie in it, with
// Pip's health between fights and the piles in one. Every number is painted on the board its thing stands on.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { SPENT, buttons } from "../content/economy.ts";
import type { Shape } from "./engine.tsx";
import type { Berth } from "./berth.ts";
import { berthOf } from "./berth.ts";
import { paceOf } from "./pace.ts";
import { listed } from "./phone/words.tsx";
import { HULL_PAST, aboardUrl, hullSvg, installStringCss } from "./skin/string.ts";
import { useLanded } from "./sums.ts";
import { HERO } from "./table.tsx";

installStringCss();

type Send = ViewProps<Shape>["send"];
export type Piles = { readonly draw: number | null; readonly discard: number | null; readonly exhausted: number | null; readonly top: readonly string[] };

/** The `col`th of `cols` things side by side in a row, two where nothing is said; `past`: how far it reaches out of its place, left and right. */
type Cell = { readonly col: number; readonly row: number; readonly cols?: number; readonly past?: readonly [number, number] };
/** On a phone the piles have more of the bow than the purse: three numbers of two figures have to stand apart. */
const PILES_PAST = [4, 6] as const, PURSE_PAST = [-4, 4] as const;
const placeOf = ({ w }: Berth, { col, cols = 2, past = [0, 0] }: Cell) => { const wide = (w - 8) / cols; return { left: 4 + col * wide - past[0], width: wide + past[0] + past[1] }; };
type ThingProps = { readonly berth: Berth; readonly at: Cell; readonly picture?: string; readonly label: string; readonly tip: TipWords; readonly control?: string; readonly onClick?: () => void; readonly zone?: string; /** There is none of it. */ readonly none?: boolean; readonly children?: ReactNode };

const boardOf = ({ words }: Berth): number => Math.round(words * 1.3);

/** Something in the boat: its picture on its board, its number painted on it, its words in a tooltip; a button where it opens. */
function Thing({ berth, at, picture, label, tip: words, control, onClick, zone, none, children }: ThingProps) {
  const tip = useTip(words), { row, bow, picture: size } = berth;
  const style = { ...placeOf(berth, at), top: bow + at.row * row, height: row };
  const attrs = { ...tip, "aria-label": label, className: "boat-thing display", style, ...(none === true ? { "data-none": "" } : {}) };
  const body = <>
    {picture !== undefined && <i style={{ width: size, height: size, bottom: boardOf(berth) - size * 0.09 }}><img src={aboardUrl(picture)} alt="" draggable={false} /></i>}
    {children}
  </>;
  return onClick === undefined ? <span {...attrs} role="img" data-zone={zone}>{body}</span> : <button type="button" {...attrs} data-control={control} data-zone={zone} onClick={onClick}>{body}</button>;
}

/** What is wider than its board has room for is written smaller. */
const Number = ({ berth, of, children }: { readonly berth: Berth; readonly of: string; readonly children: string | number }) => (
  <span className="boat-n" style={{ fontSize: berth.words * Math.min(1, 5.6 / `${children}`.length), height: boardOf(berth), lineHeight: `${boardOf(berth)}px` }}><span data-value-of={of}>{children}</span></span>
);

const PILES = [
  { key: "draw", opens: "draw", title: "Draw pile", line: "Cards still to draw." },
  { key: "discard", opens: "discard", title: "Discard pile", line: "These cards can be drawn again after a shuffle." },
  { key: "exhausted", opens: "burned", title: "Burned", line: "Cards out of this fight." },
] as const;
const pictureOf = (key: string): string => (key === "exhausted" ? "burnt" : key);

/** A pile's number; a press shows its cards (2026-12-23: it opened a page of the rules). */
function Pile({ berth, at, piles, of, send }: { readonly berth: Berth; readonly at: Cell; readonly piles: Piles; readonly of: (typeof PILES)[number]; readonly send: Send }) {
  const n = piles[of.key], line = of.key === "draw" && piles.top.length > 0 ? `Draw next in this order — ${piles.top.join(", ")}.` : of.line;
  return <Thing berth={berth} at={at} picture={pictureOf(of.key)} zone={of.key} label={n === null ? of.title : `${of.title} ${n}`} tip={{ title: of.title, line }} control={`pile-${of.opens}`} onClick={() => send({ kind: "drawer", open: of.opens })} none={n === 0 && of.key === "exhausted"}>{n !== null && <Number berth={berth} of={of.key}>{n}</Number>}</Thing>;
}

/** All the piles in one thumb's press, which shows their cards. */
function SmallPiles({ berth, at, piles, send }: { readonly berth: Berth; readonly at: Cell; readonly piles: Piles; readonly send: Send }) {
  const n = (key: (typeof PILES)[number]["key"]): number => piles[key] ?? 0, seen = PILES.filter(({ key }) => key !== "exhausted" || n(key) > 0), aside = seen.length > 2 ? 0 : 6, wide = (placeOf(berth, at).width - aside) / seen.length;
  const tip = listed("Your piles", "", [
    { glyph: "draw", name: `Draw ${n("draw")}.`, line: piles.top.length === 0 ? "Cards still to draw." : `Next, in this order: ${piles.top.join(", ")}.` },
    { glyph: "discard", name: `Discard ${n("discard")}.`, line: "Shuffled back in when the draw pile runs out." },
    { glyph: "exhausted", name: `Burned ${n("exhausted")}.`, line: "Cards out of this fight." },
  ]);
  return (
    <Thing berth={berth} at={at} label={`Draw pile ${piles.draw ?? ""}, discard pile ${piles.discard ?? ""}, burned ${piles.exhausted ?? ""}`} tip={tip} control="piles" onClick={() => send({ kind: "drawer", open: "piles" })}>
      {seen.map(({ key }, i) => (
        <span key={key} data-zone={key} style={{ position: "absolute", left: aside + i * wide, top: 0, bottom: 0, width: wide }}>
          <i className="boat-small" style={{ width: Math.min(26, wide + 5), bottom: boardOf(berth) - 1 }}><img src={aboardUrl(pictureOf(key))} alt="" draggable={false} /></i>
          <span className="boat-n" style={{ fontSize: seen.length > 2 ? 13 : 14, height: boardOf(berth), lineHeight: `${boardOf(berth)}px` }}><span data-value-of={key}>{piles[key] ?? ""}</span></span>
        </span>
      ))}
    </Thing>
  );
}

export type BoatProps = {
  readonly box: DesignBox;
  readonly send: Send;
  readonly gold: number;
  readonly cards: number;
  /** Between fights; in one it stands on Pip's own plate. */
  readonly health?: { readonly hp: number; readonly most: number };
  readonly piles?: Piles;
  /** The run has a chart; `open`: it lies open now, and a press puts it away. */
  readonly chart: { readonly open: boolean } | null;
  /** Where its top stands, for one that is not moored in the corner. */
  readonly top?: number;
};

/** Where its bow was last seen, down from the top of the page. */
let lay: number | null = null;

/** From where it lay on the page before, to where it lies on this one. */
function useRows(at: number, pace: number) {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const from = lay;
    lay = at;
    if (from !== null && from !== at && pace > 0 && typeof el.current?.animate === "function") el.current.animate([{ translate: `0 ${from - at}px` }, { translate: "0 0" }], { duration: 640 * pace, easing: "cubic-bezier(0.4, 0, 0.3, 1)" });
  }, [at]);
  return el;
}

export function Boat({ box, send, gold, cards, health, piles, chart, top }: BoatProps) {
  const phone = box.form === "phone", berth = berthOf(box, piles !== undefined), { w, h, x, bow, row, rows } = berth, pace = paceOf(useSnap());
  /** A fight's on a desk: what is owned in the bow, and all the cards in one row under it. */
  const low = !phone && piles !== undefined;
  const come = { hp: useLanded("health", health?.hp ?? 0), gold: useLanded("gold", gold), cards: useLanded("deck", cards) };
  const boards = Array.from({ length: rows }, (_, i) => ({ y: bow + (i + 1) * row - boardOf(berth), h: boardOf(berth) }));
  const el = useRows(top ?? box.size.h - h, pace);
  return (
    <div ref={el} data-region="boat" {...(phone ? { "data-tip-through": "" } : {})} {...(pace > 0 && !phone ? { "data-rides": "" } : {})} className="boat" style={{ left: x, width: w, height: h, ...(top === undefined ? { bottom: 0 } : { top }) }}>
      <img src={hullSvg(w, h, boards, top !== undefined)} width={w + 2 * HULL_PAST} height={h + HULL_PAST} alt="" draggable={false} />
      {health !== undefined && <Thing berth={berth} at={{ col: 0, row: 0 }} picture="heart" label={`Health ${health.hp} of ${health.most}`} tip={{ title: `Health ${health.hp} of ${health.most}`, line: "At 0 the run is over." }}><Number berth={berth} of={valueField.hp(HERO)}>{`${come.hp}/${health.most}`}</Number></Thing>}
      {piles !== undefined && phone && <SmallPiles berth={berth} at={{ col: 0, row: 0, past: PILES_PAST }} piles={piles} send={send} />}
      {piles !== undefined && !phone && PILES.map((of, i) => <Pile key={of.key} berth={berth} at={{ col: i + 1, row: 1, cols: 4 }} piles={piles} of={of} send={send} />)}
      <Thing berth={berth} at={{ col: low ? 0 : 1, row: 0, ...(phone && piles !== undefined ? { past: PURSE_PAST } : {}) }} picture="purse" label={buttons(gold)} tip={{ title: buttons(gold), line: SPENT }}><Number berth={berth} of="gold">{come.gold}</Number></Thing>
      <Thing berth={berth} at={{ col: 0, row: 1, cols: low ? 4 : 2 }} picture="deck" label={`Deck ${cards}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${cards} cards`, line: "Every card you own." }}><Number berth={berth} of="deck">{come.cards}</Number></Thing>
      {chart !== null && <Thing berth={berth} at={{ col: 1, row: low ? 0 : 1 }} picture="chart" label="Map" control="map" onClick={() => send({ kind: "local", msg: { t: "chart", open: !chart.open } })} tip={{ title: "The chart", line: "Every stop of this coast and the ways between them." }} />}
    </div>
  );
}
