// The line's fixture game (T4 unit line-turn): the scaffold's chassis with the real `line` and `debt`, the probe pack's
// 31 card kinds (`CARD_DEFS`), the twelve board parts as relics with empty passives (the line reads them by id), and
// foes of its own whose every move is fixed: a plain foe, a foe with Block, a boss, and the Bailiff the debt brings in.
// It does not import the pack, so the modules' examples hold whatever the pack's numbers become, and every unit's tests
// run before the pack is whole. Its fights keep the scaffold's case ids, so the scaffold's act and leads deal them, and
// each is won by clearing the room. Use it through `test/helpers/fight.ts` (`fightOf(fixture, FX.rail, deck)`), and
// `plantHand` for a hand of your own.

import type { ActionDef, CaseDef, CaseId, Content, EnemyDef, Game, GameState, Json, Mechanic, Op, RelicDef, StatusTable } from "../../../../packages/core/src/index.ts";
import { expect } from "vitest";
import { actionId, cardId, caseId, cloneState, enemyId, indexById } from "../../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { CardKey, FoeKey, PartKey } from "../../content/keys.ts";
import { PART_KEYS, STARTER, STATUS, card, foe, part } from "../../content/keys.ts";
import { DUES_STATUS } from "../../mechanics/debt/fight.ts";
import { debt } from "../../mechanics/debt/index.ts";
import { DEBT_TUNING } from "../../mechanics/debt/tuning.ts";
import { CARD_DEFS } from "../../mechanics/line/cards.ts";
import { STRONGBOX_STATUS } from "../../mechanics/line/foes.ts";
import { line } from "../../mechanics/line/index.ts";
import { LINE_TUNING } from "../../mechanics/line/tuning.ts";
import type { CaseLine, DebtTuning, FoeLine, LineTuning, SkateGameTuning, SpotShape } from "../../mechanics/types.ts";
import { LINE } from "../../mechanics/types.ts";
import { read } from "./fight.ts";

// ---- foes: each move fixed, so an example knows what comes ----------------------------------------------------------

const hit = (amount: number): Op => ({ op: "attack", amount, times: 1 });
const guard = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
const move = (name: string, effect: readonly Op[]): ActionDef => ({ id: actionId(name.toLowerCase().replace(/[^a-z]+/g, "_")), name, effect, how: "fist" });

function foeDef(id: string, name: string, hp: number, role: string, data: FoeLine, moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef {
  return {
    id: enemyId(id),
    name,
    acts: [1],
    role,
    hp,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [LINE]: data as unknown as Json },
  };
}

/** The fixture's foes by role: a plain foe that hits for 6 every turn; a foe that takes 8 Block and hits for 4, then hits for 7; a boss that hits for 10; the Bailiff (his size is the debt's as he comes in). */
export const FOE = {
  plain: enemyId("fx_plain"),
  guard: enemyId("fx_guard"),
  boss: enemyId("fx_boss"),
  bailiff: foe("bailiff" satisfies FoeKey),
} as const;

const FOES: readonly EnemyDef[] = [
  foeDef(FOE.plain, "Fixture Trooper", 40, "regular", { party: "conscripts" }, [move("Swing", [hit(6)])]),
  foeDef(FOE.guard, "Fixture Shield", 30, "regular", { party: "knights" }, [move("Brace", [guard(8), hit(4)]), move("Hammer", [hit(7)])]),
  foeDef(FOE.boss, "Fixture Wagon", 120, "boss", { party: "conscripts", role: "boss" }, [move("Cannon", [hit(10)])]),
  foeDef(FOE.bailiff, "Fixture Bailiff", 20, "regular", { party: "collectors", role: "bailiff" }, [move("Collect", [hit(6)])]),
];

// ---- fights: the scaffold's cases on the fixture's foes, no step ---------------------------------------------------

/** The fixture's fights by role: each one's case id, its foes, its tier and its spot. */
const FIGHTS = {
  /** One plain foe at a rail (grinds add 2 more there). */
  rail: { key: "first", foes: [FOE.plain], tier: "normal", spot: "rail" },
  /** A plain foe and a foe with Block beside it, at stairs (flips). */
  carry: { key: "second", foes: [FOE.plain, FOE.guard], tier: "normal", spot: "stairs" },
  /** Two plain foes, twins, on a floor (grabs). */
  twins: { key: "third", foes: [FOE.plain, FOE.plain], tier: "normal", spot: "floor" },
  /** A hard fight: the foe with Block and a plain foe, at a gap (flips). */
  hard: { key: "pair", foes: [FOE.guard, FOE.plain], tier: "elite", spot: "gap" },
  /** The boss, alone, in a bowl (spin). */
  boss: { key: "last", foes: [FOE.boss], tier: "boss", spot: "bowl" },
} as const satisfies Record<string, { readonly key: string; readonly foes: readonly string[]; readonly tier: CaseDef["tier"]; readonly spot: SpotShape }>;
export type FightRole = keyof typeof FIGHTS;

