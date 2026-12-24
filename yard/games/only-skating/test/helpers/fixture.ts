// The line's fixture game (T4 unit line-bar, round 4): the scaffold's chassis with the real `line` and `debt`, cards of
// its own, the fourteen board parts as relics with empty passives (the modules read them by key), and foes of its own
// whose every move is fixed. It does not import the pool or the pack, so every unit's tests run before either lands and
// the modules' examples hold whatever the pack's numbers become. Its cards carry the pack's keys and the probe pack's
// numbers (docs/yard/only-skating/mechanic/synthesis.md 6.3): one trick of each kind and more, two-kind tricks, plain
// cards, a reader of each count the line keeps, and each card act. Its foes are the example fights' (7.1 to 7.3), a
// Bailiff of each god, and the Last Park's (Velvet, the rails' Bailiffs, the Receiver).
//
// Two ways in. `fightOf(fixture, FX.rail, deck)` (test/helpers/fight.ts) starts a fight through the engine with both
// modules, every hook run. `plantFight(FX.rail, deck)` starts it with the line's own state and draw alone, no hook and
// no risk module: a planted fight for a test of one function (read it with `read(fixture, s)`), which runs whatever
// state another unit's members are in. Its fights keep the scaffold's case ids where the scaffold's act deals them, and
// add cases of their own for the spots and the park.

import type { ActionCardDef, ActionDef, CardFace, CaseDef, CaseId, Content, EnemyDef, Game, GameState, Json, Mechanic, Op, Rarity, RelicDef, StatusTable } from "../../../../packages/core/src/index.ts";
import { expect } from "vitest";
import { actionId, cardId, caseId, cloneState, enemyId, indexById, playCard } from "../../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { CardKey, FoeKey, PartKey } from "../../content/keys.ts";
import { PART_KEYS, STARTER, STATUS, card, foe, part } from "../../content/keys.ts";
import { debt } from "../../mechanics/debt/index.ts";
import { DEBT_TUNING } from "../../mechanics/debt/tuning.ts";
import { lineCanPlay, lineCardOp, lineDraw } from "../../mechanics/line/cardop.ts";
import { line } from "../../mechanics/line/index.ts";
import { initLine } from "../../mechanics/line/state.ts";
import { LINE_TUNING } from "../../mechanics/line/tuning.ts";
import type { ByTier, CardAct, CardLine, CaseLine, DebtTuning, FoeDebt, FoeLine, Kind, LineRun, LineState, LineTuning, Reader, SkateGameTuning, SpotShape, Symbols } from "../../mechanics/types.ts";
import { DEBT, KINDS, LINE, dueFlag } from "../../mechanics/types.ts";
import type { FightOpts } from "./fight.ts";
import { fightOf, read } from "./fight.ts";

// ---- cards: the pack's keys at the probe pack's numbers ----------------------------------------------------------------

/** A fixture card's spec: its name, rarity, cost and what it does at each tier. `points` absent: it carries no line data (Brace, Scout). */
type Spec = {
  readonly name: string;
  readonly rarity: Rarity;
  readonly cost: ByTier<number>;
  readonly points?: ByTier<number>;
  readonly symbols?: ByTier<Symbols>;
  readonly reader?: Reader;
  readonly acts?: readonly CardAct[];
  readonly block?: ByTier<number>;
  readonly draw?: ByTier<number>;
  readonly energy?: ByTier<number>;
};

const same = <T>(x: T): ByTier<T> => [x, x];
const none: Symbols = {};
const sym = (s: Symbols): ByTier<Symbols> => [s, s];
const reads = (count: Reader["count"], pays: Reader["pays"], per: number, fixed = per): Reader => ({ count, pays, per: [per, fixed] });

/** The fixture-only reader of kinds on the bar (11.6 names the count; no card of the probe pack reads it). */
export const FX_MIX = "fx_mix";

