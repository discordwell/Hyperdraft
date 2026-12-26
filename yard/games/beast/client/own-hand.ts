// The hand as the player lays it (BRIEF 5.182, 2026-12-25: "It would be good if you could reorder the cards in your hand /
// there were a place to the side of your hand you could drag the fable card to."), for the desk's row, the phone's tabs and
// the keys. The order is the page's own (the shell's ui/hand/order.ts), and no step of the run.
//
// One rule goes along it: Butler's Hand Bell keeps the first card of the hand as the turn ends. Mr. Deeds holds that one on his
// tray at the row's left end (deeds.tsx). So the turn's end says which card lies there (`EndOffer.sends`), and whatever the page
// tells of the turn's end is worked out on the fight with that card first (engine.tsx `laidWith`).
//
// SCP-106 goes along the hand as well, all through the turn: where he is, it lies as the rules have it.

import type { ActionKey, Point, Rect } from "../../../packages/shell/src/game.ts";
import type { DragState } from "../../../packages/shell/src/ui/drag.ts";
import type { OwnOrder } from "../../../packages/shell/src/ui/hand/order.ts";
import { movedTo, useOwnOrder } from "../../../packages/shell/src/ui/hand/order.ts";
import { roomOf } from "../mechanics/cage/data.ts";
import { holdsOne, holdsWholeDeck } from "../mechanics/cage/deals.ts";
import { keyOf } from "../mechanics/cage/foes/index.ts";
import { gameAt } from "./acts.ts";
import { laidWith } from "./engine.tsx";
import type { BeastObs, Model } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { cageOf, encounterOf, faceDef, keeperOf, pageObs, presentedHand } from "./table.tsx";

const OLD_MAN = "scp_106";

/** Whether the player lays this fight's hand himself: everywhere but where SCP-106 is, who goes along it from card to card. */
export function ordersHand(o: BeastObs): boolean {
  const enc = encounterOf(o), game = gameAt(o), room = enc === null ? undefined : game.content.cases[enc.case.id];
  return enc === null || ![...enc.enemies.map((e) => e.enemy as string), ...(room === undefined ? [] : roomOf(game, room))].some((enemy) => keyOf(enemy) === OLD_MAN);
}

/** Whether Mr. Deeds stands by the hand: the bell is held, not all of the hand stays as it is, and there is a turn after this one. */
export const deedsHolds = (o: BeastObs): boolean => keeperOf(o) !== null && !holdsWholeDeck(gameAt(o)) && !holdsOne(gameAt(o)) && cageOf(o)?.oneHand === undefined;

/** Whether the bell can keep this card (core `handAtEndOfTurn`): Buffering it passes over, and one that stays by itself needs no bell. */
const canHold = (o: BeastObs, h: Pick<HandCard, "type" | "card" | "tier" | "uid">): boolean => h.type !== "junk" && faceDef(o, h)?.keywords.includes("pocket") !== true;

/** The hand as the page shows it. `on`: Mr. Deeds stands by it, and `tray` is the card he holds, null for none. */
export type OwnHand = {
  readonly on: boolean;
  readonly tray: number | null;
  /** Every card from the left, the one on the tray first, as they lie; and as they would with the card in the air let go where it is. */
  readonly laid: readonly number[];
  readonly seen: readonly number[];
  /** Whether the card in the air is over a place of the hand. */
  readonly opens: boolean;
  readonly ordered: boolean;
  readonly lay: OwnOrder["lay"];
};

/** How many of these cards the row has while he holds one of them on his tray, or is about to. */
export const besideHis = (o: BeastObs, hand: readonly HandCard[]): number => hand.length - (hand.some((h) => canHold(o, h)) ? 1 : 0);

/** How much nearer another place has to be than the one it is at for a card held over the row to go there, and the row a card that is aimed goes along with the pointer, as in the shell's own hand (ui/hand/Hand.tsx). */
const STEADY = 5, ALONG = { from: 30, flat: 2.5, till: 16 } as const;
/** The place of these, each with the middle of what is seen there, that a card held with its middle at `x` is over; `own`: the one it has now. */
export function placeNear(middles: readonly number[], own: number, x: number): number {
  const off = (i: number): number => Math.abs(middles[i]! - x), near = middles.reduce((a, _, i) => (off(i) < off(a) ? i : a), own);
  return off(own) - off(near) <= 2 * STEADY ? own : near;
}
/** Whether a card that is aimed goes with the pointer: along the row (its top at `top`), from where it was pressed. */
export const goesAlong = (top: number) => (at: Point, start: Point, was: boolean): boolean => at.y >= top && Math.abs(at.x - start.x) > (was ? ALONG.till : Math.max(ALONG.from, ALONG.flat * Math.abs(at.y - start.y)));

