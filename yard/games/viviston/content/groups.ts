// Who stands together. Each group is two or three questions that pull against each other; the line above it says how.

import type { Group } from "../rules/types.ts";

const fight = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "fight", foes });
const soft = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "fight", soft: true, foes });
const hard = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "hard", foes });
const boss = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "boss", foes });

export const GROUPS: Readonly<Record<string, Group>> = {
  // One fires while the other loads: the same hand can't sleep on either.
  lanesTurnAbout: soft(1, "picket", "picket"),
  // Two that must be hit, and one who keeps what is thrown until a hand is on it.
  lanesSaucepans: soft(1, "bumboat", "greaser", "greaser"),
  // The Limpet wants a hand prised free, the Tagalong wants the Picket held, and the Picket says when.
  lanesStuck: soft(1, "limpet", "picket", "tagalong"),
  // What stops the Picket's shot is what the Bailiff takes. Hold the big one and the small one is in reach.
  lanesReceipt: soft(1, "bailiff", "picket", "tagalong"),
  // Break the small ones loose and the Wrecker grows; and they are only in reach while it is held.
  lanesScrap: fight(1, "wrecker", "tagalong", "tagalong"),
  // Something to throw that grows, and two to throw it at.
  lanesHotPotato: fight(1, "picket", "fireship", "picket"),
  // The Greaser's wreck is always loose, and the Wrecker is waiting for it.
  lanesSlippery: fight(1, "greaser", "picket", "wrecker"),
  // Everything to do with a Fireship is a thing let go of; one takes what is held, one what isn't.
  lanesFinders: fight(1, "bailiff", "fireship", "wrecker", "tagalong"),
  // Two hands go to free two hands, and one gun or the other fires every turn.
  lanesShortHanded: fight(1, "limpet", "picket", "limpet", "picket"),
  // Throwing needs hands and the Limpet has the best one.
  lanesButterfingers: fight(1, "limpet", "greaser", "greaser"),
  // Hold the harmless one or throw nothing; hold the big one or reach nobody.
  lanesNothingToday: fight(1, "bumboat", "picket", "tagalong", "picket"),
  // What holds the Picket still is what the Bailiff takes, and the Greaser can't be held at all.
  lanesInventory: fight(1, "bailiff", "greaser", "picket"),

  seenAndNotHeard: hard(1, "seenAndNotHeard"),
  ifEveryoneDidThat: hard(1, "ifEveryoneDidThat"),
  handsToYourself: hard(1, "handsToYourself"),

  usualChannels: boss(1, "usualChannels"),

  // One hull can't be finished alone, and hands are in one place.
  ringBothEnds: soft(2, "boom", "boom"),
  // Two take turns and the one with no gun doubles whoever's turn it is.
  ringLoudhailer: soft(2, "picket", "bosun", "picket"),
  // The lid wants a hand that stays, and the other wants everything thrown.
  ringBoilingOver: soft(2, "kettle", "greaser"),
  // It takes the strong hand that would have shifted it out of the small one's way.
  ringPressed: soft(2, "pressBoat", "tagalong"),
  // A hand has to stay on the lid, and hands that stay are what the other cuts.
  ringLidAndScissors: fight(2, "kettle", "cutter"),
  // More of them every turn, and every one of them fires twice.
  ringAllAtOnce: fight(2, "loft", "bosun"),
  // Hands for the holes in her, or hands for the one that can't be thrown at.
  ringDoorPolicy: fight(2, "tick", "bouncer"),
  // Wounds must be held shut, and the hand that holds is cut.
  ringOpenWounds: fight(2, "tick", "cutter", "picket"),
  // A hand on each hull, and scissors.
  ringThreeEnds: fight(2, "boom", "cutter", "boom"),
  // One wants to be grabbed and takes the hand that would do it; the other can only be grabbed.
  ringHandsOnly: fight(2, "pressBoat", "bouncer"),
  // One gets worse if it's left and one gets worse if it's hurried.
  ringNoHurry: fight(2, "kettle", "loft"),
  // The one that isn't shooting, the one that drinks, and the one that has to be held.
  ringEveryTwice: fight(2, "bouncer", "bosun", "tick"),

  knowYourStation: hard(2, "turretA", "turretB", "turretC", "turretD", "knowYourStation"),
  thankYouForWaiting: hard(2, "thankYouForWaiting"),
  leastSaid: hard(2, "leastSaid"),

  properDistance: boss(2, "properDistance", "cable"),

  // One isn't shooting at us, and the other will only have one hand a turn.
  roadsWhoseTrouble: soft(3, "monitor", "duellist"),
  // What one hand a turn can do to it, the other one mends.
  roadsVisitingHours: soft(3, "hospital", "duellist"),
  // Break the one that's putting the lights out, and the other one starts.
  roadsStandingBy: soft(3, "relief", "monitor"),
  // A hand left in the door is a hand that isn't after our containers.
  roadsMindTheDoor: soft(3, "oyster", "lighter"),
  // Three turns until it arrives, and no hand can stop it until three have shifted something else.
  roadsRoadworks: fight(3, "blockship", "ram"),
  // Something is coming for more than we can take, and what we'd put in the way is being taken.
  roadsRemovals: fight(3, "ram", "lighter"),
  // Whichever breaks first is done again: a great blow, or a thief.
  roadsHandover: fight(3, "relief", "ram", "lighter"),
  // It can only be hurt every second turn, and it's mended in between.
  roadsPatience: fight(3, "hospital", "oyster", "monitor"),
  // Two that want one good hand each, every turn.
  roadsSeconds: fight(3, "duellist", "duellist"),
  // Hands can't reach the one that wants one, and the city pays while they haul.
  roadsQueue: fight(3, "blockship", "duellist", "monitor"),
  // Wait for the one that opens, and the one that waits is waiting for us.
  roadsNightShift: fight(3, "relief", "oyster", "duellist"),
  // Hold the one that mends, or break it and have it done by somebody who can be hurt.
  roadsSecondOpinion: fight(3, "hospital", "relief", "lighter"),

  lightsOutAtNine: hard(3, "lightsOutAtNine"),
  wipeYourFeet: hard(3, "wipeYourFeet"),
  weDontDoThatHere: hard(3, "weDontDoThatHere"),

  everythingInItsPlace: boss(3, "everythingInItsPlace", "station", "station", "station", "station"),
};
