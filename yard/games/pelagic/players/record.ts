// One fight played by a bot from a deck: how it starts, and what is kept of it.

import type { CaseId, Difficulty, EventBlock, Game, GameState, Json, LegalAction, Observation } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, cardId, contentHash, createLog, finishEndedEncounters, initialRun, legalAction, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, publicModel } from "../../../packages/sim/src/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { fallRunOf } from "../mechanics/state.ts";
import type { FallRun } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import type { Deck } from "./decks.ts";
import { deckOf } from "./decks.ts";

/** A fight not over by this turn counts as lost: the frenzy has long passed what any floor stands. */
export const TURN_CAP = 40;
const DECISIONS = TURN_CAP * 120;

export type FightSetup = { readonly fight: string; readonly deck: Deck; readonly seed: number; readonly difficulty?: Difficulty; readonly hp?: number };
export type FightRecord = {
  readonly fight: string;
  readonly act: number;
  readonly tier: string;
  readonly seed: number;
  readonly won: boolean;
  readonly turns: number;
  readonly hpStart: number;
  /** Health as the fight ended; 0 where it was lost. */
  readonly hpEnd: number;
  /** The hunter's health left as each turn of hers ended, turn 1 first. */
  readonly hunter: readonly number[];
  /** The health she lost in each turn the hunt took, from its first strike on (turn 2); a turn that felled it is none. */
  readonly lost: readonly number[];
};

/** The fights of an act, by key. */
export const fightsOf = (act: number): readonly string[] => FIGHTS.filter((f) => f.act === act).map((f) => f.key);

const hashes = new WeakMap<object, string>();
/** The first state of a fight, with the deck and its keepsakes as a run would bring them. */
export function fightStart(game: Game, f: FightSetup): GameState {
  const caseId = idOf(f.fight) as CaseId;
  let hash = hashes.get(game.content);
  if (hash === undefined) hashes.set(game.content, (hash = contentHash(game.content)));
  const run = initialRun(game, {
    seed: seed(f.seed), difficulty: f.difficulty ?? "hard", forced: {}, gold: 0, flags: [], hp: f.hp ?? game.content.economy.maxHp,
    deck: deckOf(game, f.deck).map((c) => ({ card: cardId(c.card), upgraded: c.tier > 0, tier: c.tier })), relics: f.deck.keepsakes.map((k) => relicId(idOf(k))),
  });
  run.act = caseDef(game.content, caseId).act;
  if (f.deck.kit !== undefined) run.mech = { ...run.mech, [FALL]: { ...fallRunOf(run), kit: [...f.deck.kit] } satisfies FallRun as unknown as Json };
  const state: GameState = { schema: SCHEMA, contentHash: hash, run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId, soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
}

/** One step of a fight, for whoever watches it. */
export type Watched = { readonly state: GameState; readonly obs: Observation; readonly legal: LegalAction; readonly events: readonly EventBlock[]; readonly next: GameState };

export function playFight(game: Game, bot: Bot, f: FightSetup, watch?: (w: Watched) => void): FightRecord {
  let state = fightStart(game, f);
  const def = caseDef(game.content, idOf(f.fight) as CaseId);
  const hpStart = state.run.hp;
  const hunter: number[] = [];
  const lost: number[] = [];
  let turn = 0;
  const record = (won: boolean, hpEnd: number): FightRecord => ({ fight: f.fight, act: def.act, tier: def.tier, seed: f.seed, won, turns: turn, hpStart, hpEnd, hunter, lost });
  bot.reset();
  for (let i = 0; i < DECISIONS && state.screen.screen === "encounter" && state.screen.enc.turn <= TURN_CAP; i++) {
    turn = state.screen.enc.turn;
    const obs = observe(game, state);
    const { key } = bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`${bot.name} chose ${key}, which is not legal`);
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`${key} was refused`);
    watch?.({ state, obs, legal, events: r.events, next: r.state });
    const ended = flat(r.events).find((e) => e.e === "encounterEnded");
    if (legal.action.t === "endTurn" || ended !== undefined) hunter.push(r.state.screen.screen === "encounter" ? (r.state.screen.enc.enemies[0]?.hp ?? 0) : ended?.result === "victory" ? 0 : (state.screen.enc.enemies[0]?.hp ?? 0));
    if (legal.action.t === "endTurn" && turn > 1 && ended?.result !== "victory") lost.push(state.run.hp - (ended === undefined ? r.state.run.hp : 0));
    if (ended?.e === "encounterEnded") return ended.result === "victory" ? record(true, hpAfterFight(flat(r.events), state.run.hp)) : record(false, 0);
    state = r.state;
  }
  return record(false, 0);
}
