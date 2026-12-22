// Tansy's stall at the door (the core's Fence, content/map.ts `door`): her wares at the left, Wren's pack beside them.
//
// 2026-12-22 (BRIEF 5.103; own.md): she trades. A card of the pack, dragged onto one of hers of the same rarity, pays for
// it, and hers comes in the metal of the card given; a card of the first pack pays for a common with gold on top (core
// run/fence.ts `tradeWorth`). While a card is held, hers that it would pay for light up in the metal they would come in,
// the gold it takes on a tag under them, and the others stand dark; let go anywhere else it goes back. A click never
// trades. The mouse over one of hers lights the cards of the pack that pay for it. Her own two cards and her keepsakes
// are for gold, a press each. A card dragged onto the take-out tile leaves the deck for gold, once a visit: without it
// only a rest makes a deck smaller. LN539 (the owner, 2026-12-19: a removal "should only show your deck when you click and
// should allow you to back out"): a press on the tile opens the deck over the stall (the shell's `TakeOut`), where a card
// is picked and one button takes it, with Back beside it; and a card let go off the tile goes back unpaid.
//
// `stallOf` is what both forms of the page read (phone/views.tsx `PhoneTrader`): what each card pays for comes from the
// engine's legal actions alone.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import type { CardFaceView, CardView, FenceView, Observation, OnSale, RelicId, TradeWorth } from "../../../packages/core/src/index.ts";
import { cardsForSale, tradeWorth } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { TakeOutAt } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardText, tierName } from "../mechanics/course/words.ts";
import { Card } from "./card.tsx";
import { useDragged } from "./course.tsx";
import { LiftedFromHand } from "./fight.tsx";
import { Peekable } from "./peek.tsx";
import { useSaid } from "./phone/words.tsx";
import type { DelveObs, Msg, Shape } from "./shape.tsx";
import { DROP, VALUE, ZONE } from "./shape.tsx";
import { TraderRoom } from "./skin/theatre.tsx";
import { faceFor, faceOf, playedGame } from "./table.tsx";
import type { Stock } from "./views.tsx";
import { BAR, CARD, CARD_BUTTON, GoneCard, HostBust, KeepsakeWare, Leftover, ON_TAG, PAD, Page, SMALL, STOCK_INK, SmallCard, SoldMark, CardForGold, WarePrice, leftOver, pageObs, smallLayout, stockLine, wareInk } from "./views.tsx";

type Props = ViewProps<Shape>;

// ---- what the stall holds ----------------------------------------------------------------------------------------------

/** A card of the pack at her stall, and what it is worth to her: null, nothing. */
export type PackCard = { readonly card: CardView; readonly uid: number; readonly worth: TradeWorth | null };

/** What taking a card out is now: a card dragged there leaves, past the gold's reach, done on this visit, or no card may go. */
export type RemovalStock = "open" | "short" | "used" | "none";

export type Stall = {
  readonly fence: FenceView;
  readonly gold: number;
  /** The cards she trades, and her own two, for gold. */
  readonly first: readonly OnSale<FenceView["cards"][number]>[];
  readonly own: readonly OnSale<FenceView["cards"][number]>[];
  /** Wren's pack, by what its cards pay for: the first pack's, then the commons, the uncommons, the rares, and what she has no use for. */
  readonly pack: readonly PackCard[];
  readonly removal: RemovalStock;
  /** The gold a starting card takes on top for a common. */
  readonly starter: number;
  /** The action each thing on the page takes now, or null. */
  readonly trade: (uid: number, card: string) => ActionKey | null;
  readonly takeOut: (uid: number) => ActionKey | null;
  readonly buy: (card: string) => ActionKey | null;
  readonly keep: (relic: RelicId) => ActionKey | null;
  readonly leave: ActionKey | null;
  /** What she says of it, or null. */
  readonly line: string | null;
  /** Legal actions this page has no part for. */
  readonly rest: readonly Legal<Shape>[];
};

const RIMS = ["starter", "common", "uncommon", "rare"];

