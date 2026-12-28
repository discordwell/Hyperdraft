// The choice he gets is the cage he filled (mechanics/cage/pays.ts `cageOffer`; the owner, 2026-12-22): in the fight the
// fullest cell wears a small fan of cards with their number, those he will choose from once the fight is won, and on the
// reward page they hang from the cells he filled.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { offerTip } from "../mechanics/cage/pay-words.ts";
import { HEAD } from "./corners.ts";
import { BAR_H } from "./phone/rect.tsx";
import { ThingPicture } from "./thing-picture.tsx";
import type { BeastObs, CageView, PlayPreview } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

export type CageOffer = NonNullable<CageView["offer"]>;

/** A card of the fan, and the fan's most turn either way, in degrees. */
const FAN = { desk: { w: 30, h: 42, disc: 28, px: 19 }, phone: { w: 14, h: 20, disc: 16, px: 12 } } as const;
/** How far down the page's own rows reach. */
const ROWS_END = { desk: HEAD, phone: BAR_H } as const;
const TURN = 34;
const STEP = 17;

/** The fan's cards from left to right, each with its turn: the closer, the more there are. */
export const turnsOf = (n: number): readonly number[] => {
  const step = n < 2 ? 0 : Math.min(STEP, (2 * TURN) / (n - 1));
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);
};

/**
 * The fan of `offer` at `at`, the point its cards turn about. `sure`: how many of them he has now; the rest, drawn dashed, are what
 * the card held would bring. `going`: the card held takes this fan away.
 */
