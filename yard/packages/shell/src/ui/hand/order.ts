// The hand in the player's own order (asked for by the owner, 2026-12-25: "It would be good if you could reorder the cards in
// your hand"). It is the page's order and no rule knows of it: a card moved along the row changes nothing but where it is
// seen, and which number key it has. A game whose rules read the order of the hand (the leftmost stays) keeps the rules'
// (Hand.tsx `ordered`).
//
// Until the player moves a card the hand stands as the rules have it. From then on it stands as he laid it: whoever stays
// stays, a card that is drawn comes in where it comes in anyway, at the end as a rule, and one that UNDO gives back stands
// where it stood. It is kept for the fight, on this device, so a page loaded anew in the middle of one finds it.

import { useReducer, useRef } from "react";
import { flushSync } from "react-dom";
import { useSnap, useStore } from "../../app/context.tsx";
import type { Store } from "../../app/store.ts";
import type { GameShape } from "../../game.ts";

/** A hand the player has laid: the cards in it by the rules, and all it has held since he first moved one as they lie from left to right; one that has left it keeps its place there, for UNDO. */
export type Laid = { readonly hand: readonly number[]; readonly lie: readonly number[] };

const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((x, i) => x === b[i]);

/** The cards of `hand`, the rules' order, as they are seen. */
export const seenAs = (laid: Laid | null, hand: readonly number[]): readonly number[] => (laid === null ? hand : laid.lie.filter((x) => hand.includes(x)));

/** The same once the hand has become `hand`. `back`: by going back or forward on the run's way, so that a card come back has its old place. */
export function goneOn(laid: Laid, hand: readonly number[], back: boolean): Laid {
  if (same(laid.hand, hand)) return laid;
  const comes = (x: number): boolean => hand.includes(x) && !laid.hand.includes(x) && !(back && laid.lie.includes(x));
  const lie = laid.lie.filter((x) => !comes(x));
  hand.forEach((x, i) => {
    if (lie.includes(x)) return;
    // After the last of the rules' it is after the last he sees; else beside the one it comes beside.
    const before = hand[i - 1];
    if (hand.slice(i).every(comes)) lie.push(x);
    else lie.splice(before === undefined || hand.slice(0, i).every(comes) ? i : lie.indexOf(before) + 1, 0, x);
  });
  return { hand, lie };
}

/** These cards as they are seen with this one moved to the `at`th place. */
export const movedTo = (seen: readonly number[], x: number, at: number): readonly number[] => {
  const rest = seen.filter((y) => y !== x);
  return [...rest.slice(0, at), x, ...rest.slice(at)];
};

/** The hand laid as it is seen now: whoever has left it keeps the place after the card it stood behind. */
export function laidAs(laid: Laid | null, hand: readonly number[], seen: readonly number[]): Laid {
  const lie = [...seen];
  const was = laid?.lie ?? hand;
  was.forEach((x, i) => {
    if (!lie.includes(x)) lie.splice(i === 0 ? 0 : lie.indexOf(was[i - 1]!) + 1, 0, x);
  });
  return { hand, lie };
}

const numbers = (x: unknown): x is readonly number[] => Array.isArray(x) && x.every((n) => typeof n === "number");

/** Where what lies in the row are the places of a turn (places.ts), and not the cards themselves: the card in each. */
export type InPlaces = ReadonlyMap<number, number>;
const cardsOf = (lie: readonly number[], whose: InPlaces): readonly number[] => lie.flatMap((place) => whose.get(place) ?? []);

/** What a page loaded anew kept of the fight it stands in: only for a hand all of whose cards it knows. Such a page counts its places anew, so they are found by their cards. */
export function readLaid(raw: string | null, fight: string, hand: readonly number[], whose?: InPlaces): Laid | null {
  try {
    const was = JSON.parse(raw ?? "null") as { readonly fight?: unknown; readonly hand?: unknown; readonly lie?: unknown; readonly cards?: unknown } | null;
    if (was?.fight !== fight || !numbers(was.hand) || !numbers(was.lie)) return null;
    const { lie, cards } = was;
    if (whose === undefined) return hand.every((x) => lie.includes(x)) ? { hand: was.hand, lie } : null;
    if (!numbers(cards)) return null;
    const at = (place: number): number => cards.indexOf(whose.get(place) ?? Number.NaN);
    return hand.every((place) => at(place) >= 0) ? { hand, lie: [...hand].sort((a, b) => at(a) - at(b)) } : null;
  } catch {
    return null;
  }
}

/** The page's one hand, as the player has laid it in the fight it stands in; `is`: how the device has it. */
type Kept = { fight: string | null; laid: Laid | null; is?: string };
const kept = new WeakMap<object, Kept>();

/** The hand's cards as the player sees them, and what lays them anew. */
export type OwnOrder = { readonly seen: readonly number[]; readonly lay: (seen: readonly number[]) => void };

/** The cards of the hand, or its places (`whose`), in the rules' order (`hand`), in the player's own. `ordered` false: in the rules', and nothing is kept. */
export function useOwnOrder(hand: readonly number[], ordered: boolean, whose?: InPlaces): OwnOrder {
  const store = useStore() as Store<GameShape> & Partial<Pick<Store<GameShape>, "keepsHand">>;
  const back = useSnap().shell.back === true;
  const [, draw] = useReducer((n: number) => n + 1, 0);
  const last = useRef(hand), drawn = useRef<Kept | null>(null);
  last.current = hand;
  if (!ordered) return { seen: hand, lay: () => undefined };
  // Off a run it is kept for as long as the hand is drawn.
  const slot = store.keepsHand?.() ?? null, fight = slot?.fight ?? "";
  let here = slot === null ? drawn.current : kept.get(store);
  if (here === null || here === undefined || here.fight !== fight) here = { fight, laid: slot === null ? null : readLaid(slot.read(), fight, hand, whose) };
  slot === null ? (drawn.current = here) : kept.set(store, here);
  const own = here;
  if (own.laid !== null) {
    own.laid = goneOn(own.laid, hand, back);
    const is = JSON.stringify({ fight, ...own.laid, ...(whose === undefined ? {} : { cards: cardsOf(own.laid.lie, whose) }) });
    if (is !== own.is) slot?.write((own.is = is));
  }
  return {
    seen: seenAs(own.laid, hand),
    lay: (seen) => {
      if (same(seen, seenAs(own.laid, last.current))) return;
      own.laid = laidAs(own.laid, last.current, seen);
      // It stands there before whoever asked goes on: a card let go flies to where it stands (ui/drag.ts `springBack`).
      flushSync(draw);
    },
  };
}
