// Pelagic's pack (T4 unit pack, round 1, 2026-12-19): the probe pack the mechanic stage's plan counts
// (docs/yard/pelagic/mechanic/synthesis.md 14.5), with its two modules, the fall and the ink. It replaces the
// scaffold's stand-in: nothing here is marked as the scaffold's (harness/scaffold/mark.ts), and every key is the
// contract's (content/keys.ts) through `idOf`.
//
// - Cards: the slice's 56, the starter's five kinds and the three basic sources (content/cards.ts, content/pool.ts),
//   each built by `cardDefOf`, so no card is built by hand; the kit's pieces, content cards never in a deck; and Hard's
//   junk. Keepsakes: the slice's twenty and the bosses' two (content/keepsakes.ts), each a relic whose `mech` is its
//   rule. Foes, fights and the kit: the hunts (content/foes.ts, content/fights.ts, content/kit.ts).
// - The run is travelled on the slope's map (content/map.ts), three acts, each opening on one of its three plain
//   fights and ending on its boss.
// - Every number of the economy is a draft's: 12's, 11.5's middles while catch is flat (LN2068a), and the
//   simulation's. The modules' numbers are their tunings', stated in full under `tuning.mech`, so a fork's arm reaches
//   each by path (bible/forks.json).
//
// It imports the engine by path, not by package name, as the scaffold's pack does.

import type { ActDef, CardDef, CaseId, Content, Economy, Game, IntroLine, IntroScreen, Json, JunkCardDef, LeadDef, LeadKind, Mechanic, RelicDef, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardId, indexById, leadId, relicId } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";
import { story } from "../bible/story.ts";
import { cardDefOf, idOf } from "../mechanics/fall/data.ts";
import { fall } from "../mechanics/fall/index.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { PelagicTuning } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { NAMED_CARDS } from "./cards.ts";
import type { NamedCard } from "./cards.ts";
import { FIGHT_DEFS, fightId } from "./fights.ts";
import { FOE_DEFS } from "./foes.ts";
import { SLICE_KEEPSAKES, keepsakeCore } from "./keepsakes.ts";
import { BASIC, FIGHTS, STARTER } from "./keys.ts";
import { KIT_DEFS } from "./kit.ts";
import { MAP } from "./map.ts";
import { sliceCards } from "./pool.ts";
import { STATUSES } from "./statuses.ts";

/** The content's name. */
export const PELAGIC = "pelagic";

// ---- cards ---------------------------------------------------------------------------------------------------------

/** Every card a deck can hold: the slice with its practised forms, the starter's kinds and the basic sources. */
export const DECK_CARDS: Readonly<Record<string, NamedCard>> = sliceCards(NAMED_CARDS);

const BASIC_KEYS: ReadonlySet<string> = new Set(Object.values(BASIC));

/**
 * A card of the deck as core holds it. A basic source is marked `basic` (core content.ts; ask T3-settings, LN2030):
 * added and taken out free on the Gang page, never in the cleaners' paid clean-out or a practice. Every other source is
 * marked `oneForm`: a source has no practised form (11.6), so no Rest offers to practise it.
 */
function deckCard(key: string, card: NamedCard): CardDef {
  const def = cardDefOf(key, card);
  if (def.type === "junk") return def;
  if (BASIC_KEYS.has(key)) return { ...def, basic: true };
  return card.data.kind === "source" ? { ...def, oneForm: true } : def;
}

/**
 * Hard's junk (core `hardJunk`, rule 135): a hard run's deck starts with it. It carries no fall data and no `pocket`,
 * so the fall neither words nor plays it, and it leaves the hand as a turn ends: a draw that does nothing.
 */
export const JUNK: JunkCardDef = { type: "junk", id: cardId("silt"), name: "Silt", rarity: "special", leaves: "never" };

const CARDS: readonly CardDef[] = [...Object.entries(DECK_CARDS).map(([k, c]) => deckCard(k, c)), ...KIT_DEFS, JUNK];

// ---- keepsakes ---------------------------------------------------------------------------------------------------

