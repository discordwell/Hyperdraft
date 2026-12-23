// The places in the hand stay where they are as a card leaves it, for as long as the mouse is over the hand, and a short
// while at most; then the row closes up, and the shell glides the cards there. Closed at once, the next card came under the mouse, and the next press played a
// card nobody had meant (a player, 2026-12-23: Cut in place of Plate).

import { useEffect, useRef, useState } from "react";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { quiet } from "./stage/quiet.ts";

/** How long a gap stands under a mouse that stays, or for a finger, which is never seen to leave. */
export const STANDS_MS = 1400;
const LOOKS_MS = 60;

/** The cards by place, from the left; null where one has left and its place still stands. */
export type Places = readonly (number | null)[];

/** The places after the hand has become `now`: those that were, with gaps, if it has only lost cards and they may `stand`; else a row with none. */
export function placesAfter(was: Places, now: readonly number[], stand: boolean): Places {
  if (!stand || now.length === 0) return now;
  const left = new Set(now), kept = was.map((u) => (u !== null && left.has(u) ? u : null)), cards = kept.filter((u) => u !== null);
  return cards.length === now.length && cards.every((u, i) => u === now[i]) ? kept : now;
}

/** The places of a hand that is being dealt: those of the cards to come are there before them, so that nobody moves as they come. `all`: the hand once it is dealt. */
export function withComing(stands: Places, cards: readonly number[], all: readonly number[]): Places {
  const has = new Set(cards), here = all.filter((u) => has.has(u));
  return all.length > cards.length && here.length === cards.length && here.every((u, i) => u === cards[i]) ? all.map((u) => (has.has(u) ? u : null)) : stands;
}

function overHand(): boolean {
  if (inputKind() !== "mouse") return inputKind() === "touch";
  const at = quiet.at(), row = document.querySelector('[data-zone="hand"]')?.getBoundingClientRect();
  return at !== null && row !== undefined && at.x >= row.left && at.x <= row.right && at.y >= row.top - 12;
}

/** The hand's places for the cards in it. `held`: a card is picked up, and the row waits for it. */
export function useStanding(cards: readonly number[], held: boolean): Places {
  const was = useRef<Places>(cards), since = useRef(0), [, setClosed] = useState<string | null>(null);
  const key = cards.join();
  const before = was.current.filter((u) => u !== null).join();
  if (before !== key) {
    const next = placesAfter(was.current, cards, overHand());
    if (next !== cards) since.current = performance.now();
    was.current = next;
  }
  const gaps = was.current.includes(null);
  useEffect(() => {
    if (!gaps || held) return;
    const looks = setInterval(() => {
      if (overHand() && performance.now() - since.current < STANDS_MS) return;
      was.current = was.current.filter((u) => u !== null);
      setClosed(was.current.join());
    }, LOOKS_MS);
    return () => clearInterval(looks);
  }, [gaps, held]);
  return was.current;
}
