// What the row would raise in the hand, before the card is laid (2026-12-24, a stranger on Hard: "what a level is worth shows
// only once the card is laid (15 became 36, 24 became 72)"). A card of the hand that a free place would raise has the number
// it would come to there, on the green a raised card's has on the row, and how many levels that is. The place is the one that
// raises it most. With another card in the air, over no block yet, that one counts as laid, on the first place that raises
// something in the hand.
//
// All of it is read off the row's own forecast with the card laid there (engine.tsx `whatIf`), so one rule tells of a Temper,
// a Cairn, a keepsake and what a block gives of itself, and it is what the page shows once the card is over that place.

import { useEffect, useMemo, useReducer, useRef } from "react";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { rowFace } from "./course.tsx";
import { isReckoned, whatIf } from "./engine.tsx";
import type { DelveObs } from "./shape.tsx";
import { KEY } from "./shape.tsx";
import { tierPinned } from "./pins.ts";
import { encounterOf, faceOf } from "./table.tsx";

/** A card of the hand as a free place would have it, and how many levels more than by itself. */
export type Raise = { readonly face: CardFace; readonly levels: number };
/** By the card's uid; a card nothing raises is not in it. */
export type Raises = ReadonlyMap<number, Raise>;

/** The page with `uid` laid on each free place that takes it, left to right; it ends early, with null, where `late` says so before a forecast that is still to be made. */
function* laid(o: DelveObs, uid: number, late: () => boolean): Generator<DelveObs | null> {
  for (const { at } of o.turn?.course.blocks ?? []) {
    const key = KEY.lay(uid, at);
    if (!isReckoned(o, key) && late()) return yield null;
    const then = whatIf(o, key);
    if (then !== null) yield then;
  }
}

/** The first thing a card says where it does nothing: "Hit 0". */
const NOTHING = /\b0\b/;

/** What was reckoned of a page, by the hand it was asked of. */
const known = new WeakMap<DelveObs, Map<string, Raises>>();

/** What `o`'s row would raise of `hand`, or null where `late` ended it. */
function raisedBy(o: DelveObs, hand: readonly number[], late: () => boolean): Raises | null {
  const mine = known.get(o) ?? new Map<string, Raises>(), key = hand.join(" "), had = mine.get(key);
  if (had !== undefined) return had;
  const out = new Map<number, Raise>();
  for (const uid of hand) {
    const card = o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
    if (card === undefined) continue;
    const plain = faceOf(card, uid, o.inner, o.turn?.widths[uid], undefined, o.turn?.counted[uid]).face, own = tierPinned(plain.pinned);
    // Regression (a player, 2026-12-28): Rubble, which has no level, had "+NaN" over it, and said a Work raised it.
    if (own === null) continue;
    let most: { readonly face: CardFace; readonly levels: number } | null = null;
    for (const then of laid(o, uid, late)) {
      if (then === null) return null;
      const levels = Math.max(own, ...then.turn!.fires.flatMap((f) => (f.uid === uid ? [f.tier] : []))) - own;
      if (levels <= (most?.levels ?? 0)) continue;
      const there = rowFace(then, uid)?.face;
      // A card that has no number to say first has none in the hand: on the row Burn That Bridge says what the foes that try will take.
      const face = there !== undefined && (plain.first ?? "") === "" ? { ...there, first: plain.first ?? "" } : there;
      // Where a card has nothing to count yet, as Every Weak Spot before a hit, its number there is a 0, and that is not what the level is worth.
      if (face !== undefined && !NOTHING.test(face.first ?? "")) most = { face, levels };
    }
    // A level that changes nothing of what it says is worth nothing.
    if (most === null || ((most.face.first ?? "") === (plain.first ?? "") && most.face.text === plain.text)) continue;
    const { face, levels } = most;
    out.set(uid, { face: { ...face, was: face.was ?? { text: plain.text, first: plain.first ?? "", cost: null } }, levels });
  }
  known.set(o, mine.set(key, out));
  return out;
}

/** What the row on the page `o` would raise of `hand`, with `held` picked up; null where `late` ended it. */
export function raises(o: DelveObs, hand: readonly number[], held: number | null, late: () => boolean = () => false): Raises | null {
  const now = raisedBy(o, hand, late);
  if (now === null || held === null || !hand.includes(held)) return now;
  const others = hand.filter((uid) => uid !== held);
  for (const then of laid(o, held, late)) {
    const up = then === null ? null : raisedBy(then, others, late);
    if (up === null) return null;
    const own = now.get(held);
    if ([...up].some(([uid, x]) => x.levels > (now.get(uid)?.levels ?? 0))) return own === undefined ? up : new Map([...up, [held, own]]);
  }
  return now;
}

/** The cards still in the hand on the page `o`, by uid. */
export const handLeft = (o: DelveObs | null): readonly number[] => (encounterOf(o?.inner ?? null)?.hand ?? []).map((h) => h.uid as unknown as number).filter((uid) => o?.row.some((x) => x.uid === uid) !== true);

/** Has `raises` reckoned for each card of the hand as it would be picked up, a forecast at a time, so the hand turns as it is (offered.tsx). */
export function* raisesAhead(o: DelveObs): Generator<null, void> {
  const hand = o.turn === null ? [] : handLeft(o);
  for (const uid of hand)
    for (;;) {
      let made = 0;
      if (raises(o, hand, uid, () => made++ > 0) !== null) break;
      yield null;
    }
}

/** How long a frame may go to the forecasts not known yet, in ms. */
const SLICE_MS = 5;
const sliced = (): (() => boolean) => ((ends) => () => performance.now() > ends)(performance.now() + SLICE_MS);
const NONE: Raises = new Map();

/** `raises` for the page as it stands, with `held` picked up; none for no page. Till it is reckoned the hand stays as it was that turn. */
export function useRaises(o: DelveObs | null, held: number | null): Raises {
  const [n, again] = useReducer((x: number) => x + 1, 0), was = useRef<{ readonly turn: number; readonly raises: Raises }>({ turn: -1, raises: NONE });
  const now = useMemo((): Raises | null => {
    if (o === null || o.turn === null) return NONE;
    // A page made as text has no next frame.
    return raises(o, handLeft(o), held, typeof requestAnimationFrame === "function" ? sliced() : undefined);
  }, [o, held, n]);
  useEffect(() => {
    if (now !== null || o === null) return;
    // The page is drawn anew once, when all of it is known.
    const next = () => void (raises(o, handLeft(o), held, sliced()) === null ? (id = requestAnimationFrame(next)) : again());
    let id = requestAnimationFrame(next);
    return () => cancelAnimationFrame(id);
  }, [now, o, held]);
  const turn = encounterOf(o?.inner ?? null)?.turn ?? -1;
  if (now !== null) was.current = { turn, raises: now };
  return was.current.turn === turn ? was.current.raises : NONE;
}