/** The fixture's cards by key. Fixes are the fixture's own: each changes a cost, a print or a clause, as promise 36 asks of the pool. */
const SPECS = {
  // The starter (LN77; promise 18): plain cards that print nothing at the starting tier.
  ollie: { name: "Ollie", rarity: "starter", cost: [1, 0], points: same(6), symbols: sym(none) },
  brace: { name: "Brace", rarity: "starter", cost: same(1), block: same(5), draw: [0, 1] },
  boneless: { name: "Boneless", rarity: "starter", cost: same(1), points: same(4), symbols: [none, { hands: 1 }], block: same(4) },
  // LN661 (T5 r7): the starter's one weak trick of each kind, at the pool's numbers.
  ollie_180: { name: "Ollie 180", rarity: "starter", cost: [1, 0], points: same(4), symbols: sym({ spin: 1 }) },
  ollie_flip: { name: "Ollie Flip", rarity: "starter", cost: same(1), points: same(5), symbols: sym({ flip: 1 }), draw: [0, 1] },
  five_o: { name: "Five-O", rarity: "starter", cost: same(1), points: same(2), symbols: [{ grind: 1 }, { grind: 2 }], block: same(4) },
  nose_grab: { name: "Nose Grab", rarity: "starter", cost: same(1), points: same(2), symbols: [{ hands: 1 }, { hands: 2 }], block: same(3) },
  // Plain cards.
  scout: { name: "Scout", rarity: "common", cost: same(0), draw: [2, 3] },
  bail_out: { name: "Tuck and Roll", rarity: "common", cost: [1, 0], block: same(11) },
  // Spin.
  frontside_180: { name: "Frontside 180", rarity: "common", cost: same(0), points: same(4), symbols: sym({ spin: 1 }), draw: [0, 1] },
  kick_turn: { name: "Kick Turn", rarity: "common", cost: same(1), points: same(7), symbols: [{ spin: 1 }, { spin: 2 }], block: same(3) },
  three_sixty: { name: "360", rarity: "common", cost: [1, 0], points: same(5), symbols: sym({ spin: 2 }) },
  five_forty: { name: "540", rarity: "uncommon", cost: [2, 1], points: same(6), symbols: sym({ spin: 3 }) },
  nine_hundred: { name: "900", rarity: "rare", cost: [3, 2], points: same(8), symbols: sym({ spin: 4 }) },
  wind_up: { name: "Wind Up", rarity: "common", cost: same(1), points: same(3), symbols: sym({ spin: 1 }), acts: ["windUp"] },
  carve: { name: "Carve", rarity: "uncommon", cost: [1, 0], points: same(3), symbols: sym({ spin: 1 }), reader: reads("otherSpins", "points", 3) },
  // Grind: every grind trick carries Block (LN607).
  fifty_fifty: { name: "Fifty-Fifty", rarity: "common", cost: same(1), points: same(5), symbols: [{ grind: 1 }, { grind: 2 }], block: same(5) },
  boardslide: { name: "Boardslide", rarity: "common", cost: same(1), points: same(4), symbols: sym({ grind: 1 }), block: same(6), draw: [0, 1] },
  long_rail: { name: "Long Rail", rarity: "uncommon", cost: [2, 1], points: same(6), symbols: sym({ grind: 3 }), block: same(6) },
  smith: { name: "Smith", rarity: "common", cost: same(1), points: same(5), symbols: [{ spin: 1, grind: 1 }, { spin: 1, grind: 2 }], block: same(3) },
  dig_in: { name: "Dig In", rarity: "uncommon", cost: [1, 0], points: same(0), symbols: sym({ grind: 1 }), reader: reads("otherGrinds", "block", 3) },
  darkslide: { name: "Grinder's Due", rarity: "uncommon", cost: [1, 0], points: same(2), symbols: sym({ grind: 1 }), block: same(2), reader: reads("otherGrinds", "points", 4) },
  scab_over: { name: "Scab Over", rarity: "rare", cost: [2, 1], points: same(0), symbols: sym({ grind: 2 }), block: same(6), acts: ["scabOver"] },
  // Hands.
  tail_grab: { name: "Tail Grab", rarity: "common", cost: same(1), points: same(5), symbols: [{ hands: 1 }, { hands: 2 }] },
  hang_on: { name: "Hang On", rarity: "common", cost: same(1), points: same(3), symbols: [{ hands: 2 }, { hands: 3 }] },
  indy: { name: "Indy", rarity: "uncommon", cost: same(2), points: same(10), symbols: [{ hands: 2 }, { spin: 1, hands: 2 }] },
  madonna: { name: "Madonna", rarity: "uncommon", cost: same(2), points: same(8), symbols: [{ grind: 1, hands: 1 }, { grind: 1, hands: 2 }], block: same(4) },
  hold_tight: { name: "Hold Tight", rarity: "uncommon", cost: [1, 0], points: same(2), symbols: sym({ hands: 1 }), reader: reads("handsWithGrip", "points", 4) },
  late_grab: { name: "Late Grab", rarity: "uncommon", cost: [1, 0], points: same(3), symbols: sym({ hands: 1 }), reader: reads("handsWithGrip", "block", 2) },
  handplant: { name: "Death Grip", rarity: "rare", cost: [2, 1], points: same(6), symbols: sym({ hands: 3 }), acts: ["deathGrip"] },
  // Flip.
  kickflip: { name: "Kickflip", rarity: "common", cost: same(1), points: same(9), symbols: sym({ flip: 1 }), draw: [0, 1] },
  pop_shove_it: { name: "Pop Shove-It", rarity: "common", cost: same(0), points: same(5), symbols: sym({ flip: 1 }), draw: [0, 1] },
  double_flip: { name: "Double Flip", rarity: "uncommon", cost: same(2), points: same(16), symbols: [{ flip: 2 }, { flip: 3 }] },
  varial: { name: "Varial", rarity: "common", cost: same(1), points: same(5), symbols: [{ spin: 1, flip: 1 }, { spin: 1, flip: 2 }] },
  casper: { name: "Casper", rarity: "uncommon", cost: same(1), points: same(5), symbols: [{ flip: 1, hands: 1 }, { flip: 2, hands: 1 }] },
  showboat: { name: "Showboat", rarity: "uncommon", cost: [1, 0], points: same(3), symbols: sym({ flip: 1 }), reader: reads("otherFlips", "points", 5) },
  // The readers 6.3 adds for the gods' road, the long ride and the mix: plain cards whose reader adds trick points.
  owe_it: { name: "Count Your Blessings", rarity: "uncommon", cost: [1, 0], points: same(3), symbols: sym(none), reader: reads("blessings", "points", 3) },
  pay_them_back: { name: "Pay Them Back", rarity: "uncommon", cost: [1, 0], points: same(3), symbols: sym(none), reader: reads("debtsLetGo", "points", 6) },
  long_way_round: { name: "Long Way Round", rarity: "uncommon", cost: [1, 0], points: same(3), symbols: sym(none), reader: reads("ridden", "points", 8) },
  lean_on_it: { name: "Lean On It", rarity: "uncommon", cost: [1, 0], points: same(0), symbols: sym(none), reader: reads("grindBlock", "points", 0.5) },
  [FX_MIX]: { name: "Fixture Mix", rarity: "uncommon", cost: [1, 0], points: same(2), symbols: sym(none), reader: reads("kinds", "points", 3) },
} as const satisfies Readonly<Record<string, Spec>>;

