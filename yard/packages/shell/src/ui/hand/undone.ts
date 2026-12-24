// A card an undo brings back to the hand goes home from where it lay on the page, or out of the discard pile where the
// page showed it nowhere any more, and is heard as a card put back is (audio/touch.ts). In every game; one that wants none
// of it says 0 (`GameClient.handMoves.undone`), and the card is back in one frame. A whole turn taken back brings its hand
// out of the piles, and that of the turn after goes into them (stage/fx/fx.ts `handTurns`).

import type { Settings } from "../../game.ts";
import { levelOf } from "../../stage/level.ts";
import { speedFactor } from "../../stage/timing.ts";
import type { Rect } from "../../layout/screens.ts";
import { ATTR, attrIs } from "../../page.ts";
import type { DragStore } from "../drag.ts";
import { cardsOut, designRect, drags } from "../drag.ts";
import type { HandMoves } from "./way.ts";
import { HAND_MOVES, TURN_BACK_MS } from "./way.ts";

/** How long the way home takes at the player's settings: 0 for a card that is only heard, null in a game that wants none. */
export function undoneMs(own: false | Partial<HandMoves> | undefined, settings: Pick<Settings, "motion" | "speed">): number | null {
  const ms = own === false ? 0 : (own?.undone ?? HAND_MOVES.undone);
  return ms === 0 ? null : levelOf(settings.motion) === "off" ? 0 : ms * speedFactor[settings.speed];
}

/** How long the hands of a whole turn taken back take, the same way. */
export function turnBackMs(own: false | Partial<HandMoves> | undefined, settings: Pick<Settings, "motion" | "speed">): number | null {
  const one = undoneMs(own, settings);
  return one === null || one === 0 ? one : TURN_BACK_MS * speedFactor[settings.speed];
}

/** Draws the page an undo leaves (`draw`: it is on the page when that returns), and sends the card it gave back to the hand home. */
export function sendHome(draw: () => void, ms: number, store: DragStore = drags, page: Lying = LYING): void {
  const [had, out] = [page.held(), page.out()];
  draw();
  const back = [...page.held()].filter((uid) => !had.has(uid));
  for (const uid of back) if (out.has(uid) && store.comesHome(uid, out.get(uid)!, ms)) return;
  // One card alone came back, and it lay nowhere: it was played and done with.
  const pile = back.length === 1 && !out.has(back[0]!) ? page.pile() : null;
  if (pile !== null) store.comesHome(back[0]!, pile, ms);
}

/** What the page shows of its cards: those in the hand, those lying anywhere else with their places, and the discard pile's place. */
export type Lying = { readonly held: () => ReadonlySet<number>; readonly out: () => ReadonlyMap<number, Rect>; readonly pile: () => Rect | null };

const LYING: Lying = {
  held: () => new Set([...document.querySelectorAll<HTMLElement>('[data-card-uid][data-card-zone="hand"]')].map((el) => Number(el.dataset["cardUid"]))),
  out: cardsOut,
  pile: () => {
    const at = designRect(document.querySelector(attrIs(ATTR.zone, "discard")));
    return at.w === 0 ? null : at;
  },
};
