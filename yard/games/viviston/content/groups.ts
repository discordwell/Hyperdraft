// Who stands together. Each group is two or three questions that pull against each other; the line above it says how.

import type { FoeKind } from "../fight/types.ts";
import type { Group } from "../rules/types.ts";
import * as ALL from "./foes/index.ts";

const fight = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "fight", foes });
/**
 * One that may stand where she comes first (rules/chart.ts, `gentle`). In act 1 three of them can be the very first fight of a run: an ordinary beginner (`FAIR` in
 * fight/players.ts) seldom loses those on Hard (asked for so, 2026-12-24), and they leave whoever wins with containers, parts and wrecks for the prison ship that may come
 * next (asked for so, 2026-12-25). players/firstfight.ts counts both.
 */
const soft = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "fight", soft: true, foes });
const hard = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "hard", foes });
const boss = (act: number, ...foes: readonly string[]): Group => ({ act, rank: "boss", foes });

/** The ship at this place of the group comes on this turn, and is seen from the start as an outline (asked for so, 2026-12-23). */
const later = (group: Group, foe: number, turn: number): Group => ({ ...group, arrives: [{ foe, turn }] });

/** On Hard these stand there instead, and those named come with their turn (asked for so, 2026-12-24). `ready`: with a blow that lands in that turn, for one whose blow takes turns to come; one that loads by turns is given the turn it strikes in. */
export const onHard = (group: Group, foes: readonly string[], ...arrives: readonly (readonly [foe: number, turn: number, how?: "ready"])[]): Group => ({ ...group, hard: { foes, ...(arrives.length === 0 ? {} : { arrives: arrives.map(([foe, turn, how]) => ({ foe, turn, ...(how === "ready" ? { ready: true as const } : {}) })) }) } });