function Fan(props: { readonly offer: CageOffer; readonly sure: number; readonly going: boolean; readonly f: (typeof FAN)[keyof typeof FAN]; readonly at: { readonly x: number; readonly y: number } }) {
  const { f } = props, { cards, on } = props.offer;
  const words = offerTip(props.offer);
  const tip = useTip(words, { focusable: false });
  const held = cards !== props.sure;
  const card: CSSProperties = { position: "absolute", left: -f.w / 2, top: -f.h - f.disc * 0.2, width: f.w, height: f.h, boxSizing: "border-box", borderRadius: 3, background: PALETTE.paper, transformOrigin: `50% ${f.h + f.disc * 0.2}px`, transition: "transform 240ms ease-out" };
  return (
    <div {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-offer-fan={String(on)} data-offer-cards={cards} {...(held ? { "data-preview": "" } : {})} style={{ position: "absolute", left: props.at.x, top: props.at.y, zIndex: 3, opacity: props.going ? 0.4 : 1 }}>
      {turnsOf(cards).map((turn, i) => (
        <span key={i} data-fan-card="" style={{ ...card, transform: `rotate(${turn}deg)`, border: `2px ${i < props.sure ? "solid" : "dashed"} ${i < props.sure ? PALETTE.ink : PALETTE.pink}`, padding: 2 }}>
          <span style={{ display: "block", height: "42%", marginTop: "18%", background: i < props.sure ? PALETTE.ink : PALETTE.pink, borderRadius: 1 }} />
        </span>
      ))}
      <span className="display" style={{ position: "absolute", left: -f.disc / 2, top: -f.disc / 2, width: f.disc, height: f.disc, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: "50%", background: PALETTE.pink, color: PALETTE.ink, border: `2px ${held ? "dashed" : "solid"} ${PALETTE.ink}`, fontSize: f.px, lineHeight: 1 }}>
        <span data-value-of={VALUE.offerCards}>{cards}</span>
      </span>
    </div>
  );
}

/**
 * Where a cell wears its fan: on the open cage's gate, out of the way of what is in it and no higher than its top, where
 * the caged things' signs stand; or over a shut cell's price (pay.tsx `CellPay`), and beside it where the cell is so tall that the fan
 * would stand over `top`, the page's own rows. Regression (a player, 2026-12-28): over O5's guard it lay on his health and his Block.
 */
function wornAt(on: CageOffer["on"], r: Rect, f: (typeof FAN)[keyof typeof FAN], top: number): { readonly x: number; readonly y: number } {
  const up = f.h + f.disc * 0.2, over = r.y + r.h * 0.05 - f.disc;
  if (on === "cage") return { x: r.x + r.w * 0.9, y: r.y + up };
  return over - up >= top ? { x: r.x + r.w / 2, y: over } : { x: r.x + r.w / 2 + 2 * f.w, y: top + up };
}

/**
 * The fan on the cell that wears it. A card held shows what it would make of it: more cards on the same cell, or the fan
 * gone from a shut cell to a fuller open cage. `boxOf`: a cell's box on the stage, or null for one not drawn.
 */
export function OfferFan(props: { readonly offer: CageOffer | undefined; readonly preview: PlayPreview | null; readonly boxOf: (on: CageOffer["on"]) => Rect | null }) {
  const form = useForm() === "phone" ? "phone" : "desk", f = FAN[form];
  const now = props.offer;
  if (now === undefined) return null;
  const then = props.preview?.offer ?? now;
  const moves = then.on !== now.on;
  const fan = (o: CageOffer, sure: number, going: boolean): ReactNode => {
    const r = props.boxOf(o.on);
    return r === null ? null : <Fan key={String(o.on)} offer={o} sure={sure} going={going} f={f} at={wornAt(o.on, r, f, ROWS_END[form])} />;
  };
  return (
    <>
      {moves && fan(now, now.cards, true)}
      {fan(then, Math.min(now.cards, then.cards), false)}
    </>
  );
}

// ---- the reward's page ------------------------------------------------------------------------------------------------------

/**
 * Everybody shut in during the fight just won, cell by cell as they were shut, by enemy id; empty on any other page.
 * Regression (a first-time player, 2026-12-22, shot 0060): it was the fullest cell alone, so under "and so is the guard"
 * stood a moth and no guard. Asked for the same day: everybody who was shut in, or nobody.
 */
export function shutInOf(o: BeastObs | null): readonly (readonly string[])[] {
  if (o === null || o.paid === undefined || o.paid.cells.length === 0 || o.screen.view !== "reward" || o.screen.choice.choice !== "card") return [];
  return o.block.slice(-o.paid.cells.length).map((c) => [...(c.with === undefined ? [] : [c.with]), ...c.kinds]);
}
/** Which of its kind each of them is, cell by cell, by the look it had in the fight; null for a fight saved before the cells said so. */
export const cameOf = (o: BeastObs | null): readonly (readonly number[])[] | null => {
  const cells = o?.paid === undefined ? [] : o.block.slice(-o.paid.cells.length).map((c) => (c.with === undefined || c.came === undefined ? c.came : [0, ...c.came]));
  return cells.length === 0 || cells.includes(undefined) ? null : (cells as readonly (readonly number[])[]);
};

/**
 * How a cell stands, `w` wide: the size its things are drawn at, `tall` at most, and where its bars stand, from the
 * left. Each thing stands whole in a gap of its own, so a full cell draws them smaller. Regression (a first-time player,
 * 2026-12-22): the bars stood a third of a thing's room apart and the things were drawn a quarter over the cell's height,
 * so the chairs had no eyes and the guards no caps.
 */
function cellRow(n: number, w: number, tall: number, post: number): { readonly size: number; readonly bars: readonly number[] } {
  const room = (w - post) / n;
  const size = Math.floor(Math.min(tall, room - post));
  const bars = [0];
  for (let i = 0; i <= n; i++) {
    // The free floor before thing `i`, between the last thing and it, or a wall's own bar.
    const from = i === 0 ? post : post / 2 + (i - 0.5) * room + size / 2;
    const to = i === n ? w - post : post / 2 + (i + 0.5) * room - size / 2;
    const free = to - from;
    const sides = [...(i === 0 ? [] : [from]), ...(i === n ? [] : [to - post])];
    if (free < post) continue;
    if (sides.length === 2 && free < 4 * post) bars.push((from + to - post) / 2);
    else {
      const [left, right] = [i === 0 ? 0 : from, i === n ? w - post : to - post];
      const more = Math.floor((right - left - post) / (size + post));
      bars.push(...(i === 0 ? [] : [left]), ...Array.from({ length: more }, (_, k) => left + ((k + 1) * (right - left)) / (more + 1)), ...(i === n ? [] : [right]));
    }
  }
  return { size, bars: [...bars, w - post] };
}

/**
 * How many of its kind were shut in before it, so that several of one kind are as many pictures as there were things in the room. Regression (played,
 * 2026-12-24): a tiger, an elephant and a seal of balloons were shut in, and the page showed the seal three times. In the order of the cells they were
 * the wrong ones (played, 2026-12-25: the elephant shut in, the tiger shown), so a cell says which each was (`Cell.came`), and this is for older saves.
 */
const nthOfKind = (shut: readonly (readonly string[])[], cell: number, i: number): number => [...shut.slice(0, cell).flat(), ...shut[cell]!.slice(0, i)].filter((k) => k === shut[cell]![i]).length;

/** Between two of the fight's cells. */
const CELL_GAP = 6;

/** The fight's cells side by side in `w`, by how many are in each (`cellRow`): the same room for every thing, so one size for them all. */
function cellsRow(cells: readonly number[], w: number, tall: number, post: number): readonly { readonly w: number; readonly size: number; readonly bars: readonly number[] }[] {
  const heads = cells.reduce((a, b) => a + b, 0), room = (w - CELL_GAP * (cells.length - 1) - post * cells.length) / heads;
  return cells.map((n) => ({ w: post + n * room, ...cellRow(n, post + n * room, tall, post) }));
}

/** A cell's inside, as the lockers' and the Rest room's walls are painted (low-security.tsx): steel, with a lamp over it. */
const LIT_WALL = "radial-gradient(ellipse 60% 75% at 50% 0, #4af3ff66, transparent), linear-gradient(#2f6a82, #245069 45%, #0b2232)";

/** What the cards on the reward's page are, and whether a fuller cell would have given more: a Hard fight and a boss, which pay by their tier, always give as many. */
export const givenIn = (o: BeastObs, cards: number): Pick<CageOffer, "cards" | "grows"> => ({ cards, ...(o.paid?.tier === undefined ? { grows: true as const } : {}) });

/** The cells he filled, over the cards they gave (`of`) and as wide as their row, each thing he shut in whole behind the bars. */
export function CardsCell(props: { readonly shut: readonly (readonly string[])[]; /** Which of its kind each of them was in the fight (`cameOf`). */ readonly came?: readonly (readonly number[])[] | null; readonly of: ReturnType<typeof givenIn>; readonly w: number; readonly h: number; readonly style?: CSSProperties }) {
  const words = offerTip(props.of), tip = useTip(words, { focusable: false });
  const rail = Math.max(5, Math.round(props.h * 0.1));
  const post = Math.max(4, Math.round(props.h * 0.08));
  const cells = cellsRow(props.shut.map((c) => c.length), props.w, props.h - 2 * rail, post);
  const bar = (style: CSSProperties, key?: number): ReactNode => <span key={key} style={{ position: "absolute", boxShadow: "0 0 0 1px #04101b", ...style }} />;
  return (
    <div {...tip} role="img" aria-label={`${words.title}. ${words.line}`} data-cards-cell={props.shut.flat().length} style={{ position: "relative", display: "flex", gap: CELL_GAP, width: props.w, height: props.h, flex: "none", ...props.style }}>
      {cells.map((c, k) => (
        <span key={k} style={{ position: "relative", display: "block", width: c.w, height: props.h, flex: "none", background: LIT_WALL, borderRadius: 3, boxShadow: "0 0 0 2px #04101b, 0 6px 14px #00000080" }}>
          <span style={{ position: "absolute", left: post / 2, right: post / 2, top: rail, bottom: rail, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
            {props.shut[k]!.map((kind, i) => (
              <ThingPicture key={i} enemy={kind} who={props.came?.[k]?.[i] ?? nthOfKind(props.shut, k, i)} size={c.size} />
            ))}
          </span>
          {c.bars.map((left, i) => bar({ left, top: rail / 2, bottom: rail / 2, width: post, background: "linear-gradient(90deg, #16384c, #a5d2e0 32%, #4b8299 56%, #0b1f2e)" }, i))}
          {bar({ left: 0, right: 0, top: 0, height: rail, background: "linear-gradient(#8fc0d0, #35667e 45%, #0e2a3b)", borderRadius: 3 })}
          {bar({ left: 0, right: 0, bottom: 0, height: rail, background: "linear-gradient(#5b93a9, #1c4358 50%, #081622)", borderRadius: 3 })}
        </span>
      ))}
    </div>
  );
}
