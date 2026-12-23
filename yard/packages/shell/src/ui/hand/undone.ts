// A card an undo brings back to the hand goes home from where it lay on the page, and is heard as a card put back is
// (audio/touch.ts). For a game that asks for it (`GameClient.handMoves.undone`): without it the card is back in one frame.

import type { Settings } from "../../game.ts";
import { levelOf } from "../../stage/level.ts";
import { speedFactor } from "../../stage/timing.ts";
import type { DragStore } from "../drag.ts";
import { cardsOut, drags } from "../drag.ts";
import type { HandMoves } from "./way.ts";
import { HAND_MOVES } from "./way.ts";

/** How long the way home takes at the player's settings: 0 for a card that is only heard, null in a game that asks for none. */
export function undoneMs(own: false | Partial<HandMoves> | undefined, settings: Pick<Settings, "motion" | "speed">): number | null {
  const ms = own === false ? 0 : (own?.undone ?? HAND_MOVES.undone);
  return ms === 0 ? null : levelOf(settings.motion) === "off" ? 0 : ms * speedFactor[settings.speed];
}

/** Draws the page an undo leaves (`draw`: it is on the page when that returns), and sends the card it gave back to the hand home. */
export function sendHome(draw: () => void, ms: number, store: DragStore = drags): void {
  const out = cardsOut();
  draw();
  for (const [uid, lay] of out) if (store.comesHome(uid, lay, ms)) return;
}
