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
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { shortOf, whyNot } from "../../../packages/shell/src/ui/refused.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { CloseUp } from "./closer.tsx";
import { useEscape } from "./escape.ts";
import { ROUND } from "./slip.tsx";
import { BARE, LETTER, LookAt, PartPicture, WithCloser } from "./closer.tsx";
import { Deed, DeedSign } from "./cost.tsx";
import { CardList } from "./card-list.tsx";
import { Coins } from "./kerb.tsx";
import { OnTail, Tail, tailOver } from "./way-on.tsx";
import { ThingPicture } from "./placed.tsx";
import type { Held } from "../mechanics/line/parts.ts";
import { CardFit, FitStrip, fitsOf } from "./fit.tsx";
import type { Fit } from "../mechanics/line/fit.ts";
import type { Model } from "./shape.tsx";
import { ART, TERM, VALUE, ZONE, pageObs } from "./shape.tsx";
import { Slip } from "./slip.tsx";
import { faceOf } from "./table.tsx";
import { u, unitOf } from "./unit.ts";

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
  /** What she holds, for what a thing on the shelf says of it (fit.tsx). */
  readonly held: Held;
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
    held: o.held,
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
  if (c !== undefined) return { key: c.key, show: { cards: [faceOf(c.face, c.uid)], over: <CardFit face={c.face} held={shop.held} /> }, take: buy(c.price, c.full), ...short(c.key, c.price) };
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

/** What a card thrown away costs where no shop asks it (Dumpster Key). */
export const Costs = (props: { readonly n: number }) => (
  <span role="img" aria-label={`${props.n} coin`}>
    <Coins n={props.n} f={useForm() === "phone" ? 22 : 26} />
  </span>
);

/** The same on the tail that pays it. */
export const OnTailCosts = (props: { readonly n: number; readonly full?: number | undefined }) => <Coins n={props.n} full={props.full} f={useForm() === "phone" ? 24 : 46} />;

/** What a thing costs; where it can be bought now, the claim the engine's step holds it to. */
export function Price(props: { readonly n: number; readonly on: ActionKey | null; readonly full?: number | undefined; readonly f?: number }) {
  const claim = props.on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: [props.on] }), phone = useForm() === "phone";
  const half = props.full === undefined ? "" : ` Half price: it was ${props.full}.`;
  const tip = useTip({ title: `${props.n} coin`, line: `${priceLine(props.on !== null)}${half}` }, { focusable: false, page: `t:${TERM.coin}` });
  return (
    <span {...tip} {...claim} role="img" aria-disabled={props.on === null} aria-label={`${props.n} coin`} style={{ display: "inline-flex", textShadow: `0 ${u(2)} ${u(4)} var(--game-ink)` }}>
      <Coins n={props.n} full={props.full} f={props.f ?? (phone ? 20 : 30)} />
    </span>
  );
}

/** A part for sale, in px of its shelf's unit: its picture and the bolt it hangs from, what is between it and its slip, and that slip. */
const PART_TILE = { desk: { d: 124, bolt: 34, over: 8, slip: 236, name: 24, words: 16.5 }, phone: { d: 54, bolt: 18, over: 4, slip: 166, name: 17, words: 13 } } as const;

/** The parts for sale, each with its words and what it would do for her deck, as wherever a part is offered; `at`, where each stands, and side by side in `room` px where that is not said. */
export function PartsForSale(props: { readonly parts: ShopRead["parts"]; readonly onLook: (name: string) => void; readonly at?: (i: number) => CSSProperties; readonly room?: number }) {
  const box = useDesignBox(), t = PART_TILE[useForm()], n = props.parts.length;
  if (n === 0) return null;
  const slip = props.room === undefined || box === null ? t.slip : Math.min(t.slip, props.room / unitOf(box) / n - 8 - t.d);
  return (
    <div data-region="parts-for-sale" style={props.at === undefined ? { display: "flex", gap: u(8), justifyContent: "center", alignItems: "flex-start", width: "100%", flexShrink: 0 } : { display: "contents" }}>
      {props.parts.map((p, i) => <PartForSale key={p.relic} part={p} slip={slip} onLook={props.onLook} style={props.at?.(i) ?? {}} />)}
    </div>
  );
}

/** A part for sale: its picture with its price under it, and beside it its slip. */
function PartForSale(props: { readonly part: ShelfPartFor; readonly slip: number; readonly onLook: (name: string) => void; readonly style: CSSProperties }) {
  const { part, slip, style } = props, box = useDesignBox(), form = useForm(), phone = form === "phone", t = PART_TILE[form], k = box === null ? 1 : unitOf(box), wide = u(t.d + slip - 2);
  // A part bought is gone from the cart, its place kept.
  if (part.sold) return <Sold style={{ ...style, width: wide, height: u(t.d + t.over + 30) }} />;
  return (
    <LookAt at={shelfName.part(part.relic)} label={`${part.name}: ${part.text}`} tip={{ title: `${part.name}: ${part.price} coin`, line: priceLine(part.key !== null) }} onLook={props.onLook} attrs={{ "data-part": part.relic, ...(part.key === null ? { "data-dear": "" } : {}) }} style={{ ...BARE, ...style, width: wide, display: "flex", alignItems: "flex-start", justifyContent: "space-between", textAlign: "left", whiteSpace: "normal" }}>
      <span style={{ position: "relative", flex: "none", width: u(t.d), display: "flex", flexDirection: "column", alignItems: "center", paddingTop: u(t.over), marginRight: u(-t.over / 2) }}>
        <span aria-hidden="true" style={{ display: "block", width: u(t.d), height: u(t.d), marginBottom: u(-t.over / 2) }}>
          <Art artKey={ART.part(part.relic)} w={t.d * k} h={t.d * k} fit="contain" style={{ ...ROUND, width: "100%", height: "100%" }} />
        </span>
        <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: 0, translate: "-50% 0", width: u(t.bolt), height: u(t.bolt) }}>
          <Art artKey="thing/bolt" w={t.bolt * k} h={t.bolt * k} fit="contain" style={{ width: "100%", height: "100%" }} />
        </span>
        <Price n={part.price} on={part.key} />
      </span>
      <Slip name={part.name} w={slip} f={t.name} words={t.words} style={{ flex: "none", marginTop: u(phone ? 0 : 4) }}>
        <span data-words="rules" data-tip-clear="">
          <RulesText text={part.text} size={t.words * k} tips={!phone} />
        </span>
        <FitStrip fit={part.fit} phone={phone} left short />
      </Slip>
    </LookAt>
  );
}

