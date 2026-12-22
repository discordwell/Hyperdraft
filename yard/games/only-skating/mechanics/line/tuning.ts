// The line's numbers and switches at the draft numbers of docs/yard/only-skating/mechanic/synthesis.md (round 5:
// sections 2.3 to 2.5, 2.9, 3, 6.3) and the session attempt's rules (attempts/session/rules.json). A3 and A6 set the
// game's numbers; these are the probe's. The pack states every key under `content.tuning.mech.line`, so an override or a
// fork's arm reaches each by path; the module reads them through `lineTuning`, never from this constant. Owned by the T4
// architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { LineTuning, SkateGameTuning } from "../types.ts";

export const LINE_TUNING: LineTuning = {
  // The switch (synthesis 3): the session arm is built first; the variant `codex` sets this and the debt's together.
  bargain: "session",
  // 2026-12-13, LN263 and LN264 (and LN605, 2026-12-19): the owner's 720 at four spins, built first exactly as given.
  seven20: 4,
  spin: {
    // 2026-12-19, LN605: the owner's figures, built as given in the session arm: x1.25, x1.5, x1.75, x4 at the 720, a
    // half more each spin after. The codex arm halves them (its attempt's own move, attempts/codex/DESIGN.md).
    session: { plain: { step: 0.25, at720: 4, past: 0.5 }, spot: { step: 1 / 3, at720: 14 / 3, past: 2 / 3 } },
    // 2026-12-19, LN618: a spin spot's step is a third, two thirds past the 720; the codex arm's a sixth, then a third.
    codex: { plain: { step: 0.125, at720: 2, past: 0.25 }, spot: { step: 1 / 6, at720: 7 / 3, past: 1 / 3 } },
  },
  // 2026-12-20, LN665 and LN666 (LN669): the owner's additions, built as given in both arms. Each trick on the bar adds
  // 0.25 to the multiplier, and a bar of two kinds 0.5 more, of three 1, of all four 2, on top of spin's own figure.
  adds: { perTrick: 0.25, kinds: [0, 0, 0.5, 1, 2] },
  // The last fight's crowd: a line's first trick of the kind she called adds this, the second twice it, the third three times, with no limit.
  crowd: { step: 0.25 },
  // 2026-12-19, LN619: the closing-in hit 2, then 4, 8, 16, built as given; counted from her last landing (LN180).
  closing: { first: 2, times: 2 },
  // 2.4: a wipe-out costs 4 more health and one energy next turn.
  wipeOut: { hp: 4, energy: 1 },
  // Out of a grab and on with the ride: a price each kind of deck can pay in its own coin, Grip or a fall.
  tearLoose: { grip: 2 },
  // 2026-12-19, LN618: the spots' bonuses as given (2.9).
  spot: { grindBlock: 3, flipSaves: 1, handsOff: 1, ultimateExtra: 1 },
  // Synthesis 3, the codex arm: each symbol of the longest kind adds 4 times its length, 6 more beside a second kind, 28
  // more for each turn ridden; riding with two of a kind gives 5 Block once a line.
  codex: { lengthPer: 4, secondKind: 6, perRide: 28, twoOfKindBlock: 5 },
  // The golden hand: five tricks in a line, a finger each. About twice in a usual run, more often in one drafted for
  // tricks (players/hand.ts measures it).
  hand: { tricks: 5, coin: 20 },
  // 2.10 (LN614, LN620): Velvet stops at 1.
  velvetFloor: 1,
  // 6.3's fourteen parts, the line's numbers.
  parts: {
    bellMetal: 1,
    slatePer: 3,
    organTrucks: 4,
    wheelsShare: 0.25,
    crackedDeck: 2,
    wirePads: 10,
    shrineNose: 6,
    brassKicktail: 3,
    toeCaps: 20,
    nightWheels: 3,
    marbleBearings: 20,
    patchworkDeck: 15,
    patchworkFour: 40,
    trenchWheels: 20,
    // The codex arm's Dark God's Wheels (attempts/codex/rules.json `parts`): 2 more energy on each fight's first turn.
    codexWheels: 2,
    flatCost: 1,
    strongbox: 1,
    strongboxPer: 2,
    strongboxOver: 150,
    bailPer: 3,
    cargoFewer: 1,
    bloodPer: 3,
    stickerCoin: 25,
    stickerEnergy: 2,
    boltsTimes: 2,
    timesMost: 4,
    timesRide: 5,
    cleaver: 15,
    halo: 1,
    thinDraw: 2,
    thinHealth: 25,
    pitTimes: 4,
    heavyPoints: 15,
    heavyCost: 2,
    kicker: 3,
    looseEnergy: 1,
    twoTone: 1.5,
    notch: 3,
    hatPer: 2,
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
