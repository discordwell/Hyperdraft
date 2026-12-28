// Moult: the pack. Cards in content/cards, beasts and their fights in content/foes, the rule in mechanics/moult.ts.

import type { ActDef, CardDef, Content, Game, LeadDef, NamedTuning, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, caseId, indexById, leadId, withDeals } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { EVENTS } from "./events.ts";
import { economy, road } from "./road.ts";
import type { Openers } from "./tracks.ts";
import { withTracks } from "./tracks.ts";
import { goneCards } from "./cards/gone.ts";
import { cards, leans } from "./cards/index.ts";
import { offerWeight } from "./cards/offers.ts";
import { beasts1, fights1 } from "./foes/act1.ts";
import { beasts2, fights2, left2 } from "./foes/act2.ts";
import { beasts3, fights3, left3 } from "./foes/act3.ts";
import { INTRO, SPEAKERS, endingOf, flagsOf, scenesOf } from "./story.ts";
import { favors, jarCards, jars } from "./potions.ts";
import { WEDGE, asks, relics } from "./relics.ts";
import { SHELLS } from "../deals/index.ts";
import { withBeasts } from "../mechanics/beasts.ts";
import { LOYS } from "../mechanics/beasts/loy.ts";
import { moultRule } from "../mechanics/moult.ts";
import { roadFaults, roadHub, withRoad } from "../mechanics/road.ts";
import { withTally } from "../mechanics/tally.ts";
import { withThings } from "../mechanics/things.ts";
import { withWaits } from "../mechanics/waits.ts";

// ---- fights: content/foes -------------------------------------------------------------------------------------------

const CARDS: CardDef[] = [...cards, ...goneCards, ...jarCards, { type: "junk", id: cardId("grit_in"), name: "Grit in the Joint", rarity: "special", leaves: "never" }, ...left2, ...left3];
const FOES = [...beasts1, ...beasts2, ...beasts3];
const FIGHTS = [...fights1, ...fights2, ...fights3];

/**
 * What an act opens on. The Watchman and the Trap-jaw teach. On Hard the second is one of the same five or the
 * Snail-hunter with the Keds. The Trap-jaw with the Bombardier stood there for half a day, for those who know the game,
 * whom it cost 7 health: it took 42 from somebody on their first run, and ended 12 of 27 (2026-12-24).
 */
const OPENERS: Openers = {
  1: {
    first: [caseId("a1_watchman"), caseId("a1_trapjaw")], second: [caseId("a1_watchman"), caseId("a1_trapjaw"), caseId("a1_diggers"), caseId("a1_seam")],
    hard: { first: [caseId("a1_watchman"), caseId("a1_trapjaw"), caseId("a1_bitten"), caseId("a1_diggers"), caseId("a1_seam")], second: [caseId("a1_watchman"), caseId("a1_trapjaw"), caseId("a1_bitten"), caseId("a1_diggers"), caseId("a1_seam"), caseId("a1_flies")] },
    only: [caseId("a1_watchman"), caseId("a1_trapjaw"), caseId("a1_diggers"), caseId("a1_seam"), caseId("a1_bitten")],
  },
  2: {
    first: [caseId("a2_men"), caseId("a2_beetles")], second: [caseId("a2_men"), caseId("a2_beetles")],
    hard: { second: [caseId("a2_men"), caseId("a2_beetles"), caseId("a2_chinches"), caseId("a2_panels"), caseId("a2_corners")] },
    only: [caseId("a2_men"), caseId("a2_beetles")],
  },
  3: {
    first: [caseId("a3_seam"), caseId("a3_coursers")], second: [caseId("a3_seam"), caseId("a3_coursers")],
    hard: { second: [caseId("a3_seam"), caseId("a3_coursers"), caseId("a3_petitions")] },
    only: [caseId("a3_seam"), caseId("a3_coursers")],
  },
};
/** What the third fight is one of: the lightest of the others to a deck of ten cards. */
const THIRDS = { 1: [caseId("a1_widow"), caseId("a1_heap"), caseId("a1_keds"), caseId("a1_sextons")] };
// A run on a map shows no leads, but the act's type asks for a midpoint, an elite, a pool and a street lead.
const KINDS = ["midpoint", "elite", "pool", "street"] as const;
const leadOf = (act: ActDef["act"], kind: LeadDef["kind"]) => leadId(`${kind}_${act}`);
/** An act: its name, one fight for each of those, and its bosses, one of which a run meets. */
const act = (n: 1 | 2 | 3, name: string, leads: readonly [string, string, string, string], bosses: readonly [string, ...string[]]): { readonly act: ActDef; readonly leads: readonly LeadDef[] } => {
  const boss = (c: string) => ({ variants: [], fallback: caseId(c) });
  return {
    act: { act: n, name, coldOpens: [OPENERS[n]!.first[0]!], boss: boss(bosses[0]), midpoint: leadOf(n, "midpoint"), elites: [leadOf(n, "elite")], pool: [leadOf(n, "pool")], street: [leadOf(n, "street")], others: { bosses: bosses.slice(1).map(boss) } },
    leads: KINDS.map((kind, i) => ({ id: leadOf(n, kind), act: n, kind, title: kind, text: kind, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(leads[i]!) }, reads: [] })),
  };
};
const ACTS = [
  act(1, "Hanger Wood", ["a1_sextons", "a1_antlion", "a1_heap", "a1_trapjaw"], ["a1_stag", "a1_wallfish", "a1_hornet", "a1_dor", "a1_forty"]),
  act(2, "Hasp", ["a2_cellar", "a2_thumb", "a2_tank", "a2_beetles"], ["a2_victualler", "a2_nine", "a2_robber", "a2_upholsterer", "a2_porter"]),
  act(3, "The King", ["a3_vinegar", "a3_aubrey", "a3_corridor", "a3_coursers"], LOYS),
] as const;

