// Snow Post: a postman carries the last letters over a winter pass. Twelve cards, three foes, three events
// (events.ts), two relics, a map of six stops.

import type { ActionCardDef, ActionDef, CardDef, CardFace, CaseDef, Content, Economy, EnemyDef, Game, HabitCardDef, LeadDef, MapRules, Mechanic, Op, Passives, RelicDef, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, actionId, cardId, caseId, enemyId, indexById, leadId, relicId } from "../../../packages/core/src/index.ts";
import { eventFaults, eventHub, rules } from "../../../packages/mechanics/src/index.ts";
import { EVENTS } from "./events.ts";

// ---- cards ----------------------------------------------------------------------------------------------------------

const chosen = { sel: "chosen" } as const;
const hit = (amount: Extract<Op, { op: "damage" }>["amount"], times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const block = (amount: number): Op => ({ op: "block", amount });
const face = (cost: number, ...effect: Op[]): CardFace => ({ cost, keywords: [], effect });
const once = (f: CardFace): CardFace => ({ ...f, keywords: ["exhaust"] });

const card = (id: string, name: string, type: "attack" | "skill", rarity: ActionCardDef["rarity"], base: CardFace, upgraded: CardFace): ActionCardDef => ({
  id: cardId(id), name, type, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [], base, upgraded,
});
const power = (id: string, name: string, rarity: HabitCardDef["rarity"], cost: number, base: Passives, upgraded: Passives): HabitCardDef => ({
  id: cardId(id), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: { cost, keywords: [], effect: [], passives: base }, upgraded: { cost, keywords: [], effect: [], passives: upgraded },
});
const eachTurn = (...effect: Op[]): Passives => ({ triggers: [{ on: "turnStart", when: null, effect }], statics: [] });
const status = (id: "exposed" | "shaken" | "bleeding", stacks: number): Op => ({ op: "applyStatus", status: id, stacks, target: chosen });

const CARDS: CardDef[] = [
  card("stick", "Walking Stick", "attack", "starter", face(1, hit(6)), face(1, hit(9))),
  card("coat", "Heavy Coat", "skill", "starter", face(1, block(5)), face(1, block(8))),
  card("snowballs", "Snowballs", "attack", "common", face(1, hit(3, 3)), face(1, hit(4, 3))),
  card("slide", "Loose Snow", "attack", "common", face(1, { op: "damage", amount: 7, times: 1, target: { sel: "allEnemies" } }), face(1, { op: "damage", amount: 11, times: 1, target: { sel: "allEnemies" } })),
  card("sort", "Sort the Bag", "skill", "common", face(1, { op: "scry", n: 3 }, { op: "draw", n: 2 }), face(1, { op: "scry", n: 5 }, { op: "draw", n: 2 })),
  card("repack", "Repack", "skill", "common", face(1, block(8), { op: "topdeck", n: 1 }), face(1, block(12), { op: "topdeck", n: 1 })),
  card("ice", "Thin Ice", "skill", "common", face(1, status("exposed", 2)), face(0, status("exposed", 2))),
  card("frostbite", "Frostbite", "skill", "uncommon", face(1, status("bleeding", 5)), face(1, status("bleeding", 7))),
  card("flask", "Hot Flask", "skill", "uncommon", once(face(0, { op: "gainEnergy", n: 2 })), once(face(0, { op: "gainEnergy", n: 3 }))),
  card("bag", "Swing the Bag", "attack", "uncommon", face(1, hit({ base: 4, per: 3, of: { count: "playedThisTurn" } })), face(1, hit({ base: 4, per: 5, of: { count: "playedThisTurn" } }))),
  card("horn", "Post Horn", "skill", "rare", once(face(2, { op: "changeIntent", target: chosen, to: "hesitate" })), once(face(1, { op: "changeIntent", target: chosen, to: "hesitate" }))),
  power("walk", "Keep Walking", "rare", 2, eachTurn({ op: "gainGrit", n: 1 }), eachTurn({ op: "gainGrit", n: 2 })),
  { type: "junk", id: cardId("slip"), name: "Unpaid Toll", rarity: "special", leaves: "encounter" },
  { type: "junk", id: cardId("blister"), name: "Blister", rarity: "special", leaves: "never" },
];

// ---- relics: kept for the whole run. The events give these two; the shop sells them too once `fence.relics` is above 0 -

const relic = (id: string, name: string, rarity: RelicDef["rarity"], says: string, ...atFightStart: Op[]): RelicDef => ({ id: relicId(id), name, rarity, says, passives: { triggers: [{ on: "encounterStart", when: null, effect: atFightStart }], statics: [] } });
const RELICS = [
  relic("boots", "Fur Boots", "common", "You start each fight with 10 Block.", block(10)),
  relic("lantern", "Storm Lantern", "uncommon", "You start each fight with 2 more cards.", { op: "draw", n: 2 }),
];

// ---- foes -----------------------------------------------------------------------------------------------------------

const strikes = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect, ...(how === null || how === undefined ? {} : { how }) });
/** A foe that goes through its moves in order, then round again. */
const foe = (id: string, name: string, role: "regular" | "boss", hp: number, first: ActionDef, ...rest: ActionDef[]): EnemyDef => ({
  id: enemyId(id), name, acts: [1], role, hp, hardBaseHp: Math.round(hp * 1.15), triggers: [],
  pattern: { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((m) => m.id)] }, swaps: [] },
});

