// Who stands together. Each group is two or three questions that pull against each other; the line above it says how.

import type { Group } from "../rules/types.ts";

const fight = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "fight", foes });
/** One that may stand where she comes first (rules/chart.ts, `gentle`). In act 1 they are the four that cost the dullest players least. */
const soft = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "fight", soft: true, foes });
const hard = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "hard", foes });
const boss = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "boss", foes });
/** The last one named is not there at first: it comes with this turn (asked for so, 2026-12-23: in about every third fight, so that not all of it is over in the first two turns). Rather a heavy one that beats than one that cuts. */
const later = (turn: number, group: Group): Group => ({ ...group, arrives: { foe: group.foes.length - 1, turn } });

export const GROUPS: Readonly<Record<string, Group>> = {
  // Three plain corvettes, for the trial of the new look alone (asked for so, 2026-12-23): of no act, so no chart draws it.
  lookThree: fight(0, "picket", "picket", "picket"),
  // One fires while the other loads: the same hand can't sleep on either.
  lanesTurnAbout: soft(1, "picket", "picket"),
  // Two that must be hit, and one who keeps what is thrown until a hand is on it.
  // With a find from one wreck the quick player (fight/players.ts) still loses it more than one time in three (asked for so, 2026-12-23).
  lanesSaucepans: { ...fight(1, "bumboat", "greaser", "greaser"), late: 2 },
  // The Limpet wants a hand prised free, the Tagalong wants the Picket held, and the Picket says when.
  lanesStuck: fight(1, "limpet", "picket", "tagalong"),
  // What stops the Picket's shot is what the Bailiff takes. Hold the big one and the small one is in reach.
  lanesReceipt: later(3, soft(1, "bailiff", "picket", "tagalong")),
  // Break the small ones loose and the Wrecker grows; and they are only in reach while it is held.
  lanesScrap: fight(1, "wrecker", "tagalong", "tagalong"),
  // Something to throw that grows, and two to throw it at.
  lanesHotPotato: later(4, fight(1, "picket", "fireship", "picket")),
  // The Greaser's wreck is always loose, and the Wrecker is waiting for it.
  lanesSlippery: later(3, fight(1, "greaser", "picket", "wrecker")),
  // Everything to do with a Fireship is a thing let go of; one takes what is held, one what isn't.
  lanesFinders: fight(1, "bailiff", "fireship", "wrecker"),
  // It takes hands to free a hand, and one gun or the other fires every turn.
  lanesShortHanded: fight(1, "limpet", "picket", "picket"),
  // Throwing needs hands and the Limpet has the best one.
  // With a find from one wreck the quick player loses it every second time (asked for so, 2026-12-23).
  lanesButterfingers: later(3, { ...fight(1, "limpet", "greaser", "greaser"), late: 2 }),
  // Hold the harmless one or throw nothing; hold the big one or reach nobody.
  lanesNothingToday: soft(1, "bumboat", "picket", "tagalong"),
  // What holds the Picket still is what the Bailiff takes, and the Greaser can't be held at all.
  lanesInventory: soft(1, "bailiff", "greaser", "picket"),

  seenAndNotHeard: hard(1, "seenAndNotHeard"),
  ifEveryoneDidThat: hard(1, "ifEveryoneDidThat"),
  handsToYourself: hard(1, "handsToYourself"),

  usualChannels: boss(1, "usualChannels"),

  // One hull can't be finished alone, and hands are in one place.
  ringBothEnds: soft(2, "boom", "boom"),
  // Two take turns and the one with no gun doubles whoever's turn it is.
  ringLoudhailer: later(3, soft(2, "picket", "bosun", "picket")),
  // The lid wants a hand that stays, and the other wants everything thrown.
  ringBoilingOver: soft(2, "kettle", "greaser"),
  // It takes the strong hand that would have shifted it out of the small one's way.
  ringPressed: soft(2, "pressBoat", "tagalong"),
  // A hand has to stay on the lid, and hands that stay are what the other cuts.
  ringLidAndScissors: fight(2, "kettle", "cutter"),
  // More of them every turn, every one of them fires twice, and the hand that would hold the one that sends them is cut.
  ringAllAtOnce: fight(2, "loft", "bosun", "cutter"),
  // Hands for the holes in her, or hands for the two that can't be thrown at.
  ringDoorPolicy: later(3, fight(2, "bouncer", "tick", "bouncer")),
  // Wounds must be held shut, and the hand that holds is cut.
  ringOpenWounds: fight(2, "tick", "cutter", "picket"),
  // A hand on each hull, and scissors.
  ringThreeEnds: fight(2, "boom", "cutter", "boom"),
  // Two want to be grabbed and take the hands that would do it; the third can only be grabbed.
  ringHandsOnly: later(4, fight(2, "pressBoat", "bouncer", "pressBoat")),
  // One gets worse if it's left and one gets worse if it's hurried.
  ringNoHurry: fight(2, "kettle", "loft"),
  // The one that isn't shooting, the one that drinks, and the one that has to be held.
  ringEveryTwice: later(3, fight(2, "bosun", "tick", "bouncer")),

  knowYourStation: hard(2, "turretA", "turretB", "turretC", "turretD", "knowYourStation"),
  thankYouForWaiting: hard(2, "thankYouForWaiting"),
  leastSaid: hard(2, "leastSaid"),

  properDistance: boss(2, "properDistance", "cable"),

  // By the Roads she has a way of doing things. Each of these takes one away, and there is a way round each.
  // Many small hands: one is a hand a turn, and the other costs us while we send them.
  roadsWhoseTrouble: soft(3, "monitor", "duellist"),
  // A little hurt every turn: it is mended. Hold the one that mends, or do it all at once; and one of the two it mends fires meanwhile.
  roadsVisitingHours: soft(3, "hospital", "monitor", "picket"),
  // Whatever is broken first goes on. Break the one that only waits, or choose which trouble to have twice.
  roadsStandingBy: later(3, soft(3, "relief", "monitor", "lighter")),
  // Throwing: shut, nothing we throw hurts them, both open in the same turn, and what we'd throw is being taken.
  roadsMindTheDoor: soft(3, "oyster", "lighter", "oyster"),
  // Throwing again: hands can't get past the one, what we throw past it another sends back, and behind them the city goes dark.
  roadsRoadworks: later(4, fight(3, "blockship", "bouncer", "monitor", "ram")),
  // Standing behind our containers: something comes for more than they stop, and they are being taken.
  roadsRemovals: later(4, fight(3, "lighter", "monitor", "ram")),
  // Finishing one before the other: whichever breaks first is done again.
  roadsHandover: fight(3, "relief", "ram", "lighter"),
  // Holding on to things: what we've held longest is taken, a door wants a hand that stays, and hands that stay are cut.
  roadsPatience: fight(3, "hospital", "oyster", "bailiff", "cutter"),
  // One great hand: two ships want it every turn, and the third cuts it. Once that one and the plain one are broken, both are gone with their wrecks.
  roadsSeconds: later(3, fight(3, "duellist", "cutter", "picket", "duellist")),
  // Doing it all in the first two turns: three hands have to haul before anybody can be reached.
  roadsQueue: fight(3, "blockship", "duellist", "monitor"),
  // Waiting for the right moment: there is one that opens every second turn, and one that takes its place.
  roadsNightShift: fight(3, "relief", "oyster", "duellist"),
  // Leaving wounds for later: two drink them, and another mends them besides.
  roadsSecondOpinion: fight(3, "hospital", "tick", "lighter", "tick"),

  lightsOutAtNine: hard(3, "lightsOutAtNine"),
  wipeYourFeet: hard(3, "wipeYourFeet"),
  weDontDoThatHere: hard(3, "weDontDoThatHere"),

  everythingInItsPlace: boss(3, "everythingInItsPlace", "station", "station", "station", "station"),
};