/** Every key of the fixture's cards: the pack's, and the fixture's own reader of kinds. */
export type FixtureCard = keyof typeof SPECS;
export const FIXTURE_CARDS = Object.keys(SPECS) as FixtureCard[];

const idOf = (k: string) => (k === FX_MIX ? cardId(FX_MIX) : card(k as CardKey));

/** A fixture card's line data, or null for one that carries none. */
export function fixtureLine(k: FixtureCard): CardLine | null {
  const s: Spec = SPECS[k];
  if (s.points === undefined) return null;
  const symbols = s.symbols ?? sym(none);
  const first = KINDS.find((x) => (symbols[0][x] ?? 0) > 0) ?? null;
  return {
    key: k,
    kind: first,
    points: s.points,
    symbols,
    ...(s.reader === undefined ? {} : { reader: s.reader }),
    ...(s.acts === undefined ? {} : { acts: s.acts }),
  };
}

/** A face at a tier: the trick operation, each card act's, then core's (Block, a draw, energy), as its words read. */
function faceOf(s: Spec, tier: 0 | 1): CardFace {
  const ops: Op[] = [];
  if (s.points !== undefined) ops.push({ op: "mech", id: LINE, ev: "trick", n: s.points[tier] });
  for (const act of s.acts ?? []) ops.push({ op: "mech", id: LINE, ev: act, n: act === "windUp" ? 1 + tier : 1 });
  if (s.block !== undefined && s.block[tier] > 0) ops.push({ op: "block", amount: s.block[tier] });
  if (s.energy !== undefined && s.energy[tier] > 0) ops.push({ op: "gainEnergy", n: s.energy[tier] });
  if (s.draw !== undefined && s.draw[tier] > 0) ops.push({ op: "draw", n: s.draw[tier] });
  return { cost: s.cost[tier], keywords: [], effect: ops };
}