export function stallOf(o: DelveObs, legal: readonly Legal<Shape>[]): Stall | null {
  const fence = o.inner.screen;
  if (fence.view !== "fence") return null;
  const game = playedGame(o.inner);
  const keys = new Map<string, ActionKey>();
  const removes: number[] = [];
  for (const l of legal) {
    if (l.action.t !== "inner") continue;
    const a = l.action.action;
    if (a.t === "tradeCard") keys.set(`trade:${a.give}:${a.card}`, l.key);
    else if (a.t === "removeCard") {
      keys.set(`out:${a.card}`, l.key);
      removes.push(a.card);
    } else if (a.t === "buyCard") keys.set(`buy:${a.card}`, l.key);
    else if (a.t === "buyRelic") keys.set(`keep:${a.relic}`, l.key);
    else if (a.t === "leaveFence") keys.set("leave", l.key);
  }
  const key = (k: string): ActionKey | null => keys.get(k) ?? null;
  const sale = cardsForSale(fence);
  const rank = (c: PackCard): number => (c.worth === null ? RIMS.length : RIMS.indexOf(c.card.rarity));
  const pack = o.inner.run.deck.map((card): PackCard => ({ card, uid: card.uid as unknown as number, worth: tradeWorth(game, card.card) }));
  const gold = o.inner.run.gold;
  const own = sale.filter((c) => c.shelf === "second");
  const trades = [...keys.keys()].some((k) => k.startsWith("trade:"));
  return {
    fence,
    gold,
    first: sale.filter((c) => c.shelf === "first"),
    own,
    pack: pack.sort((a, b) => rank(a) - rank(b) || (a.card.name < b.card.name ? -1 : a.card.name > b.card.name ? 1 : b.card.tier - a.card.tier || a.uid - b.uid)),
    removal: fence.removalUsed ? "used" : removes.length > 0 ? "open" : gold < fence.removalPrice ? "short" : "none",
    starter: fence.trade?.starter ?? 0,
    trade: (uid, card) => key(`trade:${uid}:${card}`),
    takeOut: (uid) => key(`out:${uid}`),
    buy: (card) => key(`buy:${card}`),
    keep: (relic) => key(`keep:${relic}`),
    leave: key("leave"),
    line: traderLine(trades, own.some((c) => !c.slot.sold && keys.has(`buy:${c.slot.card.card}`)), fence.relics.some((r) => !r.sold && keys.has(`keep:${r.relic}`))),
    rest: leftOver(legal, [...keys.values()]),
  };
}

/** Her words on this visit, true now: how a trade is made while the pack can make one, else what the gold still buys. */
export function traderLine(trades: boolean, card: boolean, keepsake: boolean): string | null {
  if (trades) return "Drag a card of yours onto one of hers.";
  return card ? "Buy a card with gold." : keepsake ? "Buy a keepsake with gold." : null;
}

/** What the take-out tile's tooltip says, by what it is now. */
export function removalLine(stock: RemovalStock, price: number, gold: number): string {
  if (stock === "used") return "Tansy takes one card out a visit, and she has.";
  if (stock === "short") return `It costs ${price} gold, and you have ${gold}.`;
  if (stock === "none") return "No card of your deck can come out.";
  return `Press it to pick a card, or drag one here. Tansy takes it out of your deck for ${price} gold, once a visit.`;
}

// ---- the card held -----------------------------------------------------------------------------------------------------

/** The action a card let go on `target` takes, or null: it goes back. */
export const letGoAt = (s: Stall, uid: number, target: string | null): ActionKey | null =>
  target === null ? null : target === DROP.takeOut ? s.takeOut(uid) : target.startsWith(DROP.trade("")) ? s.trade(uid, target.slice(DROP.trade("").length)) : null;

/** How far a finger goes before its way is read, in client px. */
const WAY = 6;

