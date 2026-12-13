/**
 * useClankersGame Hook
 *
 * Clankers match state + action dispatch. Subscribes to the match through
 * useSocket, projects the server's nested `gameState.clankers` payload (plus
 * the top-level `is_game_over` / `winner`) into the ClankersState shape the
 * clankers.tsx board renders, and keeps the server's reason for the last
 * refused action.
 *
 * Action protocol (UI action → wire action):
 *  - CLANKERS_PLAY_CHASSIS / _PART / _TRANSIENT / _STRUCTURE → CLANKERS_PLAY_CARD
 *  - CLANKERS_ATTACH_PART     → CLANKERS_ATTACH_PART
 *  - CLANKERS_ACTIVATE        → CLANKERS_ACTIVATE_ABILITY
 *  - CLANKERS_DECLARE_ATTACK  → CLANKERS_DECLARE_ATTACKERS
 *  - CLANKERS_DECLARE_BLOCK   → CLANKERS_DECLARE_BLOCKERS
 *  - CLANKERS_REFILL_RESPONSE → CLANKERS_REFILL_DECISION
 *  - CLANKERS_PASS_PHASE      → CLANKERS_END_PHASE
 */
import { useCallback, useMemo, useState } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { ActionType, GameState, PlayerActionRequest } from '../types';

// ---------------------------------------------------------------------------
// Types — engine-facing
// ---------------------------------------------------------------------------

export type ClankersSeat = 'me' | 'opponent';

export type ClankersCardType =
  | 'CLANKERS_CHASSIS'
  | 'CLANKERS_WEAPON'
  | 'CLANKERS_ADD_ON'
  | 'CLANKERS_TRANSIENT'
  | 'CLANKERS_STRUCTURE'
  | 'CLANKERS_CORE';

export type ClankersPhase =
  | 'boot'
  | 'allocate'
  | 'assemble'
  | 'combat'
  | 'reassemble'
  | 'cleanup';

/**
 * A single card on a player's board, in hand, or in a pile. The same shape is
 * reused for every zone — interpretation depends on which list it lives in.
 */
export interface ClankersCard {
  id: string;
  name: string;
  card_type: ClankersCardType;
  /** Printed cost. The server sends it for hand cards only. */
  compute_cost?: number;
  text?: string;
  // On the floor: the server's effective numbers. In hand: the printed ones.
  power?: number;
  integrity?: number;
  weapon_slots?: number;
  add_on_slots?: number;
  // PART stats:
  power_bonus?: number;
  integrity_bonus?: number;
  weapon_slot_cost?: number;
  armor_value?: number;
  // Runtime state (floor only):
  tapped?: boolean;
  damage_marked?: number;
  attached_to?: string | null; // part: id of host chassis
  attachments?: ClankersCard[]; // chassis: weapons + add-ons currently attached
}

export interface ClankersCore {
  id: string;
  name: string;
  /** The Core's ability, as printed. */
  text?: string;
}

export interface ClankersPlayerState {
  core: ClankersCore;
  workshop_integrity: number;
  /** Null while the server does not send a maximum. */
  workshop_integrity_max: number | null;
  compute_pool: number;
  compute_cap: number;
  scrap_pool: number;
  refill_used: boolean;
  hand: ClankersCard[];               // viewer sees full hand; opponent only counts
  hand_size: number;                  // canonical; for opponent hand.length === 0
  library_size: number;
  scrap_heap_size: number;
  assembly_floor: ClankersCard[];     // chassis + solo parts (parts attach via attachments[])
  structures: ClankersCard[];         // up to 3
}

export interface ClankersDeathclock {
  active: boolean;
  /** Ticks dealt so far (0 right after it starts). */
  turn: number;
  /** Damage each workshop takes at the next tick. */
  next_damage: number;
}

export interface ClankersCombat {
  active: boolean;
  attackers: string[];                          // chassis ids currently attacking
  blocks: Record<string, string>;               // attacker_id → blocker_id (one-to-one)
}

export interface ClankersRefillPrompt {
  pending: boolean;
  current_hand_size: number;
  target: number;
}

export interface ClankersState {
  turn_number: number;
  active_seat: ClankersSeat;
  phase: ClankersPhase;
  player: ClankersPlayerState;
  opponent: ClankersPlayerState;
  deathclock: ClankersDeathclock;
  combat: ClankersCombat;
  refill_prompt: ClankersRefillPrompt;
  game_over: boolean;
  /** Null while the game runs, and when it ended with no winner. */
  winner: ClankersSeat | null;
}

// ---------------------------------------------------------------------------
// Action vocab
// ---------------------------------------------------------------------------