function cardDef(k: FixtureCard): ActionCardDef {
  const s: Spec = SPECS[k];
  const data = fixtureLine(k);
  const trick = data !== null && Object.values(data.symbols[0]).some((n) => (n ?? 0) > 0);
  return {
    id: idOf(k),
    name: s.name,
    rarity: s.rarity,
    archetype: s.rarity === "starter" ? "starter" : "neutral",
    type: trick ? "attack" : "skill",
    symbols: [],
    base: faceOf(s, 0),
    upgraded: faceOf(s, 1),
    ...(data === null ? {} : { mech: { [LINE]: data as unknown as Json } }),
  };
}

// ---- foes: each move fixed, so an example knows what comes ----------------------------------------------------------

const hit = (amount: number, flags?: readonly string[]): Op => (flags === undefined ? { op: "attack", amount, times: 1 } : { op: "attack", amount, times: 1, flags });
const guard = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
const move = (name: string, effect: readonly Op[]): ActionDef => ({ id: actionId(name.toLowerCase().replace(/[^a-z]+/g, "_")), name, effect, ...(effect.some((o) => o.op === "attack") ? { how: "hook" as const } : {}) });

function foeDef(id: string, name: string, hp: number, role: EnemyDef["role"], data: FoeLine, moves: readonly [ActionDef, ...ActionDef[]], debtData?: FoeDebt): EnemyDef {
  return {
    id: enemyId(id),
    name,
    acts: [1],
    role,
    hp,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [LINE]: data as unknown as Json, ...(debtData === undefined ? {} : { [DEBT]: debtData as unknown as Json }) },
  };
}

const bailiffKey = (k: Kind): FoeKey => `bailiff_${k}` as FoeKey;

/**
 * The fixture's foes by role. `plain`: 40 health, hits 6. `guard`: 30 health, takes 8 Block and hits 4, then hits 7.
 * `heavy` and `light`: 7.3's sergeant (70, hits 9) and trooper (30, hits 6). `boss`: 7.2's foe (260, hits 11). `sister`
 * and `door`: 7.1's Sisters (24 each; one hits 3, one takes 9 Block). `bailiff`: each god's, 30 health and a hit of 4
 * with his god's flag (the debt sizes him as he comes in). The Last Park's: Velvet (60, a hit of 2), the rails' Bailiff
 * (20, a hit of 3) and the Receiver (900, hits 20).
 */
export const FOE = {
  plain: enemyId("fx_plain"),
  guard: enemyId("fx_guard"),
  heavy: enemyId("fx_heavy"),
  light: enemyId("fx_light"),
  boss: enemyId("fx_boss"),
  sister: enemyId("fx_sister"),
  door: enemyId("fx_door"),
  bailiff: { spin: foe(bailiffKey("spin")), grind: foe(bailiffKey("grind")), hands: foe(bailiffKey("hands")), flip: foe(bailiffKey("flip")) },
  rails: foe("rails_bailiff"),
  velvet: foe("velvet"),
  receiver: foe("receiver"),
} as const;

