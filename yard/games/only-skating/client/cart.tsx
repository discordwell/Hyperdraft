// Wheels's cart on a desk's page (shop.tsx has what is sold): seven columns from the page's edge. The parts take two of
// them each with their slips beside them, and the card taken out has the seventh; under them two shelves of five cards, the
// ones a fight could offer, then those she has fixed and the ones sold only here. In the room beside them stands Wheels with
// her cart, whole, clear of the tail. A page too narrow for that has seven cards on the first shelf and her beside the
// second. A price stands under its thing, and what her coin does not reach is dark, as a card is in the hand (the owner's
// sheet, 2026-12-24, section 10).

import type { CSSProperties, ReactNode } from "react";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { BARE, LookAt } from "./closer.tsx";
import { CardFit } from "./fit.tsx";
import { kerbH } from "./kerb.tsx";
import { cornerSizes } from "./margins.ts";
import { PageCard } from "./pick.tsx";
import type { ShelfCard, ShopRead } from "./shop.tsx";
import { PartsForSale, Price, Sold, TakeOutTile, shelfName } from "./shop.tsx";
import { ZONE } from "./shape.tsx";
import { faceOf } from "./table.tsx";
import { u, unit, unitOf } from "./unit.ts";
import { tailW } from "./way-on.tsx";
import { WHEELS_BROAD } from "./wheels-stands.tsx";

/**
 * The shelves in px of the page as drawn (unit.ts): a column, from one to the next, the room at the page's edge, where the
 * first shelf begins (under the page's signs where the columns reach that far), how high the parts' shelf is with its room
 * and a shelf of cards with their prices, a card, and what is between it and its price; and what of a card is its words and its strip.
 */
export const CART = { col: 172, step: 186, across: 7, edge: 28, top: 26, parts: 180, shelf: 296, card: 244, under: 6, line: { words: 79, strip: 38 }, lean: [-0.6, 0.4, 0.7, -0.4, 0.5, -0.7, 0.3], cards: 5, wheels: { tall: 480, least: 330, air: 14 } } as const;

/**
 * So much higher than the barrel the parts hang, whose slips end before the page's signs: with the longest words on it
 * (Bail Money's, six lines) a slip still ends over the cards. Regression (played by mouse, 2026-12-28): Slate Tape's lay
 * behind them with its last line.
 */
const UP = 10;

/** Where the shelves stand on a page, in design px: `s`, one px of theirs, how many cards stand on one, and Wheels beside them, `x` the left end of her and her cart. */
export function cartOf(box: DesignBox): { readonly s: number; readonly top: number; readonly x: (col: number) => number; readonly end: number; readonly foot: number; readonly cards: number; readonly wheels: { readonly tall: number; readonly x: number } } {
  const k = unitOf(box), { w, h } = box.size, floor = h - kerbH(box), wide = (CART.across - 1) * CART.step + CART.col, corner = cornerSizes(w, false);
  const first = Math.min(k, w / (wide + 2 * CART.edge)), top = CART.edge * k + wide * first > corner.x ? Math.max(corner.foot, CART.top * k) : CART.top * k;
  const s = Math.min(first, (floor - top) / (CART.parts + 2 * CART.shelf - 14)), x = (col: number): number => CART.edge * k + col * CART.step * s, end = x(CART.across - 1) + CART.col * s;
  // As tall as leaves her and her cart room between `from` and the tail, under what stands over her.
  const z = CART.wheels, tail = w - tailW(box), under = (shelves: number): number => floor - top - (CART.parts - 10 + shelves * CART.shelf) * s;
  const tallIn = (from: number, high: number): number => Math.min(z.tall * k, high, (tail - from - 2 * z.air * k) / WHEELS_BROAD.all);
  const beside = tallIn(x(CART.cards), under(0)), whole = beside >= z.least * k, tall = whole ? beside : tallIn(x(3), under(1));
  const from = whole ? x(CART.cards) : x(3), room = tail - from - tall * WHEELS_BROAD.all;
  return { s, top, x, end, foot: floor, cards: whole ? CART.cards : CART.across, wheels: { tall, x: from + (whole ? room / 2 : room - z.air * k) } };
}

