/**
 * useDepthsGame — submarine-fleet engine data hook.
 *
 * Mirrors useMinecraftGame: same socket lifecycle, same poll-then-update
 * shape, same callback fan-out. Adapts the action helpers to the depths
 * vocabulary: Vessels (not mobs), Torpedo + Sonar Charges (not materials),
 * Depth Bands (not columns), Detection (not block declaration), and the
 * Flagship as life-total.
 */

import { useCallback, useMemo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import { chargeShortfall, costOf } from '../games/depths';
import type { ActionType, CardData, GameState, PlayerData } from '../types';

export type DepthBand = 'SURFACE' | 'PERISCOPE' | 'MID' | 'DEEP' | 'CRUSH';

export const DEPTH_BANDS: readonly DepthBand[] = [
  'SURFACE',
  'PERISCOPE',
  'MID',
  'DEEP',
  'CRUSH',
];

const VESSEL_TYPES = new Set(['DEPTHS_VESSEL']);
const MINE_TYPES = new Set(['DEPTHS_MINE']);

const isVessel = (c: CardData) => c.types.some((t) => VESSEL_TYPES.has(t));
const isMine = (c: CardData) => c.types.some((t) => MINE_TYPES.has(t));

/** What the Depths board reads from a state for the seat `playerId`, besides the state itself. */
export interface DepthsSeatView {
  myPlayer: PlayerData | null;
  opponentId: string | null;
  opponentPlayer: PlayerData | null;
  myFlagship: CardData | null;
  opponentFlagship: CardData | null;
  myVessels: CardData[];
  opponentVessels: CardData[];
  myMines: CardData[];
  opponentMines: CardData[];
  isMyTurn: boolean;
  canPlayCard: (card: CardData) => boolean;
  canUseVessel: (card: CardData) => boolean;
}

/**
 * The board's props for `playerId`'s seat, read from one state: the seats, the
 * Flagships, each side's Vessels and Mines, whose turn it is, and what can be
 * played or fire. The hook and the corpus test both use it.
 */
export function depthsSeatView(gameState: GameState | null, playerId: string | null): DepthsSeatView {
  const battlefield = gameState?.battlefield ?? [];
  const players = gameState?.players ?? {};
  const myPlayer = (playerId && players[playerId]) || null;
  const opponentId = playerId ? Object.keys(players).find((id) => id !== playerId) ?? null : null;
  const opponentPlayer = (opponentId && players[opponentId]) || null;
  const myVessels = battlefield.filter((c) => c.controller === playerId && isVessel(c));
  const opponentVessels = battlefield.filter((c) => c.controller !== playerId && isVessel(c));
  const flagshipOf = (seat: PlayerData | null, vessels: CardData[]) => {
    if (!seat) return null;
    if (seat.flagship_id) return battlefield.find((c) => c.id === seat.flagship_id) || null;
    // Fallback: first vessel marked as flagship.
    return vessels.find((c) => c.is_flagship || c.subtypes.includes('Flagship')) || null;
  };
  const isMyTurn = !!gameState && !!playerId && gameState.active_player === playerId;
  return {
    myPlayer,
    opponentId,
    opponentPlayer,
    myFlagship: flagshipOf(myPlayer, myVessels),
    opponentFlagship: flagshipOf(opponentPlayer, opponentVessels),
    myVessels,
    opponentVessels,
    myMines: battlefield.filter((c) => c.controller === playerId && isMine(c)),
    opponentMines: battlefield.filter((c) => c.controller !== playerId && isMine(c)),
    isMyTurn,
    // A card whose cost has an X is playable when X = 1 is.
    canPlayCard: (card) => {
      const cost = costOf(card);
      return isMyTurn && chargeShortfall(cost, myPlayer?.tc ?? 0, myPlayer?.sc ?? 0, cost.x ? 1 : 0) === null;
    },
    // A Vessel with Defender never attacks (the engine's `_validate_attacker`).
    canUseVessel: (card) => (
      isMyTurn
      && card.controller === playerId
      && isVessel(card)
      && !card.tapped
      && !card.summoning_sickness
      && !(card.keywords ?? []).includes('defender')
    ),
  };
}

export function useDepthsGame() {
  const store = useGameStore();
  const { matchId, playerId, gameState, setGameState, setError } = store;

  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
    onError: (msg) => setError(msg),
  });

  const sendDepthsAction = useCallback(async (
    actionType: ActionType,
    opts: {
      cardId?: string;
      sourceId?: string;
      targets?: string[][];
      depthBand?: DepthBand | string;
      vesselId?: string;
      attackers?: { attacker_id: string; target_id?: string; firing_band?: string }[];
      interceptors?: { attacker_id: string; interceptor_id: string }[];
      detectTargets?: string[];
      abilityIndex?: number;
      xValue?: number;
    } = {},
  ) => {
    if (!playerId || !matchId) return;
    const request = {
      action_type: actionType,
      player_id: playerId,
      card_id: opts.cardId,
      source_id: opts.sourceId,
      targets: opts.targets || [],
      depth_band: opts.depthBand,
      vessel_id: opts.vesselId,
      attackers: opts.attackers || [],
      interceptors: opts.interceptors || [],
      detect_targets: opts.detectTargets || [],
      ability_index: opts.abilityIndex,
      x_value: opts.xValue,
    };
    try {
      const result = await matchAPI.submitAction(matchId, request);
      // A refusal shows the engine's reason until the next move is taken.
      if (!result.success) setError(result.message);
      else {
        setError(null);
        if (result.new_state) setGameState(result.new_state);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
  }, [playerId, matchId, setGameState, setError]);

  const seat = useMemo(() => depthsSeatView(gameState, playerId), [gameState, playerId]);

  // Action callbacks ---------------------------------------------------------

  // The server plays the card by its type; `targets` name an Action's targets
  // or the Vessel a Crew or Weapon goes on.
  const playCard = useCallback((cardId: string, depthBand?: DepthBand, targets?: string[][], xValue?: number) => {
    sendDepthsAction('DEPTHS_PLAY_CARD', { cardId, depthBand, targets, xValue });
  }, [sendDepthsAction]);

  const dive = useCallback((vesselId: string) => {
    sendDepthsAction('DEPTHS_DIVE', { vesselId });
  }, [sendDepthsAction]);

  const surface = useCallback((vesselId: string) => {
    sendDepthsAction('DEPTHS_SURFACE', { vesselId });
  }, [sendDepthsAction]);

  const layMine = useCallback((cardId: string, depthBand: DepthBand) => {
    sendDepthsAction('DEPTHS_LAY_MINE', { cardId, depthBand });
  }, [sendDepthsAction]);

  const declareAttackers = useCallback((
    attackers: { attacker_id: string; target_id?: string; firing_band?: string }[],
  ) => {
    sendDepthsAction('DEPTHS_DECLARE_ATTACKERS', { attackers });
  }, [sendDepthsAction]);

  const detect = useCallback((detectTargets: string[]) => {
    sendDepthsAction('DEPTHS_DETECT', { detectTargets });
  }, [sendDepthsAction]);

  const declareInterceptors = useCallback((
    interceptors: { attacker_id: string; interceptor_id: string }[],
  ) => {
    sendDepthsAction('DEPTHS_DECLARE_INTERCEPTORS', { interceptors });
  }, [sendDepthsAction]);

  const activateAbility = useCallback((sourceId: string, abilityIndex?: number, targets?: string[][]) => {
    sendDepthsAction('DEPTHS_ACTIVATE_ABILITY', { sourceId, abilityIndex, targets });
  }, [sendDepthsAction]);

  const endTurn = useCallback(
    () => sendDepthsAction('DEPTHS_END_TURN'),
    [sendDepthsAction],
  );

  return {
    gameState,
    matchId,
    playerId,
    isConnected,
    ...seat,
    playCard,
    dive,
    surface,
    layMine,
    declareAttackers,
    detect,
    declareInterceptors,
    activateAbility,
    endTurn,
    setError,
    error: store.ui.error,
  };
}
