// A Mothlight fight set up by hand for a test: a deck and relics of the test's choosing, the cards put where the test
// says, and the moves a player makes (play a card by its name key, answer a pause, end the turn), each through `step`.

import type { Action, CardId, CaseId, EncounterState, EncounterView, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, contentHash, createLog, initialRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";

/** A card by its key ("candle"), upgraded with a trailing "+". */
const instance = (key: string) => ({ card: `moth_${key.replace(/\+$/, "")}` as CardId, upgraded: key.endsWith("+") });

export type Setup = {
  /** The whole deck, by key. Every card a placement names must be in it. */
  readonly deck: readonly string[];
  readonly relics?: readonly string[];
  readonly fight?: string;
  readonly difficulty?: "regular" | "hard";
  readonly hp?: number;
};

/** A fight started on its first turn, before any card is played. */
export function fight(o: Setup): GameState {
  const run = initialRun(game, {
    seed: seed(7), difficulty: o.difficulty ?? "regular", deck: o.deck.map(instance), hp: o.hp ?? 64,
    relics: (o.relics ?? []).map(key => `moth_${key}` as RelicId), flags: [],
  });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseDef(game.content, `moth_${o.fight ?? "1_pool"}` as CaseId).id, soured: false, street: null });
  return state;
}

export function enc(state: GameState): EncounterState {
  if (state.screen.screen !== "encounter") throw new Error(`not in a fight: ${state.screen.screen}`);
  return state.screen.enc;
}

export const view = (state: GameState): EncounterView => {
  const screen = observe(game, state).screen;
  if (screen.view !== "encounter") throw new Error(`not in a fight: ${screen.view}`);
  return screen;
};

const keyOf = (state: GameState, uid: number) => String(state.run.deck[uid as never]!.card).replace(/^moth_/, "");

/**
 * Puts cards where the test wants them, each the first copy of its key not yet placed: `hand` in that order, `top` on
 * the draw pile in that order, `discard` and `exhausted` oldest first. Every other card goes to the draw pile under them.
 */
export function arrange(state: GameState, at: { readonly hand?: readonly string[]; readonly top?: readonly string[]; readonly discard?: readonly string[]; readonly exhausted?: readonly string[] }): GameState {
  const e = enc(state);
  const left = [...e.piles.window, ...e.piles.unseen, ...e.piles.hand.map(h => h.uid), ...e.piles.discard, ...e.piles.exhausted];
  const takeAll = (keys: readonly string[] = []) => keys.map(key => {
    const index = left.findIndex(uid => keyOf(state, uid) === key.replace(/\+$/, ""));
    if (index < 0) throw new Error(`no ${key} left in the deck`);
    return left.splice(index, 1)[0]!;
  });
  const hand = takeAll(at.hand);
  const top = takeAll(at.top);
  const discard = takeAll(at.discard);
  const exhausted = takeAll(at.exhausted);
  e.piles.hand = hand.map(uid => ({ uid, paired: false }));
  e.piles.window = [];
  e.piles.unseen = [...top, ...left];
  e.piles.discard = discard;
  e.piles.exhausted = exhausted;
  return state;
}

function act(state: GameState, pick: (key: string, action: Action) => boolean, what: string): GameState {
  const legal = observe(game, state).legal.find(l => pick(l.key, l.action));
  if (legal === undefined) throw new Error(`no legal ${what}: ${observe(game, state).legal.map(l => l.key).join(" ")}`);
  const result = step(game, state, legal.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}

/** Plays the first card of this key in hand, at the first enemy (or the enemy at `at`) when it aims. */
export function play(state: GameState, key: string, at = 0): GameState {
  const uid = enc(state).piles.hand.map(h => h.uid).find(uid => keyOf(state, uid) === key);
  if (uid === undefined) throw new Error(`no ${key} in hand`);
  const target = enc(state).enemies[at]?.uid ?? null;
  return act(state, (_, a) => a.t === "play" && a.card === uid && (a.target === null || a.target === target), `play of ${key}`);
}

/** Answers a pause (Put on top, Exhaust up to N) with the first card of this key in hand, or stops choosing. */
export function choose(state: GameState, key: string | "done"): GameState {
  if (key === "done") return act(state, (_, a) => a.t === "doneChoosing", "stop");
  const uid = enc(state).piles.hand.map(h => h.uid).find(uid => keyOf(state, uid) === key);
  return act(state, (_, a) => a.t === "chooseCard" && a.card === uid, `choice of ${key}`);
}

export const endTurn = (state: GameState): GameState => act(state, k => k === "endTurn:", "end of turn");

export const handKeys = (state: GameState): string[] => enc(state).piles.hand.map(h => keyOf(state, h.uid));
export const pileKeys = (state: GameState, pile: "discard" | "exhausted" | "unseen"): string[] => enc(state).piles[pile].map(uid => keyOf(state, uid));
