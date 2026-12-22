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
  // Two want what is held, and one can't be.
  lanesInventory: fight(1, "bailiff", "greaser", "picket", "greaser"),

  seenAndNotHeard: hard(1, "seenAndNotHeard"),
  ifEveryoneDidThat: hard(1, "ifEveryoneDidThat"),
  handsToYourself: hard(1, "handsToYourself"),

  usualChannels: boss(1, "usualChannels"),
};
