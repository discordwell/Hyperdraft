// The trader's stop (the core's Fence, content/map.ts `door`): a cart of wares by the road that nobody stands at, a stone
// crusher beside it, and Wren's pack at the right.
//
// 2026-12-23, as asked: a handcart of wares under a cloth roof, a price tag on each thing, an honesty box with a slot for
// the gold, and an old stone crusher that takes one card out of the deck for its price. Nobody stands there and nothing on
// the page speaks: with the words covered it is plain what each thing does. A dog lies by the box (stall-life.tsx). skin/stall.ts paints the two, `stallLayout`
// says where they stand, and the page's wares stand on the painted shelves.
//
// 2026-12-22 (BRIEF 5.103; own.md): cards are traded. A card of the pack, dragged onto a ware of the same rarity, pays for
// it, and the ware comes in the metal of the card given; a card of the first pack pays for a common with gold on top (core
// run/fence.ts `tradeWorth`). While a card is held, the wares it would pay for light up in the metal they would come in,
// the gold it takes on a tag under them, and the others stand dark; let go anywhere else it goes back. Presses do it too
// (a player at the hosted copy, 2026-12-22, pressed a ware, then a card of the pack that glowed, and nothing came of it):
// one pressed lights what trades for it, and a press on one of those lays the two side by side with the price and a Trade
// button (trade.tsx). A press alone never spends a card. The mouse over a ware lights the cards of the pack that pay
// for it. A starting card wears the gold it takes with it, as the ware's tag says it. The two cards no fight gives and the
// keepsakes are for gold: a press takes one up and shows it large, and its price is then the button that buys it
// (views.tsx `PriceOrBuy`). The crusher takes a card out of the deck for gold, once a visit: without it
// only a rest makes a deck smaller. LN539 (the owner, 2026-12-19: a removal "should only show your deck when you click and
// should allow you to back out"): a press on the crusher opens the deck over the stall (takeout.tsx `DeckOut`), where a card
// is picked and one button takes it, with Back beside it. A card dropped on it opens the same deck with that one
// picked, and nothing goes before the button (2026-12-23: it went at the drop); let go beside it it goes back unpaid.
//
// `stallOf` is what both forms of the page read (phone/views.tsx `PhoneTrader`): what each card pays for comes from the
// engine's legal actions alone.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardFaceView, CardView, FenceView, Observation, OnSale, RelicId, TradeWorth } from "../../../packages/core/src/index.ts";
import { cardLabel, cardsForSale, tradeWorth } from "../../../packages/core/src/index.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey, Legal, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { PAN_Y } from "../../../packages/shell/src/theme/touch.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { listArrows, useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designPoint, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { shortOf, whyNot as saysWhy } from "../../../packages/shell/src/ui/refused.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { cardText } from "../mechanics/course/words.ts";
import type { Change } from "./event.ts";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { Card, OFFERS, Together } from "./card.tsx";
import { useDragged, useDropUnder } from "./course.tsx";
import { LiftedFromHand } from "./fight.tsx";
import { placeOfAct } from "./grid.tsx";
import { Peekable } from "./peek.tsx";
import { noOf, sayNo } from "./no.ts";
import { useMoves } from "./refused.tsx";
import { OverPage } from "./frame/over.tsx";
import { Crushing, HandedOver, Slot, WaresComeUp, comesUp } from "./stall-moves.tsx";
import type { DelveObs, Msg, Shape, TradePick } from "./shape.tsx";
import { CardPane, PANE, PANE_PAD } from "./deck.tsx";
import { paneFace } from "./bunk.tsx";
import { Named } from "./named.tsx";
import { STRIP, Strip, eachOnce, useListed } from "./listed.tsx";
import { CRUSHER_ART, CRUSHER_SPENT_ART, DROP, VALUE, ZONE, keepsakeArt } from "./shape.tsx";
import { ROWS } from "./skin/digs.ts";
import { CRUSHER, IN_MOUTH, OVER_STONES, UNDER_STONES, type CartAt } from "./skin/stall.ts";
import { RoadsideStall } from "./skin/theatre.tsx";
import { UnderCart } from "./stall-life.tsx";
import { faceOf, markAt, playedGame } from "./table.tsx";
import { DeckOut, GoldPrice, removalCosts, staysWhy } from "./takeout.tsx";
import { whyMore } from "./things.tsx";
import { TRADE, TradePair } from "./trade.tsx";
import type { Stock } from "./views.tsx";
import { WALL, overBelt } from "./frame/room.ts";
import { type Hers, Herself, hersIn } from "./frame/herself.tsx";
import { CARD, CARD_BUTTON, KeepsakeWare, Leftover, ON_TAG, PAD, PRICE_TAG, Page, SmallCard, EmptyPlace, CardForGold, PriceTag, leftOver, pageObs, SMALL_LAYOUT, goneWords, stockLine, wareFace } from "./views.tsx";
import { laidAs, placesOf, widths } from "./wide.ts";
import { widthOf } from "./plays.ts";

type Props = ViewProps<Shape>;

// ---- what the stall holds ----------------------------------------------------------------------------------------------

/** A card of the pack at the stall, and what it pays for there: null, nothing. */
export type PackCard = { readonly card: CardView; readonly uid: number; readonly worth: TradeWorth | null };

/** What taking a card out is now: a card dragged there leaves, past the gold's reach, done on this visit, or no card may go. */
export type RemovalStock = "open" | "short" | "used" | "none";

export type Stall = {
  readonly fence: FenceView;
  readonly gold: number;
  /** The cards that are traded for, and the two for gold that no fight gives. */
  readonly first: readonly OnSale<FenceView["cards"][number]>[];
  readonly own: readonly OnSale<FenceView["cards"][number]>[];
  /** Wren's pack, by what its cards pay for: the first pack's, then the commons, the uncommons, the rares, and what pays for nothing. */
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
    rest: leftOver(legal, [...keys.values()]),
  };
}

/** What the crusher's tooltip says, by what it is now. */
function removalLine(stock: RemovalStock, price: number, gold: number): string {
  if (stock === "used") return "One card a visit.";
  if (stock === "short") return `It costs ${price} gold, and you have ${gold}.`;
  if (stock === "none") return "No card of your deck can come out.";
  return `Press it to pick a card, or drag one here. The card leaves your deck for good, for ${price} gold. One card a visit.`;
}

// ---- the card held -----------------------------------------------------------------------------------------------------

