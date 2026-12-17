/**
 * useYGOGame Hook
 *
 * Yu-Gi-Oh!-specific game actions and state management.
 */

import { useCallback, useEffect, useMemo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { CardData, PlayerData, ActionType, GameLogEntry } from '../types';

/** One `YgoTarget` declaration of a card: what it takes, how many, and the ids it takes now. */
export interface YgoTargetPick {
  what: string;
  count: number;
  ids: string[];
}

/** A card the server names in an activation's options, as the viewer may see it. */
export interface YgoOptionCard {
  id: string;
  name: string;
}

/** What one of the viewer's cards asks them to pick (`mode_state.ygo_cards`, `modes/ygo.py`). */
export interface YgoCardPicks {
  /** A monster in the hand: how many tributes its Normal Summon or Set takes. */
  tributes?: number;
  /** Each declaration in order; Lava Golem's is its summon procedure's. */
  targets?: YgoTargetPick[];
  /** Each `targets` list the activation takes now, cost picks first. */
  options?: YgoOptionCard[][];
  /** A face-up monster whose effect the engine would take now. */
  effect?: boolean;
}

export type YgoCards = Record<string, YgoCardPicks>;

const NO_CARDS: YgoCards = {};

export function useYGOGame() {
  const store = useGameStore();
  const {
    matchId,
    playerId,
    gameState: storedState,
    setGameState,
    setError,
  } = store;

  // The store outlives a match: after Concede and a new match it still holds
  // the last match's state, and the board drew that game (play note break 7).
  // A state from another match is cleared, and the view fetches this one's.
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

  // Generic action sender
  const sendYGOAction = useCallback(async (
    actionType: ActionType,
    opts: {
      cardId?: string;
      sourceId?: string;
      targets?: string[][];
    } = {}
  ) => {
    if (!playerId || !matchId) return;

    const request = {
      action_type: actionType,
      player_id: playerId,
      card_id: opts.cardId,
      source_id: opts.sourceId,
      targets: opts.targets || [],
    };

    try {
      const result = await matchAPI.submitAction(matchId, request);
      if (result.success && result.new_state) {
        setGameState(result.new_state);
      } else if (!result.success) {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
  }, [playerId, matchId, setGameState, setError]);

  // Normal Summon a monster; a Level 5 or higher one names its tributes.
  const normalSummon = useCallback((cardId: string, tributes: string[] = []) => {
    sendYGOAction('YGO_NORMAL_SUMMON' as ActionType, { cardId, targets: tributes.length ? [tributes] : [] });
  }, [sendYGOAction]);

  // Set a monster face-down, with its tributes.
  const setMonster = useCallback((cardId: string, tributes: string[] = []) => {
    sendYGOAction('YGO_SET_MONSTER' as ActionType, { cardId, targets: tributes.length ? [tributes] : [] });
  }, [sendYGOAction]);

  // Flip Summon a face-down monster
  const flipSummon = useCallback((cardId: string) => {
    sendYGOAction('YGO_FLIP_SUMMON' as ActionType, { cardId });
  }, [sendYGOAction]);

  // Change monster battle position
  const changePosition = useCallback((cardId: string) => {
    sendYGOAction('YGO_CHANGE_POSITION' as ActionType, { cardId });
  }, [sendYGOAction]);

  // Activate a Spell, a Trap or a monster's effect, with its picks: cost picks
  // first, then targets.
  const activateCard = useCallback((cardId: string, picks: string[] = []) => {
    sendYGOAction('YGO_ACTIVATE' as ActionType, { cardId, targets: picks.length ? [picks] : [] });
  }, [sendYGOAction]);

  // Set a spell/trap face-down
  const setSpellTrap = useCallback((cardId: string) => {
    sendYGOAction('YGO_SET_SPELL_TRAP' as ActionType, { cardId });
  }, [sendYGOAction]);

  // Declare attack on a monster
  const declareAttack = useCallback((attackerId: string, targetId: string) => {
    sendYGOAction('YGO_DECLARE_ATTACK' as ActionType, {
      sourceId: attackerId,
      targets: [[targetId]],
    });
  }, [sendYGOAction]);

  // Direct attack
  const directAttack = useCallback((attackerId: string) => {
    sendYGOAction('YGO_DIRECT_ATTACK' as ActionType, {
      sourceId: attackerId,
    });
  }, [sendYGOAction]);

  // End current phase
  const endPhase = useCallback(() => {
    sendYGOAction('YGO_END_PHASE' as ActionType);
  }, [sendYGOAction]);

  // End turn
  const endTurn = useCallback(() => {
    sendYGOAction('YGO_END_TURN' as ActionType);
  }, [sendYGOAction]);

  // Computed state
  const isMyTurn = useCallback((): boolean => {
    if (!gameState || !playerId) return false;
    return gameState.active_player === playerId;
  }, [gameState, playerId]);

  const myPlayer = useMemo((): PlayerData | null => {
    if (!gameState || !playerId) return null;
    return gameState.players[playerId] || null;
  }, [gameState, playerId]);

  const opponentPlayer = useMemo((): PlayerData | null => {
    if (!gameState || !playerId) return null;
    const oppId = Object.keys(gameState.players).find(id => id !== playerId);
    return oppId ? gameState.players[oppId] : null;
  }, [gameState, playerId]);

  const opponentId = useMemo((): string | null => {
    if (!gameState || !playerId) return null;
    return Object.keys(gameState.players).find(id => id !== playerId) || null;
  }, [gameState, playerId]);

  // Monster zones
  const myMonsterZones = useMemo((): (CardData | null)[] => {
    if (!gameState?.monster_zones || !playerId) return [null, null, null, null, null];
    return gameState.monster_zones[playerId] || [null, null, null, null, null];
  }, [gameState, playerId]);

  const oppMonsterZones = useMemo((): (CardData | null)[] => {
    if (!gameState?.monster_zones || !opponentId) return [null, null, null, null, null];
    return gameState.monster_zones[opponentId] || [null, null, null, null, null];
  }, [gameState, opponentId]);

  // Spell/Trap zones
  const mySpellTrapZones = useMemo((): (CardData | null)[] => {
    if (!gameState?.spell_trap_zones || !playerId) return [null, null, null, null, null];
    return gameState.spell_trap_zones[playerId] || [null, null, null, null, null];
  }, [gameState, playerId]);

  const oppSpellTrapZones = useMemo((): (CardData | null)[] => {
    if (!gameState?.spell_trap_zones || !opponentId) return [null, null, null, null, null];
    return gameState.spell_trap_zones[opponentId] || [null, null, null, null, null];
  }, [gameState, opponentId]);

  // Field spells
  const myFieldSpell = useMemo((): CardData | null => {
    if (!gameState?.field_spells || !playerId) return null;
    return gameState.field_spells[playerId] || null;
  }, [gameState, playerId]);

  const oppFieldSpell = useMemo((): CardData | null => {
    if (!gameState?.field_spells || !opponentId) return null;
    return gameState.field_spells[opponentId] || null;
  }, [gameState, opponentId]);

  // Graveyards
  const myGraveyard = useMemo((): CardData[] => {
    if (!gameState?.graveyard || !playerId) return [];
    return gameState.graveyard[playerId] || [];
  }, [gameState, playerId]);

  const oppGraveyard = useMemo((): CardData[] => {
    if (!gameState?.graveyard || !opponentId) return [];
    return gameState.graveyard[opponentId] || [];
  }, [gameState, opponentId]);

  // Banished
  const myBanished = useMemo((): CardData[] => {
    if (!gameState?.banished || !playerId) return [];
    return gameState.banished[playerId] || [];
  }, [gameState, playerId]);

  const oppBanished = useMemo((): CardData[] => {
    if (!gameState?.banished || !opponentId) return [];
    return gameState.banished[opponentId] || [];
  }, [gameState, opponentId]);

  // What each of the viewer's cards asks them to pick.
  const ygoCards = useMemo((): YgoCards => {
    return (gameState?.mode_state?.ygo_cards as YgoCards | undefined) ?? NO_CARDS;
  }, [gameState]);

  // Current YGO phase
  const ygoPhase = useMemo((): string => {
    return gameState?.ygo_phase || '';
  }, [gameState]);

  // Game log
  const gameLog = useMemo((): GameLogEntry[] => {
    return gameState?.game_log || [];
  }, [gameState]);

  return {
    gameState,
    playerId,
    isConnected,
    myPlayer,
    opponentPlayer,
    isMyTurn,
    // Zones
    myMonsterZones,
    oppMonsterZones,
    mySpellTrapZones,
    oppSpellTrapZones,
    myFieldSpell,
    oppFieldSpell,
    myGraveyard,
    oppGraveyard,
    myBanished,
    oppBanished,
    ygoCards,
    ygoPhase,
    gameLog,
    // Actions
    normalSummon,
    setMonster,
    flipSummon,
    changePosition,
    activateCard,
    setSpellTrap,
    declareAttack,
    directAttack,
    endPhase,
    endTurn,
    setError,
    error: store.ui.error,
  };
}