/** Runs `lift` once the finger that made `e` has gone across, and never where it goes up or down: that scrolls the pack. */
function onceAcross(e: globalThis.PointerEvent, lift: () => void): void {
  const stop = () => {
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointerup", stop, { capture: true });
    window.removeEventListener("pointercancel", stop, { capture: true });
  };
  const move = (ev: globalThis.PointerEvent) => {
    const [dx, dy] = [Math.abs(ev.clientX - e.clientX), Math.abs(ev.clientY - e.clientY)];
    if (ev.pointerId !== e.pointerId || Math.hypot(dx, dy) < WAY) return;
    stop();
    if (dx >= dy) lift();
  };
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointerup", stop, { capture: true });
  window.addEventListener("pointercancel", stop, { capture: true });
}

/**
 * Lifts a card of the pack under the pointer. What a drop does is read as it lands, off the newest page. `tab`: a phone's
 * tab, whose list a finger scrolls up and down, and the box its ghost is drawn in; absent, the card's own.
 */
export function useLift(props: Props, s: Stall): (uid: number, tab?: (card: Rect) => Rect) => (e: PointerEvent<HTMLElement>) => void {
  const latest = useRef({ s, model: props.model });
  latest.current = { s, model: props.model };
  const { send } = props;
  return (uid, tab) => (e) => {
    const event = e.nativeEvent;
    const own = designRect(e.currentTarget);
    const lift = () =>
      startDrag({
        uid,
        from: ZONE.hand,
        event,
        card: tab === undefined ? own : tab(own),
        blocked: () => latest.current.model.shell.replayKind === "other",
        onDrop: (held, target) => {
          const key = letGoAt(latest.current.s, held, target);
          if (key === null) return "none";
          send({ kind: "act", key });
          return "taken";
        },
      });
    if (tab !== undefined && event.pointerType !== "mouse") onceAcross(event, lift);
    else lift();
  };
}

/** The card of the pack held now, or null. */
export function useHeld(s: Stall): PackCard | null {
  const uid = useDragged();
  return uid === null ? null : (s.pack.find((c) => c.uid === uid) ?? null);
}

/** The drop target under the card held, or null. */
export function useOver(): string | null {
  const over = () => drags.get()?.over ?? null;
  return useSyncExternalStore(drags.subscribe, over, over);
}

/** The cards that came into the pack on this visit since the page opened. */
export function useCame(s: Stall): ReadonlySet<number> {
  const had = useRef<ReadonlySet<number> | null>(null);
  had.current ??= new Set(s.pack.map((c) => c.uid));
  return new Set(s.pack.flatMap((c) => (had.current!.has(c.uid) ? [] : [c.uid])));
}

/** One of hers as it comes for a card held: in that card's metal. */
export function inMetal(c: CardFaceView, tier: number, o: Observation): CardFaceView {
  const g = playedGame(o);
  const def = g.content.cards[c.card];
  const text = def === undefined || tier === c.tier ? null : cardText(g, def, tier, o.run.relics.map((r) => r.relic));
  return text === null ? c : { ...c, tier, text, upgrade: null, tierMark: { word: c.tierMark.word === null ? null : tierName(tier), plus: c.tierMark.plus + tier - c.tier } };
}

/** How one of hers stands: at rest, lit for the card held, dark for it, or traded. `gold`: what the card held needs on top for it. */
export type Lit = { readonly as: "rest" | "lit" | "dark" | "sold"; readonly key: ActionKey | null; readonly gold: number };

export function litFor(s: Stall, c: FenceView["cards"][number], held: PackCard | null): Lit {
  if (c.sold) return { as: "sold", key: null, gold: 0 };
  if (held === null) return { as: "rest", key: null, gold: 0 };
  const key = s.trade(held.uid, c.card.card);
  return { as: key === null ? "dark" : "lit", key, gold: held.worth?.rarity === c.card.rarity ? held.worth.gold : 0 };
}

