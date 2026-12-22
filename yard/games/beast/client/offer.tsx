// The choice he gets is the cage he filled (mechanics/cage/pays.ts `cageOffer`; the owner, 2026-12-22): in the fight the
// fullest cell wears a small fan of cards with their number, those he will choose from once the fight is won, and on the
// reward page they hang from that cell.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cageOffer } from "../mechanics/cage/pays.ts";
import { ThingPicture } from "./history.tsx";
import type { BeastObs, CageView, PlayPreview } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

export type CageOffer = NonNullable<CageView["offer"]>;

export const offerTip = (cards: number): { readonly title: string; readonly line: string } => ({ title: `Win, and choose from ${cards} cards`, line: cageOffer.says });

/** A card of the fan, and the fan's most turn either way, in degrees. */
const FAN = { desk: { w: 30, h: 42, disc: 28, px: 19 }, phone: { w: 14, h: 20, disc: 16, px: 12 } } as const;
const TURN = 34;
const STEP = 17;

/** The fan's cards from left to right, each with its turn: the closer, the more there are. */
export const turnsOf = (n: number): readonly number[] => {
  const step = n < 2 ? 0 : Math.min(STEP, (2 * TURN) / (n - 1));
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);
};

/**
 * The fan at `at`, the point its cards turn about. `sure`: how many of them he has now; the rest, drawn dashed, are what
 * the card held would bring. `going`: the card held takes this fan away.
 */
