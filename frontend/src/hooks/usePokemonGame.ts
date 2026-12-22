/**
 * usePokemonGame: the Pokémon match the view draws, and the two ways the person answers it.
 *
 * The client computes no legality of its own. The server sends, at the person's own decision, every move the
 * board may show (`mode_state.actions`, `offered_pokemon_actions`): the legal ones, and the refused ones with the
 * engine's reason. Each carries the request that sends it. `send` posts one and resolves to the engine's answer
 * (`{ ok, reason }`), which the kit's `useRefusal` shows at the control.
 */

import { useCallback, useEffect, useMemo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { LogEntry, SubmitAnswer } from '../components/draft';
import type { ActionType, CardData, GameState, PendingChoice, PlayerData } from '../types';

/** The `/action` request a move is sent as (`pkm.py`'s `_request_for`). */
export interface PKMRequest {
  action_type: string;
  card_id: string | null;
  source_id: string | null;
  /** `[target]`, then the Energy the move discards when it names them. */
  targets: string[][];
}

/** One Energy a move discards. */
export interface PKMDiscard {
  id: string;
  name: string;
  /** The type code, as `CardData.attached_energy` gives it ("R", "W", ...). */
  type: string;
}

/** One move the board may show: legal when `disabled_reason` is null. */
export interface PKMOffer {
  id: string;
  /** The engine's move: PKM_PLAY_BASIC, PKM_EVOLVE, PKM_ATTACH_ENERGY, PKM_PLAY_ITEM, PKM_PLAY_SUPPORTER,
   *  PKM_PLAY_STADIUM, PKM_RETREAT, PKM_USE_ABILITY, PKM_USE_STADIUM, PKM_ATTACK or PKM_END_TURN. */
  type: string;
  label: string;
  payload: Record<string, unknown>;
  request: PKMRequest;
  disabled_reason: string | null;
  /** An attack's damage to the opposing Active, after Weakness and Resistance. */
  damage?: number | null;
  /** The Energy this move discards, where the player chooses it. */
  discard?: PKMDiscard[];
}

export interface PKMModeState {
  actions: PKMOffer[];
  /** The person's own open choice: each option that is a card, by option id. */
  choice_cards: Record<string, CardData>;
}

export function pkmModeState(state: GameState | null | undefined): PKMModeState {
  const mode = (state?.mode_state ?? {}) as Partial<PKMModeState>;
  return { actions: mode.actions ?? [], choice_cards: mode.choice_cards ?? {} };
}

/** The seats, read from a state for one viewer. */
export interface PKMSeats {
  me: PlayerData | null;
  opponent: PlayerData | null;
  opponentId: string | null;
  myActive: CardData | null;
  opponentActive: CardData | null;
  myBench: CardData[];
  opponentBench: CardData[];
  myDiscard: CardData[];
  opponentDiscard: CardData[];
}

export function pkmSeats(state: GameState, playerId: string): PKMSeats {
  const opponentId = Object.keys(state.players).find((id) => id !== playerId) ?? null;
  return {
    me: state.players[playerId] ?? null,
    opponent: opponentId ? state.players[opponentId] ?? null : null,
    opponentId,
    myActive: state.active_pokemon?.[playerId] ?? null,
    opponentActive: opponentId ? state.active_pokemon?.[opponentId] ?? null : null,
    myBench: state.bench?.[playerId] ?? [],
    opponentBench: opponentId ? state.bench?.[opponentId] ?? [] : [],
    myDiscard: state.graveyard?.[playerId] ?? [],
    opponentDiscard: opponentId ? state.graveyard?.[opponentId] ?? [] : [],
  };
}

/** The game log as the kit's `ActionLog` reads it. */
export function pkmLog(state: GameState | null | undefined): LogEntry[] {
  return (state?.game_log ?? []) as LogEntry[];
}

/** The person's own open choice, or null. */
export function myChoice(state: GameState, playerId: string): PendingChoice | null {
  const choice = state.pending_choice as PendingChoice | null | undefined;
  return choice && choice.player === playerId ? choice : null;
}

/** It is nobody's turn once the game is over. */
export function isMyTurn(state: GameState | null | undefined, playerId: string | null): boolean {
  return !!state && !!playerId && !state.is_game_over && state.active_player === playerId;
}

export function usePokemonGame() {
  const { matchId, playerId, gameState: storedState, setGameState, setError } = useGameStore();

  // The store outlives a match. After Back to Draft and a new match it still holds the last game's state, whose
  // players are not this match's, so the board drew nothing. A state from another match is cleared, and the
  // view fetches this match's state.
  const gameState = storedState && storedState.match_id === matchId ? storedState : null;
  useEffect(() => {
    if (storedState && storedState.match_id !== matchId) {
      useGameStore.setState({ gameState: null });
    }
  }, [storedState, matchId]);

  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
    onError: (msg) => setError(msg),
  });

  /** Sends one offered move; resolves to the engine's answer. */
  const send = useCallback(async (request: PKMRequest): Promise<SubmitAnswer> => {
    if (!playerId || !matchId) return { ok: false, reason: 'No match' };
    const result = await matchAPI.submitAction(matchId, {
      action_type: request.action_type as ActionType,
      player_id: playerId,
      card_id: request.card_id ?? undefined,
      source_id: request.source_id ?? undefined,
      targets: request.targets,
    });
    if (result.success && result.new_state) setGameState(result.new_state);
    return { ok: result.success, reason: result.success ? null : result.message };
  }, [playerId, matchId, setGameState]);

  /** Answers the person's open choice; resolves to the engine's answer. */
  const submitChoice = useCallback(async (choiceId: string, selected: string[]): Promise<SubmitAnswer> => {
    if (!playerId || !matchId) return { ok: false, reason: 'No match' };
    const result = await matchAPI.submitChoice(matchId, choiceId, playerId, selected);
    if (result.success && result.new_state) setGameState(result.new_state);
    return { ok: result.success, reason: result.success ? null : result.message };
  }, [playerId, matchId, setGameState]);

  const myTurn = useMemo(() => isMyTurn(gameState, playerId), [gameState, playerId]);

  return { gameState, matchId, playerId, isConnected, isMyTurn: myTurn, send, submitChoice, setError };
}
