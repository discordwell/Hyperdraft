// The scaffold's pack: the smallest honest game a new game's folder starts with (docs/yard/harness/DESIGN.md 8.1,
// BUILD.md Y1). `pnpm yard new` copies this file to `yard/games/<id>/content/index.ts`. It is not the game: five plain
// cards, a junk card and one enemy, in one act, on the engine's current rules. It exists so the game's folder compiles,
// plays in the text game and passes `pnpm game` from its first commit. The mechanic stages (T3, T4) and the pool (A3)
// replace it.
//
// It is marked as scaffold three ways, so no later check mistakes it for content: the content's name is
// `SCAFFOLD_NAME`, every key of its content tables starts with `SCAFFOLD_PREFIX`, and this module exports `scaffold`. A check that counts a
// game's content reads `scaffoldIn` (harness/scaffold/mark.ts).
//
// It imports the engine by path, not by package name: the game's folder is not a workspace package, so a lane made
// before the game existed runs it with the modules it has.

import type { ActionCardDef, CardFace, CaseDef, Content, Economy, EnemyDef, Game, LeadDef, Op, StatusTable, Tuning, Words } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, CLASSIC_STATUSES, actionId, cardId, caseId, enemyId, indexById, leadId, stepKey } from "../../../packages/core/src/index.ts";
import { rules } from "../../../packages/mechanics/src/index.ts";

/** The content's name while the pack is the scaffold's. */
export const SCAFFOLD_NAME = "scaffold";
/** Every key of the scaffold's content tables (cards, enemies, cases, leads) starts with this. */
export const SCAFFOLD_PREFIX = "scaffold_";

/** The mark a check reads: this module is the scaffold's stand-in, not the game's content. */
export const scaffold = { by: "yard new", replacedBy: ["T4", "A3"] } as const;

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;
const chosen = { sel: "chosen" } as const;
const hit = (amount: number): Op => ({ op: "damage", amount, times: 1, target: chosen });
const guard = (amount: number): Op => ({ op: "block", amount });
const draw = (n: number): Op => ({ op: "draw", n });
const face = (cost: number, effect: Op[]): CardFace => ({ cost, keywords: [], effect });

function card(key: string, name: string, type: "attack" | "skill", rarity: "starter" | "common" | "uncommon", base: CardFace, upgraded: CardFace): ActionCardDef {
  return { id: cardId(id(key)), name: `Scaffold ${name}`, rarity, archetype: rarity === "starter" ? "starter" : "neutral", type, symbols: [], base, upgraded };
}

const CARDS = [
  card("strike", "Strike", "attack", "starter", face(1, [hit(6)]), face(1, [hit(9)])),
  card("guard", "Guard", "skill", "starter", face(1, [guard(5)]), face(1, [guard(8)])),
  card("look", "Look", "skill", "common", face(1, [draw(2)]), face(0, [draw(2)])),
  card("heavy", "Heavy", "attack", "common", face(2, [hit(12)]), face(2, [hit(16)])),
  card("brace", "Brace", "skill", "uncommon", face(1, [guard(4), draw(1)]), face(1, [guard(6), draw(1)])),
  { type: "junk" as const, id: cardId(id("junk")), name: "Scaffold Junk", rarity: "special" as const, leaves: "never" as const },
];

const DUMMY = enemyId(id("dummy"));

const ENEMY: EnemyDef = {
  id: DUMMY,
  name: "Scaffold Dummy",
  acts: [1],
  role: "regular",
  hp: 30,
  pattern: {
    actions: [
      { id: actionId("swing"), name: "Swing", effect: [{ op: "attack", amount: 6, times: 1 }], how: "fist" },
      { id: actionId("brace"), name: "Brace", effect: [{ op: "attack", amount: 3, times: 1 }, { op: "gainBlock", amount: 4, target: { sel: "self" } }], how: "fist" },
    ],
    opener: [],
    then: { kind: "cycle", order: [actionId("swing"), actionId("brace")] },
    swaps: [],
  },
  triggers: [],
};

