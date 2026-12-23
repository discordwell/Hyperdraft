// Tansy's stall at the door (the core's Fence, content/map.ts `door`): her wares at the left, Wren's pack beside them.
//
// 2026-12-22 (BRIEF 5.103; own.md): she trades. A card of the pack, dragged onto one of hers of the same rarity, pays for
// it, and hers comes in the metal of the card given; a card of the first pack pays for a common with gold on top (core
// run/fence.ts `tradeWorth`). While a card is held, hers that it would pay for light up in the metal they would come in,
// the gold it takes on a tag under them, and the others stand dark; let go anywhere else it goes back. Presses do it too
// (a player at the hosted copy, 2026-12-22, pressed one of hers, then one of the pack that glowed, and nothing came of it):
// one pressed lights what trades for it, and a press on one of those lays the two side by side with the price and a Trade
// button (trade.tsx). A press alone never spends a card. The mouse over one of hers lights the cards of the pack that pay
// for it. A starting card wears the gold it takes with it, as her tag says it. Her own two cards and her keepsakes
// are for gold, a press each. The take-out tile takes a card out of the deck for gold, once a visit: without it
// only a rest makes a deck smaller. LN539 (the owner, 2026-12-19: a removal "should only show your deck when you click and
// should allow you to back out"): a press on the tile opens the deck over the stall (takeout.tsx `DeckOut`), where a card
// is picked and one button takes it, with Back beside it. A card dropped on the tile opens the same deck with that one
// picked, and nothing goes before the button (2026-12-23: it went at the drop); let go off the tile it goes back unpaid.
//
// `stallOf` is what both forms of the page read (phone/views.tsx `PhoneTrader`): what each card pays for comes from the
// engine's legal actions alone.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardFaceView, CardView, FenceView, Observation, OnSale, RelicId, TradeWorth } from "../../../packages/core/src/index.ts";
import { cardsForSale, tradeWorth } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardText, tierName } from "../mechanics/course/words.ts";
import type { Change } from "./event.ts";
import { Card, OFFERS } from "./card.tsx";
import { useDragged } from "./course.tsx";
import { LiftedFromHand } from "./fight.tsx";
import { placeOfAct } from "./grid.tsx";
import { Peekable } from "./peek.tsx";
import { useSaid } from "./phone/words.tsx";
import { SHAKE_CSS, shake, useMoves } from "./refused.tsx";
import type { DelveObs, Msg, Shape, TradePick } from "./shape.tsx";
import { DROP, VALUE, ZONE } from "./shape.tsx";
import { TraderRoom } from "./skin/theatre.tsx";
import { faceFor, faceOf, playedGame } from "./table.tsx";
import { DeckOut, GoldPrice, TAKE_OUT_WORDS, removalCosts, staysWhy } from "./takeout.tsx";
import { TRADE, TradePair } from "./trade.tsx";
import type { Stock } from "./views.tsx";
import { BAR, CARD, CARD_BUTTON, GoneCard, HostBust, KeepsakeWare, Leftover, ON_TAG, PAD, Page, SMALL, STOCK_INK, SmallCard, SoldMark, CardForGold, WarePrice, leftOver, pageObs, SMALL_LAYOUT, stockLine, wareInk } from "./views.tsx";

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
  if (trades) return "Drag your card onto hers, or press both.";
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

