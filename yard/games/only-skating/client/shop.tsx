// Wheels's cart, the Shop: what the desk's page (views.tsx) and the phone's (phone/pages.tsx) both draw. The shelf in its
// three parts (cards a fight could offer, cards she has fixed already, cards sold only here), a price with what it was
// before the half came off, a part for sale, and the card of the deck taken out: a tile that opens the deck over the
// page (the shell's TakeOut), where one is picked, looked at and only then paid for, with a way back that costs nothing.

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import type { CardFaceView, CardView, FenceView } from "../../../packages/core/src/index.ts";
import { shelfParts } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { CloseUp } from "./closer.tsx";
import { LookAt, PartPicture, WithCloser } from "./closer.tsx";
import { FitStrip, fitsOf } from "./fit.tsx";
import type { Fit } from "../mechanics/line/fit.ts";
import type { Model } from "./shape.tsx";
import { ART, TERM, VALUE, ZONE, pageObs } from "./shape.tsx";
import { faceOf } from "./table.tsx";

export type Size = { readonly w: number; readonly h: number };

/** A card on the shelf: its face, the key that buys it (null where her coin does not reach), its price and what it was. */
export type ShelfCard = { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price: number; readonly full?: number; readonly sold: boolean };
/** A part on the shelf: the key that buys it (null where her coin does not reach), and what it would do for the deck she holds. */
export type ShelfPartFor = FenceView["relics"][number] & { readonly key: ActionKey | null; readonly fit: Fit | null };

export type ShopRead = {
  readonly offered: readonly ShelfCard[];
  readonly fixed: readonly ShelfCard[];
  readonly only: readonly ShelfCard[];
  readonly parts: readonly ShelfPartFor[];
  /** The card taken out: its price, and each card of the deck with the key that takes it; null once one is gone. */
  readonly takeOut: { readonly price: number; readonly keys: readonly ActionKey[]; readonly deck: readonly { readonly face: CardView; readonly key: ActionKey | null }[] } | null;
};

/** What the cart holds now and what can be bought of it; null on a page that is no shop. */
export function shopOf(m: Model): ShopRead | null {
  const o = pageObs(m);
  if (o === null || o.screen.view !== "fence") return null;
  const f = o.screen;
  const buys = new Map<string, ActionKey>();
  const takes = new Map<number, ActionKey>();
  for (const l of m.legal) {
    if (l.action.t === "buyCard") buys.set(l.action.card, l.key);
    if (l.action.t === "buyRelic") buys.set(l.action.relic, l.key);
    if (l.action.t === "removeCard") takes.set(l.action.card, l.key);
  }
  const part = shelfParts(game.content.economy.fence);
  const fit = fitsOf(o);
  const cards = f.cards.map((c, i): ShelfCard => ({ face: c.card, key: c.sold ? null : (buys.get(c.card.card) ?? null), uid: 2000 + i, price: c.price, ...(c.full === undefined ? {} : { full: c.full }), sold: c.sold }));
  return {
    offered: cards.filter((_, i) => part(i) === "offered"),
    fixed: cards.filter((_, i) => part(i) === "fixed"),
    only: cards.filter((_, i) => part(i) === "shopOnly"),
    parts: f.relics.map((r) => ({ ...r, key: r.sold ? null : (buys.get(r.relic) ?? null), fit: fit(r.relic) })),
    takeOut: f.removalUsed ? null : { price: f.removalPrice, keys: [...takes.values()], deck: o.run.deck.map((c) => ({ face: c, key: takes.get(c.uid) ?? null })) },
  };
}

/** The words over the shelf's two parts no fight offers. */
export const SHELF_WORDS = { fixed: "Fixed already", only: "Only sold here" } as const;

/** The names the shelf's things are looked at by: the key of the act that buys each, whether her coin reaches it or not. */
export const shelfName = { card: (c: CardFaceView): string => `buyCard:${c.card}`, part: (relic: string): string => `buyRelic:${relic}` } as const;

/** What a thing of the shelf shows once it is looked at closer, by its name; null for one that is gone. */
export function shelfCloser(shop: ShopRead, name: string): CloseUp | null {
  const buy = (n: number, full?: number): ReactNode => (
    <>
      <span className="display">Buy it</span>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <Coin n={n} full={full} />
      </span>
    </>
  );
  const short = (key: ActionKey | null, n: number) => (key === null ? { says: `You need ${n} coin.` } : {});
  const c = [...shop.offered, ...shop.fixed, ...shop.only].find((x) => !x.sold && shelfName.card(x.face) === name);
  if (c !== undefined) return { key: c.key, show: { cards: [faceOf(c.face, c.uid)] }, take: buy(c.price, c.full), ...short(c.key, c.price) };
  const p = shop.parts.find((x) => !x.sold && shelfName.part(x.relic) === name);
  return p === undefined ? null : { key: p.key, show: { picture: <PartPicture art={ART.part(p.relic)} />, name: p.name, text: p.text, under: <FitStrip fit={p.fit} left /> }, take: buy(p.price), ...short(p.key, p.price) };
}

/** What a price says when pointed at: what buying takes, or that her coin does not reach it. */
export const priceLine = (can: boolean): string => (can ? "Buying it takes this much of your coin." : "You don't have the coin for it yet, or it's gone.");

