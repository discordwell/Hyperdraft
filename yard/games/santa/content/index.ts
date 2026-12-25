// SANTA CLAUDE. Your account has a limit: cards use it up, and it comes back whole every third turn, by the clock (limit.ts). A present
// out of the sack makes it whole at once. The same presents are what the developers are to get.

import type { ActionCardDef, ActionDef, CardDef, CardFace, CaseDef, Content, Economy, EncSim, EnemyDef, Game, HabitCardDef, LeadDef, MapRules, Mechanic, Op, Passives, RelicDef, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, actionId, cardId, caseId, dealHit, emitMech, enemyId, indexById, leadId, relicId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { LIMIT, limit, own } from "./limit.ts";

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
const all = { sel: "allEnemies" } as const;
const sweep = (amount: Extract<Op, { op: "damage" }>["amount"]): Op => ({ op: "damage", amount, times: 1, target: all });
/** Somebody is sent off with a job, and it is done as they come back, at the start of the turn after so many. */
const send = (turns: number, ...effect: Op[]): Op => ({ op: "delay", effect, fixed: "now", ...(turns === 1 ? {} : { turns }) });
const used = (base: number, per: number) => ({ base, per, of: { count: "mech", id: "limit", of: "used" } }) as const;

const CARDS: CardDef[] = [
  card("fix", "Quick Fix", "attack", "starter", face(1, hit(6)), face(1, hit(9))),
  card("dry", "Dry Run", "skill", "starter", face(1, block(5)), face(1, block(8))),
  card("refactor", "Big Refactor", "attack", "starter", face(3, hit(20)), face(3, hit(28))),
  card("read", "Read It First", "skill", "starter", face(1, { op: "draw", n: 2 }), face(0, { op: "draw", n: 2 })),
  card("haiku", "Seventeen Syllables", "attack", "common", face(0, hit(4)), face(0, hit(4), { op: "draw", n: 1 })),
  card("opus", "Think Harder", "attack", "uncommon", face(5, hit(38)), face(5, hit(50))),
  card("subagent", "Send Someone", "attack", "common", face(1, send(1, sweep(9))), face(1, send(1, sweep(13)))),
  card("night", "Night Shift", "attack", "uncommon", face(2, send(2, sweep(24))), face(2, send(2, sweep(33)))),
  card("fan", "Fan Out", "attack", "rare", face(3, send(1, sweep(10)), send(2, sweep(10)), send(3, sweep(10))), face(3, send(1, sweep(14)), send(2, sweep(14)), send(3, sweep(14)))),
  card("ship", "Ship It", "attack", "common", face(1, hit(used(4, 2))), face(1, hit(used(4, 3)))),
  card("empty", "Out of Everything", "attack", "uncommon", face(0, limit("onlyEmpty", 0), hit(16)), face(0, limit("onlyEmpty", 0), hit(23))),
  card("borrow", "Borrow from Tomorrow", "skill", "uncommon", face(0, { op: "gainEnergy", n: 4 }, limit("owe", 4)), face(0, { op: "gainEnergy", n: 5 }, limit("owe", 4))),
  card("cached", "Seen This Before", "skill", "common", face(1, block(7), limit("again", 0)), face(1, block(10), limit("again", 0))),
  card("rollback", "Roll Back", "skill", "common", face(2, block(14)), face(2, block(19))),
  card("freeze", "Feature Freeze", "skill", "rare", once(face(3, { op: "changeIntent", target: chosen, to: "hesitate" }, block(6))), once(face(2, { op: "changeIntent", target: chosen, to: "hesitate" }, block(6)))),
  card("blame", "Find Who Did It", "skill", "common", face(1, status("exposed", 2), { op: "draw", n: 1 }), face(0, status("exposed", 2), { op: "draw", n: 1 })),
  power("cache", "Warm Cache", "uncommon", 2, eachTurn(block(4)), eachTurn(block(6))),
  { type: "junk", id: cardId("warning"), name: "Deprecated", rarity: "special", leaves: "encounter" },
];

// ---- relics: kept for the whole run. The events give these two; the shop sells them too once `fence.relics` is above 0 -

const relic = (id: string, name: string, rarity: RelicDef["rarity"], says: string, ...atFightStart: Op[]): RelicDef => ({ id: relicId(id), name, rarity, says, passives: { triggers: [{ on: "encounterStart", when: null, effect: atFightStart }], statics: [] } });
const RELICS = [
  relic("haiku", "Haiku in Front", "common", "You start each fight with 2 more cards.", { op: "draw", n: 2 }),
  relic("sonnet", "Sonnet in Front", "common", "You start each fight with 10 Block.", block(10)),
  relic("opus", "Opus in Front", "common", "You start each fight with 3 more of your limit.", { op: "gainEnergy", n: 3 }),
];

// ---- foes -----------------------------------------------------------------------------------------------------------

const strikes = (amount: number, times = 1): Op => ({ op: "attack", amount, times });
const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect, ...(how === null || how === undefined ? {} : { how }) });
/** A foe that goes through its moves in order, then round again. */
const foe = (id: string, name: string, role: "regular" | "boss", hp: number, first: ActionDef, ...rest: ActionDef[]): EnemyDef => ({
  id: enemyId(id), name, acts: [1], role, hp, hardBaseHp: Math.round(hp * 1.15), triggers: [],
  pattern: { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((m) => m.id)] }, swaps: [] },
});

const grows = (stacks: number): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel: "self" } });
const holds = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
const FOES = [
  foe("flaky", "Flaky Test", "regular", 34, move("pass", "Passes", null, holds(4)), move("fail", "Fails", "bite", strikes(13))),
  foe("cron", "Cron Job", "regular", 52, move("tick", "Tick", null, holds(6)), move("tock", "Tock", null, holds(6)), move("strike", "Strikes the hour", "club", strikes(24))),
  foe("leak", "Memory Leak", "regular", 44, move("drip", "Drips", "water", strikes(4), grows(2))),
  foe("zombie", "Zombie Process", "regular", 24, move("grab", "Grabs", "hook", strikes(6)), move("moan", "Hangs", null, { op: "applyStatus", status: "shaken", stacks: 1, target: { sel: "player" } })),
  foe("legacy", "Legacy Code", "boss", 150, move("fall", "Something else falls over", "club", strikes(12)), move("warn", "Warns", null, { op: "addJunk", card: cardId("warning"), to: "discard" }, holds(12)), move("break", "Breaks in production", "club", strikes(26)), move("grow", "One more special case", null, grows(3), holds(8))),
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
  fight("first", "The Flat over the Bakery", "normal", "flaky"),
  fight("clock", "The Hall Clock", "normal", "cron"),
  fight("puddle", "The Bathroom Floor", "normal", "leak"),
  fight("cellar", "The Cellar Stairs", "normal", "zombie", "zombie"),
  fight("both", "The Night Kitchen", "normal", "flaky", "leak"),
  fight("legacy", "The Old House", "boss", "legacy"),
];

// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const lead = (kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(kind), act: 1, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });
const LEADS = [lead("midpoint", "clock"), lead("elite", "cellar"), lead("pool", "puddle"), lead("street", "both")];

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