/** What a card let go on `target` sends: its trade, or the deck opened with it picked where it may be taken out. Null: it goes back. */
export function letGoAt(s: Stall, uid: number, target: string | null): Parameters<Props["send"]>[0] | null {
  if (target === DROP.takeOut) return s.takeOut(uid) === null ? null : { kind: "local", msg: { t: "removing", open: true, card: uid } };
  const key = target !== null && target.startsWith(DROP.trade("")) ? s.trade(uid, target.slice(DROP.trade("").length)) : null;
  return key === null ? null : { kind: "act", key };
}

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
export function useLift(props: Props, s: Stall, o: Observation): (uid: number, tab?: (card: Rect) => Rect) => (e: PointerEvent<HTMLElement>) => void {
  const latest = useRef({ s, o, model: props.model });
  latest.current = { s, o, model: props.model };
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
          const sent = letGoAt(latest.current.s, held, target);
          if (sent === null) {
            // It goes back and shakes (`refusedAt`). Refused by one of hers it stays picked, so what it does pay for is lit and
            // her line says why (`lineOf`); refused by the take-out tile, her line says why no card, or not this one, comes out.
            const { s: now, o } = latest.current;
            const c = now.pack.find((x) => x.uid === held);
            if (c !== undefined && target !== null) send({ kind: "local", msg: { t: "refused", uid: held, why: target === DROP.takeOut ? staysIn(now, c, o) : null } });
            return "none";
          }
          send(sent);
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

// ---- the cards pressed ---------------------------------------------------------------------------------------------------

type Hers = Stall["first"][number];

/** What a press on a card of the pack, or on one of hers, leaves picked: the same again, nothing; one that trades for the other picked, both; else that one alone. */
export function pressed(s: Stall, was: TradePick | null, on: { readonly mine: number } | { readonly hers: string }): TradePick | null {
  if ("mine" in on) {
    if (was?.mine === on.mine) return null;
    const hers = was?.hers ?? null;
    return { mine: on.mine, hers: hers !== null && s.trade(on.mine, hers) !== null ? hers : null };
  }
  if (was?.hers === on.hers) return null;
  const mine = was?.mine ?? null;
  return { hers: on.hers, mine: mine !== null && s.trade(mine, on.hers) !== null ? mine : null };
}

/** The cards picked, as the stall holds them; `key` makes the trade where both are. */
export type Picked = { readonly mine: PackCard | null; readonly hers: Hers | null; readonly key: ActionKey | null };

export function pickedOf(s: Stall, pick: TradePick | null): Picked {
  const mine = s.pack.find((c) => c.uid === pick?.mine) ?? null;
  const hers = s.first.find((c) => c.slot.card.card === pick?.hers && !c.slot.sold) ?? null;
  return { mine, hers, key: mine === null || hers === null ? null : s.trade(mine.uid, hers.slot.card.card) };
}

/** Whether a card of the pack pays for any of hers now. */
const pays = (s: Stall, c: PackCard): boolean => s.first.some((x) => s.trade(c.uid, x.slot.card.card) !== null);

/** Why a card of the pack pays for none of hers. */
export function whyNot(s: Stall, c: PackCard, o: Observation): string {
  if (c.worth === null) return `Tansy won't trade for ${c.card.name}.`;
  const { rarity, gold } = c.worth;
  if (!s.first.some((x) => !x.slot.sold && x.slot.card.rarity === rarity && x.slot.card.card !== c.card.card)) return `Tansy has no ${rarity} card to trade for it.`;
  return gold > s.gold ? `It takes ${gold} gold with it, and you have ${s.gold}.` : staysWhy(c.card, playedGame(o));
}

/** Why no card of the pack pays for one of hers. */
function whyNone(s: Stall, { slot: { card } }: Hers): string {
  const short = s.pack.find((c) => c.worth?.rarity === card.rarity && c.worth.gold > s.gold);
  return short === undefined ? `You have no ${card.rarity} card to give for it.` : `A starting card takes ${short.worth!.gold} gold with it, and you have ${s.gold}.`;
}

/** Why the take-out tile takes a card of the pack not now. */
export const staysIn = (s: Stall, c: PackCard, o: Observation): string => (s.removal === "open" ? staysWhy(c.card, playedGame(o)) : removalLine(s.removal, s.fence.removalPrice, s.gold));

/** Her line now: what to press next for the card picked, or why nothing trades for it; else how she trades (`Stall.line`). */
export function lineOf(s: Stall, inHand: PackCard | null, p: Picked, o: Observation): string | null {
  const mine = inHand ?? p.mine;
  if (mine !== null) return !pays(s, mine) ? whyNot(s, mine, o) : inHand === null ? "Press one of hers that glows." : s.line;
  if (p.hers === null) return s.line;
  return s.pack.some((c) => s.trade(c.uid, p.hers!.slot.card.card) !== null) ? "Press a card of yours that glows." : whyNone(s, p.hers);
}

/** Runs `shut` at a press on neither a card nor a button, while `on`. */
function usePressElsewhere(on: boolean, shut: () => void): void {
  const latest = useRef(shut);
  latest.current = shut;
  useEffect(() => {
    if (!on) return;
    const press = (e: globalThis.MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-trade], [data-pack-card], button") === null) latest.current();
    };
    window.addEventListener("click", press);
    return () => window.removeEventListener("click", press);
  }, [on]);
}

