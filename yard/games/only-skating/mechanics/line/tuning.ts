// The line's numbers and switches at the draft numbers of docs/yard/only-skating/mechanic/synthesis.md (round 5:
// sections 2.3 to 2.5, 2.9, 3, 6.3) and the session attempt's rules (attempts/session/rules.json). A3 and A6 set the
// game's numbers; these are the probe's. The pack states every key under `content.tuning.mech.line`, so an override or a
// fork's arm reaches each by path; the module reads them through `lineTuning`, never from this constant. Owned by the T4
// architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { LineTuning, SkateGameTuning } from "../types.ts";

export const LINE_TUNING: LineTuning = {
  // 2026-12-13, LN263 and LN264 (and LN605, 2026-12-19): the owner's 720 at four spins, built first exactly as given.
  seven20: 4,
  spin: {
    // 2026-12-19, LN605: the owner's figures, built as given: x1.25, x1.5, x1.75, x4 at the 720, a half more each spin
    // after. LN618: a spin spot's step is a third, two thirds past the 720.
    plain: { step: 0.25, at720: 4, past: 0.5 },
    spot: { step: 1 / 3, at720: 14 / 3, past: 2 / 3 },
  },
  // 2026-12-20, LN665 and LN666 (LN669): the owner's additions, built as given. Each trick on the bar adds
  // 0.25 to the multiplier, and a bar of two kinds 0.5 more, of three 1, of all four 2, on top of spin's own figure.
  adds: { perTrick: 0.25, kinds: [0, 0, 0.5, 1, 2] },
  // The last fight's crowd: a line's first trick of the kind she called adds this, the second twice it, the third three times, with no limit.
  crowd: { step: 0.25 },
  // 2026-12-19, LN619: the closing-in hit 2, then 4, 8, 16, built as given; counted from her last landing (LN180).
  // `enough` is well past an ordinary fight (14 of 3,618 went on past turn 9): it is there for the deck that blocks everything
  // and lands too little for a foe who mends, calls or hides behind Block, a fight nobody could end.
  closing: { first: 2, times: 2, enough: 10 },
  // 2.4: a wipe-out costs 4 more health and one energy next turn.
  wipeOut: { hp: 4, energy: 1 },
  // Out of a grab and on with the ride: a price each kind of deck can pay in its own coin, Grip or a fall.
  tearLoose: { grip: 2 },
  // 2026-12-19, LN618: the spots' bonuses as given (2.9).
  spot: { grindBlock: 3, flipSaves: 1, handsOff: 1, ultimateExtra: 1 },
  // The same card again in one line (stale.ts).
  stale: { steps: [1, 1 / 2, 1 / 4, 0], by: "card", fresh: "line" },
  // The golden hand: five tricks in a line, a finger each, and only for the longest line of the run so far, so it comes a
  // few times and then only when she outdoes herself (players/hand.ts measures it).
  hand: { tricks: 5, coin: 20 },
  // 2.10 (LN614, LN620): Velvet stops at 1.
  velvetFloor: 1,
  // 6.3's fourteen parts, the line's numbers.
  parts: {
    bellMetal: 1,
    slateGrip: 2,
    slatePer: 3,
    organTrucks: 4,
    wheelsShare: 0.1,
    crackedDeck: 1,
    wirePads: 10,
    shrineNose: 6,
    brassKicktail: 3,
    toeCaps: 20,
    nightWheels: 3,
    marbleBearings: 20,
    patchworkDeck: 15,
    patchworkFour: 40,
    trenchFlat: 10,
    trenchWheels: 20,
    flatCost: 1,
    strongbox: 1,
    strongboxPer: 2,
    strongboxOver: 150,
    strongboxPays: 15,
    bailPer: 3,
    cargoFewer: 1,
    cargoFirst: 3,
    plateBlock: 10,
    bloodPer: 3,
    stickerCoin: 25,
    // A throw at a shop is 75 coin and 25 more each time. At 30, a throw after every fight of Act 1 is the part she could have had there.
    keyCoin: 30,
    stickerEnergy: 2,
    boltsTimes: 2,
    timesMost: 6,
    timesRide: 5,
    wheelsRide: 1,
    baldHealth: 3,
    cleaver: 15,
    halo: 1,
    thinDraw: 2,
    thinHealth: 25,
    pitTimes: 4,
    localsPoints: 5,
    razorOff: 1,
    heavyLight: 2,
    heavyPoints: 15,
    heavyCost: 2,
    kicker: 3,
    looseEnergy: 1,
    twoTone: 1.5,
    notch: 12,
    swellbow: 20,
    foldStays: 1,
    hatWin: 60,
    hatPer: 10,
    chips: 3,
    wormMeals: 3,
    keepTurns: 5,
    stampCards: 2,
    stampFree: 5,
    allNighter: 2,
  },
};

const whole = new WeakMap<object, LineTuning>();

/** The line's tuning in this game: the content's `tuning.mech.line` over the defaults, laid once for each content. */
export function lineTuning(game: Game): LineTuning {
  const own = (game.content.tuning as Partial<SkateGameTuning>).mech?.line as Partial<LineTuning> | undefined;
  if (own === undefined) return LINE_TUNING;
  let t = whole.get(own);
  if (t === undefined) whole.set(own, (t = { ...LINE_TUNING, ...own }));
  return t;
}
