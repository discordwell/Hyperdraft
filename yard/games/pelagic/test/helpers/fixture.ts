// The tests' small game until the pack lands (T4 unit fall-play, 2026-12-19): the scaffold's chassis (its rules, words,
// economy and acts' shape) with the real `fall` and `ink`, every named card through `cardDefOf`, the twelve keepsakes as
// relics with empty passives, and a hunt whose moves are fixed: a hunter that strikes, Eats and Calls its kin by turns,
// a kin that strikes, and a dark hunter. Maren's health, gold and the hand's cap are round 2's (LN2084). The fixture's
// numbers are its own, written so each test reads plainly; none is a target's.
//
// Core spends no energy (`energy` 0, every face costs 0) and core's draw is the fall's (`draw`), so the turn is the fall's.
// The fall's own statuses are inert in core's hit (`exposedBps` and `shakenBps` at 1, `takesMore` stands for none):
// Grown and Bold add to a foe's strikes as `hitBonus`, and the rest are marks the fall and the ink read.

import type { ActionDef, CaseDef, Content, EncSim, EnemyDef, Game, GameState, Json, LeadDef, Mechanic, Op, RelicDef, StatusTable } from "../../../../packages/core/src/index.ts";
import { actionId, caseId, enemyId, indexById, leadId, relicId } from "../../../../packages/core/src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { FightOpts } from "./fight.ts";
import { edit, fightOf } from "./fight.ts";
import { NAMED_CARDS } from "../../content/cards.ts";
import { keepsakeCore } from "../../content/keepsakes.ts";
import { STARTER, STATUS } from "../../content/keys.ts";
import { cardDefOf, idOf } from "../../mechanics/fall/data.ts";
import { fallOf } from "../../mechanics/state.ts";
import { fall } from "../../mechanics/fall/index.ts";
import { FALL_TUNING } from "../../mechanics/fall/tuning.ts";
import { ink } from "../../mechanics/ink/index.ts";
import { INK_TUNING } from "../../mechanics/ink/tuning.ts";
import type { FallCase, FallFoe, FallState, FallTuning, KeepsakeData, PelagicTuning } from "../../mechanics/types.ts";
import { FALL, INK } from "../../mechanics/types.ts";

/** Every key of the fixture's own foes, fights and leads starts so (a content id: no hyphen; data.ts `idOf`). */
const own = (k: string): string => `fixture_${k}`;

// ---- the hunt ------------------------------------------------------------------------------------------------------

export const HUNTER = enemyId(own("hunter"));
export const KIN = enemyId(own("kin"));
export const DARK = enemyId(own("dark"));

/** The hunter's health, its strike and its Eat; the kin's power; the dark hunter's strike. */
export const HUNTER_HP = 20;
export const HUNTER_STRIKE = 3;
export const HUNTER_EAT = 2;
export const KIN_POWER = 1;
export const DARK_STRIKE = 4;

const fallOp = (ev: string, n: number): Op => ({ op: "mech", id: FALL, ev, n });
const strike = (n: number): ActionDef => ({ id: actionId(`strike_${n}`), name: "Strike", effect: [{ op: "attack", amount: n, times: 1 }], how: "bite" });

function foe(id: EnemyDef["id"], name: string, hp: number, data: FallFoe, moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef {
  return {
    id,
    name,
    acts: [1],
    role: data.role === "hunter" ? "elite" : "regular",
    hp,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [FALL]: data as unknown as Json },
  };
}

const ENEMIES: readonly EnemyDef[] = [
  foe(HUNTER, "Fixture Hunter", HUNTER_HP, { role: "hunter", family: "teeth", power: HUNTER_STRIKE }, [
    strike(HUNTER_STRIKE),
    { id: actionId("eat"), name: "Eat", effect: [fallOp("eat", HUNTER_EAT)] },
    { id: actionId("call"), name: "Call", effect: [{ op: "summon", enemy: KIN, count: 1, upTo: FALL_TUNING.floor }] },
  ]),
  foe(KIN, "Fixture Kin", 2, { role: "kin", family: "flashes", power: KIN_POWER }, [strike(KIN_POWER)]),
  foe(DARK, "Fixture Dark", HUNTER_HP, { role: "hunter", family: "eye", power: DARK_STRIKE, dark: true }, [strike(DARK_STRIKE)]),
];

