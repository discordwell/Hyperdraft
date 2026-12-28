// The train's fixture game: the scaffold's chassis with the game's own train, ash, cards and fittings, and two foes of its
// own: a gang Ahead that hits and lays Drag, and a heeler Alongside that snaps at the rear car. What is read against it holds
// whatever the foes of the game become. Its cases keep the scaffold's ids, so the scaffold's act and leads deal them.

import type { ActionDef, CaseDef, Content, EncSim, EnemyDef, EventBlock, Game, GameState, Json, Mechanic, Op, RelicDef, RunState } from "../../../../packages/core/src/index.ts";
import {
  SCHEMA,
  actionId,
  caseId,
  cloneState,
  contentHash,
  createLog,
  encSim,
  enemyId,
  finishEncounter,
  indexById,
  initialRun,
  legalAction,
  relicId,
  seed,
  startEncounter,
  step,
} from "../../../../packages/core/src/index.ts";
import { SCAFFOLD_PREFIX, game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { FITTING_KEYS, STARTER, card } from "../../content/keys.ts";
import { relicOf } from "../../content/relics.ts";
import { CARD_DEFS } from "../../mechanics/train/cards.ts";
import { train } from "../../mechanics/train/index.ts";
import { ash } from "../../mechanics/ash/index.ts";
import { TRAIN_TUNING } from "../../mechanics/train/tuning.ts";
import { ASH_TUNING } from "../../mechanics/ash/tuning.ts";
import type { CaseData, FoeData, TrainGameTuning, TrainRun, TrainState } from "../../mechanics/types.ts";
import { ASH, TRAIN } from "../../mechanics/types.ts";

const id = (s: string): string => `${SCAFFOLD_PREFIX}${s}`;

// ---- foes: each move fixed, so an example knows what comes ---------------------------------------------------------

const hit = (amount: number, flags?: readonly string[]): Op => (flags === undefined ? { op: "attack", amount, times: 1 } : { op: "attack", amount, times: 1, flags });
const toTrain = (ev: string, n: number): Op => ({ op: "mech", id: TRAIN, ev, n });
const move = (name: string, effect: readonly Op[]): ActionDef => ({ id: actionId(name.toLowerCase().replace(/[^a-z]+/g, "_")), name, effect, how: "fist" });

function foeDef(key: string, name: string, hp: number, data: FoeData, moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef {
  return {
    id: enemyId(key),
    name,
    acts: [1],
    role: "regular",
    hp,
    pattern: { actions: moves, opener: [], then: { kind: "cycle", order: [moves[0].id, ...moves.slice(1).map((m) => m.id)] }, swaps: [] },
    triggers: [],
    mech: { [TRAIN]: data as unknown as Json },
  };
}

/** The gang Ahead: it hits for 9, then lays 1 Drag and hits for 6, and again. */
const GANG = enemyId("fx_gang");
/** The heeler Alongside: it snaps at the rear car for 5, then bites for 7, and again. */
const HEELER = enemyId("fx_heeler");

const FOES: readonly EnemyDef[] = [
  foeDef(GANG, "Fixture Gang", 75, { at: "ahead" }, [move("Hit", [hit(9)]), move("Lay Drag", [toTrain("drag", 1), hit(6)])]),
  foeDef(HEELER, "Fixture Heeler", 30, { at: "alongside" }, [move("Snap", [hit(5, ["car:rear"])]), move("Bite", [hit(7)])]),
];

// ---- fights: the scaffold's cases on the fixture's foes, no step ---------------------------------------------------

/** The fixture's fights by the scaffold's keys: the foe on each and its trouble mark. */
export const FIGHTS = { first: { foe: GANG, trouble: "ahead" }, second: { foe: HEELER, trouble: "alongside" } } as const;
export type FightKey = keyof typeof FIGHTS;

const base = scaffold.content;

function caseOf(key: FightKey): CaseDef {
  const { foe, trouble } = FIGHTS[key];
  return {
    ...base.cases[caseId(id(key))]!,
    tier: "normal",
    enemies: [{ enemy: foe, cast: null, ownStep: null }],
    waves: [],
    beats: [],
    mech: { [TRAIN]: { trouble } satisfies CaseData as unknown as Json },
  };
}

// ---- the fittings ------------------------------------------------------------------------------------------------

/** The game's fittings: their rules and their rarity, and words of the fixture's own. */
const RELICS: readonly RelicDef[] = FITTING_KEYS.map((k) => ({ ...relicOf(k), name: k.replace(/_/g, " "), says: `The fixture's ${k.replace(/_/g, " ")}.` }));

// ---- the game ------------------------------------------------------------------------------------------------------

/** The pack's numbers. */
const tuning: TrainGameTuning = { ...base.tuning, topTier: 1, starterTier: 0, shakenBps: 7500, mech: { train: TRAIN_TUNING, ash: ASH_TUNING } };

const content: Content = {
  ...base,
  name: "train-fixture",
  economy: { ...base.economy, maxHp: 80, energy: 3, handCap: 10 },
  tuning,
  cards: indexById([...CARD_DEFS, base.cards[base.hardJunk]!]),
  relics: indexById(RELICS),
  enemies: indexById(FOES),
  cases: indexById((Object.keys(FIGHTS) as FightKey[]).map(caseOf)),
  starterDeck: STARTER.map(card),
};

/** The fixture game: the train as the defining module and the ash as the risk module. */
export const fixture: Game = { ...scaffold, content, rules: { ...scaffold.rules, mechanics: { defining: train, risk: ash as unknown as Mechanic } } };

/** The game with its content changed (a planted definition). */
export const withContent = (change: (c: Content) => Content, game: Game = fixture): Game => ({ ...game, content: change(game.content) });

/** The game with the riders' own carriages (variants/riders-carriages.ts). */
export const withRiders = (game: Game = fixture): Game =>
  withContent((c) => {
    const own = c.tuning as TrainGameTuning;
    return { ...c, tuning: { ...own, mech: { ...own.mech, train: { ...own.mech.train, ridersCarriages: true } } } as TrainGameTuning };
  }, game);

// ---- states ------------------------------------------------------------------------------------------------------

/** Section 9's deck (synthesis 9): the starter and the owner's three, thirteen cards. */
const SECTION_9: readonly CardKey[] = [...STARTER, "coal_shovel", "steam_hammer", "salvage_crew"];

/**
 * A fresh fight of the fixture: the case by key, the deck, on a seed, with fittings, and the run's train set by `run`
 * before the fight starts (as a run's stops would have left it). Built as the sim's `encounterState` builds one.
 */
export function fightOf(
  key: FightKey,
  deck: readonly CardKey[] = SECTION_9,
  opts: { readonly game?: Game; readonly fittings?: readonly FittingKey[]; readonly hp?: number; readonly run?: (r: TrainRun, run: RunState) => TrainRun } = {},
): GameState {
  const game = opts.game ?? fixture;
  const log = createLog(false);
  const run = initialRun(game, {
    seed: seed(1),
    difficulty: "regular",
    forced: {},
    deck: deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 })),
    hp: opts.hp ?? 80,
    gold: 20,
    relics: (opts.fittings ?? []).map((k) => relicId(k)),
    flags: [],
  });
  if (opts.run !== undefined) run.mech = { ...run.mech, [TRAIN]: opts.run(run.mech![TRAIN] as unknown as TrainRun, run) as unknown as Json };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log };
  startEncounter(sim, { caseId: caseId(id(key)), soured: false, street: null });
  if (state.screen.screen === "encounter" && state.screen.enc.outcome !== null) finishEncounter(encSim(sim));
  return state;
}

