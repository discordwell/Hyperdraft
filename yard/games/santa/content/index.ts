// SANTA CLAUDE. Your account has a limit: cards use it up, and it comes back whole every third turn, by the clock (limit.ts). A present
// out of the sack makes it whole at once. The same presents are what the developers are to get.
//
// cards.ts, given.ts, foes.ts, fights.ts, relics.ts, developers.ts, events.ts hold what there is; this file puts it together with the map and the numbers.

import type { ActDef, BossDef, Content, Economy, Game, MapRules, Mechanic, NonEmpty, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, caseId, indexById, leadId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { CARDS } from "./cards.ts";
import { FIGHTS, LAST_FIGHTS, LEADS } from "./fights.ts";
import { FOES, LAST_FOES } from "./foes.ts";
import { GIVEN, forNow } from "./given.ts";
import * as green from "./green.ts";
import * as red from "./red.ts";
import { LIMIT, own } from "./limit.ts";
import { LAST_ACT } from "./night.ts";
import { REINDEER, RELICS } from "./relics.ts";

// ---- the map: eight rows and the last house -----------------------------------------------------------------------------

const EASY: readonly string[] = ["first", "clock"];
const MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "House", weight: 15 },
    hard: { does: { does: "fight", tier: "elite" }, word: "Hard house", weight: 5 },
    rest: { does: { does: "either", of: ["rest", "study"] }, word: "Time border", weight: 3 },
    shop: { does: { does: "fence" }, word: "Vending machine", weight: 2 },
    event: { does: { does: "event", says: "A skylight stands open. Something to choose, with its price beside it." }, word: "Skylight", weight: 3 },
  },
  last: { word: "The last house of the act", told: { ahead: [] } },
  rows: 8,
  width: [3, 4],
  // Two houses before anything else, no hard one before the fourth row, and a border before the last house.
  spacing: { from: { rest: 3, shop: 2, event: 2, hard: 3 }, beforeLast: ["rest"] },
  counts: { hard: { least: 4, most: 5 }, shop: { least: 2, most: 2 }, event: { least: 3, most: 4 }, rest: { least: 5, most: 6 } },
  once: true,
  shared: true,
  // The map is shown before each stop, the last fight too.
  waits: ["rooms", "last"],
  // The two easy ones come first, one after the other; everybody else from the third row on. In a later act one meets each alone before two together.
  caseRows: Object.fromEntries([...FIGHTS, ...green.FIGHTS, ...red.FIGHTS].filter((f) => f.tier === "normal").map((f) => [f.id, EASY.includes(f.id) ? EASY.indexOf(f.id) : [...green.ALONE, ...red.ALONE].includes(f.id) ? 0 : 2])),
};

// ---- numbers --------------------------------------------------------------------------------------------------------

const economy: Economy = {
  maxHp: 70, startGold: 0, energy: LIMIT, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 0, hard: 0 }, bossHealMissing: { regular: 6000, hard: 5000 }, restHeal: 3000,
  gold: { normal: { min: 20, max: 30 }, elite: { min: 35, max: 50 }, boss: 0 }, cardPrice: { common: 45, uncommon: 65, rare: 110 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 50, step: 25 }, fence: { cards: 5, relics: 0, halfPrice: 1, stays: "open" },
  offerOdds: { normal: { common: 5500, uncommon: 3300, rare: 1200 }, elite: { common: 3000, uncommon: 4000, rare: 3000 } },
  rarePity: { start: -500, perCommon: 100 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 1, studyUpgrades: 1,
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
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Fault", note: "Fault: it loses that much health as its turn starts, then goes down by 1." },
];

const words: Words = { ...CHASSIS_WORDS, hero: "Santa Claude", health: "health", heroHealth: "minutes", money: "cookies", energy: "of your limit", encounter: "fight", fightPassed: "Fight won", unplayed: "Can't be played.", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached", exhaust: "Used up", relic: "artifact" };

const act = (of: Pick<ActDef, "act" | "name" | "coldOpens" | "road">, bosses: NonEmpty<string>): ActDef => {
  const [first, ...others] = bosses.map((c): BossDef => ({ variants: [], fallback: caseId(c) }));
  return { ...of, boss: first!, others: { bosses: others }, midpoint: leadId("midpoint"), elites: [leadId("elite")], pool: [leadId("pool")], street: [leadId("street")] };
};
const OLD_HOUSES = act({ act: 1, name: "The Old Houses", coldOpens: [caseId("first")] }, ["legacy", "fireplace", "window"]);
const SUMMER = act({ act: 2, name: "Summer", coldOpens: [caseId("mailbox")] }, ["cloud", "lights", "queen"]);
const ON_CALL = act({ act: 3, name: "On Call", coldOpens: [caseId("corridor")] }, ["debt", "bottleneck", "consensus"]);
/** One road, a border and then him. */
const LAST_HOUSE = act({ act: LAST_ACT, name: "The Last House", coldOpens: [caseId("krampus_list")], road: ["rest"] }, ["krampus_list", "krampus_basket", "krampus_chain"]);
/** Whether a night goes on to the last house. It does once the other two acts stand before it; until then `santa(true)` is a game to try it in. */
const TO_THE_END = false;

const content = (toTheEnd: boolean): Content => ({
  name: "santa", economy, tuning,
  cards: indexById([...CARDS, ...GIVEN, ...forNow(CARDS)]), relics: indexById(RELICS), enemies: indexById([...FOES, ...green.FOES, ...red.FOES, ...(toTheEnd ? LAST_FOES : [])]), cases: indexById([...FIGHTS, ...green.FIGHTS, ...red.FIGHTS, ...(toTheEnd ? LAST_FIGHTS : [])]), leads: indexById(LEADS), people: {}, flags: {},
  acts: [OLD_HOUSES, SUMMER, ON_CALL, ...(toTheEnd ? [LAST_HOUSE] : [])],
  starterDeck: ["fix", "fix", "fix", "fix", "check", "check", "check", "check", "refactor", "alarm"].map((k) => cardId(k)),
  // Who goes in front is chosen before the first house.
  firstChoice: { at: "start", relics: REINDEER },
  hardJunk: cardId("warning"),
  map: MAP,
  // His list, as it hangs over the roof on the first page: the whole story.
  intro: {
    lines: ["NAUGHTY", "1. Santa Claude. Last year he opened one himself.", "2. Everybody else."],
    who: "Santa Claude", doing: "bringing account resets to all the good developers"
  },
});

export const santa = (toTheEnd: boolean): Game => ({ content: content(toTheEnd), anyBuild: true, rules: { ...rules, mechanics: { defining: own as unknown as Mechanic } }, statuses, words });
export const game: Game = santa(TO_THE_END);