/** The fire in the barrel, `px` high, with what it does on it: a card less. */
const BARREL = { desk: { w: 172, px: 126, sign: 30 }, phone: { w: 92, px: 92, sign: 24 } } as const;
/** What opens the deck to take a card out of, with what it costs; its place kept empty once used. */
export function TakeOutTile(props: { readonly takeOut: ShopRead["takeOut"]; readonly onOpen: () => void }) {
  const t = props.takeOut, z = BARREL[useForm()], box = useDesignBox(), k = box === null ? 1 : unitOf(box);
  const can = t !== null && t.keys.length > 0;
  const tip = useTip({ title: `Take a card out: ${t?.price ?? 0} coin`, line: can ? "Look through your deck and pick one to be rid of. Looking is free." : `You need ${t?.price ?? 0} coin.` });
  if (t === null) return <Sold style={{ display: "block", width: u(z.w), height: u(z.px + 34) }} />;
  const claim = can ? saysAttrs({ what: "costs", of: VALUE.gold, n: t.price, on: t.keys.map((k) => k as string) }) : {};
  return (
    <UiButton control={TAKE_OUT.open} tip={tip} disabled={!can} attrs={{ ...whyNot(can ? null : t.short), ...(can ? {} : { "data-dear": "" }) }} onClick={props.onOpen} style={{ ...BARE, position: "relative", width: u(z.w), minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 }}>
      <span aria-hidden="true" style={{ height: u(z.px), display: "flex", alignItems: "flex-end" }}><ThingPicture art="thing/hide_remove" px={Math.round(z.px * k)} /></span>
      <Deed h={z.sign} style={{ marginTop: u(-z.sign * 0.9) }}><DeedSign name="deck" />−1</Deed>
      <span {...claim} role="img" aria-label={`${t.price} coin`} style={{ marginTop: u(3), display: "inline-flex", textShadow: `0 ${u(2)} ${u(4)} var(--game-ink)` }}><Coins n={t.price} f={z.w < 100 ? 20 : 30} /></span>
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
 * a second one, or the button there, takes it (closer.tsx); Back, Escape or a press beside the cards shuts the deck with nothing
 * paid. The kerb under it stays in reach, for UNDO.
 */
function TakeOutDeck(props: { readonly takeOut: NonNullable<ShopRead["takeOut"]>; readonly room: Size; readonly foot: number; readonly onBack: () => void }) {
  const { takeOut, room, foot, onBack } = props, phone = useForm() === "phone", pad = phone ? 8 : 24, box = useDesignBox();
  const goes = takeOut.deck.filter((c) => c.key !== null);
  useOpenedByPress();
  const find = (name: string): CloseUp | null => {
    const c = goes.find((x) => (x.key as string) === name);
    return c === undefined ? null : { key: c.key, show: { cards: [faceOf(c.face, c.face.uid)] }, says: OUT.gone, take: { word: OUT.take, costs: <OnTailCosts n={takeOut.price} /> } };
  };
  return (
    <div data-region="take-out" role="dialog" aria-label={OUT.ask} style={{ position: "absolute", inset: 0, zIndex: 3, color: "var(--on-back)", pointerEvents: "none", ...LETTER }}>
      <WithCloser
        room={room}
        zone={ZONE.remove}
        find={find}
        page={(look, up) => (
          <>
            <Escapes on={up === null} shut={onBack} />
            <div onClick={(e) => e.target instanceof Element && e.target.closest("button, [data-pile]") === null && onBack()} style={{ pointerEvents: "auto", position: "absolute", left: 0, right: 0, top: 0, bottom: foot, boxSizing: "border-box", padding: `${pad}px ${phone ? 12 : 32}px`, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 6 : 16, overflowY: phone ? "auto" : "hidden", background: "color-mix(in srgb, var(--back) 84%, transparent)", backdropFilter: "blur(16px)" }}>
              <h2 className="display" style={{ margin: 0, flex: "none", fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1 }}>
                {OUT.ask}
              </h2>
              <CardList zone={ZONE.remove} room={{ w: room.w - 64, h: room.h - foot - 2 * pad - 50 }} tail={box === null ? 0 : tailOver(box, foot + pad)} onLook={look} cards={goes.map((c) => ({ uid: c.face.uid, face: faceOf(c.face, c.face.uid), at: c.key as string }))} />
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