/** The light round what the card held would pay for, and round what would pay for hers. Brighter under the card. */
export const LIGHT: CSSProperties = { boxShadow: "0 0 0 3px var(--game-lit), 0 0 22px 8px var(--game-lit)" };
export const LIGHT_OVER: CSSProperties = { boxShadow: "0 0 0 5px var(--game-lit), 0 0 34px 14px var(--game-lit)" };
/** What the card held does not pay for: out of the light. */
export const DARK: CSSProperties = { filter: "brightness(0.4) saturate(0.6)" };
const EASE = "box-shadow var(--t-fast), filter var(--t-fast)";
export const lightOf = (as: Lit["as"], over: boolean): CSSProperties => ({ transition: EASE, borderRadius: "var(--radius-card)", ...(as === "lit" ? (over ? LIGHT_OVER : LIGHT) : as === "dark" ? DARK : {}) });

/** What one of hers says when pointed at: what pays for it. `starter`: the gold a starting card takes on top (content `FenceDef.trade`). */
export function tradeLine(c: FenceView["cards"][number], starter: number): string {
  if (c.sold) return "You traded for it. It's in your deck now.";
  if (c.card.rarity === "common") return `A common card of yours pays for it, or a starting card and ${starter} gold.`;
  return `${c.card.rarity === "uncommon" ? "An uncommon" : "A rare"} card of yours pays for it.`;
}

/** What a card of the pack says of its worth to her. */
export const worthLine = (w: TradeWorth | null): string =>
  w === null ? "Tansy won't trade for it." : `It pays for ${w.rarity === "uncommon" ? "an uncommon" : `a ${w.rarity}`} card of hers${w.gold > 0 ? `, with ${w.gold} gold` : ""}.`;

// ---- the desk's page ---------------------------------------------------------------------------------------------------

/** What pays for one of hers: a card for a card, on the tag a price in gold stands on, as high. Traded for, it keeps its room (B5.13). */
function CardForCard(props: { readonly sold: boolean }) {
  return (
    <span data-card-for-card="" role="img" aria-label="A card for a card" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", ...ON_TAG, visibility: props.sold ? "hidden" : undefined }}>
      <Glyph name="card" size={18} />
      <Glyph name="trade" size={14} />
      <Glyph name="card" size={18} />
      {/* As high as a line of a price's words. */}
      <span className="display" aria-hidden="true">
        {"\u200b"}
      </span>
    </span>
  );
}

/** One of hers to trade for: where a card of the pack is let go. Under it, a card for a card; or the gold the card held needs on top. `layout`: the size its face is laid out at, a card's on the desk. `clear`: no explanation stands on it. */
export function TradeWare(props: { readonly c: OnSale<FenceView["cards"][number]>; readonly s: Stall; readonly o: Observation; readonly held: PackCard | null; readonly size: Size; readonly layout?: Size; readonly clear?: boolean; readonly ask: (card: string | null) => void }) {
  const { c, held, size, layout = CARD } = props;
  const lit = litFor(props.s, c.slot, held);
  const target = DROP.trade(c.slot.card.card);
  const over = useOver() === target;
  const names = useSnap().shell.settings.labels;
  const shown = lit.as === "lit" ? inMetal(c.slot.card, held!.card.tier, props.o) : c.slot.card;
  const uid = 3000 + c.index;
  const f = faceOf(shown, uid, props.o);
  const tip = useSaid({ title: f.said.title, line: `${tradeLine(c.slot, props.s.starter)} ${f.said.line}` });
  const costs = lit.key === null || lit.gold === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: lit.gold, on: [lit.key] });
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }} data-trade={c.slot.card.card} data-stock={c.slot.sold ? "sold" : undefined} data-lit={lit.as} onPointerEnter={() => props.ask(c.slot.sold ? null : c.slot.card.card)} onPointerLeave={() => props.ask(null)}>
      <Peekable card={shown} uid={uid} o={props.o} w={size.w} h={size.h} face={layout}>
        <span {...tip} {...(c.slot.sold ? {} : { "data-drop": target })} {...(props.clear === true ? { "data-tip-clear": "" } : {})} role="img" aria-label={f.said.title} style={{ position: "relative", display: "block", width: size.w, height: size.h, ...lightOf(lit.as, over) }}>
          <span style={{ display: "block", opacity: c.slot.sold ? STOCK_INK.sold : 1 }}>
            <SmallCard layout={layout} size={size}>
              <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone="shop" tips kindWord={false} />
            </SmallCard>
          </span>
          {c.slot.sold && <SoldMark glyph="deck" />}
        </span>
      </Peekable>
      {/* What pays for it stands where a ware for gold has its price, over the light; the gold a starting card takes, while one is held. */}
      <span style={{ position: "relative", zIndex: 1, transition: EASE, ...(lit.as === "dark" ? DARK : {}) }}>
        {lit.gold > 0 ? <WarePrice price={lit.gold} stock={lit.as === "lit" ? "open" : "short"} claims={costs} /> : <CardForCard sold={c.slot.sold} />}
      </span>
    </span>
  );
}

