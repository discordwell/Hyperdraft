// How a player makes each legal action (packages/shell/src/game.ts `Gestures`; the T7 fight unit, 2026-12-11), read by
// the frames runner (every legal action has its control on the page), the input loop's play spec and the whole-game
// test. The gesture table:
//
//   play, aimed     a drag of the hand card onto its thing, where the card has more than one thing to aim at
//                   (fight.tsx; a click on the card, then on the thing's plate, too)
//   play, other     a click on the hand card: a card with one play is a button that plays it
//   door:<d>        a click on the door's switch, the setting that carries its key            (pen.tsx DoorSwitch)
//   endTurn:<d>     a click on the play disc (`data-control="end-turn"`), which carries the press's key; E too
//                   (fight.tsx `fightKeys`; its keycap shows in the disc's tooltip once a key has been used)
//   removeCard      a drag of the deck's card in Nan's hatch onto the take-out control (views.tsx `TakeOut`; a click
//                   on the card, then on the control, too): no single click takes a card out
//   anything else   a click on the control that carries its key (the run on the Site's plan, a reward, Nan's hatch,
//                   the rest, the ending, a choice from the hand)

import type { Gestures } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, ZONE } from "./shape.tsx";

/** A hand card's selector: the card drawn in the hand, not its copy in a drawer, the peek or the drag's ghost. */
export const handCard = (uid: number): string => `${sel.card(uid)}[data-card-zone="${ZONE.hand}"]`;

export const gestures: Gestures<Shape> = (l, obs) => {
  const a = l.action;
  if (a.t === "play") {
    const ways = obs.legal.filter((x) => x.action.t === "play" && x.action.card === a.card).length;
    if (a.target !== null && ways > 1) return { kind: "drag", from: handCard(a.card), to: sel.drop(DROP.thing(a.target as unknown as number)) };
    return { kind: "click", at: sel.action(l.key) };
  }
  if (a.t === "endTurn") return { kind: "click", at: sel.control(CONTROL.endTurn) };
  if (a.t === "removeCard") return { kind: "drag", from: `${sel.card(a.card as unknown as number)}[data-card-zone="remove"]`, to: sel.drop(DROP.takeOut) };
  return { kind: "click", at: sel.action(l.key) };
};