const FOES = [
  foe("wolf", "Grey Wolf", "regular", 28, move("bite", "Bite", "bite", strikes(9)), move("snap", "Snap", "bite", strikes(4, 2)), move("howl", "Howl", null, { op: "applyStatus", status: "grit", stacks: 2, target: { sel: "self" } })),
  foe("thief", "Mail Thief", "regular", 36, move("grab", "Grab", "hook", strikes(7), { op: "applyStatus", status: "shaken", stacks: 1, target: { sel: "player" } }), move("duck", "Duck", null, { op: "gainBlock", amount: 8, target: { sel: "self" } }), move("cut", "Cut the Strap", "knife", strikes(14))),
  foe("tollman", "Toll Man", "boss", 130, move("toll", "Ask the Toll", "club", strikes(9), { op: "addJunk", card: cardId("slip"), to: "discard" }), move("gate", "Shut the Gate", null, { op: "gainBlock", amount: 12, target: { sel: "self" } }, { op: "applyStatus", status: "grit", stacks: 2, target: { sel: "self" } }), move("lamp", "Swing the Lamp", "flame", strikes(6, 3)), move("collect", "Collect", "club", strikes(24))),
];

// ---- fights ---------------------------------------------------------------------------------------------------------

const fight = (id: string, name: string, tier: CaseDef["tier"], ...foes: string[]): CaseDef => ({
  id: caseId(id), name, act: 1, tier, street: false,
  place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
  enemies: foes.map((f) => ({ enemy: enemyId(f), cast: null, ownStep: null })),
  // The rest of a case is the first game's; a plain fight has none of it.
  opening: null, people: [], waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
});
const FIGHTS = [
  fight("trees", "The Tree Line", "normal", "wolf"),
  fight("bridge", "The Footbridge", "normal", "thief"),
  fight("den", "The Den", "normal", "wolf", "wolf"),
  fight("hut", "The Empty Hut", "normal", "thief", "wolf"),
  fight("tollgate", "The Toll Gate", "boss", "tollman"),
];

// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const lead = (kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(kind), act: 1, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });
const LEADS = [lead("midpoint", "trees"), lead("elite", "den"), lead("pool", "bridge"), lead("street", "hut")];

// ---- the map: five rows and the gate --------------------------------------------------------------------------------

const MAP: MapRules = {
  kinds: {
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    rest: { does: { does: "rest" }, word: "Rest", weight: 2 },
    shop: { does: { does: "fence" }, word: "Shop", weight: 2 },
    study: { does: { does: "study" }, word: "Upgrade", weight: 2 },
    event: { does: { does: "event", says: "Something on the road, and a choice with a price." }, word: "Event", weight: 2 },
  },
  last: { word: "The Toll Gate" },
  rows: 5,
  width: [2, 3],
  // Every map has a shop and two events, and enough fights left over that most roads meet a second one.
  counts: { shop: { least: 1, most: 1 }, event: { least: 2, most: 2 }, study: { most: 1 } },
  // The map is shown before each stop, the last fight too.
  waits: ["rooms", "last"],
  // One wolf first: the other fights stand from the second row on.
  caseRows: { [caseId("bridge")]: 1, [caseId("den")]: 1, [caseId("hut")]: 1 },
};

// ---- numbers --------------------------------------------------------------------------------------------------------

const economy: Economy = {
  maxHp: 60, startGold: 60, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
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

const statuses: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Grit" },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Exposed" },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Shaken" },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Frost" },
];

const words: Words = { ...CHASSIS_WORDS, hero: "The postman", health: "health", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached" };

const content: Content = {
  name: "first-door", economy, tuning,
  cards: indexById(CARDS), relics: indexById(RELICS), enemies: indexById(FOES), cases: indexById(FIGHTS), leads: indexById(LEADS), people: {}, flags: {},
  acts: [{ act: 1, name: "The Pass", coldOpens: [caseId("trees")], boss: { variants: [], fallback: caseId("tollgate") }, midpoint: leadId("midpoint"), elites: [leadId("elite")], pool: [leadId("pool")], street: [leadId("street")] }],
  starterDeck: ["stick", "stick", "stick", "stick", "coat", "coat", "coat", "coat", "sort", "ice"].map((k) => cardId(k)),
  hardJunk: cardId("blister"),
  map: MAP,
  intro: {
    lines: ["The road over the pass closes tonight. You have the last bag of letters.", "There are wolves in the trees, and a man at the gate who wants paying."],
    who: "a postman", doing: "carrying the last letters over the pass before it closes",
  },
};

/** The game's own module: what a rule of its own would hang on. For now a turn that just ends, and the events. */
const ends = () => [""];
const plain: Mechanic = {
  id: "plain", role: "defining", secondWay: false, writes: [], tuning: {}, rules: [], check: (g) => eventFaults(g, EVENTS), hooks: {},
  hub: eventHub(EVENTS),
  endTurn: { none: () => "", menu: ends, cards: () => [], search: { seeds: ends }, problem: (_, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."), name: () => "end turn" },
};

export const game: Game = { content, rules: { ...rules, mechanics: { defining: plain } }, statuses, words };