/** Where a card of the pack is dragged to leave the deck, its price under it; a press opens the deck to pick one. The card that left, in its place. */
function TakeOutTile(props: { readonly s: Stall; readonly held: PackCard | null; readonly gone: CardView | null; readonly o: Observation; readonly size: Size; readonly open: () => void }) {
  const { s, held, size } = props;
  const { removalPrice: price } = s.fence;
  const over = useOver() === DROP.takeOut;
  const tip = useTip({ title: "Take a card out", line: removalLine(s.removal, price, s.gold) }, { focusable: false });
  const can = held !== null && s.takeOut(held.uid) !== null;
  const as: Lit["as"] = held === null ? "rest" : can ? "lit" : "dark";
  const stock: Stock = s.removal === "used" ? "sold" : s.removal === "short" ? "short" : "open";
  const glyph = Math.round(size.w * 0.42);
  const ink = wareInk(stock);
  const costs = can ? saysAttrs({ what: "costs", of: VALUE.gold, n: price, on: [s.takeOut(held.uid)!] }) : {};
  return (
    <span className="col" data-removal={s.removal} data-lit={as} style={{ alignItems: "center", gap: 4 }}>
      {s.removal === "used" && props.gone !== null ? (
        <span style={{ display: "grid", placeItems: "center", width: size.w, height: size.h }}>
          <GoneCard card={props.gone} o={props.o} />
        </span>
      ) : (
        <TakeOutPress s={s} tip={tip} open={props.open} style={{ position: "relative", display: "block", width: size.w, height: size.h, ...lightOf(as, over) }}>
          <span className="col" style={{ width: "100%", height: "100%", boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 10, padding: 8, borderRadius: "var(--radius-card)", color: "var(--on-paper)", ...ink.paper("dashed", "var(--hot)") }}>
            <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: glyph, height: glyph, borderRadius: "50%", border: "var(--stroke) solid var(--hot)", ...ink.picture }}>
              <Glyph name="out" size={Math.round(glyph * 0.6)} />
            </span>
            <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15, textAlign: "center", ...ink.words }}>
              Take a card out
            </span>
          </span>
          {s.removal === "used" && <SoldMark glyph="out" />}
        </TakeOutPress>
      )}
      <WarePrice price={price} stock={stock} claims={costs} />
    </span>
  );
}

/** The take-out tile's box: a button that opens the deck while a card may go, else a picture that says why none may. */
export function TakeOutPress(props: { readonly s: Stall; readonly tip: ReturnType<typeof useTip>; readonly open: () => void; readonly style: CSSProperties; readonly children: ReactNode }) {
  const { removal } = props.s;
  if (removal === "open")
    return (
      <UiButton control={TAKE_OUT.open} label="Take a card out" tip={props.tip} onClick={props.open} attrs={{ "data-drop": DROP.takeOut }} style={{ ...CARD_BUTTON, ...props.style }}>
        {props.children}
      </UiButton>
    );
  return (
    <span {...props.tip} {...(removal === "used" ? {} : { "data-drop": DROP.takeOut })} role="img" aria-label="Take a card out" style={props.style}>
      {props.children}
    </span>
  );
}

