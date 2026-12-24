// Wheels's cart, the Shop: what the desk's page (views.tsx) and the phone's (phone/pages.tsx) both draw. The shelf in its
// three parts (cards a fight could offer, cards she has fixed already, cards sold only here), a price with what it was
// before the half came off, a part for sale, and the card of the deck taken out: a tile that opens the deck over the
// page (`TakeOutDeck`), where one is looked at and only then paid for, with a way back that costs nothing.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import type { CardFaceView, CardView, FenceView } from "../../../packages/core/src/index.ts";
import { shelfParts } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { WAY_BACK, saysAttrs } from "../../../packages/shell/src/page.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { CloseUp } from "./closer.tsx";
import { useEscape } from "./escape.ts";
import { LETTER, LookAt, PartPicture, WithCloser } from "./closer.tsx";
import { CardList } from "./card-list.tsx";
import { Nuts } from "./kerb.tsx";
import { OnTail, Tail } from "./way-on.tsx";
import { ThingPicture } from "./placed.tsx";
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
  /** Whether this run's shops take a card out at all (deals/the-same-ten.ts takes none). */
  readonly takesOut: boolean;
  /** The card taken out: its price, and each card of the deck with the key that takes it; null once one is gone. */
  readonly takeOut: { readonly price: number; /** What her coin lacks for it, in a word or two. */ readonly short: string | null; readonly keys: readonly ActionKey[]; readonly deck: readonly { readonly face: CardView; readonly key: ActionKey | null }[] } | null;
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
    parts: f.relics.map((r) => ({ ...r, key: r.sold ? null : (buys.get(r.relic) ?? null), fit: fit(r.relic, r.price) })),
    takesOut: f.noRemoval !== true,
    takeOut: f.removalUsed ? null : { price: f.removalPrice, short: shortOf(f.removalPrice, o.run.gold), keys: [...takes.values()], deck: o.run.deck.map((c) => ({ face: c, key: takes.get(c.uid) ?? null })) },
  };
}

/** The names the shelf's things are looked at by: the key of the act that buys each, whether her coin reaches it or not. */
export const shelfName = { card: (c: CardFaceView): string => `buyCard:${c.card}`, part: (relic: string): string => `buyRelic:${relic}` } as const;

/** What a thing of the shelf shows once it is looked at closer, by its name; null for one that is gone. */
export function shelfCloser(shop: ShopRead, name: string): CloseUp | null {
  const buy = (n: number, full?: number): CloseUp["take"] => ({ word: "Buy it", costs: <OnTailCosts n={n} full={full} /> });
  const short = (key: ActionKey | null, n: number) => (key === null ? { says: `You need ${n} coin.` } : {});
  const c = [...shop.offered, ...shop.fixed, ...shop.only].find((x) => !x.sold && shelfName.card(x.face) === name);
  if (c !== undefined) return { key: c.key, show: { cards: [faceOf(c.face, c.uid)] }, take: buy(c.price, c.full), ...short(c.key, c.price) };
  const p = shop.parts.find((x) => !x.sold && shelfName.part(x.relic) === name);
  return p === undefined ? null : { key: p.key, show: { picture: <PartPicture art={ART.part(p.relic)} />, name: p.name, text: p.text, under: <FitStrip fit={p.fit} left /> }, take: buy(p.price), ...short(p.key, p.price) };
}

/** What a price says when pointed at: what buying takes, or that her coin does not reach it. What is sold has no price any more: its place says so (`Sold`). */
export const priceLine = (can: boolean): string => (can ? "Buying it takes this much of your coin." : "Too dear for now.");

/** The place of a thing bought, kept empty so that nothing on the shelf moves. */
export function Sold(props: { readonly style: CSSProperties }) {
  const tip = useTip({ title: "Sold", line: "" }, { focusable: false });
  return <span {...tip} data-sold="" role="img" aria-label="Sold" style={{ boxSizing: "border-box", border: "var(--stroke) dashed var(--line)", borderRadius: 8, opacity: 0.5, ...props.style }} />;
}

/** The coin and a number, and before it what the thing would have cost where the half is off. */
function Coin(props: { readonly n: number; readonly full?: number | undefined; readonly px?: number }) {
  const phone = useForm() === "phone";
  return (
    <>
      <Glyph name="gold" size={props.px ?? (phone ? 18 : 24)} />
      {props.full !== undefined && (
        <s data-price-was={props.full} style={{ opacity: 0.6 }}>
          {props.full}
        </s>
      )}
      <span>{props.n}</span>
    </>
  );
}

