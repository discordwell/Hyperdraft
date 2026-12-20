// How a player makes each legal action (packages/shell/src/game.ts `Gestures`; the T7 fight unit, round 10 on the cage,
// 2026-12-15), read by the frames runner (every legal action has its control on the page), the input loop's play spec
// and the whole-game test. The gesture table:
//
//   play            a drag of the hand card onto its loose thing (`data-drop="e<uid>"`), or onto the stage for a card
//                   with no target; a thing in the cage is no target (2.4)
//   endTurn:press   a click on the play disc (`data-control="end-turn"`); E too (fight.tsx `fightKeys`)
//   endTurn:hold    a click on the held door (`data-control="hold-door"`), drawn only while the pack offers it; H too
//   removeCard      a drag of the deck's card in Nan's hatch onto the take-out control (views.tsx `TAKE_OUT`; a click on
//                   the card, then on the control, too): no single click takes a card out, so no control carries the key
//                   until a card is picked (round 1's regression, kept by the pages)
//   anything else   a click on the control that carries its key (a choice from the hand, the run on the Site's plan, a
//                   reward, a shop, the rest, the ending)

import type { Gestures } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, ZONE } from "./shape.tsx";
import { TAKE_OUT } from "./views.tsx";

/** A hand card's selector: the card drawn in the hand, not its copy in a drawer, the peek or the drag's ghost. */
export const handCard = (uid: number): string => `${sel.card(uid)}[data-card-zone="${ZONE.hand}"]`;

export const gestures: Gestures<Shape> = (l) => {
  const a = l.action;
  if (a.t === "play") return { kind: "drag", from: handCard(a.card as unknown as number), to: sel.drop(a.target === null ? DROP.stage : DROP.thing(a.target as unknown as number)) };
  if (a.t === "endTurn") return { kind: "click", at: sel.control(a.payload === "hold" ? CONTROL.holdDoor : CONTROL.endTurn) };
  if (a.t === "removeCard") return { kind: "drag", from: `${sel.card(a.card as unknown as number)}[data-card-zone="remove"]`, to: sel.drop(TAKE_OUT) };
  return { kind: "click", at: sel.action(l.key) };
};
