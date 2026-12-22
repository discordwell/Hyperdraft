// The gesture table (packages/shell/src/game.ts `Gestures`): how a player takes each legal action on the page, by
// mouse. The input spec plays the run by it (`play.spec`), and the frames runner fails a page whose action's control
// (`at` of a click, `from` of a drag) is not drawn. Part of the contract (shape.tsx; contract.md, "The gesture table"):
//
// | Action                                   | Control the page draws                                    | Gesture                       |
// |------------------------------------------|-----------------------------------------------------------|-------------------------------|
// | play a card with no target               | the hand card; the stage (its aim at the open ground)     | drag it up onto the stage     |
// | play a card at a foe                     | the hand card; each foe's drop box and plate              | drag it onto the foe          |
// |                                          | or, once it is picked up, each foe's figure and plate     | click the card, then the foe  |
// | lay a card on a flatcar (`lay:<uid>@<n>`)| the hand card; each flatcar's drop box over its car       | drag it onto the flatcar      |
// | take a marked card back (`lift:<uid>`)   | the marked card drawn on its flatcar, an action button    | click it                      |
// | END TURN (`endTurn:<the marked lays>`)   | the lever's first notch (lever.tsx)                       | click it                      |
// | HIGHBALL (`endTurn:<the marked lays>:hb`)| its second, its cost on it                                | click it                      |
// | Wide open (`endTurn:<the marked lays>:wo`)| its last, its cost on it                                 | click it                      |
// | move the sight (the act `aim:<foe>`)     | the foe's figure and plate, no card picked up             | click it                      |
// | a card chosen, DONE, every page's action | a button with the action's key                            | click it                      |
//
// No press or touch alone plays a card (the shell's hand and drag specs, the owner's deliberate drops): a hand card
// with one play is an action button Enter presses once it is focused, and a mouse plays it by a drop.
// Escape lets go of a picked card (slice.tsx `cancel`); E ends the turn (fight.tsx `fightKeys`).

import type { Gestures } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, SEL } from "./shape.tsx";

export const gestures: Gestures<Shape> = (l, obs) => {
  const a = l.action;
  if (a.t === "lay") return { kind: "drag", from: SEL.handCard(a.card), to: SEL.drop(DROP.flatcar(a.flatcar)) };
  if (a.t === "inner") {
    const x = a.action;
    // At the yard's shop a card is picked out of her deck, which REMOVE A CARD opens and its "back" shuts (page.ts, `via`).
    if (x.t === "removeCard") return { kind: "click", at: SEL.action(l.key), via: [SEL.control(CONTROL.removeCard)] };
    if (x.t === "endTurn") return { kind: "click", at: SEL.control(x.payload.endsWith(":wo") ? CONTROL.wideOpen : x.payload.endsWith(":hb") ? CONTROL.highball : CONTROL.endTurn) };
    if (x.t === "play") return { kind: "drag", from: SEL.handCard(x.card), to: x.target === null ? SEL.stageAim : SEL.drop(DROP.foe(x.target)) };
  }
  return { kind: "click", at: SEL.action(l.key) };
};
