// Pelagic's pack: the cards, keepsakes, foes and fights as core reads them, the run's economy and map, and the game's
// words. Every key is content/keys.ts's, through `idOf`; every number of the fall is mechanics/fall/tuning.ts's, stated
// under `tuning.mech.fall`, so an override reaches each by path. It imports the engine by path, not by package name.

import type { ActDef, CardDef, CaseId, Content, Economy, Game, IntroLine, IntroScreen, Json, JunkCardDef, LeadDef, LeadKind, Mechanic, RelicDef, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, indexById, leadId, relicId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { story } from "../bible/story.ts";
import { cardDefOf, idOf } from "../mechanics/fall/data.ts";
import { fall } from "../mechanics/fall/index.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { PAIRS } from "./pairs.ts";
import type { PelagicTuning } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { NAMED_CARDS } from "./cards.ts";
import type { NamedCard } from "./cards.ts";
import { deckKinds } from "./deck-kinds.ts";
import { FIGHT_DEFS, fightId } from "./fights.ts";
import { FOE_DEFS } from "./foes.ts";
import { SLICE_KEEPSAKES, keepsakeCore } from "./keepsakes.ts";
import { BASIC, FIGHTS, STARTER } from "./keys.ts";
import { KIT_DEFS } from "./kit.ts";
import { MAP } from "./map.ts";
import { goneCards, sliceCards } from "./pool.ts";
import { STATUSES } from "./statuses.ts";

/** The content's name. */
export const PELAGIC = "pelagic";

// ---- cards ---------------------------------------------------------------------------------------------------------

/** Every card a deck can hold: those offered so far, the starter's kinds and the plain sources, each with its practised form. */
export const DECK_CARDS: Readonly<Record<string, NamedCard>> = sliceCards(NAMED_CARDS);

const BASIC_KEYS: ReadonlySet<string> = new Set(Object.values(BASIC));

/**
 * A card of the deck as core holds it. A plain source is `basic`: it follows the deck by itself, and no shop takes it out.
 * Every other source is `oneForm`: no Rest offers to practise it.
 */
function deckCard(key: string, card: NamedCard): CardDef {
  const def = cardDefOf(key, card);
  if (def.type === "junk") return def;
  if (BASIC_KEYS.has(key)) return { ...def, basic: true };
  return card.data.kind === "source" ? { ...def, oneForm: true } : def;
}

/** Hard's junk: a hard run's deck starts with it. It carries no fall data, so nothing plays it; Maren can still ink it. */
export const JUNK: JunkCardDef = { type: "junk", id: cardId("silt"), name: "Silt", rarity: "special", leaves: "never" };

/** A card that has left is as rare as what a fight brings her: no offer, no shop and no page of the wiki has one. */
const GONE: readonly CardDef[] = Object.entries(goneCards(NAMED_CARDS)).map(([k, c]) => deckCard(k, { ...c, rarity: "special" }));

const CARDS: readonly CardDef[] = [...Object.entries(DECK_CARDS).map(([k, c]) => deckCard(k, c)), ...GONE, ...KIT_DEFS, JUNK];

// ---- keepsakes ---------------------------------------------------------------------------------------------------

/** A keepsake as a relic: its lines as `mech`, and no passives. */
const RELICS: readonly RelicDef[] = Object.entries(SLICE_KEEPSAKES).map(([k, r]) => ({
  id: relicId(idOf(k)),
  name: r.name,
  rarity: r.rarity,
  passives: { triggers: [], statics: [] },
  mech: r.data as unknown as Json,
  ...keepsakeCore(r.data),
  ...(r.acts === undefined ? {} : { acts: r.acts }),
  ...(r.of === undefined ? {} : { place: { at: "case", cases: [fightId(r.of)] } }),
}));

// ---- the economy ---------------------------------------------------------------------------------------------------

/**
 * Between fights. A fight heals nothing; a Rest heals three tenths or practises one card; between acts she heals nine
 * tenths of what she has lost.
 */
const economy: Economy = {
  maxHp: 80,
  startGold: 60,
  // The fall pays the mana; core spends no energy (types.ts `PLAY`).
  energy: 0,
  // In her turn a hand has no limit (she lets go of what is over eight as it ends); the chassis's own stands past any
  // deck. The plays of a turn stop where the fall's own chains do, at 99.
  handCap: 60,
  playsPerTurn: { limit: 99, shownFrom: 80 },
  healAfterCase: { regular: 0, hard: 0 },
  bossHealMissing: { regular: 9000, hard: 9000 },
  restHeal: 3000,
  gold: FALL_TUNING.catch,
  cardPrice: { common: 50, uncommon: 75, rare: 150 },
  relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 },
  // Five cards, three keepsakes, and the clean-out until a card can be left at home: then practice is sold in its place.
  // She stays till she leaves: two of two fresh players were startled when their last buy shut the door on them (2026-12-23).
  fence: { cards: 5, relics: 3, halfPrice: 0, stays: "open", ...(FALL_TUNING.collection ? { removal: "none" as const } : {}) },
  // The owner, 2026-12-22: "that's a pelagic change because when you can swap cards around, there's no downside. I want
  // skip to be a meaningful choice." So a pass pays only where a card taken can be left at home.
  ...(FALL_TUNING.collection ? { passPays: { health: FALL_TUNING.pass.heal, gold: FALL_TUNING.pass.catch } } : {}),
  // A plain fight offers three cards; a hard fight three at uncommon or better, and one of two keepsakes: with one alone,
  // four of the five a run was given had nothing to do with its deck (two whole runs by hand, 2026-12-22).
  offerOdds: { normal: { common: 5000, uncommon: 4200, rare: 800 }, elite: { common: 0, uncommon: 7000, rare: 3000 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 0, 0],
  offerSize: 3,
  eliteRelicOffer: 2,
  // The lead board's numbers: a run on the map reads none of them (core run/map.ts).
  daysPerAct: 12,
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's tuning at its off values, and the fall's own in full under `mech`. Core's draw is the fall's (`draw`).
 * The marks among the statuses do nothing in core's hit (content/statuses.ts): their factors are 1.
 */
const tuning: PelagicTuning = {
  // A card played this turn is not dealt again in it: a turn ends for want of cards, whatever takes followers back to the hand.
  playedStaysOut: true,
  spendLimit: 0,
  draw: 1,
  hunch: { threshold: 99, wilds: 0, allFive: 0 },
  floor: null,
  drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0),
  deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null,
  substitution: null,
  pairs: false,
  waveOffset: 0,
  topTier: 1,
  starterTier: 0,
  exposedBps: 10000,
  shakenBps: 10000,
  mech: { [FALL]: { ...FALL_TUNING, pairs: PAIRS } },
};

// ---- the acts ------------------------------------------------------------------------------------------------------

/** The act names, as the story calls them (docs/yard/pelagic/story/synthesis.md). */
const ACT_NAMES = { 1: "The Blue", 2: "The Sparks", 3: "The Bottom" } as const;

/**
 * The lead board's three leads an act must name (core `ActDef`: its midpoint, its elite, its street lead). A run on the
 * map reads none of them; each points at a fight of its act of its kind, so none names a case the act does not hold.
 */
function boardLead(act: 1 | 2 | 3, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`lead_a${act}_${kind}`), act, kind, title: `Act ${act} ${kind}`, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const actFights = (act: 1 | 2 | 3, tier: "normal" | "elite"): CaseId[] => FIGHTS.filter((f) => f.act === act && f.tier === tier).map((f) => fightId(f.key));

function actOf(act: 1 | 2 | 3, bossesDealt: readonly string[]): { readonly def: ActDef; readonly leads: readonly LeadDef[] } {
  const plain = actFights(act, "normal");
  const hard = actFights(act, "elite");
  const [boss, ...bosses] = FIGHTS.filter((f) => f.act === act && bossesDealt.includes(f.key)).map((f) => fightId(f.key));
  const [first, ...more] = plain;
  if (first === undefined || hard[0] === undefined || boss === undefined) throw new Error(`content/index.ts: act ${act} lacks a plain fight, a hard fight or a boss (content/keys.ts FIGHTS)`);
  const leads = [boardLead(act, "midpoint", first), boardLead(act, "elite", hard[0]), boardLead(act, "street", first)];
  return {
    def: { act, name: ACT_NAMES[act], coldOpens: [first, ...more], boss: { variants: [], fallback: boss }, midpoint: leads[0]!.id, elites: [leads[1]!.id], pool: [], street: [leads[2]!.id], ...(bosses.length === 0 ? {} : { others: { bosses: bosses.map((b) => ({ variants: [], fallback: b })) } }) },
    leads,
  };
}

/** The bosses in the deal: every one that is drawn. */
const DEALT: readonly string[] = FIGHTS.filter((f) => f.tier === "boss" && f.undrawn !== true).map((f) => f.key);
/** The acts with these of their bosses in the deal; an act none is named of keeps all of its own. */
function actsWith(bosses: readonly string[]): readonly [ActDef, ActDef, ActDef] {
  const def = (act: 1 | 2 | 3): ActDef => {
    const named = FIGHTS.filter((f) => f.act === act && f.tier === "boss" && bosses.includes(f.key)).map((f) => f.key);
    return actOf(act, named.length === 0 ? DEALT : named).def;
  };
  return [def(1), def(2), def(3)];
}

// ---- the intro ---------------------------------------------------------------------------------------------------------

/**
 * The run's introduction, the story's first two scenes (bible/story.ts `a1-intro` and `a1-call`): each of their
 * pictures is a screen, its lines under it by who says them, so the text game prints it before the first screen and the
 * shell draws it over a new run's first page (client/intro.ts). A picture is `panel/intro_<n>`, painted by the art run.
 */
function introScreens(): readonly [IntroScreen, ...IntroScreen[]] {
  const nameOf = (by: string): string => story.cast.find((c) => c.id === by)?.name ?? by;
  const screens: { picture: string; lines: IntroLine[] }[] = [];
  for (const l of story.scenes.filter((s) => s.key === "a1-intro" || s.key === "a1-call").flatMap((s) => s.lines ?? [])) {
    if (/\bpicture\b/.test(l.when ?? "") || screens.length === 0) screens.push({ picture: `panel/intro_${screens.length + 1}`, lines: [] });
    screens.at(-1)!.lines.push({ by: nameOf(l.by), text: l.text });
  }
  const [head, ...rest] = screens;
  if (head === undefined) throw new Error("content/index.ts: the story has no intro");
  return [head, ...rest];
}

// ---- the content ---------------------------------------------------------------------------------------------------

const content: Content = {
  name: PELAGIC,
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: indexById(RELICS),
  enemies: indexById(FOE_DEFS),
  cases: indexById(FIGHT_DEFS),
  people: {},
  leads: indexById(([1, 2, 3] as const).flatMap((act) => actOf(act, DEALT).leads)),
  flags: {},
  acts: actsWith(DEALT),
  starterDeck: STARTER.map((k) => cardId(idOf(k))),
  hardJunk: JUNK.id,
  map: MAP,
  oneWay: "on",
  intro: { screens: introScreens(), who: "Maren, an octopus", doing: "following a dead whale all the way down to the bottom of the sea, to lay her eggs beside it" },
};

// ---- the words -----------------------------------------------------------------------------------------------------

/**
 * The chassis's sentences in Pelagic's words: Maren is the hero, the run's money is catch and a relic a keepsake; the
 * Rest's practice and the cleaners name the chassis's acts between fights. A fight is won only by felling its hunter.
 */
const words: Partial<Words> = {
  ...CHASSIS_WORDS,
  hero: "Maren",
  health: "health",
  heroHealth: "health",
  money: "catch",
  relic: "keepsake",
  goal: "one",
  foeNumbers: "twins",
  notesOnIntent: true,
  statusEnds: "ends",
  hits: "reached",
  // "Lancetfish hits for 8: 8 stopped, and you take nothing": a guard stopped it, or Dazzle halved it, or it missed.
  takenBeforeBlock: "stopped",
  // A kin's health rising: its damage worn off as her turn starts, or what it ate.
  foeRecovers: "gains",
  dayOffName: { rest: "Rest", study: "Practise", fence: "The cleaners" },
  dayOffAction: { rest: "rest", study: "practise a card", fence: "shop" },
  upgrade: { act: "practise", done: "Practised" },
  finishUpgrades: "leave without practising a card",
  leaveShop: "leave the cleaners",
  standingPile: "Laid or on your floor",
  // Every fight is won by felling the hunter, so how it was won says nothing.
  fightPassed: "Fight won",
  discardPile: "Spent pile",
  exhaust: "Gone until the fight ends",
  hardJunk: "Hard's price: it takes a draw. Nothing plays it or cleans it out, but it can go into the ink.",
  junkRefused: "nothing plays it",
  unknownHolds: "two or three ways on, each with its price",
};

/**
 * The game with these bosses in its deal, by their fights' keys: of an act that has any among them, no others. With one of an
 * act's two, every run meets that one. A trial or a test that wants an undrawn boss in whole runs, or one alone, plays it. The sims
 * force one from their command line: `--content acts.0.boss.fallback=boss_1b` puts Gloves at the end of Act 1.
 */
export const dealing = (bosses: readonly string[]): Game => ({ ...game, content: { ...game.content, acts: actsWith(bosses) } });

/** A module typed by its own state, held as the chassis holds every module. */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The game, as the manifest's `pack.export` names it. */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: held(fall) } }, statuses: STATUSES, words, deckKinds: deckKinds(DECK_CARDS), anyBuild: true };