/** A keepsake as a relic: its rule as `mech`, and no passives (the modules read it by its id, and word it). */
const RELICS: readonly RelicDef[] = Object.entries(SLICE_KEEPSAKES).map(([k, r]) => ({
  id: relicId(idOf(k)),
  name: r.name,
  rarity: r.rarity,
  passives: { triggers: [], statics: [] },
  mech: r.data as unknown as Json,
  ...keepsakeCore(r.data),
  ...(r.act === undefined ? {} : { acts: [r.act] }),
}));

// ---- the economy ---------------------------------------------------------------------------------------------------

/**
 * Between fights (synthesis 12, 11.5; draft-2 11.1). Maren has 80 health and the run starts with 60 catch (LN2084).
 * Catch is flat by the fall's tuning until the trunk's ranges land (LN2068a); prices are 11.5's middles. A fight heals
 * nothing; a Rest heals three tenths or practises one card; at each act's seam she heals nine tenths of what she has
 * lost, so she starts the next act at nine tenths or more.
 */
const economy: Economy = {
  maxHp: 80,
  startGold: 60,
  // The fall pays the mana; core spends no energy (types.ts `PLAY`).
  energy: 0,
  // In her turn a hand has no limit (rules 3: she lets go of what is over eight as it ends); the chassis's own stands past any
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
  fence: { cards: 5, relics: 3, halfPrice: 0, ...(FALL_TUNING.collection ? { removal: "none" as const } : {}) },
  // The owner, 2026-12-22: "that's a pelagic change because when you can swap cards around, there's no downside. I want
  // skip to be a meaningful choice." So a pass pays only where a card taken can be left at home.
  ...(FALL_TUNING.collection ? { passPays: { health: FALL_TUNING.pass.heal, gold: FALL_TUNING.pass.catch } } : {}),
  // A plain fight offers three cards; a hard fight three at uncommon or better, and a keepsake.
  offerOdds: { normal: { common: 5000, uncommon: 4200, rare: 800 }, elite: { common: 0, uncommon: 7000, rare: 3000 } },
  rarePity: { start: 0, perCommon: 0 },
  upgradedOfferByAct: [0, 0, 0],
  offerSize: 3,
  eliteRelicOffer: 1,
  // The lead board's numbers: a run on the map reads none of them (core run/map.ts).
  daysPerAct: 12,
  offDutyPerAct: 0,
  offDutyWhen: "afterLead",
  leadsOnDay2: 3,
  leadCap: 4,
  // A Rest's practice improves one card (draft-2 11.1).
  studyUpgrades: 1,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

/**
 * The chassis's tuning at its off values, and the modules' own in full under `mech` (14.3: every fork's built arm),
 * so an override or a fork's arm reaches each number by path (`tuning.mech.fall.vent`). Core's draw is the fall's
 * (`draw`). The four marks among the statuses do nothing in core's hit (content/statuses.ts): their factors are 1.
 */
const tuning: PelagicTuning = {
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
  mech: { [FALL]: FALL_TUNING },
};

// ---- the acts ------------------------------------------------------------------------------------------------------

/** The act names, as the story calls them (docs/yard/pelagic/story/synthesis.md 7; its act cards). */
const ACT_NAMES = { 1: "The Blue", 2: "The Sparks", 3: "The Bottom" } as const;

/**
 * The lead board's three leads an act must name (core `ActDef`: its midpoint, its elite, its street lead). A run on the
 * map reads none of them; each points at a fight of its act of its kind, so none names a case the act does not hold.
 */
function boardLead(act: 1 | 2 | 3, kind: LeadKind, target: CaseId): LeadDef {
  return { id: leadId(`lead_a${act}_${kind}`), act, kind, title: `Act ${act} ${kind}`, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: target }, reads: [] };
}

const actFights = (act: 1 | 2 | 3, tier: "normal" | "elite" | "boss"): CaseId[] => FIGHTS.filter((f) => f.act === act && f.tier === tier).map((f) => fightId(f.key));

