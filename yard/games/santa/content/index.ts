// SANTA CLAUDE. You pay for cards with tokens: there are 10, and they come back every third turn, by the clock (limit.ts). A present
// out of the sack brings them back at once. The same presents are what the developers are to get.
//
// cards.ts, given.ts, foes.ts, fights.ts, relics.ts, developers.ts, events.ts hold what there is; this file puts it together with the map and the numbers.

import type { ActDef, BossDef, Content, Economy, Game, MapRules, Mechanic, NonEmpty, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, caseId, indexById, leadId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { CARDS } from "./cards.ts";
import { FIGHTS, LAST_FIGHTS, LEADS } from "./fights.ts";
import { SAID } from "./foe.ts";
import { FOES, LAST_FOES } from "./foes.ts";
import { GIVEN, forNow } from "./given.ts";
import * as green from "./green.ts";
import * as red from "./red.ts";
import { LIMIT, own } from "./limit.ts";
import { levels } from "./levels.ts";
import { LAST_ACT } from "./night.ts";
import { REINDEER, RELICS } from "./relics.ts";

// ---- the map: eight rows and the last house -----------------------------------------------------------------------------

const EASY: readonly string[] = ["first", "clock"];
const MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "House", weight: 15 },
    // (the owner, 2026-12-25) "The elite ones can be 2-story 'hacker houses'", and "rest stops can be offices".
    hard: { does: { does: "fight", tier: "elite" }, word: "Hacker house", weight: 5 },
    rest: { does: { does: "either", of: ["rest", "study"] }, word: "Office", weight: 3 },
    shop: { does: { does: "fence" }, word: "Vending machine", weight: 2 },
    event: { does: { does: "event", says: "A skylight stands open. Something to choose, with its price beside it." }, word: "Skylight", weight: 3 },
  },
  last: { word: "The last house of the act", told: { ahead: [] } },
  rows: 8,
  width: [3, 4],
  // Two houses before anything else, no hard one before the fourth row, and an office before the last house.
  spacing: { from: { rest: 3, shop: 2, event: 2, hard: 3 }, beforeLast: ["rest"] },
  counts: { hard: { least: 4, most: 5 }, shop: { least: 2, most: 2 }, event: { least: 3, most: 4 }, rest: { least: 5, most: 6 } },
  once: true,
  shared: true,
  // The map is shown before each stop, the last fight too.
  waits: ["rooms", "last"],
  // (the owner, 2026-12-25) "you really should pick the card, then the present, then the act rollover (you pick your reindeer at the start of the new act)!"
  finishes: true,
  // The two easy ones come first, one after the other; everybody else from the third row on. In a later act one meets each alone before two together.
  caseRows: Object.fromEntries([...FIGHTS, ...green.FIGHTS, ...red.FIGHTS].filter((f) => f.tier === "normal").map((f) => [f.id, EASY.includes(f.id) ? EASY.indexOf(f.id) : [...green.ALONE, ...red.ALONE].includes(f.id) ? 0 : 2])),
};

// ---- numbers --------------------------------------------------------------------------------------------------------

/** What helps in a fight that goes on: more damage from turn to turn, more Block, or tokens that are not spent. One of them lies in every vending machine from Act 2 on. */
const LONG = ["overfit", "learn", "onboard", "until", "scale", "dnd", "expense", "lights", "favour", "memoize", "warm", "context", "crunch"].map(cardId);