/** What the drag, the presses and the mouse on her page come to, for both its forms. `top`: where the page starts under its bar. */
export function useTrading(props: Props, s: Stall, o: Observation, top: number) {
  const inHand = useHeld(s);
  const overOut = useOver() === DROP.takeOut;
  const refused = props.model.refused ?? null;
  const moves = useMoves();
  const [asked, ask] = useState<string | null>(null);
  const pick = props.model.picked ?? null;
  const p = pickedOf(s, pick);
  const set = (next: TradePick | null): void => props.send({ kind: "local", msg: { t: "picked", pick: next } });
  usePressElsewhere((pick !== null || refused !== null) && p.key === null, () => set(null));
  /** The card whose trades are lit: the one held, or the one pressed where it pays for any. */
  const lights = inHand ?? (p.mine !== null && pays(s, p.mine) ? p.mine : null);
  /** The one of hers whose payers are lit: under the mouse, or pressed. */
  const asking = lights === null ? (asked ?? p.hers?.slot.card.card ?? null) : null;
  return {
    inHand,
    lights,
    ask,
    asked: asked !== null,
    line: inHand !== null && overOut && s.takeOut(inHand.uid) === null ? staysIn(s, inHand, o) : inHand === null && refused?.why != null ? refused.why : lineOf(s, inHand, p, o),
    open: p.key !== null,
    hers: (card: string) => ({ picked: inHand === null && p.hers?.slot.card.card === card, press: () => set(pressed(s, pick, { hers: card })) }),
    mine: (uid: number) => ({ change: asking !== null && s.trade(uid, asking) !== null ? { adds: [asking], drops: [uid] } : undefined, shakes: moves && refused?.uid === uid ? refused.n : 0, picked: inHand === null && p.mine?.uid === uid, lit: asking !== null && s.trade(uid, asking) !== null, press: () => set(pressed(s, pick, { mine: uid })) }),
    pair:
      p.key === null || p.mine === null || p.hers === null ? null : (
        <TradePair give={p.mine} get={{ card: inMetal(p.hers.slot.card, p.mine.card.tier, o), uid: WARE_UID + p.hers.index }} gold={p.mine.worth?.gold ?? 0} actionKey={p.key} o={o} top={top} onBack={() => set(null)} />
      ),
  };
}

/** The uids her first shelf's cards are drawn under. */
const WARE_UID = 3000;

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
  if (c.card.rarity === "common") return `A common card of yours pays for it. So does a starting card, and you add ${starter} gold.`;
  return `${c.card.rarity === "uncommon" ? "An uncommon" : "A rare"} card of yours pays for it.`;
}

/** What a card of the pack says of its worth to her. */
export const worthLine = (w: TradeWorth | null): string =>
  w === null ? "Tansy won't trade for it." : `${w.gold > 0 ? "It's a starting card. " : ""}It pays for ${w.rarity === "uncommon" ? "an uncommon" : `a ${w.rarity}`} card of hers${w.gold > 0 ? `, and you add ${w.gold} gold` : ""}.`;

/** What of the pack pays for a card of hers: one of its own rarity, a starting card with gold on top (0, none does), or either. */
export function waysToPay(s: Stall, rarity: string): { readonly card: boolean; readonly gold: number } {
  const of = s.pack.flatMap((c) => (c.worth?.rarity === rarity ? [c.worth.gold] : []));
  const gold = Math.max(0, ...of);
  return { card: gold === 0 || of.includes(0), gold };
}

/**
 * The gold she adds with a starting card, as a price is drawn (views.tsx `WarePrice`: its tag, the coin, then the number):
 * on the card's corner with the way it goes, from Wren's pack to Tansy's wares at its left, and on Tansy's tag, so the one
 * says which cards the other means. Regression (a fresh player, 2026-12-23): "+75" and a coin on their own cards read as what
 * Tansy pays for them.
 */
export function AddsGold(props: { readonly n: number; readonly goes?: boolean; readonly style?: CSSProperties }) {
  return (
    <span className="display" data-adds-gold={String(props.n)} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-sm)", lineHeight: 1.35, whiteSpace: "nowrap", ...ON_TAG, ...props.style }}>
      {props.goes === true && <span aria-hidden="true">←</span>}
      <Glyph name="gold" size={14} />
      <span>{props.n}</span>
    </span>
  );
}

// ---- the desk's page ---------------------------------------------------------------------------------------------------

/** The width of a ware both ways to pay for it stand whole under. */
const WIDE_TAG = 120;