function actOf(act: 1 | 2 | 3): { readonly def: ActDef; readonly leads: readonly LeadDef[] } {
  const plain = actFights(act, "normal");
  const hard = actFights(act, "elite");
  const [boss] = actFights(act, "boss");
  const [first, ...more] = plain;
  if (first === undefined || hard[0] === undefined || boss === undefined) throw new Error(`content/index.ts: act ${act} lacks a plain fight, a hard fight or a boss (content/keys.ts FIGHTS)`);
  const leads = [boardLead(act, "midpoint", first), boardLead(act, "elite", hard[0]), boardLead(act, "street", first)];
  return {
    def: { act, name: ACT_NAMES[act], coldOpens: [first, ...more], boss: { variants: [], fallback: boss }, midpoint: leads[0]!.id, elites: [leads[1]!.id], pool: [], street: [leads[2]!.id] },
    leads,
  };
}

const ACTS = ([1, 2, 3] as const).map(actOf);

// ---- the intro ---------------------------------------------------------------------------------------------------------

/**
 * The run's introduction, the story's first scene (bible/story.ts `a1-intro`, story 8.1: three pictures): each of its
 * pictures is a screen, its lines under it by who says them, so the text game prints it before the first screen and the
 * shell draws it over a new run's first page. A picture is `panel/intro_<n>`, painted by the art run.
 */
function introScreens(): readonly [IntroScreen, ...IntroScreen[]] {
  const scene = story.scenes.find((s) => s.key === "a1-intro");
  if (scene === undefined) throw new Error("content/index.ts: the story has no a1-intro scene");
  const nameOf = (by: string): string => story.cast.find((c) => c.id === by)?.name ?? by;
  const screens: { picture: string; lines: IntroLine[] }[] = [];
  for (const l of scene.lines ?? []) {
    if (/\bpicture\b/.test(l.when ?? "") || screens.length === 0) screens.push({ picture: `panel/intro_${screens.length + 1}`, lines: [] });
    screens.at(-1)!.lines.push({ by: nameOf(l.by), text: l.text });
  }
  const [head, ...rest] = screens;
  if (head === undefined) throw new Error("content/index.ts: the intro scene has no lines");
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
  leads: indexById(ACTS.flatMap((a) => a.leads)),
  flags: {},
  acts: [ACTS[0]!.def, ACTS[1]!.def, ACTS[2]!.def],
  starterDeck: STARTER.map((k) => cardId(idOf(k))),
  hardJunk: JUNK.id,
  map: MAP,
  oneWay: "on",
  intro: { screens: introScreens(), who: "Maren, an octopus", doing: "following a dead whale all the way down to the bottom of the sea, to lay her eggs beside it" },
};

// ---- the words -----------------------------------------------------------------------------------------------------

/**
 * The chassis's sentences in Pelagic's words (synthesis 13; the story's): Maren is the hero, the run's money is catch
 * and a relic a keepsake; the Rest's practice and the cleaners name the chassis's acts between fights. A fight is won
 * only by felling its hunter (the fall's `secondWay` is false), so its goal is one line.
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
  // "Lancetfish hits for 8: 8 stopped on your floor, and you take nothing": guards meet a strike before anything of hers.
  takenBeforeBlock: "stopped on your floor",
  // A kin's health rising: its damage worn off as her turn starts, or a bite's +1 toughness (promise 8: nothing heals).
  foeRecovers: "gains",
  dayOffName: { rest: "Rest", study: "Practise", fence: "The cleaners" },
  dayOffAction: { rest: "rest", study: "practise a card", fence: "shop" },
  finishUpgrades: "leave without practising a card",
  leaveShop: "leave the cleaners",
  standingPile: "On the floor",
  hardJunk: "Hard's price: it takes a draw, and nothing plays it or cleans it out.",
  unknownHolds: "two or three ways on, each with its price",
};

/** A module typed by its own state, held as the chassis holds every module. */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The game, as the manifest's `pack.export` names it. */
export const game: Game = { content, rules: { ...rules, mechanics: { defining: held(fall) } }, statuses: STATUSES, words };
