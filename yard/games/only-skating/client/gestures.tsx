// How a player makes each legal action (packages/shell/src/game.ts `Gestures`; T7 r1, the fight unit, 2026-12-14), read
// by the frames runner (every legal action has its control on the page), the input loop's play spec and the whole-game
// test. The gesture table (the T7 r5 architect's report, "The gesture table"):
//
//   play:<uid>, no target        a click on the hand card, then on the stage         fight.tsx `StageTake` (a drag onto
//                                                                                    the stage too)
//   play:<uid>, aimed            a drag of the hand card onto its foe                fight.tsx (a click on the card,
//                                (Pressure Flip, Carve)                              then on its foe's plate or figure,
//                                                                                    however many foes stand; with one
//                                                                                    foe, a drag onto the stage too)
//   endTurn:land:<uid>           a drag of the line onto the foe                     line.tsx `Line` (a click on the
//                                                                                    foe's landing mark, too)
//   endTurn:ride                 a click on the kicktail sticker                     line.tsx `Sticker` (the E key too)
//   endTurn:skate:<uid>          a click on Skate with her                           line.tsx `SkateMark`
//   mech:line:feed:<uid>         a click on the hand card, then on the Wood         chipper.tsx `Chipper` (a drag onto
//                                Chipper                                             it too)
//   removeCard:<uid>             a click on the cart's tile, on the card in the      shop.tsx, the shell's TakeOut
//                                deck it opens, then on the button that takes it
//   buyCard, buyRelic, upgrade   a click on the thing, which brings it up large,    closer.tsx
//                                then on the button beside it that pays for it
//   mech:debt:take:<id>          the same, on a gift of the dark gods               offer.tsx
//   takeRelic                    the same, on one of Wheels's first three; a       sellers.tsx, raise.tsx
//                                part a fight pays, one click, and on a phone
//                                two taps on it, the first of which raises it
//   takeCard                     one click, and on a phone two taps on it           raise.tsx
//   offDuty, to rest             the same, on the Rest's hammock; its tools, one    rest.tsx
//                                click, which opens the deck
//   takeThing                    the same, on a Stash's card or coin; on work for    stash.tsx
//                                the deck, one click, which opens the deck
//   every other action           a click on the control that carries its key        the map, the reward, the Rest, the
//                                (travel, take, skip, walk on, rest ...)             ending
//
// On a phone every click is a tap (phone/fight.tsx). T7 r5 (the fight unit, 2026-12-20): the skate was sent to the
// kicktail's click, which carries the ride; Skate with her is its own control.

import type { Gestures } from "../../../packages/shell/src/game.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { CLOSER } from "./closer-names.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, SEL, readEnd, readHub } from "./shape.tsx";

export const gestures: Gestures<Shape> = (l, o) => {
  const a = l.action;
  if (a.t === "play") return a.target === null ? { kind: "click", at: SEL.control(CONTROL.playHere), via: [SEL.handCard(a.card as number)] } : { kind: "drag", from: SEL.handCard(a.card as number), to: SEL.drop(DROP.foe(a.target as number)) };
  const end = a.t === "endTurn" ? readEnd(l.key as string) : null;
  if (end?.t === "land") return { kind: "drag", from: SEL.control(CONTROL.line), to: SEL.drop(DROP.foe(end.foe)) };
  if (end?.t === "thing") return { kind: "drag", from: SEL.control(CONTROL.line), to: SEL.drop(DROP.thing) };
  if (end?.t === "ride") return { kind: "click", at: SEL.control(CONTROL.endTurn) };
  const fed = /^mech:line:feed:(\d+)$/.exec(l.key as string);
  if (fed !== null) return { kind: "click", at: SEL.action(l.key as string), via: [SEL.handCard(Number(fed[1]))] };
  if (a.t === "removeCard") return { kind: "click", at: SEL.action(l.key as string), via: [SEL.control(TAKE_OUT.open), SEL.control(TAKE_OUT.pick(a.card as number))] };
  if (a.t === "buyCard" || a.t === "buyRelic" || a.t === "upgrade" || a.t === "copyCard" || readHub(l.key as string)?.t === "take" || (a.t === "takeThing" && takenAtOnce(o, a.at)) || (a.t === "offDuty" && a.what === "rest") || a.t === "takeRelic" || a.t === "takeCard") return { kind: "click", at: SEL.action(l.key as string), via: [SEL.control(CLOSER.at(l.key as string))] };
  return { kind: "click", at: SEL.action(l.key as string) };
};

/** Whether a thing of a Stash is hers as it is taken: a card or coin; work on the deck goes on to the deck, and back. */
const takenAtOnce = (o: Parameters<Gestures<Shape>>[1], at: number): boolean => o.screen.view === "reward" && o.screen.choice?.choice === "thing" && o.screen.choice.options[at]?.gives !== "deck";