function Fan(props: { readonly cards: number; readonly sure: number; readonly going: boolean; readonly on: CageOffer["on"]; readonly f: (typeof FAN)[keyof typeof FAN]; readonly at: { readonly x: number; readonly y: number } }) {
  const { f } = props;
  const words = offerTip(props.cards);
  const tip = useTip(words, { focusable: false });
  const held = props.cards !== props.sure;
  const card: CSSProperties = { position: "absolute", left: -f.w / 2, top: -f.h - f.disc * 0.2, width: f.w, height: f.h, boxSizing: "border-box", borderRadius: 3, background: PALETTE.paper, transformOrigin: `50% ${f.h + f.disc * 0.2}px`, transition: "transform 240ms ease-out" };
  return (
    <div {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-offer-fan={String(props.on)} data-offer-cards={props.cards} {...(held ? { "data-preview": "" } : {})} style={{ position: "absolute", left: props.at.x, top: props.at.y, zIndex: 3, opacity: props.going ? 0.4 : 1 }}>
      {turnsOf(props.cards).map((turn, i) => (
        <span key={i} data-fan-card="" style={{ ...card, transform: `rotate(${turn}deg)`, border: `2px ${i < props.sure ? "solid" : "dashed"} ${i < props.sure ? PALETTE.ink : PALETTE.pink}`, padding: 2 }}>
          <span style={{ display: "block", height: "42%", marginTop: "18%", background: i < props.sure ? PALETTE.ink : PALETTE.pink, borderRadius: 1 }} />
        </span>
      ))}
      <span className="display" style={{ position: "absolute", left: -f.disc / 2, top: -f.disc / 2, width: f.disc, height: f.disc, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: "50%", background: PALETTE.pink, color: PALETTE.ink, border: `2px ${held ? "dashed" : "solid"} ${PALETTE.ink}`, fontSize: f.px, lineHeight: 1 }}>
        <span data-value-of={VALUE.offerCards}>{props.cards}</span>
      </span>
    </div>
  );
}

/**
 * Where a cell wears its fan: on the open cage's gate, out of the way of what is in it and no higher than its top, where
 * the caged things' signs stand; or over a shut cell's price (pay.tsx `CellPay`).
 */
const wornAt = (on: CageOffer["on"], r: Rect, f: (typeof FAN)[keyof typeof FAN]): { readonly x: number; readonly y: number } =>
  on === "cage" ? { x: r.x + r.w * 0.9, y: r.y + f.h + f.disc * 0.2 } : { x: r.x + r.w / 2, y: r.y + r.h * 0.05 - f.disc };

/**
 * The fan on the cell that wears it. A card held shows what it would make of it: more cards on the same cell, or the fan
 * gone from a shut cell to a fuller open cage. `boxOf`: a cell's box on the stage, or null for one not drawn.
 */
export function OfferFan(props: { readonly offer: CageOffer | undefined; readonly preview: PlayPreview | null; readonly boxOf: (on: CageOffer["on"]) => Rect | null }) {
  const f = FAN[useForm() === "phone" ? "phone" : "desk"];
  const now = props.offer;
  if (now === undefined) return null;
  const then = props.preview?.offer ?? now;
  const moves = then.on !== now.on;
  const fan = (o: CageOffer, sure: number, going: boolean): ReactNode => {
    const r = props.boxOf(o.on);
    return r === null ? null : <Fan key={String(o.on)} cards={o.cards} sure={sure} going={going} on={o.on} f={f} at={wornAt(o.on, r, f)} />;
  };
  return (
    <>
      {moves && fan(now, now.cards, true)}
      {fan(then, Math.min(now.cards, then.cards), false)}
    </>
  );
}

// ---- the reward's page ------------------------------------------------------------------------------------------------------

/** The things in the fullest cell of the fight just won, by enemy id; empty on any other page. The first shut keeps it, as in the fight. */
export function fullestOf(o: BeastObs | null): readonly string[] {
  if (o === null || o.paid === undefined || o.screen.view !== "reward" || o.screen.choice.choice !== "card") return [];
  return o.block.slice(-o.paid.cells.length).reduce<BeastObs["block"][number] | null>((best, c) => (best === null || c.heads > best.heads ? c : best), null)?.kinds ?? [];
}

/** That cell over the cards it gave, as wide as their row: each thing he shut in it behind a gap of its own, a bar's gap either side. */
export function CardsCell(props: { readonly kinds: readonly string[]; readonly cards: number; readonly w: number; readonly h: number; readonly style?: CSSProperties }) {
  const tip = useTip(offerTip(props.cards), { focusable: false });
  const rail = Math.max(5, Math.round(props.h * 0.1));
  const post = Math.max(4, Math.round(props.h * 0.08));
  const n = props.kinds.length;
  const gaps = 3 * n;
  const pic = props.h - 2 * rail;
  const line = `${Math.max(1.5, post * 0.18)}px solid ${PALETTE.ink}`;
  const bar = (style: CSSProperties, key?: number): ReactNode => <span key={key} style={{ position: "absolute", boxSizing: "border-box", border: line, ...style }} />;
  return (
    <div {...tip} role="img" aria-label={`${offerTip(props.cards).title}. ${offerTip(props.cards).line}`} data-cards-cell={n} style={{ position: "relative", width: props.w, height: props.h, flex: "none", background: PALETTE.night, borderRadius: 3, ...props.style }}>
      <span style={{ position: "absolute", left: post, right: post, top: rail, bottom: rail, display: "flex", justifyContent: "space-around", alignItems: "flex-end", overflow: "hidden" }}>
        {props.kinds.map((k, i) => (
          <span key={i} style={{ display: "inline-flex", transform: "scale(1.25)", transformOrigin: "50% 100%" }}>
            <ThingPicture enemy={k} size={pic} />
          </span>
        ))}
      </span>
      {Array.from({ length: gaps + 1 }, (_, i) => bar({ left: (i * (props.w - post)) / gaps, top: rail / 2, bottom: rail / 2, width: post, background: PALETTE.steel }, i))}
      {bar({ left: 0, right: 0, top: 0, height: rail, background: PALETTE.steel, borderRadius: 3 })}
      {bar({ left: 0, right: 0, bottom: 0, height: rail, background: PALETTE.steelDark, borderRadius: 3 })}
    </div>
  );
}
