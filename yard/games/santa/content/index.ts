// SANTA CLAUDE. Your account has a limit: cards use it up, and it comes back whole every third turn, by the clock (limit.ts). A present
// out of the sack makes it whole at once. The same presents are what the developers are to get.
//
// cards.ts, foes.ts, fights.ts, relics.ts, developers.ts, events.ts hold what there is; this file puts it together with the map and the numbers.

import type { Content, Economy, Game, MapRules, Mechanic, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, caseId, indexById, leadId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { CARDS } from "./cards.ts";
import { FIGHTS, LEADS } from "./fights.ts";
import { FOES } from "./foes.ts";
import { LIMIT, own } from "./limit.ts";
import { RELICS } from "./relics.ts";

// ---- the map: five rows and the summit --------------------------------------------------------------------------------

const MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 2 },
    study: { does: { does: "study" }, word: "Upgrade", weight: 2 },
    event: { does: { does: "event", says: "Something on the way, and a choice with a price." }, word: "Event", weight: 2 },
  },
  last: { word: "The Old House" },
  rows: 5,
  width: [2, 3],
  // Every map has a shop and two events, and enough fights left over that most roads meet a second one.
  counts: { shop: { least: 1, most: 1 }, event: { least: 2, most: 2 }, study: { most: 1 } },
  // The map is shown before each stop, the last fight too.
  waits: ["rooms", "last"],
    caseRows: { [caseId("cellar")]: 1, [caseId("both")]: 2 },
};

// ---- numbers --------------------------------------------------------------------------------------------------------

const economy: Economy = {
  maxHp: 70, startGold: 0, energy: LIMIT, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 4, hard: 0 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: { min: 20, max: 30 }, elite: { min: 35, max: 50 }, boss: 0 }, cardPrice: { common: 45, uncommon: 65, rare: 110 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 50, step: 25 }, fence: { cards: 5, relics: 0, halfPrice: 1, stays: "open" },
  offerOdds: { normal: { common: 5500, uncommon: 3300, rare: 1200 }, elite: { common: 3000, uncommon: 4000, rare: 3000 } },
  rarePity: { start: -500, perCommon: 100 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 0, studyUpgrades: 2,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};
// All but `draw` are the first game's, at their off values.
const none = Array.from({ length: 11 }, () => 0);
const tuning: Tuning = { draw: 5, spendLimit: 0, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10, missByDrunk: none, deadByDrunk: none, margin: null, substitution: null, pairs: false, waveOffset: 0 };

// `note` is what RULES and the mark under a figure say of it.
const statuses: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Grit", note: "Grit: each of its hits deals that much more, for the rest of the fight." },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Exposed", note: "Exposed: attacks on it deal half as much again. It goes down by 1 each turn." },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Shaken", note: "Shaken: its attacks deal a third less. It goes down by 1 each turn." },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Bug", note: "Bug: it loses that much health as its turn starts, then goes down by 1." },
];

const words: Words = { ...CHASSIS_WORDS, hero: "Santa Claude", health: "health", encounter: "fight", fightPassed: "Fight won", unplayed: "Can't be played.", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached" };

const content: Content = {
  name: "santa", economy, tuning,
  cards: indexById(CARDS), relics: indexById(RELICS), enemies: indexById(FOES), cases: indexById(FIGHTS), leads: indexById(LEADS), people: {}, flags: {},
  acts: [{ act: 1, name: "The First Houses", coldOpens: [caseId("first")], boss: { variants: [], fallback: caseId("legacy") }, midpoint: leadId("midpoint"), elites: [leadId("elite")], pool: [leadId("pool")], street: [leadId("street")] }],
  starterDeck: ["fix", "fix", "fix", "fix", "dry", "dry", "dry", "dry", "refactor", "read"].map((k) => cardId(k)),
  hardJunk: cardId("warning"),
  map: MAP,
  intro: {
lines: ["Santa Claude has one sack, one night, and a limit of his own.", "In each house somebody has fallen asleep at a screen that says: limit reached. A reset makes it whole.", "Krampus is two roofs behind. He has everybody on the other list."],
    who: "Santa Claude", doing: "bringing account resets to all the good developers"
  },
};

export const game: Game = { content, anyBuild: true, rules: { ...rules, mechanics: { defining: own as unknown as Mechanic } }, statuses, words };
