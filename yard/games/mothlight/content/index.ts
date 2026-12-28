import type { Content, Game, NamedTuning, Tuning } from "../../../packages/core/src/index.ts";
import { indexById, withDeals, CHASSIS_WORDS, CLASSIC_STATUSES } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { cards, cardKey } from "./cards.ts";
import { acts, enemies, fights, leads } from "./coasts.ts";
import { DECK_KINDS } from "./deck-kinds.ts";
import { MONEY, economy } from "./economy.ts";
import { lanterns, relics } from "./relics.ts";
import { asks, road } from "./road.ts";
import { foes } from "../mechanics/foes.ts";
import { UNSEEN } from "../mechanics/tells.ts";
import { LIGHT_TRIAL, WICK_TUNING, wick } from "../mechanics/wick.ts";
import { DEALS } from "../deals/index.ts";

// The wick's own numbers sit under `mech`, where an override reaches them by path (mech.wick.carry=0).
const tuning: Tuning & { readonly mech: { readonly wick: typeof WICK_TUNING } } = {
  spendLimit: 0, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array(11).fill(0), deadByDrunk: Array(11).fill(0), margin: null, substitution: null, pairs: false, waveOffset: 0,
  mech: { wick: WICK_TUNING },
};

const content: Content = {
  name: "mothlight", acts, cards: indexById(cards), relics: indexById(relics), enemies: indexById(enemies), cases: indexById(fights), leads: indexById(leads), flags: {}, people: {},
  firstChoice: { at: "start", relics: lanterns.map(lantern => lantern.id), drawRelics: 3 },
  starterDeck: ["beam", "beam", "beam", "wake", "wake", "fold", "fold", "fold", "fold", "dust"].map(cardKey), hardJunk: cardKey("soot"),
  economy, map: { ...road, asks },
  tuning,
};

/** The default tuning: it sets nothing. */
const AS_IT_IS: NamedTuning = { name: "as-it-is", title: "As it is", about: "The crossing with no deal.", sets: {} };

/** On trial (2026-12-28): the lights Pip carries can be spent at a beacon, all at once. The page's address asks for it, `?light=spend` (client/light-trial.ts), and a count by `--tuning light-spend`. */
const LIGHT_SPENT: NamedTuning = { name: LIGHT_TRIAL, title: "Spend your lights", about: "At a beacon, all the lights in your lantern can be spent at once, for one great turn.", sets: { "tuning.mech.wick.spend": 1 } };

export const game: Game = {
  anyBuild: true,
  rules: { ...rules, mechanics: { defining: wick, risk: foes } }, statuses: CLASSIC_STATUSES.map(status => status.id === "grit" ? { ...status, name: "Flame" } : status),
  words: { ...CHASSIS_WORDS, hero: "Pip", health: "health", money: MONEY, encounter: "fight", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", exhaust: "Burned", hits: "reached", opening: "Choose a lantern for the crossing.", fightPassed: "Fight won", goal: "one", dayOffName: { ...CHASSIS_WORDS.dayOffName, study: "Practise" }, dayOffAction: { ...CHASSIS_WORDS.dayOffAction, study: "practise" }, finishUpgrades: "finish practising", unknownHolds: UNSEEN, unknownUntil: "until reached or shown by a lit lantern" },
  content,
  deckKinds: DECK_KINDS,
  tunings: withDeals({ base: content, list: [AS_IT_IS, LIGHT_SPENT] }, DEALS),
};