const FOES: readonly EnemyDef[] = [
  foeDef(FOE.plain, "Fixture Trooper", 40, "regular", { party: "conscripts" }, [move("Swing", [hit(6)])]),
  foeDef(FOE.guard, "Fixture Shield", 30, "regular", { party: "knights" }, [move("Brace", [guard(8), hit(4)]), move("Hammer", [hit(7)])]),
  foeDef(FOE.heavy, "Fixture Sergeant", 70, "regular", { party: "conscripts" }, [move("Bayonet", [hit(9)])]),
  foeDef(FOE.light, "Fixture Private", 30, "regular", { party: "conscripts" }, [move("Jab", [hit(6)])]),
  foeDef(FOE.boss, "Fixture Lord", 260, "boss", { party: "keepers", role: "boss" }, [move("Cane", [hit(11)])]),
  foeDef(FOE.sister, "Fixture Sister", 24, "regular", { party: "nuns" }, [move("Penance", [hit(3)])]),
  foeDef(FOE.door, "Fixture Doorkeeper", 24, "regular", { party: "nuns" }, [move("Door Shields", [guard(9)])]),
  ...KINDS.map((k) => foeDef(FOE.bailiff[k], `Fixture Bailiff (${k})`, 30, "regular", { party: "collectors" }, [move("Hook", [hit(4, [dueFlag(k)])])], { god: k })),
  foeDef(FOE.rails, "Fixture Rails Bailiff", 20, "regular", { party: "collectors", role: "rails" }, [move("Rail Hook", [hit(3)])]),
  foeDef(FOE.velvet, "Fixture Velvet", 60, "boss", { party: "collectors", role: "velvet" }, [move("Offer", [hit(2)])]),
  foeDef(FOE.receiver, "Fixture Receiver", 900, "boss", { party: "collectors", role: "receiver" }, [move("Take", [hit(20)])]),
];

// ---- fights: the scaffold's cases where its act deals them, and cases of the fixture's own ----------------------------

type FightSpec = { readonly key: string; readonly foes: readonly string[]; readonly tier: CaseDef["tier"]; readonly line: CaseLine };

/** The fixture's fights by role: each one's case key, its foes left to right, its tier and its spot's line data. */
const FIGHTS = {
  /** One plain foe at a rail (grind). */
  rail: { key: `${SCAFFOLD_PREFIX}first`, foes: [FOE.plain], tier: "normal", line: { spot: "rail", kinds: ["grind"] } },
  /** A plain foe and a foe with Block on its right, at ledges (grind and spin): the carry's fight. */
  carry: { key: `${SCAFFOLD_PREFIX}second`, foes: [FOE.plain, FOE.guard], tier: "normal", line: { spot: "ledges", kinds: ["grind", "spin"] } },
  /** 7.3's floor (spin): the sergeant and the trooper. */
  floor: { key: `${SCAFFOLD_PREFIX}third`, foes: [FOE.heavy, FOE.light], tier: "normal", line: { spot: "floor", kinds: ["spin"] } },
  /** A hard fight at a gap (Hands): the foe with Block and a plain foe. */
  hard: { key: `${SCAFFOLD_PREFIX}pair`, foes: [FOE.guard, FOE.plain], tier: "elite", line: { spot: "gap", kinds: ["hands"] } },
  /** 7.2's bowl (spin): one foe of 260 health who hits 11. */
  boss: { key: `${SCAFFOLD_PREFIX}last`, foes: [FOE.boss], tier: "boss", line: { spot: "bowl", kinds: ["spin"] } },
  /** One plain foe at a ramp (flip). Not dealt by the scaffold's act. */
  ramp: { key: "fx_ramp", foes: [FOE.plain], tier: "normal", line: { spot: "ramp", kinds: ["flip"] } },
  /** 7.1's stair set (Hands and flip): two Sisters. Not dealt by the scaffold's act. */
  stair: { key: "fx_stair", foes: [FOE.sister, FOE.door], tier: "normal", line: { spot: "stairs", kinds: ["hands", "flip"] } },
  /** The Last Park (2.10): every kind and the Ultimate bonus; a rails' Bailiff on each side of Velvet. Not dealt by the scaffold's act. */
  park: { key: "fx_park", foes: [FOE.rails, FOE.velvet, FOE.rails], tier: "boss", line: { spot: "bowl", kinds: ["spin", "grind", "hands", "flip"], ultimate: "always", park: true } },
} as const satisfies Record<string, FightSpec>;
export type FightRole = keyof typeof FIGHTS;

/** The case key of each fight, as `test/helpers/fight.ts` takes it: `fightOf(fixture, FX.rail, deck)`. */
export const FX: Readonly<Record<FightRole, string>> = Object.fromEntries((Object.keys(FIGHTS) as FightRole[]).map((r) => [r, FIGHTS[r].key])) as Record<FightRole, string>;

const base = scaffold.content;
const template = base.cases[caseId(`${SCAFFOLD_PREFIX}first`) as CaseId]!;

