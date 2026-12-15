// The gesture table (packages/shell/src/game.ts `Gestures`): how a player takes each legal action on the page, by
// mouse. The input spec plays the run by it (`play.spec`), and the frames runner fails a page whose action's control
// (`at` of a click, `from` of a drag) is not drawn. Part of the contract (shape.tsx; contract.md, "The gesture table"):
//
// | Action                                   | Control the page draws                                    | Gesture                       |
// |------------------------------------------|-----------------------------------------------------------|-------------------------------|
// | play a card with one way to play it      | the hand card, an action button with the play's key       | click it                      |
// | play a card at one of several foes       | the hand card; each foe's drop box and plate              | drag it onto the foe          |
// |                                          | or, once it is picked up, each foe's figure and plate     | click the card, then the foe  |
// | lay a card on a flatcar (`lay:<uid>@<n>`)| the hand card; each flatcar's drop box over its car       | drag it onto the flatcar      |
// | take a marked card back (`lift:<uid>`)   | the marked card drawn on its flatcar, an action button    | click it                      |
// | END TURN (`endTurn:<the marked lays>`)   | the whistle disc with END TURN under it                   | click it                      |
// | HIGHBALL (`endTurn:<the marked lays>:hb`)| the highball button beside END TURN, its cost on it       | click it                      |
// | a card chosen, DONE, every page's action | a button with the action's key                            | click it                      |
//
// Escape lets go of a picked card (slice.tsx `cancel`); E ends the turn (fight.tsx `fightKeys`).

import type { Gestures } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, SEL } from "./shape.tsx";

export const gestures: Gestures<Shape> = (l, obs) => {
  const a = l.action;
  if (a.t === "lay") return { kind: "drag", from: SEL.handCard(a.card), to: SEL.drop(DROP.flatcar(a.flatcar)) };
  if (a.t === "inner") {
    const x = a.action;
    if (x.t === "endTurn") return { kind: "click", at: SEL.control(x.payload.endsWith(":hb") ? CONTROL.highball : CONTROL.endTurn) };
    if (x.t === "play" && x.target !== null) {
      const ways = obs.legal.filter((y) => y.action.t === "inner" && y.action.action.t === "play" && y.action.action.card === x.card).length;
      if (ways > 1) return { kind: "drag", from: SEL.handCard(x.card), to: SEL.drop(DROP.foe(x.target)) };
    }
  }
  return { kind: "click", at: SEL.action(l.key) };
};
