// How a player makes each legal action (packages/shell/src/game.ts `Gestures`; T7 r1, the fight unit, 2026-12-14), read
// by the frames runner (every legal action has its control on the page), the input loop's play spec and the whole-game
// test. The gesture table (the architect's report, "The gesture table"):
//
//   play:<uid>, no target        a drag of the hand card onto the stage              fight.tsx (or a press on the card,
//                                                                                    then on the stage)
//   play:<uid>, aimed            a drag of the hand card onto its foe                fight.tsx (a press on the card,
//                                (Pressure Flip, Carve)                              then on its foe's plate or figure,
//                                                                                    however many foes stand; with one
//                                                                                    foe, a drag onto the stage too)
//   endTurn:land:<uid>           a drag of the line onto the foe                     line.tsx `Line` (a press on the
//                                                                                    foe's landing mark, too)
//   endTurn:ride, endTurn:       a press on the kicktail sticker                     line.tsx `Sticker` (the E key too)
//   every other action           a press on the control that carries its key        the gods' offer, the map, the reward,
//                                (mech:debt:*, travel, take, skip, buy, rest ...)    the Rest, the Shop, the ending

import type { Gestures } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./shape.tsx";
import { CONTROL, DROP, SEL, readEnd } from "./shape.tsx";

export const gestures: Gestures<Shape> = (l) => {
  const a = l.action;
  if (a.t === "play") return { kind: "drag", from: SEL.handCard(a.card as number), to: SEL.drop(a.target === null ? DROP.stage : DROP.foe(a.target as number)) };
  const end = a.t === "endTurn" ? readEnd(l.key as string) : null;
  if (end?.t === "land") return { kind: "drag", from: SEL.control(CONTROL.line), to: SEL.drop(DROP.foe(end.foe)) };
  if (end !== null) return { kind: "click", at: SEL.control(CONTROL.endTurn) };
  return { kind: "click", at: SEL.action(l.key as string) };
};