/** What pays for one of hers: a card for a card, or a starting card and its gold, or either, on the tag a price in gold stands on, as high. Traded for, it keeps its room (B5.13). */
function CardForCard(props: { readonly sold: boolean; readonly ways: ReturnType<typeof waysToPay>; readonly w: number }) {
  const { card, gold } = props.ways;
  const says = gold === 0 ? "A card for a card" : `${card ? "A common card, or a" : "A"} starting card and ${gold} gold`;
  return (
    <span data-card-for-card={gold === 0 ? "card" : card ? "either" : "starter"} role="img" aria-label={says} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", whiteSpace: "nowrap", ...ON_TAG, visibility: props.sold ? "hidden" : undefined }}>
      <Glyph name="card" size={18} />
      {gold === 0 && (
        <>
          <Glyph name="trade" size={14} />
          <Glyph name="card" size={18} />
        </>
      )}
      {gold > 0 && card && (
        <>
          <span style={{ fontSize: "var(--fs-sm)" }}>or</span>
          {/* Under a narrow card the gold stands for the card that wears it. */}
          {props.w >= WIDE_TAG && <Glyph name="card" size={18} />}
        </>
      )}
      {gold > 0 && (
        <>
          <span className="display">+</span>
          <AddsGold n={gold} style={{ padding: 0, fontSize: "var(--fs-md)" }} />
        </>
      )}
      {/* As high as a line of a price's words. */}
      <span className="display" aria-hidden="true">
        {"\u200b"}
      </span>
    </span>
  );
}

/** One of hers to trade for: where a card of the pack is let go. Under it, a card for a card; or the gold the card held needs on top. `layout`: the size its face is laid out at, a card's on the desk. `clear`: no explanation stands on it. */
export function TradeWare(props: { readonly c: OnSale<FenceView["cards"][number]>; readonly s: Stall; readonly o: Observation; readonly held: PackCard | null; readonly size: Size; readonly layout?: Size; readonly clear?: boolean; readonly picked: boolean; readonly press: () => void; readonly ask: (card: string | null) => void }) {
  const { c, held, size, layout = CARD } = props;
  const lit = litFor(props.s, c.slot, held);
  const target = DROP.trade(c.slot.card.card);
  const over = useOver() === target;
  const names = useSnap().shell.settings.labels;
  const shown = lit.as === "lit" ? inMetal(c.slot.card, held!.card.tier, props.o) : c.slot.card;
  const uid = WARE_UID + c.index;
  const f = faceOf(shown, uid, props.o);
  const tip = useSaid({ title: f.said.title, line: `${tradeLine(c.slot, props.s.starter)} ${f.said.line}` });
  const costs = lit.key === null || lit.gold === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: lit.gold, on: [lit.key] });
  const style: CSSProperties = { position: "relative", display: "block", width: size.w, height: size.h, ...lightOf(props.picked ? "lit" : lit.as, over || props.picked) };
  const clear = props.clear === true ? { "data-tip-clear": "" } : {};
  const face = (
    <span style={{ display: "block", opacity: c.slot.sold ? STOCK_INK.sold : 1 }}>
      <SmallCard layout={layout} size={size}>
        <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone="shop" tips kindWord={false} />
      </SmallCard>
    </span>
  );
  return (
    <span className="col" style={{ alignItems: "center", gap: 4, width: size.w }} data-trade={c.slot.card.card} data-stock={c.slot.sold ? "sold" : undefined} data-lit={lit.as} onPointerEnter={() => props.ask(c.slot.sold ? null : c.slot.card.card)} onPointerLeave={() => props.ask(null)}>
      <Peekable change={c.slot.sold ? undefined : { adds: [shown.card], drops: held === null ? [] : [held.uid] }} card={shown} uid={uid} o={props.o} w={size.w} h={size.h} face={layout}>
        {c.slot.sold ? (
          <span {...tip} {...clear} role="img" aria-label={f.said.title} style={style}>
            {face}
            <SoldMark glyph="deck" />
          </span>
        ) : (
          <UiButton control={TRADE.hers(c.slot.card.card)} label={f.said.title} tip={tip} selected={props.picked} onClick={props.press} attrs={{ "data-drop": target, ...clear }} style={{ ...CARD_BUTTON, ...style }}>
            {face}
          </UiButton>
        )}
      </Peekable>
      {/* What pays for it stands where a ware for gold has its price, over the light; the gold a starting card takes, while one is held. */}
      <span style={{ position: "relative", zIndex: 1, flex: "none", margin: "0 -8px", transition: EASE, ...(lit.as === "dark" ? DARK : {}) }}>
        {lit.gold > 0 ? <WarePrice price={lit.gold} stock={lit.as === "lit" ? "open" : "short"} claims={costs} /> : <CardForCard sold={c.slot.sold} ways={waysToPay(props.s, c.slot.card.rarity)} w={size.w} />}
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
  return (
    <span className="col" data-removal={s.removal} data-lit={as} style={{ alignItems: "center", gap: 4 }}>
      {s.removal === "used" && props.gone !== null ? (
        <span style={{ display: "grid", placeItems: "center", width: size.w, height: size.h }}>
          <GoneCard card={props.gone} o={props.o} />
        </span>
      ) : (
        <TakeOutPress s={s} tip={tip} open={props.open} style={{ position: "relative", display: "block", width: size.w, height: size.h, ...lightOf(as, over) }}>
          <span className="col" style={{ width: "100%", height: "100%", boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 10, padding: 8, borderRadius: "var(--radius-card)", color: "var(--on-paper)", ...ink.paper("dashed", "var(--hot)") }}>
            {/* Used, the tile holds the mark alone: its own picture and words under the mark read as neither. */}
            {s.removal !== "used" && (
              <>
                <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: glyph, height: glyph, borderRadius: "50%", border: "var(--stroke) solid var(--hot)", ...ink.picture }}>
                  <Glyph name="out" size={Math.round(glyph * 0.6)} />
                </span>
                <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15, textAlign: "center", ...ink.words }}>
                  Take a card out
                </span>
              </>
            )}
          </span>
          {s.removal === "used" && <SoldMark glyph="out" />}
        </TakeOutPress>
      )}
      <WarePrice price={price} stock={stock} claims={takeOutCosts(s)} />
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

