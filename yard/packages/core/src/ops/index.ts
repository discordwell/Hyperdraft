// The core operations' table. The case and drink operations live in the mechanics package;
// mechanics/src/index.ts joins the three tables into an OpRegistry.

import type { CoreOps } from "../rules.ts";
import { damage } from "./damage.ts";
import { block } from "./block.ts";
import { draw } from "./draw.ts";
import { drawUntil } from "./drawUntil.ts";
import { scry } from "./scry.ts";
import { gainEnergy } from "./gainEnergy.ts";
import { applyStatus } from "./applyStatus.ts";
import { changeIntent } from "./changeIntent.ts";
import { setPaired } from "./setPaired.ts";
import { gainGrit } from "./gainGrit.ts";
import { attack } from "./attack.ts";
import { gainBlock } from "./gainBlock.ts";
import { mend } from "./mend.ts";
import { summon } from "./summon.ts";
import { flee } from "./flee.ts";
import { takeAway } from "./takeAway.ts";
import { getOut } from "./getOut.ts";
import { nextEnergy } from "./nextEnergy.ts";
import { playsYours } from "./playsYours.ts";
import { tag, untag } from "./tag.ts";
import { giveBack } from "./giveBack.ts";
import { addJunk } from "./addJunk.ts";
import { addCard } from "./addCard.ts";
import { turnUp } from "./turnUp.ts";
import { setFlag } from "./setFlag.ts";
import { reward } from "./reward.ts";
import { heal } from "./heal.ts";
import { swapAction } from "./swapAction.ts";
import { call } from "./call.ts";
import { tip } from "./tip.ts";
import { ifOp } from "./if.ts";
import { repeat } from "./repeat.ts";
import { delay } from "./delay.ts";
import { topdeck } from "./topdeck.ts";
import { exhaustFromHand } from "./exhaustFromHand.ts";
import { giveBoth } from "./giveBoth.ts";
import { goad } from "./goad.ts";
import { sleepOn } from "./sleepOn.ts";
import { pin } from "./pin.ts";
import { turnAround } from "./turnAround.ts";
import { trade } from "./trade.ts";
import { twice } from "./twice.ts";
import { spread } from "./spread.ts";
import { mech } from "./mech.ts";
import { comeBack } from "./comeBack.ts";
import { takeGrit } from "./takeGrit.ts";
import { shakeOff } from "./shakeOff.ts";
import { bleedNow } from "./bleedNow.ts";
import { soberUp } from "./soberUp.ts";
import { thisTurn } from "./thisTurn.ts";
import { takeBack } from "./takeBack.ts";
import { changePlaces } from "./changePlaces.ts";

export const coreOps: CoreOps = {
  damage,
  block,
  draw,
  scry,
  gainEnergy,
  applyStatus,
  changeIntent,
  setPaired,
  gainGrit,
  attack,
  gainBlock,
  mend,
  summon,
  flee,
  takeAway,
  getOut,
  nextEnergy,
  playsYours,
  tag,
  untag,
  giveBack,
  addJunk,
  addCard,
  turnUp,
  setFlag,
  reward,
  heal,
  swapAction,
  call,
  tip,
  if: ifOp,
  repeat,
  delay,
  topdeck,
  exhaustFromHand,
  giveBoth,
  trade,
  twice,
  spread,
  goad,
  sleepOn,
  pin,
  turnAround,
  drawUntil,
  mech,
  comeBack,
  takeGrit,
  shakeOff,
  bleedNow,
  soberUp,
  thisTurn,
  takeBack,
  changePlaces,
};