const removing = (open: boolean) => ({ kind: "local", msg: { t: "removing", open } satisfies Msg }) as const;
export const OPEN_TAKE_OUT = removing(true);
export const SHUT_TAKE_OUT = removing(false);

/** `take` stands with a price of three figures in a phone's column, so the deck beside it keeps its place as a card is picked. */
export const TAKE_OUT_WORDS = { ask: "Which card goes?", gone: "It's gone for good.", take: "Take out", stays: "Greyed cards stay in." } as const;

/** The deck opened over her stall, on the desk and on a phone (LN539): a card picked, then one button takes it for gold; Back beside it. */
export function StallTakeOut(props: { readonly s: Stall; readonly o: Observation; readonly top: number; readonly send: Props["send"] }) {
  const { s, o } = props;
  return (
    <TakeOut
      cards={s.pack.map(({ card, uid }) => ({ uid, face: faceOf(card, uid, o).face, key: s.takeOut(uid), why: "Tansy won't take it out." }))}
      words={TAKE_OUT_WORDS}
      price={
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
          <Glyph name="gold" size={18} />
          <span>{s.fence.removalPrice}</span>
        </span>
      }
      zone="take-out"
      top={props.top}
      onBack={() => props.send(SHUT_TAKE_OUT)}
      draw={({ uid, key }, at) => <DeckCard card={s.pack.find((c) => c.uid === uid)!.card} uid={uid} o={o} at={at} stays={key === null} />}
    />
  );
}

/** A card of the deck opened, as the pack beside her wares draws it; large once it is picked. */
function DeckCard(props: { readonly card: CardView; readonly uid: number; readonly o: Observation; readonly at: TakeOutAt; readonly stays: boolean }) {
  const { card, uid, o, at } = props;
  const f = faceOf(card, uid, o);
  const names = useSnap().shell.settings.labels;
  const tip = useSaid({ title: f.said.title, line: props.stays ? `Tansy won't take it out. ${f.said.line}` : f.said.line }, { focusable: false });
  const layout = at.large ? CARD : smallLayout(names);
  return (
    <Peekable card={card} uid={uid} o={o} w={at.w} h={at.h} face={CARD}>
      {/* A button's letters stand apart; a card's words as they do anywhere, or its picture gives way to them. */}
      <span {...tip} style={{ display: "block", letterSpacing: "normal" }}>
        <SmallCard layout={layout} size={at}>
          <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone={at.zone} selected={at.selected} kindWord={false} />
        </SmallCard>
      </span>
    </Peekable>
  );
}

/** A card of the pack: dragged onto one of hers, or onto the take-out tile. A press does nothing. */
function PackTile(props: { readonly c: PackCard; readonly o: Observation; readonly size: Size; readonly lit: boolean; readonly came: boolean; readonly lift: (e: PointerEvent<HTMLElement>) => void }) {
  const { card, uid } = props.c;
  const f = faceOf(card, uid, props.o);
  const names = useSnap().shell.settings.labels;
  const tip = useSaid({ title: f.said.title, line: `${worthLine(props.c.worth)} ${f.said.line}` });
  const layout = smallLayout(names);
  return (
    <span data-pack-card={uid} {...(props.lit ? { "data-lit": "lit" } : {})} {...(props.came ? { "data-came": "" } : {})} style={{ display: "block", ...lightOf(props.lit ? "lit" : "rest", false), ...(props.came ? { outline: "3px solid var(--game-lit)" } : {}) }}>
      <Peekable card={card} uid={uid} o={props.o} w={props.size.w} h={props.size.h} face={CARD}>
        <span {...tip} style={{ display: "block" }}>
          <SmallCard layout={layout} size={props.size}>
            <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone={ZONE.hand} kindWord={false} onPointerDown={props.lift} />
          </SmallCard>
        </span>
      </Peekable>
    </span>
  );
}