/** A fight against the dummy, won by defeating it. */
function fight(key: string, name: string, tier: "normal" | "elite" | "boss", count: number): CaseDef {
  const slot = { enemy: DUMMY, cast: null, ownStep: null };
  return {
    id: caseId(id(key)), name, act: 1, tier, street: false,
    place: { plate: `bg/case/${id(key)}`, mirror: false, ways: [] },
    opening: null, people: [], enemies: [slot, ...Array.from({ length: count - 1 }, () => slot)], waves: [],
    scene: { name: "Scaffold", pattern: null },
    beats: [{ steps: [{ key: stepKey("end"), name: "End", goals: [{ goal: "defeat", enemy: DUMMY }], onFill: [], startProgress: [], at: 0.2, pose: "boot" }] }],
    optional: null, rival: null, onClose: [], followUps: [],
  };
}

const CASES = [fight("first", "Scaffold First", "normal", 1), fight("pair", "Scaffold Pair", "elite", 2), fight("last", "Scaffold Last", "boss", 3), fight("second", "Scaffold Second", "normal", 1), fight("third", "Scaffold Third", "normal", 1)];

const lead = (key: string, kind: LeadDef["kind"], target: string): LeadDef => ({
  id: leadId(id(key)), act: 1, kind, title: `Scaffold ${key}`, text: `Scaffold ${key}`, lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: caseId(id(target)) }, reads: [],
});

// Two plain leads in the act's pool, each to a fight of its own (a lead to a case already closed is never dealt), so
// the board that offers the harder fight offers a plain one beside it (`content.board-ways`, row B5.24-harder-offered).
const LEADS = [lead("midpoint", "midpoint", "first"), lead("elite", "elite", "pair"), lead("street", "street", "first"), lead("second", "pool", "second"), lead("third", "pool", "third")];

const economy: Economy = {
  maxHp: 60, startGold: 99, energy: 3, handCap: 10, playsPerTurn: { limit: 30, shownFrom: 20 },
  healAfterCase: { regular: 6, hard: 3 }, bossHealMissing: { regular: 0, hard: 0 }, restHeal: 3000,
  gold: { normal: 15, elite: 30, boss: 100 }, cardPrice: { common: 50, uncommon: 75, rare: 150 }, relicPrice: { common: 150, uncommon: 250, rare: 300 },
  removal: { base: 75, step: 25 }, fence: { cards: 3, relics: 0, halfPrice: 0 },
  offerOdds: { normal: { common: 6000, uncommon: 4000, rare: 0 }, elite: { common: 5000, uncommon: 5000, rare: 0 } },
  rarePity: { start: 0, perCommon: 0 }, upgradedOfferByAct: [0, 0, 0], offerSize: 3, eliteRelicOffer: 0,
  daysPerAct: 6, offDutyPerAct: 2, offDutyWhen: "afterLead", leadsOnDay2: 3, leadCap: 4, studyUpgrades: 2,
  hard: { leadLifespan: 0, eliteBossHp: 10000, elites: 1, firstEliteBy: 6, largestStepExtra: 0, waveEarlier: 0 },
};

// The engine's tuning fields are the first game's (BUILD.md X3, X4 make them a game's own); every one is at its off value.
const tuning: Tuning = {
  spendLimit: 2, draw: 5, hunch: { threshold: 99, wilds: 0, allFive: 0 }, floor: null, drunkCap: 10,
  missByDrunk: Array.from({ length: 11 }, () => 0), deadByDrunk: Array.from({ length: 11 }, () => 0),
  margin: null, substitution: null, pairs: false, waveOffset: 0,
};

