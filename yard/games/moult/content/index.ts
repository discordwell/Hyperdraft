// Moult: the pack. Cards in content/cards, beasts and their fights in content/foes, the rule in mechanics/moult.ts.

import type { CardDef, Content, Game, LeadDef, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, caseId, indexById, leadId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { EVENTS } from "./events.ts";
import { economy, road } from "./road.ts";
import { withTracks } from "./tracks.ts";
import { cards } from "./cards/index.ts";
import { offerWeight } from "./cards/offers.ts";
import { beasts1, fights1 } from "./foes/act1.ts";
import { favors, jarCards, jars } from "./potions.ts";
import { WEDGE, relics } from "./relics.ts";
import { withBeasts } from "../mechanics/beasts.ts";
import { moultRule } from "../mechanics/moult.ts";
import { roadFaults, roadHub, withRoad } from "../mechanics/road.ts";
import { withThings } from "../mechanics/things.ts";

// ---- fights: content/foes -------------------------------------------------------------------------------------------

const CARDS: CardDef[] = [...cards, ...jarCards, { type: "junk", id: cardId("grit_in"), name: "Grit in the Joint", rarity: "special", leaves: "never" }];
const FOES = [...beasts1];
const FIGHTS = [...fights1];

// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const lead = (kind: LeadDef["kind"], target: string): LeadDef => ({ id: leadId(kind), act: 1, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(target) }, reads: [] });
/** The two easy fights, one on each of the act's first two rows. */
const OPENERS = { 1: [caseId("a1_watchman"), caseId("a1_trapjaw")] } as const;
const LEADS = [lead("midpoint", "a1_sextons"), lead("elite", "a1_antlion"), lead("pool", "a1_heap"), lead("street", "a1_trapjaw")];

// ---- numbers: prices, pay and the map in content/road.ts --------------------------------------------------------------------------------------------------------

// All but `draw` are the first game's, at their off values.
const none = Array.from({ length: 11 }, () => 0);
const tuning: Tuning = { draw: 5, spendLimit: 0, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10, missByDrunk: none, deadByDrunk: none, margin: null, substitution: null, pairs: false, waveOffset: 0 };

// `note` is what RULES and the mark under a figure say of it.
const statuses: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Might", note: "Might: each of its hits deals that much more, for the rest of the fight." },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Cracked", note: "Cracked: hits on it deal half as much again. It goes down by 1 each turn." },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Numb", note: "Numb: its hits deal a third less. It goes down by 1 each turn." },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Leaking", note: "Leaking: it loses that much health as its turn starts, then the Leaking goes down by 1." },
];

const words: Words = { ...CHASSIS_WORDS, hero: "Gunnora", block: "Shell", health: "health", encounter: "fight", fightPassed: "Fight won", unplayed: "Can't be played.", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached", hesitates: "does nothing this turn" };

const content: Content = {
  name: "moult", economy, tuning,
  cards: indexById(CARDS), relics: indexById(relics), favors: indexById(favors), enemies: indexById(FOES), cases: indexById(FIGHTS), leads: indexById(LEADS), people: {}, flags: {},
  acts: [{ act: 1, name: "Hanger Wood", coldOpens: [caseId("a1_watchman")], boss: { variants: [], fallback: caseId("a1_stag") }, midpoint: leadId("midpoint"), elites: [leadId("elite")], pool: [leadId("pool")], street: [leadId("street")], others: { bosses: ["a1_wallfish", "a1_hornet"].map((c) => ({ variants: [], fallback: caseId(c) })) } }],
  starterDeck: ["cut", "cut", "cut", "cut", "plate", "plate", "plate", "plate", "crusher", "eyes"].map((k) => cardId(k)),
  hardJunk: cardId("grit_in"),
  map: road(FIGHTS, FOES),
  intro: {
    lines: ["Hanger Wood is full of big beasts this year, and the dealers pay for plate by the pound.", "Your Shell stays on from turn to turn. Once a turn, for 1 energy, you can moult: throw all of it off, and every hit after that does 1 more for each 5 Shell you threw."],
    who: "Dame Gunnora Tull", doing: "cracking big beasts for the plate dealers",
  },
};

export const game: Game = { content, anyBuild: true, rules: { ...rules, mechanics: { defining: withTracks(withRoad(withThings({ ...withBeasts(moultRule), offerWeight, check: (g) => roadFaults(g, EVENTS), hub: roadHub(EVENTS) }, { start: WEDGE, jars })), OPENERS) } }, statuses, words };