function caseOf(role: FightRole): CaseDef {
  const f: FightSpec = FIGHTS[role];
  const own = base.cases[caseId(f.key) as CaseId] ?? { ...template, id: caseId(f.key), name: `Fixture ${role}` };
  return {
    ...own,
    tier: f.tier,
    enemies: f.foes.map((enemy) => ({ enemy: enemyId(enemy), cast: null, ownStep: null })),
    waves: [],
    beats: [],
    mech: { [LINE]: f.line as unknown as Json },
  };
}

// ---- parts, statuses, tuning ----------------------------------------------------------------------------------------

const RELICS: readonly RelicDef[] = PART_KEYS.map((k: PartKey) => ({ id: part(k), name: k.replace(/_/g, " "), rarity: "common", passives: { triggers: [], statics: [] }, says: `The fixture's ${k.replace(/_/g, " ")}.` }));

/** The statuses the fixture's content names: a Bailiff's doubling hit (`dues`, the debt's to show on his intent). */
export const FIXTURE_STATUSES: StatusTable = [{ id: STATUS.dues, behaviour: "hitBonus", ticks: "never", name: "Dues" }];

/** The Bailiffs of the plan's worked examples (synthesis 3 and 7), so an example's sums hold whatever the pack's are tuned to. */
const PLAN_BAILIFF = { ...DEBT_TUNING.bailiff, hp: [30, 60, 120, 180], hit: [4, 6, 8, 16], perBlessing: 1, most: [400, 400, 400, 400], room: { hp: [30, 60, 120, 180], hit: [4, 6, 8, 16] } } as const;
const tuning: SkateGameTuning = { ...base.tuning, draw: 5, topTier: 1, starterTier: 0, mech: { line: LINE_TUNING, debt: { ...DEBT_TUNING, bailiff: PLAN_BAILIFF } } };

const content: Content = {
  ...base,
  name: "line-fixture",
  economy: { ...base.economy, maxHp: 70, energy: 3, handCap: 10 },
  tuning,
  cards: indexById([...FIXTURE_CARDS.map(cardDef), base.cards[base.hardJunk]!]),
  relics: indexById(RELICS),
  enemies: indexById(FOES),
  cases: { ...base.cases, ...indexById((Object.keys(FIGHTS) as FightRole[]).map(caseOf)) },
  starterDeck: STARTER.map(card),
};

/** The fixture game: the line as the defining module and the debt as the risk module. */
export const fixture: Game = {
  ...scaffold,
  content,
  statuses: FIXTURE_STATUSES,
  rules: { ...scaffold.rules, mechanics: { defining: line as unknown as Mechanic, risk: debt as unknown as Mechanic } },
};

/** The helpers' defaults: the game, the starter deck and the first fight. */
export const FIXTURE_DEFAULTS = { game: fixture, deck: STARTER, fight: FX.rail } as const;

/** The game with the line swapped for another module (a planted copy). */
export const withLine = (m: Mechanic, game: Game = fixture): Game => ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: m } } });

/** The game with some of the line's and the debt's numbers and switches set. */
export function withTuning(change: Partial<LineTuning>, game: Game = fixture, debtChange: Partial<DebtTuning> = {}): Game {
  const t = game.content.tuning as SkateGameTuning;
  return { ...game, content: { ...game.content, tuning: { ...t, mech: { line: { ...t.mech.line, ...change }, debt: { ...t.mech.debt, ...debtChange } } } as SkateGameTuning } };
}

/**
 * The line's additions off (LN665, LN666): the page's worked examples (synthesis 7.1 to 7.3, the Land button's sums)
 * were written before the additions, and read the spin figure and the marks alone. The additions
 * have their own example (test/probes-t5-r7.test.ts, finding 8).
 */
export const NO_ADDS: Partial<LineTuning> = { adds: { perTrick: 0, kinds: [0, 0, 0, 0, 0] } };

/**
 * The starter before LN661 (T5 r7): five Ollies, four Braces and a Boneless, plain at the starting tier. Tests of the
 * leaf's value and of a ride's price read a deck that prints nothing they did not put there.
 */
export const PLAIN_STARTER: readonly string[] = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless"];

