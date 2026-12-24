// The Dread: Creeped Out, Fright that lands again every turn (synthesis 5.6; L122): P-dread's cards (A3 r1, 2026-12-17;
// the run's results/A3/r1/p1/author-6-p-dread.md). Each card is written at the shape content/pool/skeleton.ts gives it,
// with the synthesis's draft numbers as its fixer amended them (results/A3/r1/p0/fixer.md, F2: Ghost Story, Contagious
// and Double Feature carry a floor). Every number is a draft number, set high so tuning comes down from strong.
//
// What each word does is ops/dread.ts's: `creep` gives Creeped Out, which lands as Fright with his first card each turn
// and stays until the thing is shut in; the rest make it, multiply it, read it or cash it in.

import type { Kind } from "../kind.ts";
import { block, c, face } from "../kind.ts";

export const DREAD_KINDS = {
  // Makers: once on one thing, and spread on the room.
  under_bed: { name: "Under the Bed", group: "dread", route: "dread", role: "maker", aimed: true, rarity: "common", base: face(0, c("creep", 4), c("scare", 2)), upgraded: face(0, c("creep", 4), c("scareByCreep", 100)) },
  // 2026-12-22 (the cards round, 2a): a quiet turn pays.
  cold_spot: { name: "Cold Spot", group: "dread", route: "dread", role: "maker", aimed: false, rarity: "common", base: face(0, c("creepByQuiet", 2)), upgraded: face(0, c("creepByQuiet", 1)) },
  // The room's multiplier, behind a small scare. 2026-12-23: it frightened 7 and gave the others Creeped Out 2 [4]; it doubles, so
  // that a Creeped Out deck of ordinary luck stands at the Gate as the other kinds do.
  look_behind: { name: "Look Behind You", group: "dread", route: "dread", role: "multiplier", aimed: true, rarity: "common", base: face(1, c("scare", 5), c("doubleCreepLoose")), upgraded: face(1, c("scare", 9), c("doubleCreepLoose")) },
  // A maker every turn: each landing first adds its number on every loose thing.
  overnight: { name: "Overnight Challenge", group: "dread", route: "dread", role: "maker", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(2, c("haunt", 1)), upgraded: face(2, c("hauntTwo", 1)) },
  // The multiplier on one thing: its stack doubles.
  night_terrors: { name: "Night Terrors", group: "dread", route: "dread", role: "multiplier", aimed: true, rarity: "uncommon", base: face(0, c("creep", 2), c("doubleCreep")), upgraded: face(0, c("creep", 4), c("doubleCreep")) },
  // The cash-in: three times the room's stacks now, and then they are gone (B9). As asked, 2026-12-24: it stays until it is
  // played, since when to let it go is its question, and puts up no bars for what it runs in.
  // 2026-12-22: it waits in his hand for the stack, and its floor of Creeped Out 1 went for the words that say so. Drawn on a
  // young stack it was played for nothing or lost.
  flicker: { name: "Lights Flicker", group: "dread", route: "dread", role: "converter", aimed: false, pocket: true, rarity: "uncommon", base: face(1, c("tickNow", 300)), upgraded: face(1, c("tickNow", 400)) },
  // 2026-12-24: the harder it is about to hit, the more it is frightened, so the worst thing of the room is the one to aim
  // it at, on the turn it hits. It read the Chills on its thing, as Something Under the Bed does. Quiet, so on a thing that
  // only winds up it does nothing, and its number says so.
  boo: { name: "Boo!", group: "dread", route: "dread", role: "reader", aimed: true, rarity: "uncommon", base: face(0, c("scareByBlow", 1)), upgraded: face(0, c("scareByBlow", 2)) },
  // Fright now into Fright every turn: the bridge from any deck that frightens (F2: a reader with its floor first).
  ghost_story: { name: "Ghost Story", group: "dread", route: "dread", role: "reader", aimed: false, rarity: "uncommon", base: face(0, c("creepLoose", 1), c("creepByFright", 50)), upgraded: face(0, c("creepLoose", 2), c("creepByFright", 75)) },
  // 2026-12-24: it gave a thing Creeped Out 3 [5] and made it Jumpy. The other side of Cardboard Box: a hand kept to one thing
  // frightens the rest as well. Quiet, so that it works on the turn it is played. Its price is the place: what it brings to
  // its nerve stands in the cage as the door is judged, with no card left to put up bars.
  monster_vents: { name: "Monster in the Vents", group: "dread", route: "dread", role: "maker", aimed: false, usedUp: true, power: true, rarity: "uncommon", base: face(0, c("alone", 6)), upgraded: face(0, c("alone", 9)) },
  // Block from the room's stacks, which stay and keep landing (LN141: it pays twice, read first by the tuning).
  under_covers: { name: "Under the Covers", group: "dread", route: "dread", role: "reader", aimed: false, rarity: "uncommon", base: face(0, block(4), c("blockByCreep", 50)), upgraded: face(0, block(6), c("blockByCreep", 75)) },
  // One thing's stack, copied in part onto the rest of the room.
  across_hall: { name: "Pass It On", group: "dread", route: "dread", role: "reader", aimed: true, rarity: "uncommon", base: face(1, c("creep", 2), c("copyCreep", 50)), upgraded: face(1, c("creep", 3), c("copyCreep", 75)) },
  // Powers (used up, down for the fight; F4: each copy adds its act again).
  contagious: { name: "Contagious", group: "dread", route: "dread", role: "reader", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("contagion", 100), c("creepLoose", 1)), upgraded: face(1, c("contagion", 150), c("creepLoose", 1)) },
  // What stands grows more afraid of him each turn. 2026-12-22: it gave every loose thing Creeped Out 2 as a door shut, which
  // against one big thing is nothing, and one big thing is how a run ends: there the stack was 10 by the fifth turn, all
  // landings were 15% of the deck's Fright, and the kind won least of the six. It doubles what other cards put on and puts
  // on none itself, so it does nothing alone, and what lands past a nerve is panic on the bars.
  nightmare_fuel: { name: "Nightmare Fuel", group: "dread", route: "dread", role: "multiplier", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(2, c("creepGrows", 100)), upgraded: face(2, c("creepGrowsNow", 100)) },
  // B13: each landing lands once more for each copy down.
  double_feature: { name: "Double Feature", group: "dread", route: "dread", role: "multiplier", aimed: false, usedUp: true, power: true, rarity: "rare", base: face(1, c("creepLoose", 1), c("doubleTick")), upgraded: face(1, c("creepLoose", 3), c("doubleTick")) },
} as const satisfies Record<string, Kind>;