/** A fight of the hunter (or another) and its kin, won when the hunter falls; `data`, the case's `mech.fall`. */
function hunt(key: string, tier: CaseDef["tier"], hunter: EnemyDef["id"], kin: number, data: FallCase = {}): CaseDef {
  const slot = (enemy: EnemyDef["id"]) => ({ enemy, cast: null, ownStep: null });
  return {
    id: caseId(own(key)),
    name: `Fixture ${key}`,
    mech: { [FALL]: data as unknown as Json },
    act: 1,
    tier,
    street: false,
    place: { plate: `bg/case/${own(key)}`, mirror: false, ways: [] },
    opening: null,
    people: [],
    enemies: [slot(hunter), ...Array.from({ length: kin }, () => slot(KIN))],
    waves: [],
    scene: { name: "Fixture", pattern: null },
    beats: [],
    optional: null,
    rival: null,
    onClose: [],
    followUps: [],
  };
}

/** The fixture's fights by key, as `fightOf` takes them. */
export const HUNT = {
  /** The hunter and two kin. */
  pack: own("pack"),
  /** The hunter alone. */
  alone: own("alone"),
  /** The dark hunter alone. */
  dark: own("dark"),
  /** The hunter and a kin over a fall of 6. */
  fed: own("fed"),
  /** The act's last: the hunter and two kin. */
  last: own("last"),
} as const;

const CASES: readonly CaseDef[] = [
  hunt("pack", "normal", HUNTER, 2),
  hunt("alone", "normal", HUNTER, 0),
  hunt("dark", "elite", DARK, 0),
  hunt("fed", "normal", HUNTER, 1, { fall: 6 }),
  hunt("last", "boss", HUNTER, 2),
];

const lead = (key: string, kind: LeadDef["kind"], target: string): LeadDef => ({
  id: leadId(own(key)),
  act: 1,
  kind,
  title: `Fixture ${key}`,
  text: `Fixture ${key}`,
  lifespan: 6,
  cold: { cold: "vanish" },
  target: { kind: "case", case: caseId(target) },
  reads: [],
});

const LEADS: readonly LeadDef[] = [lead("midpoint", "midpoint", HUNT.alone), lead("elite", "elite", HUNT.dark), lead("street", "street", HUNT.pack), lead("second", "pool", HUNT.fed), lead("third", "pool", HUNT.alone)];

// ---- the keepsakes (8.3), each with its rule as the pack's data and no passives -----------------------------------------

const keepsake = (key: string, name: string, rarity: RelicDef["rarity"], data: KeepsakeData): RelicDef => ({ id: relicId(idOf(key)), name, rarity, passives: { triggers: [], statics: [] }, mech: data as unknown as Json, ...keepsakeCore(data) });

export const KEEPSAKE_RELICS: readonly RelicDef[] = [
  keepsake("glass-bottle", "Glass Bottle", "common", { [FALL]: { k: "firstDeathFeeds", n: 3 } }),
  keepsake("mussel-shell", "Mussel Shell", "common", { [FALL]: { k: "mostHealth", n: 6 } }),
  keepsake("old-shell", "Old Shell", "uncommon", { [INK]: { k: "oldShell" } }),
  keepsake("squirt", "Squirt", "uncommon", { [INK]: { k: "squirt", n: 1 } }),
  keepsake("comb-of-light", "Comb of Light", "uncommon", { [FALL]: { k: "combOfLight", n: 1 } }),
  keepsake("shark-tooth", "Shark Tooth", "uncommon", { [FALL]: { k: "firstStrikerThrough" } }),
  keepsake("hollow-stone", "Hollow Stone", "rare", { [FALL]: { k: "hollowStone", eat: 2, huntTimes: 2 } }),
  keepsake("warm-stone", "Warm Stone", "rare", { [FALL]: { k: "ventMore", n: 1 } }),
  keepsake("lantern-shard", "Lantern Shard", "rare", { [FALL]: { k: "shoalMore", n: 2 } }),
  keepsake("blot", "Blot", "rare", { [FALL]: { k: "blot" } }),
  keepsake("boss-1-keepsake", "Bill Chip", "boss", { [FALL]: { k: "firstStrikerFight", power: 2 } }),
  keepsake("boss-2-keepsake", "Scrap of Glim's Light", "boss", { [FALL]: { k: "alwaysGlow" } }),
];

// ---- the statuses (8.4) ------------------------------------------------------------------------------------------------