/** What a card let go on `target` sends: its trade, or the deck opened with it picked where it may be taken out. Null: it goes back. */
function letGoAt(s: Stall, uid: number, target: string | null): Parameters<Props["send"]>[0] | null {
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
 * Lifts a card of the pack, whose list a finger scrolls up and down, in the box `ghost` gives it by the pointer. What a drop
 * does is read as it lands, off the newest page.
 */
export function useLift(props: Props, s: Stall, o: Observation, ghost: (at: { readonly x: number; readonly y: number }) => Rect): (uid: number) => (e: PointerEvent<HTMLElement>) => void {
  const moves = useMoves();
  const latest = useRef({ s, o, model: props.model, moves });
  latest.current = { s, o, model: props.model, moves };
  const { send } = props;
  return (uid) => (e) => {
    const event = e.nativeEvent;
    const lift = () =>
      startDrag({
        uid,
        from: ZONE.hand,
        event,
        card: ghost(designPoint(event.clientX, event.clientY)),
        blocked: () => latest.current.model.shell.replayKind === "other",
        onDrop: (held, target) => {
          const sent = letGoAt(latest.current.s, held, target);
          if (sent === null) {
            // It goes back, and what refused it says No (no.ts). Refused by a ware it stays picked, so what it does pay for is lit, or the
            // page says why nothing is (`lineOf`); refused by the crusher, why no card, or not this one, comes out.
            const { s: now, o } = latest.current;
            const c = now.pack.find((x) => x.uid === held);
            const at = target === null ? null : document.querySelector(`[data-drop="${target}"]`);
            if (at !== null) sayNo(target === DROP.takeOut ? noOf(at) : "purse", at, latest.current.moves);
            if (c !== undefined && target !== null) send({ kind: "local", msg: { t: "refused", uid: held, why: target === DROP.takeOut ? staysIn(now, c, o) : null } });
            return "none";
          }
          send(sent);
          return "taken";
        },
      });
    if (event.pointerType !== "mouse") onceAcross(event, lift);
    else lift();
  };
}

/** The card of the pack held now, or null. */
export function useHeld(s: Stall): PackCard | null {
  const uid = useDragged();
  return uid === null ? null : (s.pack.find((c) => c.uid === uid) ?? null);
}

// ---- the cards pressed ---------------------------------------------------------------------------------------------------

type Ware = Stall["first"][number];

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
export type Picked = { readonly mine: PackCard | null; readonly hers: Ware | null; readonly key: ActionKey | null };

export function pickedOf(s: Stall, pick: TradePick | null): Picked {
  const mine = s.pack.find((c) => c.uid === pick?.mine) ?? null;
  const hers = s.first.find((c) => c.slot.card.card === pick?.hers && !c.slot.sold) ?? null;
  return { mine, hers, key: mine === null || hers === null ? null : s.trade(mine.uid, hers.slot.card.card) };
}

/** Whether a card of the pack pays for any of hers now. */
const pays = (s: Stall, c: PackCard): boolean => s.first.some((x) => s.trade(c.uid, x.slot.card.card) !== null);

/** What the page says where a card tried trades for nothing. */
export const WHY = {
  nothing: (card: string) => `${card} pays for nothing here.`,
  noWare: (rarity: string) => `There is no ${rarity} card here to trade it for.`,
  takes: (gold: number, have: number) => `It takes ${gold} gold with it, and you have ${have}.`,
  noCard: (rarity: string) => `You have no ${rarity} card to give for it.`,
  starting: (gold: number, have: number) => `A starting card takes ${gold} gold too. You have ${have}.`,
} as const;

/** Why a card of the pack pays for no ware. */
export function whyNot(s: Stall, c: PackCard, o: Observation): string {
  if (c.worth === null) return WHY.nothing(cardLabel(c.card));
  const { rarity, gold } = c.worth;
  if (!s.first.some((x) => !x.slot.sold && x.slot.card.rarity === rarity && x.slot.card.card !== c.card.card)) return WHY.noWare(rarity);
  return gold > s.gold ? WHY.takes(gold, s.gold) : staysWhy(c.card, playedGame(o));
}

/** Why no card of the pack pays for a ware. */
function whyNone(s: Stall, { slot: { card } }: Ware): string {
  const short = s.pack.find((c) => c.worth?.rarity === card.rarity && c.worth.gold > s.gold);
  return short === undefined ? WHY.noCard(card.rarity) : WHY.starting(short.worth!.gold, s.gold);
}

/** Why the crusher takes a card of the pack not now. */
const staysIn = (s: Stall, c: PackCard, o: Observation): string => (s.removal === "open" ? staysWhy(c.card, playedGame(o)) : removalLine(s.removal, s.fence.removalPrice, s.gold));

/**
 * What the crusher never takes, in words, for one of the pack; null for a card it takes. As asked, 2026-12-24: "What the
 * crusher does not take is pale there from the start and does not come up for it; the sentence stands under the pointer before."
 */
export function neverOut(s: Stall, c: PackCard, o: Observation): string | null {
  const g = playedGame(o);
  return s.removal === "open" ? (s.takeOut(c.uid) === null ? staysWhy(c.card, g) : null) : g.content.cards[c.card.card]?.type === "junk" ? staysWhy(c.card, g) : null;
}
/** What the page says of a card of the pack: what it pays for, and where it stays in whatever is paid. */
const packLine = (s: Stall, c: PackCard, o: Observation): string => [worthLine(c.worth), neverOut(s, c, o)].filter((x) => x !== null).join(" ");
/** A card of the pack that neither trades nor comes out. */
export const fixed = (s: Stall, c: PackCard, o: Observation): boolean => c.worth === null && neverOut(s, c, o) !== null;

/** Why the card held or picked trades for nothing, or nothing of the pack for the ware picked; null where something does: that glows. */
export function lineOf(s: Stall, inHand: PackCard | null, p: Picked, o: Observation): string | null {
  const mine = inHand ?? p.mine;
  if (mine !== null) return pays(s, mine) ? null : whyNot(s, mine, o);
  return p.hers === null || s.pack.some((c) => s.trade(c.uid, p.hers!.slot.card.card) !== null) ? null : whyNone(s, p.hers);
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

/** What the drag, the presses and the mouse on her page come to, for both its forms. */
export function useTrading(props: Props, s: Stall, o: Observation) {
  const inHand = useHeld(s);
  const overOut = useDropUnder() === DROP.takeOut;
  const refused = props.model.refused ?? null;
  // One thing is taken up at a time: a ware for gold puts a card picked for a trade back, as a press on that does with the ware.
  const taken = useTaken(props.model.obs);
  const [asked, ask] = useState<string | null>(null);
  const pick = props.model.picked ?? null;
  const p = pickedOf(s, pick);
  const set = (next: TradePick | null): void => props.send({ kind: "local", msg: { t: "picked", pick: next } });
  usePressElsewhere((pick !== null || refused !== null) && p.key === null, () => set(null));
  useEffect(() => void (taken.up !== null && pick !== null && set(null)), [taken.up]);
  /** The card whose trades are lit: the one held, or the one pressed where it pays for any. */
  const lights = inHand ?? (p.mine !== null && pays(s, p.mine) ? p.mine : null);
  /** The one of hers whose payers are lit: under the mouse, or pressed. */
  const asking = lights === null ? (asked ?? p.hers?.slot.card.card ?? null) : null;
  return {
    taken,
    inHand,
    lights,
    ask,
    asked: asked !== null,
    line: inHand !== null && overOut && s.takeOut(inHand.uid) === null ? staysIn(s, inHand, o) : inHand === null && refused?.why != null ? refused.why : lineOf(s, inHand, p, o),
    open: p.key !== null,
    stays: (c: PackCard) => ({ line: packLine(s, c, o), fixed: fixed(s, c, o) }),
    hers: (card: string) => ({ picked: inHand === null && p.hers?.slot.card.card === card, press: () => set(pressed(s, pick, { hers: card })) }),
    mine: (uid: number) => ({ change: asking !== null && s.trade(uid, asking) !== null ? { adds: [asking], drops: [uid] } : undefined, picked: inHand === null && p.mine?.uid === uid, lit: asking !== null && s.trade(uid, asking) !== null, press: () => set(pressed(s, pick, { mine: uid })) }),
    pair:
      p.key === null || p.mine === null || p.hers === null ? null : (
        <OverPage>
          <TradePair give={p.mine} get={{ card: inMetal(p.hers.slot.card, p.mine.card.tier, o), uid: WARE_UID + p.hers.index }} gold={p.mine.worth?.gold ?? 0} actionKey={p.key} o={o} onBack={() => set(null)} />
        </OverPage>
      ),
  };
}

/** The uids her first shelf's cards are drawn under. */
const WARE_UID = 3000;
/** What her own two for gold are drawn by. */
export const OWN_UID = 3100;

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
  return text === null ? c : { ...c, tier, text, upgrade: null, tierMark: markAt(c, tier, o) };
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
function tradeLine(c: FenceView["cards"][number], starter: number): string {
  if (c.sold) return "You traded for it. It's in your deck now.";
  if (c.card.rarity === "common") return `A common card of yours pays for it. So does a starting card, and you add ${starter} gold.`;
  return `${c.card.rarity === "uncommon" ? "An uncommon" : "A rare"} card of yours pays for it.`;
}

/** What a card of the pack says it pays for. */
const worthLine = (w: TradeWorth | null): string =>
  w === null ? "It pays for nothing here." : `${w.gold > 0 ? "It's a starting card. " : ""}It pays for ${w.rarity === "uncommon" ? "an uncommon" : `a ${w.rarity}`} card here${w.gold > 0 ? `, and you add ${w.gold} gold` : ""}.`;

/** What of the pack pays for a card of hers: one of its own rarity, a starting card with gold on top (0, none does), or either. */
function waysToPay(s: Stall, rarity: string): { readonly card: boolean; readonly gold: number } {
  const of = s.pack.flatMap((c) => (c.worth?.rarity === rarity ? [c.worth.gold] : []));
  const gold = Math.max(0, ...of);
  return { card: gold === 0 || of.includes(0), gold };
}

/**
 * The gold she adds with a starting card, as a price is drawn (views.tsx `WarePrice`: its tag, the coin, then the number):
 * on the card's corner with the way it goes, from Wren's pack to the wares at its left, and on a ware's tag, so the one
 * says which cards the other means. Regression (a fresh player, 2026-12-23): "+75" and a coin on their own cards read as what
 * the trader pays for them.
 */
export function AddsGold(props: { readonly n: number; readonly goes?: boolean; readonly style?: CSSProperties }) {
  return (
    <span className="display" data-adds-gold={String(props.n)} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-sm)", lineHeight: 1.35, whiteSpace: "nowrap", ...PRICE_TAG, ...props.style }}>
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
function CardForCard(props: { readonly sold: boolean; readonly ways: ReturnType<typeof waysToPay>; readonly w: number; readonly tip?: ReturnType<typeof useTip> | undefined }) {
  const { card, gold } = props.ways, { tip } = props;
  const says = gold === 0 ? "A card for a card" : `${card ? "A common card, or a" : "A"} starting card and ${gold} gold`;
  return (
    <span {...tip} data-price-tag="" data-card-for-card={gold === 0 ? "card" : card ? "either" : "starter"} role="img" aria-label={says} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)", whiteSpace: "nowrap", ...PRICE_TAG, visibility: props.sold ? "hidden" : undefined }}>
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
          <AddsGold n={gold} style={{ padding: 0, background: "none", clipPath: "none", fontSize: "var(--fs-md)" }} />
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
  const { c, held, size, layout = laidAs(size, CARD) } = props;
  const lit = litFor(props.s, c.slot, held);
  const target = DROP.trade(c.slot.card.card);
  const over = useDropUnder() === target;
  const shown = lit.as === "lit" ? inMetal(c.slot.card, held!.card.tier, props.o) : c.slot.card;
  const uid = WARE_UID + c.index;
  const f = faceOf(shown, uid, props.o);
  const tip = useListed({ title: f.said.title, line: `${tradeLine(c.slot, props.s.starter)} ${f.said.line}` });
  const costs = lit.key === null || lit.gold === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: lit.gold, on: [lit.key] });
  // What pays for it, on a phone's tag. On a desk the card stands large with that under it as the pointer comes to the tag (views.tsx `WarePrice`).
  const price = useTip({ title: f.said.title, line: tradeLine(c.slot, props.s.starter) }, { focusable: false }), tag = useForm() === "phone" ? price : undefined;
  const style: CSSProperties = { position: "relative", display: "block", width: size.w, height: size.h };
  const light = lightOf(props.picked ? "lit" : lit.as, over || props.picked);
  const clear = props.clear === true ? { "data-tip-clear": "" } : {};
  return (
    <span className="col" style={{ alignItems: "center", gap: 4, width: size.w }} data-trade={c.slot.card.card} data-stock={c.slot.sold ? "sold" : undefined} data-lit={lit.as} onPointerEnter={() => props.ask(c.slot.sold ? null : c.slot.card.card)} onPointerLeave={() => props.ask(null)}>
      <Peekable change={c.slot.sold ? undefined : { adds: [shown.card], drops: held === null ? [] : [held.uid] }} card={shown} uid={uid} o={props.o} w={size.w} h={size.h} face={layout}>
        {c.slot.sold ? (
          <span {...tip} {...clear} role="img" aria-label={f.said.title} style={style}>
            <EmptyPlace {...size} />
          </span>
        ) : (
          <UiButton control={TRADE.hers(c.slot.card.card)} label={f.said.title} tip={tip} selected={props.picked} onClick={props.press} attrs={{ "data-drop": target, ...clear }} style={{ ...CARD_BUTTON, ...style }}>
            <span {...comesUp(over)} style={{ display: "block" }}>
              <span style={{ display: "block", ...light }}>
                <SmallCard layout={layout} size={size}>
                  <Card {...wareFace(f.face, layout)} zone="shop" />
                </SmallCard>
              </span>
            </span>
          </UiButton>
        )}
      </Peekable>
      {/* What pays for it stands where a ware for gold has its price, over the light; the gold a starting card takes, while one is held. */}
      <span style={{ position: "relative", zIndex: 1, flex: "none", margin: "0 -8px", transition: EASE, ...(lit.as === "dark" ? DARK : {}) }}>
        {lit.gold > 0 ? <PriceTag price={lit.gold} stock={lit.as === "lit" ? "open" : "short"} claims={costs} tip={tag} /> : <CardForCard sold={c.slot.sold} ways={waysToPay(props.s, c.slot.card.rarity)} w={size.w} tip={tag} />}
      </span>
    </span>
  );
}

/** The crusher's picture, `w` wide: a card going down between its stones, or none once it has had its card. Its price stands on its slab. */
const crusherSize = (w: number): Size => ({ w, h: Math.round((w * CRUSHER.h) / CRUSHER.w) });
/** Where the card it took shows: over the round tops of its stones as it comes to them, and down into the gap between them. */
const OVER = `polygon(-20% -80%, 120% -80%, ${[...OVER_STONES].reverse().map(([x, y]) => `${(100 * x) / CRUSHER.w}% ${100 - (100 * y) / CRUSHER.h}%`).join(", ")})`;

/** The light round the crusher while the card held can go in, on its own outline. */
const CRUSHER_LIT: CSSProperties = { filter: "drop-shadow(0 0 3px var(--game-lit)) drop-shadow(0 0 12px var(--game-lit))" };
const CRUSHER_OVER: CSSProperties = { filter: "drop-shadow(0 0 5px var(--game-lit)) drop-shadow(0 0 22px var(--game-lit))" };

/** The crusher past what the gold reaches: out of the light, as a ware is; its price reads as any other's. */
const CRUSHER_SHORT: CSSProperties = { filter: "brightness(0.6) saturate(0.7)" };

/**
 * The stone crusher beside the cart, on the desk and on a phone: a card of the pack is dragged onto it to leave the deck,
 * and a press opens the deck to pick one. Used, it stands empty over its heap, the card it took on this page going down in it.
 */
export function Crusher(props: { readonly s: Stall; readonly held: PackCard | null; readonly gone: CardView | null; readonly o: Observation; readonly r: Rect; readonly open: () => void }) {
  const { s, held, r } = props;
  const { removalPrice: price } = s.fence;
  const over = useDropUnder() === DROP.takeOut;
  const line = removalLine(s.removal, price, s.gold);
  // Used on this page, all of it says which card went: the card's own picture in it is narrower than a finger on a phone.
  const gone = s.removal === "used" ? props.gone : null;
  const says = gone === null ? { title: "Take a card out", line } : { title: goneWords(cardLabel(gone)).title, line: `${goneWords(cardLabel(gone)).line} ${line}` };
  const tip = useTip({ ...says, ...whyMore(s.removal === "short", line, says.title) }, { focusable: false });
  const as: Lit["as"] = held === null ? "rest" : s.takeOut(held.uid) !== null ? "lit" : "dark";
  const stock: Stock = s.removal === "used" ? "sold" : s.removal === "short" ? "short" : "open";
  const size = crusherSize(r.w);
  return (
    <span data-removal={s.removal} data-lit={as} {...saysWhy(s.removal === "short" ? shortOf(price, s.gold) : null)} style={{ position: "absolute", left: r.x, top: r.y + r.h - size.h, width: size.w, height: size.h }}>
      <TakeOutPress s={s} tip={tip} label={gone === null ? says.title : `${gone.name} is out of your deck`} open={props.open} style={{ position: "relative", display: "block", width: size.w, height: size.h }}>
        <span style={{ display: "block", transition: EASE, ...(as === "lit" ? (over ? CRUSHER_OVER : CRUSHER_LIT) : as === "dark" ? DARK : s.removal === "short" ? CRUSHER_SHORT : {}) }}>
          <span data-crusher="" style={{ display: "block" }}>
            <Art artKey={s.removal === "used" ? CRUSHER_SPENT_ART : CRUSHER_ART} w={size.w} h={size.h} fit="contain" />
          </span>
          <Crushing gone={gone} size={size} />
          {gone !== null && <Crushed card={gone} o={props.o} in={size} />}
        </span>
        {/* A part of what is pressed, so it says and does what the crusher does. */}
        <span style={{ position: "absolute", left: 0, right: (size.w * 6) / CRUSHER.w, top: size.h - 14, display: "grid", justifyItems: "center" }}>
          <PriceTag price={price} stock={stock} claims={takeOutCosts(s)} />
        </span>
      </TakeOutPress>
    </span>
  );
}

/**
 * The card the crusher just took: it goes in leaning, as the picture's own does (stall-moves.tsx `Crushing`), and rests under
 * its stones, unseen. Regression (a run filmed, 2026-12-23): it stood whole between the turned stones over its own scraps
 * until she left.
 */
function Crushed(props: { readonly card: CardView; readonly o: Observation; readonly in: Size }) {
  const c = props.card;
  const f = faceOf(c, c.uid, props.o);
  const w = Math.round((props.in.w * IN_MOUTH.w) / CRUSHER.w);
  const size = { w, h: Math.round((w * SMALL_LAYOUT.h) / SMALL_LAYOUT.w) };
  const at = { x: (props.in.w * IN_MOUTH.x) / CRUSHER.w, y: props.in.h * (1 - IN_MOUTH.y / CRUSHER.h) };
  return (
    <span aria-hidden="true" style={{ position: "absolute", inset: 0, clipPath: OVER }}>
      <span data-removed={String(c.uid)} style={{ position: "absolute", left: at.x - size.w / 2, top: at.y - size.h / 2, width: size.w, height: size.h, translate: `0 ${100 * UNDER_STONES}%`, transform: `rotate(${IN_MOUTH.leans}deg)` }}>
        <SmallCard layout={SMALL_LAYOUT} size={size}>
          <Card face={f.face} w={SMALL_LAYOUT.w} h={SMALL_LAYOUT.h} zone="removed" kindWord={false} short="sentences" />
        </SmallCard>
      </span>
    </span>
  );
}

/** The crusher's box: a button that opens the deck while a card may go, else a picture that says why none may. */
export function TakeOutPress(props: { readonly s: Stall; readonly tip: ReturnType<typeof useTip>; readonly label: string; readonly open: () => void; readonly style: CSSProperties; readonly children: ReactNode }) {
  const { removal } = props.s;
  if (removal === "open")
    return (
      <UiButton control={TAKE_OUT.open} label={props.label} tip={props.tip} onClick={props.open} attrs={{ "data-drop": DROP.takeOut }} style={{ ...CARD_BUTTON, ...props.style }}>
        {props.children}
      </UiButton>
    );
  return (
    <span {...props.tip} {...(removal === "used" ? {} : { "data-drop": DROP.takeOut })} role="img" aria-label={props.label} style={props.style}>
      {props.children}
    </span>
  );
}

export const OPEN_REMOVAL: Msg = { t: "removing", open: true };
const SHUT_REMOVAL: Msg = { t: "removing", open: false };

/** What the price on the tile claims: each card that may leave costs that much gold. */
export const takeOutCosts = (s: Stall): Readonly<Record<string, string>> => removalCosts(s.pack.flatMap((c) => s.takeOut(c.uid) ?? []), s.fence.removalPrice);

/** The deck opened over her stall, on the desk and on a phone (LN539; takeout.tsx), its kinds of card in the order the pack stands in beside her wares. */
export function StallTakeOut(props: { readonly s: Stall; readonly o: DelveObs; readonly first: number | null; readonly send: Props["send"] }) {
  const { s } = props, kinds = packKinds(s, props.o.inner), first = kinds.find(({ uids }) => uids.includes(props.first ?? -1));
  return <DeckOut o={props.o} cards={kinds.map(({ c: { card, uid }, uids }) => ({ card, key: s.takeOut(uid), alike: uids.length }))} by="trader" price={<GoldPrice n={s.fence.removalPrice} />} zone="remove" first={first?.c.uid ?? null} onBack={() => props.send({ kind: "local", msg: SHUT_REMOVAL })} />;
}

/** The cards of the pack that are just alike, as one of its list: the first of them is the one a drag or a press gives. */
export type PackKind = { readonly c: PackCard; readonly uids: readonly number[] };
export const packKinds = (s: Stall, o: Observation): readonly PackKind[] =>
  eachOnce(s.pack.map((c) => c.card), o).map(({ card, uids }) => ({ c: s.pack.find((x) => x.card === card)!, uids }));

/**
 * A kind of card of the pack, with all it says: dragged onto one of hers or onto the crusher, or pressed to trade it.
 * `narrow`: in a phone's column. `line`: what the stall says of it; `fixed`: it goes nowhere, so it is pale and is not lifted.
 */
export function PackStrip(props: { readonly line: string; readonly fixed: boolean; readonly change?: Change | undefined; readonly of: PackKind; readonly o: Observation; readonly narrow?: boolean; readonly lit: boolean; readonly picked: boolean; readonly came: boolean; readonly held: boolean; readonly press: () => void; readonly lift: (e: PointerEvent<HTMLElement>) => void }) {
  const { uids, c } = props.of, { card, uid, worth } = c, narrow = props.narrow === true;
  const f = faceOf(card, uid, props.o), gold = worth?.gold ?? 0;
  const tip = useListed({ title: f.said.title, line: `${props.line} ${f.said.line}` }, cardPage(f.face));
  const ring = props.picked ? 5 : props.lit || props.came ? 3 : 0;
  return (
    <Peekable change={props.change} card={card} uid={uid} o={props.o} w={narrow ? 0 : STRIP.wide} h={STRIP.least} grows face={CARD}>
      <UiButton
        control={TRADE.mine(uid)}
        label={f.said.title}
        selected={props.picked}
        onClick={props.press}
        tip={{
          ...tip,
          onPointerDown: (e) => {
            tip.onPointerDown(e);
            if (!props.fixed) props.lift(e);
          },
        }}
        attrs={{ "data-tip-through": "", "data-pack-card": uids.join(" "), ...(props.lit ? { "data-lit": "lit" } : {}), ...(props.came ? { "data-came": "" } : {}), "data-card-uid": String(uid), "data-card-zone": ZONE.hand }}
        style={{ ...CARD_BUTTON, display: "block", width: "100%", height: "100%", touchAction: PAN_Y, opacity: props.held ? 0.3 : 1, ...lightOf(props.lit || props.picked ? "lit" : "rest", props.picked), borderRadius: 8, ...(ring > 0 ? { outline: `${ring}px solid var(--game-lit)`, outlineOffset: -ring } : {}) }}
      >
        <Strip card={card} o={props.o} rarity dim={props.fixed} narrow={narrow} alike={uids.length} aside={gold > 0 ? <AddsGold n={gold} goes style={{ padding: 0, background: "none", clipPath: "none", gap: 2 }} /> : null} />
      </UiButton>
    </Peekable>
  );
}

/** The least gap between two wares, and between the cards for gold and the keepsakes. */
const WARE_GAP = 12;
const GROUP_GAP = 24;
/** The cart's posts on either side of its wares, and the gap to the crusher. */
const POST = 16;
const BESIDE = 12;
/** How much wider than a ware the crusher is: it is one of the page's two uses. Beside a ware of two or three blocks it gives some of that up. */
const WIDER = 1.5, WIDER_BY_WIDE = 1.2;
/** How much of its width a ware of one block keeps beside a wide one. */
const KEEPS = 0.86;
/** The cloth over the first shelf, a shelf's board, which a price tag stands on, and a caption's height over a group. */
const CLOTH = 80;
const BOARD = 32;
const CAPTION = 24;
/** The least room between the last shelf and the ground, for its wheels and the honesty box. */
const UNDER = 84;
/** The gap between the stall and the pack, and in a window too narrow for that; and the gap between the cards of the pack and round them. */
const ASIDE = 40, CLOSE = 16;
const PACK_GAP = 8;
const LEAVE = 44, LEAVE_W = 100;
/** The least the cart and the crusher take of a page across. */
const LEAST = 592;
/** How far the rock at the right edge stands into the page's own edge. */
const EDGE_W = WALL.desk - 8;

export type StallLayout = {
  readonly ware: Size;
  /** A keepsake's place on the lower shelf, as tall as a ware. */
  readonly keepsake: Size;
  /** Where the wares stand, on the page, a card of two or three blocks as wide as they are: the cards that are traded for, the two for gold, and the keepsakes. */
  readonly first: readonly Rect[];
  readonly own: readonly Rect[];
  readonly keepsakes: readonly Rect[];
  readonly crusher: Rect;
  readonly leave: { readonly x: number; readonly y: number };
  /** Her place: the cart has hers, so she stands on the ground before it, at the page's left as ever, her plate in Leave's row. */
  readonly her: Hers;
  /** How wide the cart and the crusher are, and the room the pack has beside them. */
  readonly stall: number;
  readonly pack: Size;
  /** The cart as skin/stall.ts paints it. */
  readonly cart: CartAt;
};

/**
 * The page in `box`: the cart at the left, the cards that are traded for on its first shelf and what gold buys on its
 * second, each as wide as the first shelf lets it be; the crusher on the ground beside it; she and Leave under both; and the
 * room the pack has at the right.
 */
export function stallLayout(box: Size, n: Shelves): StallLayout {
  const takes = n.takes ?? { first: Array.from({ length: n.first }, () => 1), own: Array.from({ length: n.own }, () => 1) }, wide = [...takes.first, ...takes.own].some((x) => x > 1);
  const k = CARD.h / CARD.w;
  const w = box.w - 2 * PAD - EDGE_W;
  const { h } = overBelt(box, "desk");
  // In the narrowest window a keepsake on its second shelf is still wide enough to be known.
  const stall = Math.floor(Math.max(0.594 * w, Math.min(LEAST, 0.64 * w)));
  const across = Math.max(n.first, 4);
  const byWidth = (stall - 2 * POST - BESIDE - (across - 1) * WARE_GAP) / (across + WIDER);
  const fixed = PAD / 2 + CLOTH + 2 * BOARD + CAPTION + 4 + UNDER + 10 + LEAVE + PAD;
  const cw = Math.floor(Math.min(CARD.w, byWidth, (h - fixed) / (2 * k)));
  const ware = { w: cw, h: Math.round(cw * k) };
  const crusherW = Math.round(Math.min(cw * (wide ? WIDER_BY_WIDE : WIDER), (CRUSHER.w * h) / ROWS));
  const inner = stall - 2 * POST - BESIDE - crusherW;
  // What the window has over goes to the ground under the cart first, then to the cloth and the sky over it.
  const over = Math.max(0, h - fixed - 2 * ware.h);
  const cloth = CLOTH + Math.min(28, Math.round(over * 0.2));
  const top = Math.round(PAD / 2 + Math.min(32, over * 0.2));
  const under = UNDER + Math.min(84, Math.round(over * 0.5));
  const x = PAD + POST;
  const y1 = top + cloth + 2;
  const y2 = y1 + ware.h + BOARD + CAPTION + 2;
  const ground = y2 + ware.h + BOARD + under;
  const row = { one: cw, least: Math.round(cw * KEEPS), gap: WARE_GAP };
  const firstW = widths(takes.first, inner, row), gap = n.first > 1 ? (inner - firstW.reduce((a, b) => a + b, 0)) / (n.first - 1) : 0;
  const first = placesOf(firstW, gap).map((by, i): Rect => ({ x: Math.round(x + by), y: y1, w: firstW[i]!, h: ware.h }));
  // What gold buys leaves the keepsakes two thirds of a ware each.
  const ownW = widths(takes.own, inner - (n.keepsakes === 0 ? 0 : GROUP_GAP + n.keepsakes * (Math.round((cw * 2) / 3) + WARE_GAP) - WARE_GAP), row);
  const own = placesOf(ownW, WARE_GAP).map((by, i): Rect => ({ x: x + by, y: y2, w: ownW[i]!, h: ware.h }));
  const from = own.length === 0 ? 0 : own.at(-1)!.x + own.at(-1)!.w - x + GROUP_GAP;
  const kw = Math.floor(Math.min(cw, (inner - from - (n.keepsakes - 1) * WARE_GAP) / Math.max(1, n.keepsakes)));
  const keepsake = { w: kw, h: ware.h };
  const keepsakes = Array.from({ length: n.keepsakes }, (_, i): Rect => ({ x: x + inner - (n.keepsakes - i) * (kw + WARE_GAP) + WARE_GAP, y: y2, ...keepsake }));
  const foot = Math.min(ground + 14, h - PAD - LEAVE), hers = hersIn({ size: box, form: "desk" }).plate, plate = { ...hers, y: foot + Math.round((LEAVE - hers.h) / 2) };
  const cell = h / ROWS, leave = plate.x + plate.w + 32;
  const up = (y: number): number => Math.round((h - y) / cell);
  return {
    ware,
    keepsake,
    first,
    own,
    keepsakes,
    crusher: { x: x + inner + POST + BESIDE, y: ground - crusherSize(crusherW).h, ...crusherSize(crusherW) },
    leave: { x: leave, y: foot },
    her: { feet: { x: plate.x + plate.w * 0.55, y: foot - 4 }, height: Math.min(150, foot - 4 - (y2 + ware.h + BOARD)), plate },
    stall,
    pack: { w: w - stall - (0.594 * w < LEAST ? CLOSE : ASIDE), h: h - 2 * PAD - CAPTION - PACK_GAP },
    cart: { from: Math.round((x - POST + 4) / cell), to: Math.round((x + inner + POST - 4) / cell), shelves: [up(y1 + ware.h), up(y2 + ware.h)], board: Math.round(BOARD / cell), roof: up(top), hem: up(y1 - 2), ground: up(ground), free: [Math.ceil((leave + LEAVE_W + 2) / cell), Math.floor((x + inner + POST + BESIDE) / cell)] },
  };
}

/** How many of each kind the cart's shelves hold, and how many blocks each card there takes; a card of one block each where that is not said. */
export type Shelves = { readonly first: number; readonly own: number; readonly keepsakes: number; readonly takes?: { readonly first: readonly number[]; readonly own: readonly number[] } };
export const shelvesOf = (s: Stall): Shelves => {
  const takes = (all: Stall["first"] | Stall["own"]): readonly number[] => all.map((c) => widthOf(c.slot.card.card));
  return { first: s.first.length, own: s.own.length, keepsakes: s.fence.relics.length, takes: { first: takes(s.first), own: takes(s.own) } };
};

/** The faces of a stall's cards, at the `sizes` they are laid out at there: those traded for, then those sold for gold. */
export const waresOn = (s: Stall, o: Observation, sizes: readonly Size[]): readonly FaceAhead[] =>
  [...s.first.map((c) => [c.slot.card, WARE_UID + c.index] as const), ...s.own.map((c) => [c.slot.card, OWN_UID + c.index] as const)].map(([card, uid], i) => wareFace(faceOf(card, uid, o).face, sizes[i]!));

/** What stands over a group of the stall, as a sign on its tag: the two sold for gold, and the pack, whose cards trade. */
export const CAPTIONS = {
  own: { glyph: "stall", title: "Only at a stall", line: "No fight gives you these cards. Any deck can use them." },
  pack: { glyph: "trade", title: "Your pack", line: "Leave a card on the cart and take one of the same rarity. It comes at your card's level." },
} as const;

/** That sign, `high` px high; its words are under the pointer (as asked, 2026-12-24: no sentence on the page). */
export function Caption(props: { readonly of: keyof typeof CAPTIONS; readonly high: number; readonly style?: CSSProperties }) {
  const says = CAPTIONS[props.of], tip = useTip({ title: says.title, line: says.line }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${says.title}. ${says.line}`} data-caption={props.of} style={{ display: "inline-grid", placeItems: "center", height: props.high, ...ON_TAG, paddingTop: 0, paddingBottom: 0, ...props.style }}>
      <Glyph name={says.glyph} size={props.high - 6} />
    </span>
  );
}

/** A keepsake taken up, as large as a card is there: its name, the thing itself and what it does. */
function KeepsakePane(props: { readonly of: FenceView["relics"][number]; readonly style: CSSProperties }) {
  const { of } = props, box = useDesignBox(), { w } = paneFace(overBelt(box?.size ?? { w: 1024, h: 768 }, "desk"));
  return (
    <div data-keepsake-pane={of.relic} aria-hidden="true" className="col" style={{ ...PANE, width: w + 2 * PANE_PAD, boxSizing: "border-box", ...props.style }}>
      <span className="display" style={{ maxWidth: w, fontSize: "var(--fs-lg)", lineHeight: 1.15, textAlign: "center" }}>{of.name}</span>
      <Art artKey={keepsakeArt(of.relic)} w={w} h={w} fit="contain" />
      <span data-words="rules" style={{ maxWidth: w, fontSize: "var(--fs-md)", lineHeight: 1.3, textAlign: "center", textWrap: "balance" }}><Named text={of.text} /></span>
    </div>
  );
}

/** Why nothing trades for the card just tried: no explanation stands on it (`data-tip-clear`). */
function Why(props: { readonly text: string }) {
  return (
    <span className="display" role="status" data-trade-why="" data-tip-clear="" style={{ fontSize: "var(--fs-md)", lineHeight: `${CAPTION - 4}px`, height: CAPTION - 4, whiteSpace: "nowrap", ...ON_TAG, paddingTop: 0, paddingBottom: 0 }}>
      {props.text}
    </span>
  );
}

export function Trader(props: Props) {
  const o = pageObs(props.model);
  const s = o === null ? null : stallOf(o, o.legal);
  if (o === null || s === null) return <Page {...props} region="fence">{null}</Page>;
  return <DeskStall {...props} o={o} s={s} />;
}

const placed = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y });
/**
 * Where what is pointed at or taken up stands large: between the cart and the pack. Regression (2026-12-24): as a constant it
 * read `PAD` while views.tsx, which has it, was still to run, and the page did not start from the files as they stand
 * (`yard play --live`); a built one has the number in its place, and played.
 */
const largeAt = (): CSSProperties => ({ right: "calc(100% + 16px)", top: PAD });

function DeskStall(props: Props & { readonly o: DelveObs; readonly s: Stall }) {
  const { s } = props;
  const o = props.o.inner;
  const t = useTrading(props, s, o);
  const held = t.inHand;
  const came = useCame(s);
  // The card lifted is as large as one of a hand, under the pointer.
  const lift = useLift(props, s, o, (at) => ({ x: at.x - SMALL_LAYOUT.w / 2, y: at.y - SMALL_LAYOUT.h / 2, ...SMALL_LAYOUT }));
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  const l = stallLayout(props.box.size, shelvesOf(s));
  const page = overBelt(props.box.size, "desk");
  const list = useRef<HTMLDivElement>(null);
  // The card pointed at, of the pack's or of hers: it stands large between the two while it is there.
  const [over, setOver] = useState<number | null>(null);
  const point = (uid: number) => ({ onPointerEnter: () => setOver(uid), onFocus: () => setOver(uid) }), leave = { onPointerLeave: () => setOver(null), onBlur: () => setOver(null) };
  const pack = packKinds(s, o);
  const own = s.own.map((c) => {
    const k = c.slot.sold ? null : s.buy(c.slot.card.card), stock: Stock = c.slot.sold ? "sold" : k === null ? "short" : "open";
    return { ...c, uid: OWN_UID + c.index, k, stock, line: stockLine(stock, c.slot.price, s.gold) };
  });
  const { taken } = t, up = own.find((c) => c.k !== null && c.k === taken.up), keepsake = s.fence.relics.find((r) => !r.sold && taken.up !== null && s.keep(r.relic) === taken.up);
  // The one taken up stays large while the pointer crosses others on its way to the button.
  const shows = up?.uid ?? over, large = shows === null || keepsake !== undefined ? undefined : [
    ...pack.map(({ c }) => ({ card: c.card, uid: c.uid, line: packLine(s, c, o) })),
    ...s.first.flatMap((c) => (c.slot.sold ? [] : [{ card: c.slot.card, uid: WARE_UID + c.index, line: tradeLine(c.slot, s.starter) }])),
    ...own.flatMap((c) => (c.slot.sold ? [] : [{ card: c.slot.card, uid: c.uid, line: c.line }])),
  ].find(({ uid }) => uid === shows);
  // A wide one of hers stands from over the crusher to the right, over the pack: to the left it would hide the wares it is one of.
  const hers = shows !== null && pack.every(({ c }) => c.uid !== shows), stands: CSSProperties = hers && large !== undefined && widthOf(large.card.card) > 1 ? { left: l.crusher.x - (props.box.size.w - PAD - EDGE_W - l.pack.w), top: PAD } : largeAt();
  const opened = props.model.removing === true && s.removal === "open";
  const under = opened || t.open;
  const shut = { inert: under, "aria-hidden": under ? true : undefined } as const;
  // No card of the pack pays for what is for gold: out of the light while one is held.
  const unlit: CSSProperties = { transition: EASE, ...(held === null ? {} : DARK) };
  // A drag begun beside a card picks out no words of the page (seen 2026-12-22).
  return (
    <Page {...props} region="fence" body={{ flexDirection: "row", alignItems: "stretch", justifyContent: "flex-end", isolation: "isolate", userSelect: "none", paddingRight: PAD + EDGE_W }} her={null}>
      <WaresComeUp />
      <RoadsideStall place={placeOfAct(o.run.act)} cart={l.cart} />
      <Slot cart={l.cart} h={page.h} />
      <HandedOver paid={props.model.paid ?? null} o={props.o} />
      <div {...shut} style={{ position: "absolute", inset: 0 }}>
        <UnderCart cart={l.cart} h={page.h} />
        <Together faces={waresOn(s, o, [...l.first, ...l.own].map((r) => laidAs(r, CARD)))}>
        <div data-zone="shop" {...OFFERS}>
          {s.first.map((c, i) => (
            <div key={c.slot.card.card} {...point(WARE_UID + c.index)} {...leave} style={placed(l.first[i]!)}>
              <TradeWare c={c} s={s} o={o} held={t.lights} size={l.first[i]!} clear={t.asked} ask={t.ask} {...t.hers(c.slot.card.card)} />
            </div>
          ))}
        </div>
        {s.own.length > 0 && (
          <div data-zone="own" {...OFFERS} style={unlit}>
            <span style={{ position: "absolute", left: l.own[0]!.x, top: l.own[0]!.y - CAPTION, width: l.own.at(-1)!.x + l.own.at(-1)!.w - l.own[0]!.x, display: "grid", justifyItems: "center" }}>
              <Caption of="own" high={CAPTION - 4} />
            </span>
            {own.map(({ slot, uid, k, stock, line }, i) => (
              <div key={slot.card.card} {...point(uid)} {...leave} {...(k === null ? {} : taken.on(k))} style={placed(l.own[i]!)}>
                <CardForGold up={k !== null && taken.up === k} face={slot.card} uid={uid} k={k} o={o} price={slot.price} zone="shop" line={line} stock={stock} size={l.own[i]!} />
              </div>
            ))}
          </div>
        )}
        </Together>
        {s.fence.relics.length > 0 && (
          <div data-zone="keepsakes" style={unlit}>
            {s.fence.relics.map((r, i) => {
              const k = r.sold ? null : s.keep(r.relic);
              return (
                <div key={r.relic} {...(k === null ? {} : taken.on(k))} style={placed(l.keepsakes[i]!)}>
                  <KeepsakeWare relic={r} k={k} gold={s.gold} size={l.keepsake} up={r === keepsake} />
                </div>
              );
            })}
          </div>
        )}
        <Crusher s={s} held={held} gone={props.model.removed ?? null} o={o} r={l.crusher} open={() => props.send({ kind: "local", msg: OPEN_REMOVAL })} />
        <Herself model={props.model} hers={l.her} plateOnly={l.her.height < 90} phone={false} />
        <div className="row" style={{ position: "absolute", left: l.leave.x, top: l.leave.y, gap: 16 }}>
          {s.leave !== null && (
            <ActionButton actionKey={s.leave} moveOn="leave" tip={leaveTip}>
              Leave
            </ActionButton>
          )}
          <Leftover legal={s.rest} />
        </div>
      </div>
      <div className="col" {...shut} style={{ flex: "none", width: l.pack.w, alignItems: "center", justifyContent: "center", gap: 0, position: "relative" }}>
        {/* Why a card of the pack trades for nothing stands in the caption's room, by the card. */}
        {t.line === null ? <Caption of="pack" high={CAPTION - 4} /> : <Why text={t.line} />}
        <div className="col" style={{ gap: 0, width: "100%", maxHeight: l.pack.h }}>
          <div ref={list} data-zone={ZONE.hand} onKeyDown={listArrows} {...leave} style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${STRIP.wide}px, 1fr))`, gridAutoRows: "max-content", gap: PACK_GAP, padding: PACK_GAP, flex: "0 1 auto", minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
            {pack.map((k) => (
              <div key={k.c.uid} data-list-card="" {...point(k.c.uid)} style={{ minWidth: 0 }}>
                <PackStrip of={k} {...t.stays(k.c)} o={o} came={k.uids.some((uid) => came.has(uid))} held={held?.uid === k.c.uid} lift={lift(k.c.uid)} {...t.mine(k.c.uid)} />
              </div>
            ))}
          </div>
          <ScrollMore list={list} name="pack" bare />
        </div>
        {large !== undefined && held === null && !under && <CardPane {...large} o={o} style={stands} />}
        {keepsake !== undefined && held === null && !under && <KeepsakePane of={keepsake} style={largeAt()} />}
      </div>
      {opened && <StallTakeOut s={s} o={props.o} first={props.model.removes ?? null} send={props.send} />}
      {t.pair}
      <LiftedFromHand />
      <DragLayer faceOf={(uid) => ((c) => (c === undefined ? null : faceOf(c.card, uid, o).face))(s.pack.find((x) => x.uid === uid))} />
    </Page>
  );
}