/** The case key of each fight, as `test/helpers/fight.ts` takes it: `fightOf(fixture, FX.rail, deck)`. */
export const FX: Readonly<Record<FightRole, string>> = Object.fromEntries((Object.keys(FIGHTS) as FightRole[]).map((r) => [r, `${SCAFFOLD_PREFIX}${FIGHTS[r].key}`])) as Record<FightRole, string>;

const base = scaffold.content;

function caseOf(role: FightRole): CaseDef {
  const f = FIGHTS[role];
  const data: CaseLine = { spot: f.spot };
  return {
    ...base.cases[caseId(FX[role]) as CaseId]!,
    tier: f.tier,
    enemies: f.foes.map((enemy) => ({ enemy, cast: null, ownStep: null })),
    waves: [],
    beats: [],
    mech: { [LINE]: data as unknown as Json },
  };
}

// ---- parts, statuses, tuning ----------------------------------------------------------------------------------------

const RELICS: readonly RelicDef[] = PART_KEYS.map((k: PartKey) => ({ id: part(k), name: k.replace(/_/g, " "), rarity: "common", passives: { triggers: [], statics: [] }, says: `The fixture's ${k.replace(/_/g, " ")}.` }));

/**
 * The statuses 13.4 names on a foe: Rattled (the landing that reaches it takes it away), Slowed (its hits this turn),
 * closing in (Ridden, set and cleared by the line); and the two the modules add, as the pack states them: a Bailiff's
 * Dues (debt/fight.ts) and the Pay Wagon's strongbox (line/foes.ts).
 */
export const FIXTURE_STATUSES: StatusTable = [
  { id: STATUS.rattled, behaviour: "takesMore", ticks: "never", name: "Rattled" },
  { id: STATUS.slowed, behaviour: "dealsLess", ticks: "sideEnd", name: "Slowed" },
  { id: STATUS.closing, behaviour: "hitBonus", ticks: "never", name: "Ridden" },
  DUES_STATUS,
  STRONGBOX_STATUS,
];

const tuning: SkateGameTuning = { ...base.tuning, draw: 5, topTier: 1, starterTier: 0, mech: { line: LINE_TUNING, debt: DEBT_TUNING } };

const content: Content = {
  ...base,
  name: "line-fixture",
  economy: { ...base.economy, maxHp: 70, energy: 3, handCap: 10 },
  tuning,
  cards: indexById([...CARD_DEFS, base.cards[base.hardJunk]!]),
  relics: indexById(RELICS),
  enemies: indexById(FOES),
  cases: indexById((Object.keys(FIGHTS) as FightRole[]).map(caseOf)),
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

/** The game with its content changed (a planted definition). */
export const withContent = (change: (c: Content) => Content, game: Game = fixture): Game => ({ ...game, content: change(game.content) });

// ---- states ----------------------------------------------------------------------------------------------------------

/**
 * A copy of the state whose hand holds exactly these cards, in this order (each the first card of its key not already
 * taken, wherever it was), the rest of its hand put back on the draw pile, and `energy` to play them with. A planted
 * state for an example that must know its hand.
 */
export function plantHand(game: Game, s: GameState, keys: readonly CardKey[], energy = 9): GameState {
  const c = cloneState(s);
  const es = read(game, c);
  const piles = es.enc.piles;
  const taken = new Set<number>();
  const uids = keys.map((k) => {
    const uid = Object.values(es.run.deck)
      .filter((x) => x.card === cardId(k) && !taken.has(x.uid))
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
export function handUid(game: Game, s: GameState, k: CardKey): number {
  const es = read(game, s);
  const h = es.enc.piles.hand.find((x) => es.run.deck[x.uid]?.card === cardId(k));
  if (h === undefined) throw new Error(`no ${k} in the hand`);
  return h.uid;
}

/** The uids of the foes on the board, left to right. */
export const foesOn = (game: Game, s: GameState): number[] => read(game, s).enc.enemies.map((e) => e.uid as number);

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