const STATUSES: StatusTable = [
  { id: STATUS.inked, behaviour: "takesMore", ticks: "never", name: "Inked" },
  { id: STATUS.away, behaviour: "takesMore", ticks: "never", name: "Away" },
  { id: STATUS.grown, behaviour: "hitBonus", ticks: "never", name: "Grown" },
  { id: STATUS.bold, behaviour: "hitBonus", ticks: "never", name: "Bold" },
  { id: STATUS.dazzled, behaviour: "takesMore", ticks: "sideEnd", name: "Dazzled" },
  { id: STATUS.grabbed, behaviour: "takesMore", ticks: "sideEnd", name: "Grabbed" },
];

// ---- the game ------------------------------------------------------------------------------------------------------------

const base = scaffold.content;
const junk = Object.values(base.cards).filter((c) => c.type === "junk");

/**
 * The fixture deals as the draw was first built (F15's `redeal`: six to open, one a turn), so a test of another rule
 * names the seven cards its turn one holds; test/draw.test.ts plays each form of the draw and the pack's own.
 */
export const FIXTURE_DRAW: Pick<FallTuning, "hand" | "draw"> = { hand: { ...FALL_TUNING.hand, opening: 6 }, draw: { ...FALL_TUNING.draw, form: "redeal", perTurn: 1, most: 99 } };

const tuning: PelagicTuning = { ...base.tuning, spendLimit: 0, draw: 1, exposedBps: 10000, shakenBps: 10000, mech: { [FALL]: { ...FALL_TUNING, ...FIXTURE_DRAW }, [INK]: INK_TUNING } };

const content: Content = {
  ...base,
  name: "pelagic-fixture",
  economy: { ...base.economy, maxHp: 80, startGold: 60, energy: 0, handCap: 10 },
  tuning,
  cards: indexById([...Object.entries(NAMED_CARDS).map(([key, card]) => cardDefOf(key, card)), ...junk]),
  relics: indexById(KEEPSAKE_RELICS),
  enemies: indexById(ENEMIES),
  cases: indexById(CASES),
  leads: indexById(LEADS),
  acts: [{ act: 1, name: "Fixture", coldOpens: [caseId(HUNT.pack)], boss: { variants: [], fallback: caseId(HUNT.last) }, midpoint: leadId(own("midpoint")), elites: [leadId(own("elite"))], pool: [leadId(own("second")), leadId(own("third"))], street: [leadId(own("street"))] }],
  starterDeck: STARTER.map((k) => cardDefOf(k, NAMED_CARDS[k]!).id),
};

/** A module typed by its own state, held as the chassis holds every module (as last-train holds its). */
const held = (m: unknown): Mechanic => m as Mechanic;

/** The fixture's game: the real modules over the scaffold's chassis. */
export const game: Game = { ...scaffold, content, statuses: STATUSES, rules: { ...scaffold.rules, mechanics: { defining: held(fall), risk: held(ink) } } };

// ---- the tests' openings ---------------------------------------------------------------------------------------------------

/** The contract's card keys (content/keys.ts) as the deck's ids (`idOf`). */
export const ids = (keys: readonly string[]): string[] => keys.map(idOf);

/**
 * A fight of `hunt` with a deck of these cards by key. Seven or fewer are all in the hand on turn one (the opening six
 * and the draw), so a test names the hand it plays.
 */
export const deal = (g: Game, hunt: string, keys: readonly string[], opts: FightOpts = {}): GameState => fightOf(g, hunt, ids(keys), opts);

/** A copy of the state with the fall's state changed (a planted state). */
export const withFall = (g: Game, s: GameState, change: (f: FallState, es: EncSim) => void): GameState =>
  edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    change(f, es);
  });

/**
 * `g` with some of the fall's members planted (a planted copy of the fall). The copy keeps every other member as the
 * fall states it, its getters too (a spread would read them, and `rules` reads another unit's words).
 */
export function withFallModule(g: Game, members: Partial<typeof fall>): Game {
  const planted: unknown = Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(fall), ...Object.getOwnPropertyDescriptors(members) });
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: held(planted) } } };
}

/**
 * A break's run: the promise's example on a planted copy fails one of its own checks (an `expect`), and not by throwing
 * on the way there, so a break cannot pass because the planted copy broke something else.
 */
export function failsItsCheck(example: () => void): void {
  let failed: unknown = null;
  try {
    example();
  } catch (e) {
    failed = e;
  }
  if (failed === null) throw new Error("the example passed on the planted copy");
  if (!(failed instanceof Error) || failed.name !== "AssertionError") throw new Error(`the example threw before its checks: ${String(failed)}`);
}
