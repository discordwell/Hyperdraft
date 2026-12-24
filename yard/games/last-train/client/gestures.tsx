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
// | move a carriage (the act `move:<uid>@<n>`)| its small card; each other flatcar's drop box        | drag it onto the flatcar      |
// | take a marked card back (`lift:<uid>`)   | the marked card drawn on its flatcar, an action button    | click it                      |
// | END TURN (`endTurn:<the marked lays>`)   | the lever's first notch (lever.tsx)                       | click it                      |
// | HIGHBALL (`endTurn:<the marked lays>:hb`)| its second, its cost on it                                | click it                      |
// | Wide open (`endTurn:<the marked lays>:wo`)| its last, its cost on it                                 | click it                      |
// | move the sight (the act `aim:<foe>`)     | the foe's figure and plate, no card picked up             | click it                      |
// | throw a Cinder from the pan (`cinder:<foe>`)| the ash pan; each foe's drop box and plate             | drag it onto the foe          |
// | a card taken out at the shop             | REMOVE A CARD, the card in the deck it opens, the button  | click each                    |
// | a card made better (`upgrade:<uid>`)     | the card, which stands for all its copies                 | click it                      |
// | a card sold at the shop (`road:sell/`)   | SELL A CARD, the card in the deck it opens, the button    | click each                    |
// | which one a stop takes (`road:it/`)      | the card or the fitting in the deck laid out, the button  | click each                    |
// | a card chosen, DONE, every page's action | a button with the action's key                            | click it                      |
//
// No press or touch alone plays a card (the shell's hand and drag specs, the owner's deliberate drops): a hand card
// with one play is an action button Enter presses once it is focused, and a mouse plays it by a drop.
// Escape lets go of a picked card (slice.tsx `cancel`); E ends the turn (fight.tsx `fightKeys`).

import type { Gestures } from "../../../packages/shell/src/game.ts";
import { flungAt } from "../mechanics/train/fling.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, SEL, moveOf } from "./shape.tsx";
import { pressedFor } from "./bench.tsx";
import { SELL_OPEN } from "./shop.tsx";
import { givenUid } from "./stop.tsx";

/** The payloads of a card sold and of what a stop is given (mechanics/road/shop.ts, stops.ts). */
const SELLS = "road:sell/";
const GIVES = "road:it/";

export const gestures: Gestures<Shape> = (l, o) => {
  const a = l.action;
  if (a.t === "lay") return { kind: "drag", from: SEL.handCard(a.card), to: SEL.drop(DROP.flatcar(a.flatcar)) };
  if (a.t === "inner") {
    const x = a.action;
    // Copies of a card are laid out as one, which is pressed for any of them (bench.tsx): its key ends in that one's number.
    const out = x.t === "removeCard" || x.t === "upgrade" || (x.t === "mech" && x.payload.startsWith(SELLS)) ? Number(/\d+$/.exec(l.key)![0]) : null;
    if (out !== null) {
      const uid = pressedFor(o, o.inner.run.deck.map((c) => c.uid as unknown as number), out);
      const at = SEL.action(l.key.replace(/\d+$/, String(uid)) as typeof l.key);
      // At the shop REMOVE A CARD opens her deck, a card of it is picked, and the button under it takes it (page.ts, `via`). At a stop it is open, and in the shed the card itself is pressed.
      if (x.t === "upgrade") return { kind: "click", at };
      return { kind: "click", at, via: [...(x.t === "mech" ? [SELL_OPEN] : o.inner.screen.view === "study" ? [] : [TAKE_OUT.open]), TAKE_OUT.pick(uid)].map(SEL.control) };
    }
    if (x.t === "mech" && x.payload.startsWith(GIVES)) return { kind: "click", at: SEL.action(l.key), via: [SEL.control(TAKE_OUT.pick(givenUid(x.payload.slice(GIVES.length))))] };
    const flung = x.t === "mech" ? flungAt(x.payload) : null;
    const moved = moveOf(a);
    if (moved !== null) return { kind: "drag", from: SEL.moves(moved.card), to: SEL.drop(DROP.flatcar(moved.flatcar)) };
    if (flung !== null) return { kind: "drag", from: SEL.control(CONTROL.pan), to: SEL.drop(DROP.foe(flung)) };
    if (x.t === "endTurn") return { kind: "click", at: SEL.control(x.payload.endsWith(":wo") ? CONTROL.wideOpen : x.payload.endsWith(":hb") ? CONTROL.highball : CONTROL.endTurn) };
    if (x.t === "play") return { kind: "drag", from: SEL.handCard(x.card), to: x.target === null ? SEL.stageAim : SEL.drop(DROP.foe(x.target)) };
  }
  return { kind: "click", at: SEL.action(l.key) };
};