/** What a card thrown away costs where no shop asks it (Dumpster Key). */
export const Costs = (props: { readonly n: number }) => (
  <span role="img" aria-label={`${props.n} coin`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
    <Coin n={props.n} />
  </span>
);

/** The same on the tail that pays it. */
export const OnTailCosts = (props: { readonly n: number; readonly full?: number | undefined }) => <Nuts n={props.n} full={props.full} f={useForm() === "phone" ? 24 : 46} />;

/** What a thing costs; where it can be bought now, the claim the engine's step holds it to. */
export function Price(props: { readonly n: number; readonly on: ActionKey | null; readonly full?: number | undefined; readonly px?: number }) {
  const claim = props.on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: [props.on] });
  const half = props.full === undefined ? "" : ` Half price: it was ${props.full}.`;
  const tip = useTip({ title: `${props.n} coin`, line: `${priceLine(props.on !== null)}${half}` }, { focusable: false, page: `t:${TERM.coin}` });
  return (
    <span {...tip} {...claim} role="img" aria-disabled={props.on === null} aria-label={`${props.n} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, opacity: props.on === null ? 0.5 : 1 }}>
      <Coin n={props.n} full={props.full} {...(props.px === undefined ? {} : { px: props.px })} />
    </span>
  );
}

/** A part for sale's tile, on the desk and on a phone: its most width, its picture, the room round both and between them, and its name's size in px. */
export const PART_TILE = { desk: { most: 420, art: 84, pad: 10, gap: 12, name: 18 }, phone: { most: 300, art: 40, pad: 8, gap: 8, name: 14 } } as const;
/** The room between one part for sale and the next. */
const PARTS_GAP = { desk: 14, phone: 8 } as const;

/** The parts for sale, side by side on a shelf of their own, each with its words and what it would do for her deck, as wherever a part is offered. */
export function PartsForSale(props: { readonly parts: ShopRead["parts"]; readonly phone?: boolean; /** Each one's height on the desk; on a phone, their words'. */ readonly h?: number; readonly onLook: (name: string) => void }) {
  if (props.parts.length === 0) return null;
  const form = props.phone === true ? "phone" : "desk";
  return (
    <div data-region="parts-for-sale" style={{ display: "flex", gap: PARTS_GAP[form], alignItems: "stretch", justifyContent: "center", width: "100%", flexShrink: 0, ...(props.h === undefined ? {} : { height: props.h }) }}>
      {props.parts.map((p) => (
        <PartForSale key={p.relic} part={p} form={form} onLook={props.onLook} />
      ))}
    </div>
  );
}

/** A part for sale. One her coin does not reach has its price dim and its words not: she may come back for it. */
function PartForSale(props: { readonly part: ShelfPartFor; readonly form: "desk" | "phone"; readonly onLook: (name: string) => void }) {
  const { part } = props;
  const phone = props.form === "phone";
  const t = PART_TILE[props.form];
  const box = { flex: "1 1 0", minWidth: 0, maxWidth: t.most, boxSizing: "border-box" } as const;
  // A part bought is gone from the cart, its place kept.
  if (part.sold) return <Sold style={box} />;
  return (
    <LookAt at={shelfName.part(part.relic)} label={`${part.name}: ${part.text}`} tip={{ title: `${part.name}: ${part.price} coin`, line: priceLine(part.key !== null) }} onLook={props.onLook} attrs={{ "data-part": part.relic }} style={{ ...box, display: "flex", alignItems: "center", gap: t.gap, padding: t.pad, textAlign: "left", whiteSpace: "normal" }}>
      <span aria-hidden="true" style={{ width: t.art, height: t.art, flex: "none" }}>
        <Art artKey={ART.part(part.relic)} w={t.art} h={t.art} fit="contain" />
      </span>
      <span className="col" style={{ flex: 1, gap: phone ? 3 : 5, alignItems: "stretch", minWidth: 0 }}>
        <span className="row" style={{ gap: 8, justifyContent: "space-between", alignItems: "baseline", flexWrap: "nowrap" }}>
          <span className="display" data-part-name="" style={{ fontSize: t.name, lineHeight: 1.1 }}>
            {part.name}
          </span>{" "}
          <span style={{ fontSize: t.name, flex: "none" }}>
            <Price n={part.price} on={part.key} px={t.name - 2} />
          </span>
        </span>
        <span data-words="rules" style={{ fontSize: phone ? "var(--fs-xs)" : "var(--fs-sm)", lineHeight: 1.25 }}>
          <RulesText text={part.text} size={phone ? 12 : 14} tips={!phone} />
        </span>
        <FitStrip fit={part.fit} phone={phone} left />
      </span>
    </LookAt>
  );
}

/** The tile that opens the deck to take a card out of, a card's size, with what it costs; its place kept empty once used. */
export function TakeOutTile(props: { readonly takeOut: ShopRead["takeOut"]; readonly size: Size; readonly onOpen: () => void }) {
  const t = props.takeOut;
  const can = t !== null && t.keys.length > 0;
  const tip = useTip({ title: `Take a card out: ${t?.price ?? 0} coin`, line: can ? "Look through your deck and pick one to be rid of. Looking is free." : `You need ${t?.price ?? 0} coin.` });
  if (t === null) return <span data-sold="" aria-hidden="true" style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", border: "var(--stroke) dashed var(--line)", borderRadius: 8, opacity: 0.5 }} />;
  const claim = can ? saysAttrs({ what: "costs", of: VALUE.gold, n: t.price, on: t.keys.map((k) => k as string) }) : {};
  return (
    <UiButton control={TAKE_OUT.open} tip={tip} disabled={!can} attrs={whyNot(can ? null : t.short)} onClick={props.onOpen} style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: props.size.w < 100 ? 3 : 8, padding: 6, textTransform: "none", whiteSpace: "normal", textAlign: "center" }}>
      <ThingPicture art="thing/hide_remove" px={Math.round(Math.min(props.size.w - 14, props.size.h * 0.56))} />
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: props.size.w < 100 ? "var(--fs-md)" : "var(--fs-xl)", lineHeight: 1 }}>
        <Glyph name="deck" size={props.size.w < 100 ? 18 : 24} /> −1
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
export function ShopWithDeck(props: { readonly shop: ShopRead; readonly room: Size; /** The kerb's height, under it. */ readonly foot: number; /** Whether a thing her coin does not reach is being looked at. */ readonly onDear?: (dear: boolean) => void; readonly page: (open: () => void, look: (name: string) => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const back = useCallback(() => setOpen(false), []);
  const t = props.shop.takeOut;
  const deckOpen = open && t !== null;
  // A card gone, the deck is shut: undone, she is back at the cart.
  const gone = t === null;
  useEffect(() => {
    if (gone) setOpen(false);
  }, [gone]);
  return (
    <>
      <div inert={deckOpen} style={{ display: "contents" }}>
        <WithCloser room={props.room} zone={ZONE.shop} find={(name) => shelfCloser(props.shop, name)} page={(look, up) => <>{props.page(() => setOpen(true), look)}<Dear is={up !== null && shelfCloser(props.shop, up)?.key === null} says={props.onDear} /></>} />
      </div>
      {deckOpen && <TakeOutDeck takeOut={t} room={props.room} foot={props.foot} onBack={back} />}
    </>
  );
}

/** Tells the page round the shelf that what is looked at is too dear. */
function Dear(props: { readonly is: boolean; readonly says: ((dear: boolean) => void) | undefined }) {
  const { is, says } = props;
  useEffect(() => says?.(is), [is, says]);
  return null;
}

/** What is asked over the deck, and what is said of the card that goes. */
const OUT = { ask: "Which one goes?", gone: "It's gone for good.", take: "Take it out" } as const;

/**
 * The deck to take a card out of, over the shop (the owner, 2026-12-19: "card removal (should only show your deck when you
 * click and should allow you to back out)"). A press on a card brings it up large with what taking it out costs, and only
 * the button there takes it (closer.tsx); Back, Escape or a press beside the cards shuts the deck with nothing paid.
 */
function TakeOutDeck(props: { readonly takeOut: NonNullable<ShopRead["takeOut"]>; readonly room: Size; readonly foot: number; readonly onBack: () => void }) {
  const { takeOut, room, foot, onBack } = props, phone = useForm() === "phone", pad = phone ? 8 : 24;
  const goes = takeOut.deck.filter((c) => c.key !== null);
  useOpenedByPress();
  const find = (name: string): CloseUp | null => {
    const c = goes.find((x) => (x.key as string) === name);
    return c === undefined ? null : { key: c.key, show: { cards: [faceOf(c.face, c.face.uid)] }, says: OUT.gone, take: { word: OUT.take, costs: <OnTailCosts n={takeOut.price} /> } };
  };
  return (
    <div data-region="take-out" role="dialog" aria-label={OUT.ask} style={{ position: "absolute", inset: 0, zIndex: 3, color: "var(--on-back)", ...LETTER }}>
      <WithCloser
        room={room}
        zone={ZONE.remove}
        find={find}
        page={(look, up) => (
          <>
            <Escapes on={up === null} shut={onBack} />
            <div onClick={(e) => e.target instanceof Element && e.target.closest("button, [data-pile]") === null && onBack()} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: foot, boxSizing: "border-box", padding: `${pad}px ${phone ? 12 : 32}px`, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 6 : 16, overflowY: phone ? "auto" : "hidden", background: "color-mix(in srgb, var(--back) 84%, transparent)", backdropFilter: "blur(16px)" }}>
              <h2 className="display" style={{ margin: 0, flex: "none", fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }}>
                {OUT.ask}
              </h2>
              <CardList zone={ZONE.remove} room={{ w: room.w - 64, h: room.h - foot - 2 * pad - 50 }} onLook={look} cards={goes.map((c) => ({ uid: c.face.uid, face: faceOf(c.face, c.face.uid), at: c.key as string }))} />
            </div>
            <ShutTail onBack={onBack} />
          </>
        )}
      />
    </div>
  );
}

/** Escape shuts the deck while none of its cards is looked at closer. */
function Escapes(props: { readonly on: boolean; readonly shut: () => void }): null {
  useEscape(props.on, props.shut);
  return null;
}

/** The way back, on the kerb where every way is. */
function ShutTail(props: { readonly onBack: () => void }) {
  const tip = useTip({ title: "Back", line: "Nothing is taken out and nothing is paid." });
  return (
    <Tail>
      <UiButton control={WAY_BACK} tip={tip} onClick={props.onBack}>
        <OnTail word="Back" />
      </UiButton>
    </Tail>
  );
}