export type ClankersAction =
  | { type: 'CLANKERS_PLAY_CHASSIS'; cardId: string }
  | { type: 'CLANKERS_PLAY_PART'; cardId: string; attachTo?: string }
  | { type: 'CLANKERS_PLAY_TRANSIENT'; cardId: string }
  | { type: 'CLANKERS_PLAY_STRUCTURE'; cardId: string }
  | { type: 'CLANKERS_ATTACH_PART'; partId: string; chassisId: string }
  | { type: 'CLANKERS_ACTIVATE'; sourceId: string }
  | { type: 'CLANKERS_DECLARE_ATTACK'; chassisId: string }
  | { type: 'CLANKERS_DECLARE_BLOCK'; blockerId: string; attackerId: string }
  | { type: 'CLANKERS_REFILL_RESPONSE'; accept: boolean }
  | { type: 'CLANKERS_PASS_PHASE' };

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/** What the Clankers page can show right now. */
export type ClankersScreen =
  | { kind: 'no-match' }
  | { kind: 'connecting' }
  | { kind: 'failed'; message: string }
  | { kind: 'board'; state: ClankersState };

export interface UseClankersGameResult {
  screen: ClankersScreen;
  dispatch: (action: ClankersAction) => void;
  /** The server's reason for the last refused action, until the next one. */
  refusal: string | null;
  dismissRefusal: () => void;
}

// The server takes one PLAY_CARD for every card type (it dispatches by the
// card's CardType) and its own field names.
function buildWireRequest(
  action: ClankersAction,
  playerId: string,
): PlayerActionRequest {
  switch (action.type) {
    case 'CLANKERS_PLAY_CHASSIS':
    case 'CLANKERS_PLAY_TRANSIENT':
    case 'CLANKERS_PLAY_STRUCTURE':
      return {
        action_type: 'CLANKERS_PLAY_CARD' as ActionType,
        player_id: playerId,
        card_id: action.cardId,
      };
    case 'CLANKERS_PLAY_PART':
      return {
        action_type: 'CLANKERS_PLAY_CARD' as ActionType,
        player_id: playerId,
        card_id: action.cardId,
        target_chassis_id: action.attachTo,
      };
    case 'CLANKERS_ATTACH_PART':
      return {
        action_type: 'CLANKERS_ATTACH_PART' as ActionType,
        player_id: playerId,
        part_obj_id: action.partId,
        target_chassis_id: action.chassisId,
      };
    case 'CLANKERS_ACTIVATE':
      return {
        action_type: 'CLANKERS_ACTIVATE_ABILITY' as ActionType,
        player_id: playerId,
        source_obj_id: action.sourceId,
      };
    case 'CLANKERS_DECLARE_ATTACK':
      return {
        action_type: 'CLANKERS_DECLARE_ATTACKERS' as ActionType,
        player_id: playerId,
        attacker_ids: [action.chassisId],
      };
    case 'CLANKERS_DECLARE_BLOCK':
      return {
        action_type: 'CLANKERS_DECLARE_BLOCKERS' as ActionType,
        player_id: playerId,
        blocker_pairs: { [action.attackerId]: action.blockerId },
      };
    case 'CLANKERS_REFILL_RESPONSE':
      return {
        action_type: 'CLANKERS_REFILL_DECISION' as ActionType,
        player_id: playerId,
        refill_decision: action.accept,
      };
    case 'CLANKERS_PASS_PHASE':
      return {
        action_type: 'CLANKERS_END_PHASE' as ActionType,
        player_id: playerId,
      };
  }
}

/**
 * Project the server's game state into ClankersState for the viewer
 * `viewerId`. Returns null when the state carries no Clankers payload.
 *
 * The Clankers payload (`ClankersModeAdapter.client_fields` in
 * src/server/modes/clankers.py) holds the board; whether the game is over and
 * who won live on the top-level state.
 */