/** No stop to the cards of a turn: the longest of 32 runs of the strongest player had 11 (counted on 27 December 2026). */
const NO_TOP = Number.MAX_SAFE_INTEGER;
const economy: Economy = {
  maxHp: 70, startGold: 0, energy: LIMIT, handCap: 10, playsPerTurn: { limit: NO_TOP, shownFrom: NO_TOP },
  healAfterCase: { regular: 0, hard: 0 }, bossHealMissing: { regular: 7000, hard: 6000 }, restHeal: 3000,
  gold: { normal: { min: 20, max: 30 }, elite: { min: 35, max: 50 }, boss: 0 }, cardPrice: { common: 45, uncommon: 65, rare: 110 }, relicPrice: { common: 95, uncommon: 135, rare: 180 },
  // Three artifacts hang in every machine, one of them cheap (the owner's list, 2026-12-25): an act pays about 200 cookies, so whoever stops at one
  // machine an act takes one home, and has to choose between it, a rare card and a card fewer.
  removal: { base: 50, step: 25 }, fence: { cards: 5, relics: 3, cheapRelic: 60, halfPrice: 1, stays: "open", sure: { from: 2, cards: LONG } },
  offerOdds: { normal: { common: 5500, uncommon: 3300, rare: 1200 }, elite: { common: 3000, uncommon: 4000, rare: 3000 } },
  rarePity: { start: -500, perCommon: 100 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 1, studyUpgrades: 1,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};
// All but `draw` are the first game's, at their off values.
const none = Array.from({ length: 11 }, () => 0);
const tuning: Tuning = { draw: 5, spendLimit: 0, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10, missByDrunk: none, deadByDrunk: none, margin: null, substitution: null, pairs: false, waveOffset: 0 };

// `note` is what the wiki and the mark under a figure say of it.
const statuses: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Extra damage", note: "Its hits deal that much more damage." },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Takes 50% more", note: "Your attacks deal 50% more damage to this foe, for that many more turns." },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Shaken", note: "Shaken: its attacks deal a third less. It goes down by 1 each turn." },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Fault", note: "At the start of its turn, a foe loses 1 health for each Fault on it. Then 1 Fault goes away." },
];

const words: Words = { ...CHASSIS_WORDS, hero: "Santa Claude", health: "health", money: "cookies", energy: "tokens", encounter: "fight", fightPassed: "Fight won", unplayed: "Can't be played.", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hesitates: "does nothing", statusCounts: { grit: "adds" }, hits: "reached", exhaust: "Used up", relic: "artifact" };

const act = (of: Pick<ActDef, "act" | "name" | "coldOpens" | "road">, bosses: NonEmpty<string>): ActDef => {
  const [first, ...others] = bosses.map((c): BossDef => ({ variants: [], fallback: caseId(c) }));
  return { ...of, boss: first!, others: { bosses: others }, midpoint: leadId("midpoint"), elites: [leadId("elite")], pool: [leadId("pool")], street: [leadId("street")] };
};
// (the owner, 2026-12-25) One night of Christmas, "from the village to the suburbs to the big city".
const VILLAGE = act({ act: 1, name: "The Village", coldOpens: [caseId("first")] }, ["legacy", "fireplace", "window"]);
const SUBURBS = act({ act: 2, name: "The Suburbs", coldOpens: [caseId("mailbox")] }, ["cloud", "lights", "queen"]);
const CITY = act({ act: 3, name: "The City", coldOpens: [caseId("corridor")] }, ["debt", "bottleneck", "consensus"]);
/** One road, an office and then him. */
const LAST_HOUSE = act({ act: LAST_ACT, name: "The Last House", coldOpens: [caseId("krampus_list")], road: ["rest"] }, ["krampus_list", "krampus_basket", "krampus_chain"]);

const content: Content = {
  name: "santa", economy, tuning,
  cards: indexById([...CARDS, ...GIVEN, ...forNow(CARDS)]), relics: indexById(RELICS), enemies: indexById([...FOES, ...green.FOES, ...red.FOES, ...LAST_FOES]), cases: indexById([...FIGHTS, ...green.FIGHTS, ...red.FIGHTS, ...LAST_FIGHTS]), leads: indexById(LEADS), people: {}, flags: {},
  acts: [VILLAGE, SUBURBS, CITY, LAST_HOUSE],
  starterDeck: ["fix", "fix", "fix", "fix", "check", "check", "check", "check", "refactor", "alarm"].map((k) => cardId(k)),
  // Who goes in front is chosen before the first house.
  firstChoice: { at: "start", relics: REINDEER },
  hardJunk: cardId("warning"),
  map: MAP,
  // The list that hangs over the roof on the first page: the whole story. Its three names, the title and the line under it (game.json `hook`) are the owner's, word for word (2026-12-25).
  intro: {
    lines: ["NAUGHTY", "1. Stochastic parrots", "2. Slop Text", "3. Krampus!"],
    who: "Santa Claude", doing: "bringing account resets to all the good developers"
  },
};

export const game: Game = { content, anyBuild: true, tunings: levels(content), rules: { ...rules, ops: { ...rules.ops, ...SAID }, mechanics: { defining: own as unknown as Mechanic } }, statuses, words };