/** Over which place of the hand a card in the air is, by its number from the left, the tray's first; null out of the row. */
export type OverPlace = (held: DragState) => number | null;

/**
 * Which place of this hand a card held is over: the one whose middle, `middles` across the row, is nearest the card's own, with
 * that or the pointer no higher than the row's top. `clear`: it hangs clear of the finger that has it, so the finger alone says how high.
 * `slid`: how far a row too long for the page is slid.
 */
export const placesOver = (own: OwnHand, row: Rect, middles: readonly number[], clear = false, slid: () => number = () => 0): OverPlace => (c) => {
  const i = own.seen.indexOf(c.uid), at = c.at ?? c, x = c.x - row.x;
  if (!own.ordered || i < 0 || middles.length !== own.seen.length || c.over !== null || c.aims === true || x < -c.w / 2 || x > row.w + c.w / 2) return null;
  return at.y >= row.y || (!clear && c.y >= row.y) ? placeNear(middles, i, x + slid()) : null;
};

/** The pages whose hand he has laid, by the page the store holds: for the keys, which know only that one. */
const lies = new WeakMap<BeastObs, BeastObs>();
/** The key an end of the turn goes by, with the card on the tray named where the rules have another one first. */
export const endSends = (o: BeastObs | null, key: ActionKey): ActionKey => ((o === null ? undefined : lies.get(o))?.turn?.ends.find((e) => e.key === key)?.sends ?? key);

/**
 * The hand of the fight's page, and the page itself with it laid so. `held`: the card in the air and the place it is over: the
 * others make room for it there, and every number that hangs on the order is what it would be with it let go.
 */
export function useOwnHand(given: Model, held: { readonly uid: number; readonly to: number } | null): { readonly m: Model; readonly hand: OwnHand } {
  const o = pageObs(given), cards = presentedHand(given)?.hand ?? [], uids = cards.map((h) => h.uid);
  const ordered = o !== null && ordersHand(o), on = o !== null && deedsHolds(o);
  const own = useOwnOrder(uids, ordered);
  /** The card on the tray of a hand that lies so. */
  const first = (page: BeastObs, hand: readonly Pick<HandCard, "type" | "card" | "tier" | "uid">[], order: readonly number[]): number | null => order.find((uid) => ((h) => h !== undefined && canHold(page, h))(hand.find((h) => h.uid === uid))) ?? null;
  const withTray = (order: readonly number[]): readonly number[] => {
    const tray = on ? first(o, cards, order) : null;
    return tray === null ? order : movedTo(order, tray, 0);
  };
  const laid = withTray(own.seen), opens = held !== null && ordered && laid.includes(held.uid);
  const seen = opens ? withTray(movedTo(laid, held.uid, held.to)) : laid;
  /** A page with its hand laid in this order: the cards not dealt on the page yet come after those that are. */
  const page = (x: BeastObs | null, order: readonly number[]): BeastObs | null => {
    const hand = x === null ? undefined : encounterOf(x)?.hand;
    if (x === null || hand === undefined || !on || !ordered) return x;
    const all = hand.map((h) => h.uid as unknown as number), then = first(x, hand, [...order.filter((uid) => all.includes(uid)), ...all.filter((uid) => !order.includes(uid))]);
    return then === first(x, hand, all) ? x : laidWith(x, then);
  };
  if (given.obs !== null) lies.set(given.obs, page(given.obs, laid)!);
  const obs = page(given.obs, seen), shown = page(given.shown, seen);
  return {
    m: obs === given.obs && shown === given.shown ? given : { ...given, obs, shown },
    hand: { on, tray: on ? first(o!, cards, seen) : null, laid, seen, opens, ordered, lay: own.lay },
  };
}