/** All that is on the shelves: each in its own place, which stays empty once it is sold. */
export function Shelves(props: { readonly shop: ShopRead; readonly box: DesignBox; readonly onLook: (name: string) => void; readonly onOpen: () => void }): ReactNode {
  const { shop, box, onLook } = props, c = cartOf(box), y = (shelf: number): number => c.top + (CART.parts + (shelf - 1) * CART.shelf) * c.s;
  const cards = (of: readonly ShelfCard[], shelf: "offered" | "only" | "fixed", row: number, from: number) => of.length > 0 && (
    <div data-shelf={shelf} data-zone={ZONE.shop} data-glide="" style={{ display: "contents" }}>
      {of.map((card, i) => <CardForSale key={card.uid} card={card} held={shop.held} fixed={shelf === "fixed"} lean={CART.lean[(from + i) % CART.lean.length]!} onLook={onLook} style={{ position: "absolute", left: c.x((from + i) % c.cards), top: y(row + Math.floor((from + i) / c.cards)) }} />)}
    </div>
  );
  return (
    <div data-region="fence" style={{ position: "absolute", left: 0, top: 0, width: box.size.w, height: c.foot, ...unit(c.s) }}>
      <PartsForSale parts={shop.parts} onLook={onLook} at={(i) => ({ position: "absolute", left: c.x(2 * i), top: c.top - UP * c.s })} />
      {shop.takesOut && <div data-shelf="out" style={{ position: "absolute", left: c.x(CART.across - 1), top: c.top }}><TakeOutTile takeOut={shop.takeOut} onOpen={props.onOpen} /></div>}
      {cards(shop.offered, "offered", 1, 0)}
      {cards(shop.fixed, "fixed", 2, 0)}
      {c.cards === CART.cards ? cards(shop.only, "only", 2, shop.fixed.length) : cards(shop.only, "only", 1, shop.offered.length)}
    </div>
  );
}

/** A card for sale, the control that brings it up close, and its price under it. */
function CardForSale(props: { readonly card: ShelfCard; readonly held: ShopRead["held"]; readonly fixed: boolean; readonly lean: number; readonly onLook: (name: string) => void; readonly style: CSSProperties }): ReactNode {
  const { card: c, style } = props, box = useDesignBox(), s = box === null ? 1 : cartOf(box).s, size = { w: CART.col * s, h: CART.card * s };
  if (c.sold) return <Sold style={{ ...style, width: size.w, height: size.h }} />;
  return (
    <span {...(c.key === null ? { "data-dear": "" } : {})} style={{ ...style, display: "flex", flexDirection: "column", alignItems: "center", gap: u(CART.under) }}>
      <LookAt at={shelfName.card(c.face)} label={cardLabel(c.face)} tip={{ title: cardLabel(c.face), line: c.key === null ? `You need ${c.price} coin.` : "Take a closer look. Looking is free." }} onLook={props.onLook} style={{ ...BARE, position: "relative" }}>
        <PageCard face={faceOf(c.face, c.uid)} size={size} zone={ZONE.shop} even={{ lean: props.lean, line: CART.line }} />
        <CardFit face={c.face} held={props.held} />
      </LookAt>
      <span style={{ display: "inline-flex", alignItems: "center", gap: u(8) }}>
        {props.fixed && <FixedSign />}
        <Price n={c.price} on={c.key} full={c.full} />
      </span>
    </span>
  );
}

/** By the price of a card that comes Fixed: the wrench. */
export function FixedSign(props: { readonly px?: number }) {
  const tip = useTip({ title: "Fixed", line: "These cards are Fixed already: you buy them as they are after a Fix." }, { focusable: false }), px = props.px ?? 24;
  return <span {...tip} style={{ display: "inline-flex" }}><Glyph name="upgrade" style={{ width: u(px), height: u(px) }} /></span>;
}