// ---- numbers: prices, pay and the map in content/road.ts --------------------------------------------------------------------------------------------------------

// All but `draw` are the first game's, at their off values.
const none = Array.from({ length: 11 }, () => 0);
const tuning: Tuning = { draw: 5, spendLimit: 0, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10, missByDrunk: none, deadByDrunk: none, margin: null, substitution: null, pairs: false, waveOffset: 0, repeatHitsRetarget: false };

// `note` is what RULES and the mark under a figure say of it.
const statuses: StatusTable = [
  { id: "grit", behaviour: "hitBonus", ticks: "never", name: "Might", note: "Might: every hit deals that much more, for the rest of the fight." },
  { id: "exposed", behaviour: "takesMore", ticks: "sideEnd", sparesFresh: true, name: "Cracked", note: "Cracked: takes half as much again from every hit. Down by 1 each turn, on a foe from the turn after you put it on." },
  { id: "shaken", behaviour: "dealsLess", ticks: "sideEnd", name: "Numb", note: "Numb: every hit deals a third less. Down by 1 each turn." },
  { id: "bleeding", behaviour: "overTime", ticks: "afterHurt", name: "Leaking", note: "Leaking: loses that much health as the turn starts, then goes down by 1." },
];

const words: Words = { ...CHASSIS_WORDS, hero: "Gunnora", block: "Shell", health: "health", encounter: "fight", fightPassed: "Fight won", unplayed: "Can't be played.", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached", hesitates: "does nothing this turn", money: "pearls", landsOtherwise: true };

const content: Content = {
  name: "moult", economy, tuning,
  cards: indexById(CARDS), relics: indexById(relics), favors: indexById(favors), enemies: indexById(FOES), cases: indexById(FIGHTS), leads: indexById(ACTS.flatMap((a) => a.leads)), people: SPEAKERS, flags: flagsOf(FIGHTS),
  acts: [ACTS[0].act, ACTS[1].act, { ...ACTS[2].act, ending: endingOf(ACTS.length) }],
  starterDeck: ["cut", "cut", "cut", "cut", "plate", "plate", "plate", "plate", "crusher", "eyes"].map((k) => cardId(k)),
  hardJunk: cardId("grit_in"),
  map: { ...road(FIGHTS, FOES), scenes: scenesOf(ACTS.length) },
  intro: INTRO,
};

/** Her own shell: the game as it is. Every other tuning of it is a shell of a boss (deals/). */
const HERS: NamedTuning = { name: "hers", title: "Your own", about: "The one you came in.", sets: {} };

export const game: Game = { content, tunings: withDeals({ base: content, list: [HERS] }, SHELLS), anyBuild: true, rules: { ...rules, mechanics: { defining: withTally(withTracks(withRoad(withWaits(withThings({ ...withBeasts(moultRule), offerWeight, check: (g) => roadFaults(g, EVENTS), hub: roadHub(EVENTS) }, { start: WEDGE, jars, asks, leans }))), OPENERS, THIRDS)) } }, statuses, words };