export const OPEN_REMOVAL: Msg = { t: "removing", open: true };
export const SHUT_REMOVAL: Msg = { t: "removing", open: false };

/** What the price on the tile claims: each card that may leave costs that much gold. */
export const takeOutCosts = (s: Stall): Readonly<Record<string, string>> => removalCosts(s.pack.flatMap((c) => s.takeOut(c.uid) ?? []), s.fence.removalPrice);

/** The deck opened over her stall, on the desk and on a phone (LN539; takeout.tsx), its cards in the order the pack stands in beside her wares. */
export function StallTakeOut(props: { readonly s: Stall; readonly o: DelveObs; readonly top: number; readonly first: number | null; readonly send: Props["send"] }) {
  const { s } = props;
  return <DeckOut o={props.o} cards={s.pack.map(({ card, uid }) => ({ card, key: s.takeOut(uid) }))} words={TAKE_OUT_WORDS.trader} price={<GoldPrice n={s.fence.removalPrice} />} zone="remove" top={props.top} first={props.first} onBack={() => props.send({ kind: "local", msg: SHUT_REMOVAL })} />;
}

/** A card of the pack: dragged onto one of hers, or onto the take-out tile, or pressed to trade it. */
function PackTile(props: { readonly change?: Change | undefined; readonly c: PackCard; readonly o: Observation; readonly size: Size; readonly lit: boolean; readonly picked: boolean; readonly shakes: number; readonly came: boolean; readonly press: () => void; readonly lift: (e: PointerEvent<HTMLElement>) => void }) {
  const { card, uid } = props.c;
  const f = faceOf(card, uid, props.o);
  const names = useSnap().shell.settings.labels;
  const tip = useSaid({ title: f.said.title, line: `${worthLine(props.c.worth)} ${f.said.line}` });
  const layout = SMALL_LAYOUT;
  return (
    <span data-pack-card={uid} {...(props.lit ? { "data-lit": "lit" } : {})} {...(props.came ? { "data-came": "" } : {})} style={{ position: "relative", display: "block", ...lightOf(props.lit || props.picked ? "lit" : "rest", props.picked), ...shake(props.shakes), ...(props.came ? { outline: "3px solid var(--game-lit)" } : {}) }}>
      <Peekable change={props.change} card={card} uid={uid} o={props.o} w={props.size.w} h={props.size.h} face={CARD}>
        <UiButton control={TRADE.mine(uid)} label={f.said.title} tip={tip} selected={props.picked} onClick={props.press} style={{ ...CARD_BUTTON, display: "block" }}>
          <SmallCard layout={layout} size={props.size}>
            <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone={ZONE.hand} kindWord={false} onPointerDown={props.lift} />
          </SmallCard>
        </UiButton>
      </Peekable>
      {(props.c.worth?.gold ?? 0) > 0 && <AddsGold n={props.c.worth!.gold} goes style={{ position: "absolute", right: -4, top: -WORN - 3, padding: "0 5px", lineHeight: 1.1, pointerEvents: "none" }} />}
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
/** How far the gold a starting card wears stands over the pack's first row. */
const WORN = 9;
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
  return { ware: { w: cw, h: Math.round(cw * k) }, stall, pack: { w: w - stall - ASIDE, h: h - CAPTION - WORN } };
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
  const t = useTrading(props, s, o, 0);
  const held = t.inHand;
  const came = useCame(s);
  const lift = useLift(props, s, o);
  const names = useSnap().shell.settings.labels;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  const l = stallLayout(props.box.size, { first: s.first.length + 1, second: s.own.length + s.fence.relics.length });
  const grid = packGrid(s.pack.length, l.pack, l.ware.w);
  const opened = props.model.removing === true && s.removal === "open";
  const under = opened || t.open;
  // A drag begun beside a card picks out no words of the page (seen 2026-12-22).
  return (
    <Page {...props} region="fence" body={{ flexDirection: "row", alignItems: "stretch", justifyContent: "flex-start", gap: ASIDE, isolation: "isolate", userSelect: "none" }}>
      <style>{SHAKE_CSS}</style>
      {/* In Act 1 her door stands behind her wares, in the first tenth of the page. */}
      <TraderRoom place={placeOfAct(o.run.act)} clear={0.8} />
      <div className="col" inert={under} aria-hidden={under ? true : undefined} style={{ width: l.stall, flex: "none", alignItems: "flex-start", justifyContent: "center", gap: ROW_GAP }}>
        <div className="row" style={{ height: HEAD, alignItems: "center", flexWrap: "nowrap", gap: 16 }}>
          <HostBust who="trader" size={HEAD} />
          {/* The line keeps its room when it says nothing, so nothing on the page moves (B5.13). No explanation
              stands on it (`data-tip-clear`): the first hover covered how she trades (2026-12-22). One of hers says its own under
              it, the others beside it in sight to compare. */}
          <h2 className="display" {...(t.line === null ? {} : { "data-tip-clear": "" })} style={{ margin: 0, fontSize: "var(--fs-xl)", minHeight: "1.2em", lineHeight: 1.2, ...(t.line === null ? {} : { ...ON_TAG, padding: "0 12px" }) }}>
            {t.line}
          </h2>
        </div>
        <div className="row" style={{ alignItems: "flex-start", gap: GROUP_GAP }}>
          <div className="row" data-zone="shop" {...OFFERS} style={{ gap: WARE_GAP }}>
            {s.first.map((c) => (
              <TradeWare key={c.slot.card.card} c={c} s={s} o={o} held={t.lights} size={l.ware} clear={t.asked} ask={t.ask} {...t.hers(c.slot.card.card)} />
            ))}
          </div>
          <TakeOutTile s={s} held={held} gone={props.model.removed ?? null} o={o} size={l.ware} open={() => props.send({ kind: "local", msg: OPEN_REMOVAL })} />
        </div>
        {/* No card of the pack pays for these: out of the light while one is held. */}
        <div className="row" style={{ alignItems: "flex-end", gap: GROUP_GAP, transition: EASE, ...(held === null ? {} : DARK) }}>
          {s.own.length > 0 && (
            <div className="col" style={{ alignItems: "center", gap: 0 }}>
              <Caption of="data-own-caption" text="Only at Tansy's" line="Cards no fight gives you. Any deck can use them." />
              <div className="row" data-zone="own" {...OFFERS} style={{ gap: WARE_GAP }}>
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
      <div className="col" inert={under} aria-hidden={under ? true : undefined} style={{ flex: "none", width: l.pack.w, alignItems: "center", justifyContent: "center", gap: 0 }}>
        <Caption of="data-pack-caption" text="Your pack" line="A card pays for one of hers of the same rarity, and hers comes in the same metal." />
        <div data-zone={ZONE.hand} style={{ display: "grid", gridTemplateColumns: `repeat(${grid.cols}, ${grid.size.w}px)`, gap: PACK_GAP, marginTop: WORN }}>
          {s.pack.map((c) => (
            <PackTile key={c.uid} c={c} o={o} size={grid.size} came={came.has(c.uid)} lift={lift(c.uid)} {...t.mine(c.uid)} />
          ))}
        </div>
      </div>
      {opened && <StallTakeOut s={s} o={props.o} top={0} first={props.model.removes ?? null} send={props.send} />}
      {t.pair}
      <LiftedFromHand />
      <DragLayer faceOf={(uid) => ((c) => (c === undefined ? null : faceFor(faceOf(c.card, uid, o).face, names)))(s.pack.find((x) => x.uid === uid))} />
    </Page>
  );
}