/** The coin and a number, and before it what the thing would have cost where the half is off. */
function Coin(props: { readonly n: number; readonly full?: number | undefined; readonly px?: number }) {
  return (
    <>
      <Glyph name="gold" size={props.px ?? 18} />
      {props.full !== undefined && (
        <s data-price-was={props.full} style={{ opacity: 0.6 }}>
          {props.full}
        </s>
      )}
      <span>{props.n}</span>
    </>
  );
}

/** What a thing costs; where it can be bought now, the claim the engine's step holds it to. */
export function Price(props: { readonly n: number; readonly on: ActionKey | null; readonly full?: number | undefined; readonly px?: number }) {
  const claim = props.on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: [props.on] });
  const half = props.full === undefined ? "" : ` Half price: it was ${props.full}.`;
  const tip = useTip({ title: `${props.n} coin`, line: `${priceLine(props.on !== null)}${half}` }, { focusable: false, page: `t:${TERM.coin}` });
  return (
    <span {...tip} {...claim} role="img" aria-label={`${props.n} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, opacity: props.on === null ? 0.5 : 1 }}>
      <Coin n={props.n} full={props.full} {...(props.px === undefined ? {} : { px: props.px })} />
    </span>
  );
}

/** A part for sale: its picture, name and price; what it does when pointed at, and once it is looked at closer. */
export function PartForSale(props: { readonly part: ShelfPartFor; readonly w: number; readonly h: number; readonly art: number; readonly name: number; readonly onLook: (name: string) => void }) {
  const { part, w, h, art } = props;
  // A part bought is gone from the cart, its place kept.
  if (part.sold) return <span data-sold="" aria-hidden="true" style={{ width: w, height: h, boxSizing: "border-box", border: "var(--stroke-base) dashed var(--line)", borderRadius: 6, opacity: 0.5 }} />;
  return (
    <LookAt at={shelfName.part(part.relic)} label={part.name} tip={{ title: `${part.name}: ${part.price} coin`, line: part.text }} onLook={props.onLook} attrs={{ "data-part": part.relic }} style={{ width: w, height: h, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 8, padding: "4px 10px", textAlign: "left", whiteSpace: "normal", ...(part.key === null ? { opacity: 0.6 } : {}) }}>
      <span aria-hidden="true" style={{ width: art, height: art, flex: "none" }}>
        <Art artKey={ART.part(part.relic)} w={art} h={art} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, alignItems: "flex-start", minWidth: 0 }}>
        <span className="display" data-part-name="" style={{ fontSize: props.name, lineHeight: 1.1 }}>
          {part.name}
        </span>{" "}
        <Price n={part.price} on={part.key} px={16} />
      </span>
    </LookAt>
  );
}

/** The tile that opens the deck to take a card out of, a card's size, with what it costs; its place kept empty once used. */
export function TakeOutTile(props: { readonly takeOut: ShopRead["takeOut"]; readonly size: Size; readonly onOpen: () => void }) {
  const t = props.takeOut;
  const can = t !== null && t.keys.length > 0;
  const tip = useTip({ title: `Take a card out: ${t?.price ?? 0} coin`, line: can ? "Look through your deck and pick one to be rid of. Looking is free." : `You need ${t?.price ?? 0} coin.` });
  if (t === null) return <span data-sold="" aria-hidden="true" style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", border: "var(--stroke-base) dashed var(--line)", borderRadius: 8, opacity: 0.5 }} />;
  const claim = can ? saysAttrs({ what: "costs", of: VALUE.gold, n: t.price, on: t.keys.map((k) => k as string) }) : {};
  return (
    <UiButton control={TAKE_OUT.open} tip={tip} disabled={!can} onClick={props.onOpen} style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: props.size.w < 100 ? 6 : 12, padding: 6, textTransform: "none", whiteSpace: "normal", textAlign: "center" }}>
      <Glyph name="junk" size={props.size.w < 100 ? 26 : 40} />
      <span className="display" style={{ fontSize: props.size.w < 100 ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1.15 }}>
        Take a card out
      </span>{" "}
      <span {...claim} role="img" aria-label={`${t.price} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <Coin n={t.price} />
      </span>
    </UiButton>
  );
}

/**
 * The shop's page, and over it the deck a card is taken out of or the thing looked at closer: `page` draws the shelf with
 * what opens the deck and what brings a thing up. While either is open the page under it is out of reach.
 */
export function ShopWithDeck(props: { readonly shop: ShopRead; readonly room: Size; readonly top: number; readonly page: (open: () => void, look: (name: string) => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const back = useCallback(() => setOpen(false), []);
  const t = props.shop.takeOut;
  const deckOpen = open && t !== null;
  return (
    <>
      <div inert={deckOpen} style={{ display: "contents" }}>
        <WithCloser room={props.room} zone={ZONE.shop} find={(name) => shelfCloser(props.shop, name)} page={(look) => props.page(() => setOpen(true), look)} />
      </div>
      {deckOpen && <TakeOut top={props.top} zone={ZONE.remove} cards={t.deck.map((c) => ({ uid: c.face.uid, face: faceOf(c.face, c.face.uid), key: c.key }))} words={{ ask: "Which one goes?", gone: "It's gone for good.", take: "Take it out" }} price={<Coin n={t.price} />} onBack={back} />}
    </>
  );
}