/** The gap between the wares of one group, and between the groups of a row. */
const WARE_GAP = 14;
const GROUP_GAP = 36;
/** The height a ware's price keeps under it, its gap included; a caption's over a group. */
const WARE_PRICE = 30;
const CAPTION = 24;
/** Tansy and her line over her wares. */
const HEAD = 116;
/** The gap between her wares and the pack, between the rows of either, and between the cards of the pack. */
const ASIDE = 40;
const ROW_GAP = 14;
const PACK_GAP = 10;
const LEAVE = 44;

/** The size of the pack's cards and how many stand in a line: the largest at which all `n` stand in `room`, none wider than `most`, and at that size the most to a line. */
export function packGrid(n: number, room: Size, most: number): { readonly cols: number; readonly size: Size } {
  const k = SMALL.h / SMALL.w;
  let best = { cols: 1, w: 0 };
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const w = Math.floor(Math.min(most, (room.w - (cols - 1) * PACK_GAP) / cols, (room.h - (rows - 1) * PACK_GAP) / rows / k));
    if (w >= best.w) best = { cols, w };
  }
  return { cols: best.cols, size: { w: best.w, h: Math.round(best.w * k) } };
}

/**
 * The page's two parts in `box`: her wares' size, both her rows as wide as five wares and their gaps, and at most half
 * the page; and the room the pack has beside them.
 */
export function stallLayout(box: Size, n: { readonly first: number; readonly second: number }): { readonly ware: Size; readonly stall: number; readonly pack: Size } {
  const k = CARD.h / CARD.w;
  const w = box.w - 2 * PAD;
  const h = box.h - BAR - 2 * PAD;
  const across = Math.max(n.first, n.second, 1);
  const gaps = (across - 2) * WARE_GAP + GROUP_GAP;
  const byWidth = (0.52 * w - gaps) / across;
  const byHeight = (h - HEAD - CAPTION - LEAVE - 2 * WARE_PRICE - 4 * ROW_GAP) / (2 * k);
  const cw = Math.floor(Math.min(CARD.w, byWidth, byHeight));
  const stall = across * cw + gaps;
  return { ware: { w: cw, h: Math.round(cw * k) }, stall, pack: { w: w - stall - ASIDE, h: h - CAPTION } };
}

/** A caption over a group, on its tag. */
function Caption(props: { readonly text: string; readonly line: string; readonly of: string }) {
  const tip = useTip({ title: props.text, line: props.line }, { focusable: false });
  return (
    <span {...tip} className="display" {...{ [props.of]: "" }} style={{ fontSize: "var(--fs-md)", lineHeight: `${CAPTION - 4}px`, height: CAPTION - 4, ...ON_TAG, paddingTop: 0, paddingBottom: 0 }}>
      {props.text}
    </span>
  );
}

export function Trader(props: Props) {
  const o = pageObs(props.model);
  const s = o === null ? null : stallOf(o, props.model.legal);
  if (o === null || s === null) return <Page {...props} region="fence">{null}</Page>;
  return <DeskStall {...props} o={o} s={s} />;
}