export function projectClankersState(
  gameState: Pick<GameState, 'clankers' | 'is_game_over' | 'winner'>,
  viewerId: string | null,
): ClankersState | null {
  if (!gameState.clankers || typeof gameState.clankers !== 'object') return null;
  const raw = gameState.clankers as Record<string, unknown>;

  const num = (v: unknown, dflt = 0): number =>
    typeof v === 'number' && Number.isFinite(v) ? v : dflt;
  const optNum = (v: unknown): number | undefined =>
    typeof v === 'number' && Number.isFinite(v) ? v : undefined;
  const str = (v: unknown, dflt = ''): string => (typeof v === 'string' ? v : dflt);
  const bool = (v: unknown, dflt = false): boolean =>
    typeof v === 'boolean' ? v : dflt;
  const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

  const seatFromActive = (v: unknown): ClankersSeat =>
    v === 'me' || v === 'opponent' ? v : 'me';

  // Engine (clankers.py activate_deathclock_if_needed): tick n deals
  // 2 * 2^(n-1), and deathclock_turn counts the ticks dealt so far.
  const deathclockTurn = num(raw.deathclock_turn);
  const deathclock: ClankersDeathclock = {
    active: bool(raw.deathclock_active),
    turn: deathclockTurn,
    next_damage: 2 * 2 ** deathclockTurn,
  };

  const projectCard = (c: Record<string, unknown>, host?: string | null): ClankersCard => {
    const kind = str(c.kind, 'Chassis').toLowerCase();
    const cardType: ClankersCardType =
      kind === 'weapon' ? 'CLANKERS_WEAPON'
      : kind === 'add-on' || kind === 'add_on' || kind === 'addon' ? 'CLANKERS_ADD_ON'
      : kind === 'transient' ? 'CLANKERS_TRANSIENT'
      : kind === 'structure' ? 'CLANKERS_STRUCTURE'
      : kind === 'core' ? 'CLANKERS_CORE'
      : 'CLANKERS_CHASSIS';
    return {
      id: str(c.id),
      name: str(c.name, '?'),
      card_type: cardType,
      compute_cost: optNum(c.compute_cost),
      text: str(c.text) || undefined,
      power: optNum(c.effective_power) ?? optNum(c.power),
      integrity: optNum(c.effective_integrity) ?? optNum(c.integrity),
      weapon_slots: optNum(c.weapon_slots),
      add_on_slots: optNum(c.add_on_slots),
      power_bonus: optNum(c.power_bonus),
      integrity_bonus: optNum(c.integrity_bonus),
      armor_value: optNum(c.armor_value),
      tapped: bool(c.tapped),
      damage_marked: optNum(c.damage),
      attached_to: host ?? null,
      attachments: arr<Record<string, unknown>>(c.attached_parts).map((p) => projectCard(p, str(c.id))),
    };
  };

  const projectPlayer = (p: Record<string, unknown>, seat: ClankersSeat): ClankersPlayerState => {
    const core = obj(p.core);
    const floor = obj(p.floor);
    const chassisCards = arr<Record<string, unknown>>(floor.chassis).map((c) => projectCard(c));
    const soloCards = arr<Record<string, unknown>>(floor.solo_parts).map((c) => projectCard(c));
    return {
      core: {
        id: str(core.id) || `core_${seat}`,
        name: str(core.name, 'Core'),
        text: str(core.text) || undefined,
      },
      workshop_integrity: num(p.workshop_integrity),
      workshop_integrity_max: optNum(p.workshop_integrity_max) ?? null,
      compute_pool: num(p.compute_pool),
      compute_cap: num(p.compute_cap, 10),
      scrap_pool: num(p.scrap_pool),
      refill_used: false,
      hand: arr<Record<string, unknown>>(p.hand).map((c) => projectCard(c)),
      hand_size: num(p.hand_size, arr(p.hand).length),
      library_size: num(p.library_size),
      scrap_heap_size: num(p.scrap_heap_size),
      assembly_floor: [...chassisCards, ...soloCards],
      structures: arr<Record<string, unknown>>(p.structures).map((c) => projectCard(c)),
    };
  };

  const me = projectPlayer(obj(raw.player), 'me');
  const opp = projectPlayer(obj(raw.opponent), 'opponent');

  const gameOver = gameState.is_game_over === true;
  const winner: ClankersSeat | null =
    !gameOver || !gameState.winner ? null
    : gameState.winner === viewerId ? 'me'
    : 'opponent';

  return {
    turn_number: num(raw.turn_number),
    active_seat: seatFromActive(raw.active_player ?? raw.active_seat),
    phase: str(raw.phase, 'assemble') as ClankersPhase,
    player: me,
    opponent: opp,
    deathclock,
    combat: { active: false, attackers: [], blocks: {} },
    refill_prompt: { pending: false, current_hand_size: me.hand_size, target: 7 },
    game_over: gameOver,
    winner,
  };
}

export function useClankersGame(): UseClankersGameResult {
  const matchId = useGameStore((s) => s.matchId);
  const playerId = useGameStore((s) => s.playerId);
  const gameState = useGameStore((s) => s.gameState);
  const storeError = useGameStore((s) => s.ui.error);
  const setGameState = useGameStore((s) => s.setGameState);

  useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
  });

  const [refusal, setRefusal] = useState<string | null>(null);

  const screen = useMemo<ClankersScreen>(() => {
    if (!matchId || !playerId) return { kind: 'no-match' };
    // The store can still hold the previous match's state until this one's
    // first state arrives.
    if (!gameState || gameState.match_id !== matchId) {
      return storeError ? { kind: 'failed', message: storeError } : { kind: 'connecting' };
    }
    const state = projectClankersState(gameState, playerId);
    return state ? { kind: 'board', state } : { kind: 'no-match' };
  }, [matchId, playerId, gameState, storeError]);

  const dispatch = useCallback(
    async (action: ClankersAction) => {
      if (!matchId || !playerId) return;
      setRefusal(null);
      try {
        const result = await matchAPI.submitAction(matchId, buildWireRequest(action, playerId));
        if (!result.success) {
          setRefusal(result.message);
          return;
        }
        if (result.new_state) setGameState(result.new_state);
      } catch (err) {
        setRefusal(err instanceof Error ? err.message : 'Action failed');
      }
    },
    [matchId, playerId, setGameState],
  );

  const dismissRefusal = useCallback(() => setRefusal(null), []);

  return { screen, dispatch, refusal, dismissRefusal };
}