const content: Content = {
  name: SCAFFOLD_NAME,
  economy,
  tuning,
  cards: indexById(CARDS),
  relics: {},
  enemies: indexById([ENEMY]),
  cases: indexById(CASES),
  people: {},
  leads: indexById(LEADS),
  flags: {},
  acts: [{ act: 1, name: "Scaffold", coldOpens: [caseId(id("first"))], boss: { variants: [], fallback: caseId(id("last")) }, midpoint: leadId(id("midpoint")), elites: [leadId(id("elite"))], pool: [leadId(id("second")), leadId(id("third"))], street: [leadId(id("street"))] }],
  starterDeck: ["strike", "strike", "strike", "strike", "strike", "guard", "guard", "guard", "guard", "guard"].map((k) => cardId(id(k))),
  hardJunk: cardId(id("junk")),
  // A day with one way on and nothing else goes straight on to its fight, as a boss's day does: one way on is fine
  // (LN379), and a page that draws it as a choice is a page with one choice (core content.ts `oneWay`;
  // `screen.harder-way`, row B5.21-one-way-board).
  oneWay: "on",
  // The run's introduction (L109, the owner 2026-12-06: "The game needs an intro"), in the pack, so the shell draws it
  // over a new run's first page (client/intro.ts reads it here) and the text game prints it before its first screen
  // (packages/protocol/bin/play.ts). Its screens, each a picture's key and the lines under it, and what a newcomer
  // should say after reading them: who they are and what they are doing. The template's stand in for a game's: a
  // game's story stage writes its own here from its story's opening, and the intro gate (`screen.intro-read`) refuses
  // these words on any client but the template itself. A screen's picture is a final of the art run, `panel.<id>` drawn
  // as `panel/<id>`; until it is painted the client's art table draws its stand-in. A game may give one page of words
  // instead (`lines`).
  intro: {
    screens: [
      { picture: "panel/intro_dark", lines: ["You are the hero, sent down into the dark."] },
      { picture: "panel/intro_grid", lines: ["Dig down through the grid, row by row."] },
      { picture: "panel/intro_bottom", lines: ["Fight what you find, and win the last fight at the bottom.", { by: "Scaffold Dummy", text: "Nobody gets past me." }] },
    ],
    who: "the hero",
    doing: "digging down through the grid to win the last fight at the bottom",
  },
};

// The game's statuses and words (BUILD.md X3), beside the content as the rules are. The scaffold states the engine's
// stand-ins: the classic four (core statuses.ts) and the chassis's plain words (core text/words.ts). The game states its
// own here: each status a behaviour from core's list under the game's id, name and note; its hero, its word for a
// fight, its days off and their actions, its card that stays in play. An operation that applies a status of the game's
// own id writes `status: ownStatus("<id>")` until the client shell (X5) widens the operation's type.
const statuses: StatusTable = CLASSIC_STATUSES;
// A game says here how its text names health, a lone foe and a status's first note (core text/words.ts `health`,
// `foeNumbers`, `notesOnIntent`, `storyStarts`). A new game starts from the words a player reads plainly: "health" for
// health, a lone foe with no number, a status's note from the turn an intent names it (HH, ask T5-chassis-text: the
// second game's text printed "HP 20/20" beside its own "20 health", "The Great Tor 1" for a lone foe, and an intent a
// turn before its status's note), a status that ends as over ("Your Exposed ends.", ask T5-status-zero) and a hit by
// what reached health ("The Rat hits for 6: 5 into Block, and you take 1.", asks T5-take-partial and T5-hit-forms). The
// chassis's defaults are the first game's ways, so its text never moves. A game whose story speaks says when in
// `storyStarts`; one whose money is not gold names it in `money`, and one whose foes are not killed says why a move the
// coming blow stops does nothing in `outFirst`.
// A game that opens the run on a choice of its own (content `firstChoice`) titles it in `opening`.
const words: Words = { ...CHASSIS_WORDS, health: "health", foeNumbers: "twins", notesOnIntent: true, statusEnds: "ends", hits: "reached", opening: "Before you set out, take one:" };

/** The game, as the manifest's `pack.export` names it. */
export const game: Game = { content, anyBuild: true, rules, statuses, words };