function DeskStall(props: Props & { readonly o: DelveObs; readonly s: Stall }) {
  const { s } = props;
  const o = props.o.inner;
  const held = useHeld(s);
  const came = useCame(s);
  const lift = useLift(props, s);
  const [asked, ask] = useState<string | null>(null);
  const names = useSnap().shell.settings.labels;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  const l = stallLayout(props.box.size, { first: s.first.length + 1, second: s.own.length + s.fence.relics.length });
  const grid = packGrid(s.pack.length, l.pack, l.ware.w);
  const opened = props.model.removing === true && s.removal === "open";
  // A drag begun beside a card picks out no words of the page (seen 2026-12-22).
  return (
    <Page {...props} region="fence" body={{ flexDirection: "row", alignItems: "stretch", justifyContent: "flex-start", gap: ASIDE, isolation: "isolate", userSelect: "none" }}>
      {/* Her door and her cart stand behind her wares and the pack, a tenth of the page in from each side. */}
      <TraderRoom clear={0.8} />
      <div className="col" inert={opened} style={{ width: l.stall, flex: "none", alignItems: "flex-start", justifyContent: "center", gap: ROW_GAP }}>
        <div className="row" style={{ height: HEAD, alignItems: "center", gap: 16 }}>
          <HostBust who="trader" size={HEAD} />
          {/* The line keeps its room when it says nothing, so nothing on the page moves (B5.13). No explanation
              stands on it (`data-tip-clear`): the first hover covered how she trades (2026-12-22). One of hers says its own under
              it, the others beside it in sight to compare. */}
          <h2 className="display" {...(s.line === null ? {} : { "data-tip-clear": "" })} style={{ margin: 0, fontSize: "var(--fs-xl)", minHeight: "1.2em", lineHeight: 1.2, ...(s.line === null ? {} : { ...ON_TAG, padding: "0 12px" }) }}>
            {s.line}
          </h2>
        </div>
        <div className="row" style={{ alignItems: "flex-start", gap: GROUP_GAP }}>
          <div className="row" data-zone="shop" style={{ gap: WARE_GAP }}>
            {s.first.map((c) => (
              <TradeWare key={c.slot.card.card} c={c} s={s} o={o} held={held} size={l.ware} clear={asked !== null} ask={ask} />
            ))}
          </div>
          <TakeOutTile s={s} held={held} gone={props.model.removed ?? null} o={o} size={l.ware} open={() => props.send(OPEN_TAKE_OUT)} />
        </div>
        {/* No card of the pack pays for these: out of the light while one is held. */}
        <div className="row" style={{ alignItems: "flex-end", gap: GROUP_GAP, transition: EASE, ...(held === null ? {} : DARK) }}>
          {s.own.length > 0 && (
            <div className="col" style={{ alignItems: "center", gap: 0 }}>
              <Caption of="data-own-caption" text="Only at Tansy's" line="Cards no fight gives you. Any deck can use them." />
              <div className="row" data-zone="own" style={{ gap: WARE_GAP }}>
                {s.own.map((c) => {
                  const k = c.slot.sold ? null : s.buy(c.slot.card.card);
                  const stock: Stock = c.slot.sold ? "sold" : k === null ? "short" : "open";
                  return <CardForGold key={c.slot.card.card} face={c.slot.card} uid={3100 + c.index} k={k} o={o} price={c.slot.price} zone="shop" line={stockLine(stock, c.slot.price, s.gold)} stock={stock} size={l.ware} />;
                })}
              </div>
            </div>
          )}
          {s.fence.relics.length > 0 && (
            <div className="row" data-zone="keepsakes" style={{ gap: WARE_GAP }}>
              {s.fence.relics.map((r) => (
                <KeepsakeWare key={r.relic} relic={r} k={r.sold ? null : s.keep(r.relic)} gold={s.gold} size={l.ware} />
              ))}
            </div>
          )}
        </div>
        {s.leave !== null && (
          <ActionButton actionKey={s.leave} moveOn="leave" tip={leaveTip}>
            Leave
          </ActionButton>
        )}
        <Leftover legal={s.rest} />
      </div>
      <div className="col" inert={opened} style={{ flex: "none", width: l.pack.w, alignItems: "center", justifyContent: "center", gap: 0 }}>
        <Caption of="data-pack-caption" text="Your pack" line="Drag a card onto one of hers of the same rarity. Hers comes in the same metal." />
        <div data-zone={ZONE.hand} style={{ display: "grid", gridTemplateColumns: `repeat(${grid.cols}, ${grid.size.w}px)`, gap: PACK_GAP }}>
          {s.pack.map((c) => (
            <PackTile key={c.uid} c={c} o={o} size={grid.size} lit={asked !== null && held === null && s.trade(c.uid, asked) !== null} came={came.has(c.uid)} lift={lift(c.uid)} />
          ))}
        </div>
      </div>
      {opened && <StallTakeOut s={s} o={o} top={0} send={props.send} />}
      <LiftedFromHand />
      <DragLayer faceOf={(uid) => ((c) => (c === undefined ? null : faceFor(faceOf(c.card, uid, o).face, names)))(s.pack.find((x) => x.uid === uid))} />
    </Page>
  );
}