/** The game with its content changed (a planted definition). */
export const withContent = (change: (c: Content) => Content, game: Game = fixture): Game => ({ ...game, content: change(game.content) });

// ---- a planted fight: the line's own state, no hook -------------------------------------------------------------------

/**
 * The game a planted fight is set up with: the game's content, and of its defining module (the line, or a planted copy)
 * its `init`, `draw`, `canPlay` and `cardOp` and nothing else; no risk module. No hook runs, so a fight opens however
 * far another unit's members are built.
 */
function plantingOf(game: Game): Game {
  const m = game.rules.mechanics.defining as unknown as Mechanic<LineState, LineRun | null>;
  const own: Mechanic<LineState, LineRun | null> = {
    id: LINE,
    role: "defining",
    secondWay: false,
    writes: m.writes,
    tuning: m.tuning,
    rules: [],
    check: () => [],
    init: m.init ?? initLine,
    hooks: {},
    draw: m.draw ?? lineDraw,
    canPlay: m.canPlay ?? lineCanPlay,
    cardOp: m.cardOp ?? lineCardOp,
  };
  return { ...game, rules: { ...game.rules, mechanics: { defining: own as unknown as Mechanic } } };
}

/**
 * A planted fight of `game` (the fixture unless given): its case by key and the deck by card key, the line's state made
 * by its `init` and the first hand drawn, no module's hook run. Read it with `read(game, s)` and call the function under
 * test; play a card with `playIn`.
 */
export function plantFight(key: string, deck: readonly string[], opts: FightOpts = {}, game: Game = fixture): GameState {
  return fightOf(plantingOf(game), key, deck, opts);
}

/** Plays a card of the hand through core's play (its cost, its face's operations, the line's `cardOp`), outside a step. */
export function playIn(game: Game, s: GameState, uid: number, target: number | null = null): void {
  playCard(read(plantingOf(game), s), uid as never, target as never);
}

// ---- states ----------------------------------------------------------------------------------------------------------

/**
 * A copy of the state whose hand holds exactly these cards, in this order (each the first card of its key not already
 * taken, wherever it was), the rest of its hand put back on the draw pile, and `energy` to play them with. A planted
 * state for an example that must know its hand.
 */
export function plantHand(game: Game, s: GameState, keys: readonly string[], energy = 9): GameState {
  const c = cloneState(s);
  const es = read(game, c);
  const piles = es.enc.piles;
  const taken = new Set<number>();
  const uids = keys.map((k) => {
    const uid = Object.values(es.run.deck)
      .filter((x) => x.card === idOf(k) && !taken.has(x.uid))
      .map((x) => x.uid)
      .sort((a, b) => a - b)[0];
    if (uid === undefined) throw new Error(`plantHand: the deck holds no more ${k}`);
    taken.add(uid);
    return uid;
  });
  const out = (u: number) => !taken.has(u);
  const back = piles.hand.map((h) => h.uid).filter(out);
  piles.window = piles.window.filter(out);
  piles.unseen = [...back, ...piles.unseen.filter(out)];
  piles.discard = piles.discard.filter(out);
  piles.exhausted = piles.exhausted.filter(out);
  piles.hand = uids.map((uid) => ({ uid, paired: false }));
  es.enc.player.energy = energy;
  return c;
}

/** The uid of the first card of a key in the state's hand. */
export function handUid(game: Game, s: GameState, k: string): number {
  const es = read(game, s);
  const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]?.card === idOf(k));
  if (h === undefined) throw new Error(`no ${k} in the hand`);
  return h.uid;
}

/** The uids of the foes on the board, left to right. */
export const foesOn = (game: Game, s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);

/** The line's state in a state's fight. */
export const lineState = (game: Game, s: GameState): LineState => read(game, s).enc.mech![LINE] as unknown as LineState;

/**
 * A break's test: the promise's example, run on a planted copy, fails by one of its own expectations (an assertion),
 * not by an error of the engine or of the plant.
 */
export function failsAsExample(run: () => void): void {
  let caught: unknown = null;
  try {
    run();
  } catch (e) {
    caught = e;
  }
  expect(caught, "the example passed on the planted copy").not.toBeNull();
  expect((caught as Error).name, `the example failed by an error, not an expectation: ${String((caught as Error).message)}`).toBe("AssertionError");
}