const DEALT: Readonly<Record<string, Group>> = {
  // Three plain corvettes, for the trial of the new look alone (asked for so, 2026-12-23): of no act, so no chart draws it.
  lookThree: fight(0, "picket", "picket", "picket"),
  // One fires while the other loads: the same hand can't sleep on either. It costs who knows nothing the most and who knows how a ship is caught nothing: never the first (asked for so, 2026-12-24).
  // On Hard a Bailiff comes on turn 2 and takes what holds one of them (asked for so, 2026-12-25).
  lanesTurnAbout: { ...onHard(soft(1, "picket", "picket"), ["picket", "picket", "bailiff"], [2, 2]), late: 1 },
  // Two that must be hit, and one who keeps what is thrown until a hand is on it.
  // With a find from one wreck the quick player (fight/players.ts) still loses it more than one time in three (asked for so, 2026-12-23).
  lanesSaucepans: { ...fight(1, "bumboat", "grinder", "grinder"), late: 2 },
  // The Limpet wants a hand prised free, the Tagalong wants the Picket held, and the Picket says when.
  lanesStuck: fight(1, "limpet", "picket", "tagalong"),
  // What stops the Picket's shot is what the Bailiff takes. Hold the big one and the small one is in reach.
  lanesReceipt: later(soft(1, "bailiff", "picket", "tagalong"), 2, 3),
  // Break the small ones loose and the Wrecker grows; and they are only in reach while it is held.
  lanesScrap: later(fight(1, "wrecker", "tagalong", "tagalong"), 2, 3),
  // Something to throw that grows, and two to throw it at.
  lanesHotPotato: later(fight(1, "picket", "fireship", "picket"), 2, 3),
  // One comes at the same bay every turn, one every other turn, and whatever breaks loose the third hits her with.
  lanesSlippery: fight(1, "grinder", "picket", "wrecker"),
  // Everything to do with a Fireship is a thing let go of; one takes what is held, one what isn't.
  lanesFinders: soft(1, "bailiff", "fireship", "wrecker"),
  // It takes hands to free a hand, and one gun or the other fires every turn.
  lanesShortHanded: fight(1, "limpet", "picket", "picket"),
  // Each grinds deeper until it is caught, and the Boarder has the best hand.
  // With a find from one wreck the quick player loses it every second time (asked for so, 2026-12-23).
  lanesButterfingers: { ...fight(1, "limpet", "grinder", "grinder"), late: 2 },
  // Hold the harmless one or throw nothing; hold the big one or reach nobody.
  lanesNothingToday: later(soft(1, "bumboat", "picket", "tagalong"), 2, 3),
  // What stands before the Grinder is what the Snatcher takes, or a hand has to stay on it. Never the first: with the Picket late a beginner loses it, and with the
  // Greaser late it cost little blood and most of her containers, and the prison ship after it killed whoever knew the game (asked for so, 2026-12-25).
  // On Hard a second Picket comes on turn 5, for whoever has let the others stand. On turn 3 or 4 it ended one first run in seven that met it (asked for so, 2026-12-25).
  lanesInventory: { ...onHard(later(soft(1, "bailiff", "grinder", "picket"), 2, 3), ["bailiff", "grinder", "picket", "picket"], [2, 3], [3, 5]), late: 1 },

  seenAndNotHeard: hard(1, "seenAndNotHeard"),
  ifEveryoneDidThat: hard(1, "ifEveryoneDidThat"),
  handsToYourself: hard(1, "handsToYourself"),

  usualChannels: boss(1, "usualChannels"),
  // The hands that hold it off are the ones that close wounds.
  capstan: boss(1, "capstan", "chain"),
  // Twelve small ones by threes, on turns 1 to 4, on Regular and on Hard: by fours it ended two of three first runs that were lost in act 1 (asked for so, 2026-12-25).
  muster: { ...boss(1, ...Array.from({ length: 12 }, () => "muster")), arrives: Array.from({ length: 9 }, (_, i) => ({ foe: 3 + i, turn: 2 + Math.floor(i / 3) })) },

  // One hull can't be finished alone, and hands are in one place.
  // On Hard there are three, and one that breaks alone comes back: two have to break in one turn (asked for so, 2026-12-24).
  ringBothEnds: onHard(soft(2, "boom", "boom"), ["boom", "boom", "boom"], [2, 3]),
  // Two take turns and the one with no gun doubles whoever's turn it is.
  // On Hard one drinks and burns, another comes on turn 2, and all they do they do twice, caught or not: hold the one that pays them (asked for so, 2026-12-25; whose ships they are, 2026-12-26).
  ringLoudhailer: onHard(soft(2, "picket", "bosun", "picket"), ["tick", "bosun", "picket", "picket"], [2, 2], [3, 3]),
  // The one wants every hand on it at once, and the other can't be held at all. No fight to come first: what it asks for is to be found on the way to it (asked for so, 2026-12-24).
  // On Hard there are two of those (asked for so, 2026-12-24), the second from turn 3 on (counted, asked for so, 2026-12-25).
  ringBoilingOver: onHard(fight(2, "kettle", "greaser"), ["kettle", "greaser", "greaser"], [2, 2]),
  // It takes the strong hand that would have shifted it out of the small one's way.
  // On Hard a second pair of them: whoever is not caught first strikes with her own grip (asked for so, 2026-12-24). The last comes on turn 3 (counted, asked for so, 2026-12-25).
  ringPressed: onHard(soft(2, "pressBoat", "tagalong"), ["pressBoat", "tagalong", "tagalong", "pressBoat"], [3, 3]),
  // It takes every hand to catch the one, and the strongest of them is what the other takes.
  // On Hard one that can't be reached until the largest is caught comes on turn 3. A Swift came then as well, and that ended half of all first runs that met it (counted, asked for so by the lead, 2026-12-26).
  ringLidAndScissors: onHard(fight(2, "kettle", "pressBoat"), ["kettle", "pressBoat", "tagalong"], [2, 3]),
  // More of them every turn, every one of them fires twice, and the hand that would hold the one that sends them is taken.
  ringAllAtOnce: fight(2, "loft", "bosun", "pressBoat"),
  // One large blow breaks the one, and the hand that is large enough for it is what the other cuts (asked for so, 2026-12-24).
  ringDoorPolicy: fight(2, "bouncer", "cutter"),
  // Wounds must be held shut, and the hand that holds is cut.
  ringOpenWounds: later(fight(2, "tick", "cutter", "picket"), 2, 3),
  // A hand on each hull, and scissors.
  ringThreeEnds: later(fight(2, "boom", "cutter", "boom"), 1, 3),
  // One wants a single large hand, and the other sits on whichever hand is there (asked for so, 2026-12-24).
  ringHandsOnly: fight(2, "bouncer", "limpet"),
  // One gets worse until it's caught and one gets worse if it's hurried.
  ringNoHurry: fight(2, "kettle", "loft"),
  // The one that only a large blow breaks, the one that fires every other turn, and the one that has both strike twice. A Leech burned and drank there until the Anvil asked for something: that was one demand too many (asked for so, 2026-12-24).
  ringEveryTwice: later(fight(2, "bouncer", "bosun", "picket"), 2, 3),

  knowYourStation: hard(2, "turretA", "turretB", "turretC", "turretD", "knowYourStation"),
  thankYouForWaiting: hard(2, "thankYouForWaiting"),
  leastSaid: hard(2, "leastSaid"),

  properDistance: boss(2, "properDistance", "cable"),
  orchard: boss(2, "orchard"),
  glasshouse: boss(2, "glasshouse"),

  // By the Roads she has a way of doing things. Each of these takes one away, and there is a way round each.
  // Many small hands: one is a hand a turn, and the other costs us while we send them.
  // On Hard two strike many small blows, and one has them strike twice, caught or not: hold that one, or be hit by whoever you hold (asked for so, 2026-12-25).
  roadsWhoseTrouble: onHard(later(soft(3, "monitor", "duellist", "duellist"), 2, 3), ["monitor", "bosun", "lighter", "duellist"], [3, 3]),
  // A little hurt every turn: it is mended. Hold the one that mends, or do it all at once; and one of the two it mends fires meanwhile.
  // On Hard all three are there at once (asked for so, 2026-12-25). The one that never strikes stands last: beside it another's blows lay on its wings.
  roadsVisitingHours: onHard(later(soft(3, "hospital", "monitor", "lighter"), 2, 3), ["monitor", "lighter", "hospital"]),
  // Whatever is broken first goes on. Break the one that only waits, or choose which trouble to have twice.
  roadsStandingBy: soft(3, "relief", "monitor", "lighter"),
  // Throwing: shut, nothing we throw hurts them, they open in turns, and what we'd throw is being taken.
  roadsMindTheDoor: later(soft(3, "oyster", "oyster", "lighter"), 1, 4),
  // Hands can't get past the one, another takes the strongest of them, and behind them the city goes dark. An Anvil stood here until small hurts did nothing to it: beside three others it took twice the blood (2026-12-24).
  roadsRoadworks: later(fight(3, "blockship", "ram", "pressBoat", "monitor"), 2, 4),
  // Standing behind our containers: something comes for more than they stop, and they are being taken.
  // On Hard the Barrier comes in on turn 2, here and in two more: hands reach nobody else until it is hauled away, and it need not be broken (asked for so, 2026-12-24).
  roadsRemovals: onHard(later(fight(3, "ram", "lighter", "monitor"), 1, 3), ["ram", "lighter", "monitor", "blockship"], [1, 3], [3, 2]),
  // Finishing one before the other: whichever breaks first is done again.
  // On Hard the Barrier has to be gone by the turn the Maul comes, for that one strikes at once (asked for so, 2026-12-24).
  roadsHandover: onHard(later(fight(3, "relief", "ram", "lighter"), 2, 3), ["relief", "lighter", "ram", "blockship"], [2, 3, "ready"], [3, 2]),
  // Holding on to things: what we've held longest is taken, a door wants a hand that stays, and the strongest hand is taken.
  // On Hard a Maul strikes on turn 2: the hands that would stay are wanted elsewhere (asked for so, 2026-12-24).
  roadsPatience: onHard(later(fight(3, "hospital", "oyster", "bailiff", "pressBoat"), 3, 3), ["hospital", "oyster", "bailiff", "ram"], [3, 2, "ready"]),
  // One great hand: two ships want it every turn, and the third takes it. Once that one and the plain one are broken, both are gone with their wrecks.
  // On Hard whoever is caught strikes too while the Magpie isn't, and the hand that would hold that one is taken (asked for so, 2026-12-25).
  roadsSeconds: onHard(later(fight(3, "duellist", "pressBoat", "duellist", "picket"), 2, 3), ["duellist", "bosun", "pressBoat", "lighter"], [3, 2]),
  // Doing it all in the first two turns: three hands have to haul before anybody can be reached.
  roadsQueue: fight(3, "blockship", "duellist", "monitor"),
  // Waiting for the right moment: there is one that opens every second turn, and one that takes its place.
  roadsNightShift: onHard(later(fight(3, "relief", "oyster", "duellist"), 2, 3), ["relief", "oyster", "duellist", "blockship"], [2, 3], [3, 2]),
  // Leaving wounds for later: one drinks them, and another mends it besides.
  // On Hard two of them drink, caught or not: close the wounds, or hurry and leave them (asked for so, 2026-12-25).
  roadsSecondOpinion: onHard(fight(3, "hospital", "tick", "lighter"), ["hospital", "tick", "tick", "lighter"], [3, 2]),

  lightsOutAtNine: hard(3, "lightsOutAtNine"),
  wipeYourFeet: hard(3, "wipeYourFeet"),
  weDontDoThatHere: hard(3, "weDontDoThatHere"),
  // Two turns that nobody disturbs, then a blow as large as what is left of it, and once more. One of the last ships until 2026-12-26: a saved run may still go to it at the way out.
  sentence: hard(3, "sentence"),

  appeal: { ...boss(3, "appeal"), back: ["picket", "cutter", "monitor"] },
  // Talok, his two friends from the first turn, and whoever he calls: whom she goes for first is hers to choose (asked for so, 2026-12-26).
  talok: boss(3, "talok", "ram", "lighter"),
  everythingInItsPlace: boss(3, "everythingInItsPlace", "station", "station", "station", "station", "station"),
};

/** Which ship of a group asks for something stands on the ship (`FoeKind.asks`): the chart deals the groups out by it (rules/chart.ts, `ASKED`). */
const KIND = ALL as unknown as Readonly<Record<string, Partial<FoeKind>>>;
export const GROUPS: Readonly<Record<string, Group>> = Object.fromEntries(Object.entries(DEALT).map(([id, g]) => { const asks = g.foes.find((f) => KIND[f]?.asks !== undefined); return [id, asks === undefined ? g : { ...g, asks }]; }));