/** The state's fight as a sim, with the log off. */
export const read = (s: GameState, game: Game = fixture): EncSim => encSim({ game, state: s, log: createLog(false) });

/** The train's state in the state's fight. */
export const trainIn = (s: GameState, game: Game = fixture): TrainState => read(s, game).enc.mech![TRAIN] as unknown as TrainState;

/** The train's state in the run. */
export const trainRunOf = (s: GameState): TrainRun => s.run.mech![TRAIN] as unknown as TrainRun;

/** A copy of the state, changed. */
export function edit(s: GameState, change: (es: EncSim, t: TrainState) => void, game: Game = fixture): GameState {
  const c = cloneState(s);
  const es = read(c, game);
  change(es, es.enc.mech![TRAIN] as unknown as TrainState);
  return c;
}

/** Takes one action by its key: the step's state and events. Throws when the key is not legal. */
export function act(s: GameState, k: string, game: Game = fixture): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const l = legalAction(game, s, k);
  if (l === null) throw new Error(`${k} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${k} was refused: ${r.rejected.reason}`);
  return { state: r.state, events: r.events };
}

/** Plays a card from the hand, at a foe when given. */
export const play = (s: GameState, uid: number, at: number | null = null, game: Game = fixture) => act(s, at === null ? `play:${uid}` : `play:${uid}:e${at}`, game);

/** Every event of a step, the blocks opened. */
export { flat } from "../../../../packages/sim/src/index.ts";

/** The ash's state in the state's fight. */
export const ashIn = (s: GameState, game: Game = fixture): Json => read(s, game).enc.mech?.[ASH] ?? null;
