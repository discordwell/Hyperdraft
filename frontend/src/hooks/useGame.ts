/**
 * useGame Hook
 *
 * High-level hook for game interactions, combining store and socket functionality.
 */

import { useCallback, useMemo, useEffect, useRef, useState } from 'react';
import { combatChoiceOf, useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { LegalActionData, ActionType } from '../types';

// Re-export AutoPassMode for consumers
export type { AutoPassMode } from '../stores/gameStore';

export function useGame() {
  const store = useGameStore();
  const {
    matchId,
    playerId,
    isSpectator,
    gameState,
    ui,
    selectCard,
    selectAction,
    combatClick,
    combatSelection,
    buildActionRequest,
    setLoading,
    setError,
    getMyBattlefield,
    getOpponentBattlefield,
    isMyTurn,
    canAct,
    hasActionsOtherThanPass,
    setAutoPassMode,
    enablePassUntilEndOfTurn,
    cancelAutoPass,
    shouldAutoPass,
    checkAutoPassConditions,
  } = store;

  // A pass answers the prompt on screen, so only one is on its way at a time: a second one sent before the first is
  // answered would be taken for the prompt after it, the person's own main phase included.
  const passing = useRef(false);
  // Counts answered auto-passes: the state may have moved while one was on its way, so the effect below looks again.
  const [autoPasses, setAutoPasses] = useState(0);

  // Initialize socket connection
  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator,
    onError: (msg) => setError(msg),
  });

  // Send action through REST; Socket.IO stays connected for live pushes.
  const sendAction = useCallback(async () => {
    const request = buildActionRequest();
    if (!request || !matchId) return;

    setLoading(true);
    try {
      // REST is the authoritative action path. The socket remains connected
      // for live pushes, but the HTTP response gives this client a guaranteed
      // post-action state even when Socket.IO room membership is stale.
      const result = await matchAPI.submitAction(matchId, request);
      if (result.success && result.new_state) {
        store.setGameState(result.new_state);
      } else if (!result.success) {
        setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send action');
    } finally {
      setLoading(false);
      // Clear selections after action
      selectAction(null);
      selectCard(null);
    }
  }, [
    buildActionRequest,
    matchId,
    setLoading,
    setError,
    selectAction,
    selectCard,
    store,
  ]);

  // Pass priority
  const pass = useCallback(async (isAutoPass = false) => {
    if (!playerId || !matchId || passing.current) return;
    passing.current = true;

    // Don't show UI updates for auto-pass
    if (!isAutoPass) {
      const passAction: LegalActionData = {
        type: 'PASS',
        card_id: null,
        ability_id: null,
        source_id: null,
        description: 'Pass priority',
        requires_targets: false,
        requires_mana: false,
      };
      selectAction(passAction);
    }

    // Build and send immediately
    const request = {
      action_type: 'PASS' as ActionType,
      player_id: playerId,
    };

    if (!isAutoPass) {
      setLoading(true);
    }
    try {
      const result = await matchAPI.submitAction(matchId, request);
      if (result.success && result.new_state) {
        store.setGameState(result.new_state);
      } else if (!result.success) {
        // The person did not send an auto-pass, so its refusal is no news to them: read where the game stands.
        if (isAutoPass) store.setGameState(await matchAPI.getState(matchId, playerId));
        else setError(result.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pass');
    } finally {
      passing.current = false;
      if (isAutoPass) {
        setAutoPasses((n) => n + 1);
      } else {
        setLoading(false);
        selectAction(null);
      }
    }
  }, [playerId, matchId, setLoading, setError, selectAction, store]);

  // Auto-pass effect: when game state changes and we have priority, check if we should auto-pass
  useEffect(() => {
    // Not while a pass is on its way, nor before the first state
    if (passing.current || !gameState || !playerId) return;

    // Check if it's our turn to act
    if (gameState.priority_player !== playerId) return;

    // Check if we should auto-pass
    const { shouldPass } = checkAutoPassConditions();

    if (shouldPass) {
      // Small delay to prevent UI flicker and allow state to settle
      const timer = setTimeout(() => void pass(true), 50);
      return () => clearTimeout(timer);
    }

    // "Pass until end of turn" is over once a later turn has begun. Any other
    // stop leaves the store alone: this effect runs on every store change, so a
    // write here that does not end the mode would run it again without end.
    if (ui.autoPassMode === 'end_of_turn' && ui.autoPassUntilTurn !== null && gameState.turn_number > ui.autoPassUntilTurn) {
      cancelAutoPass();
    }
  }, [autoPasses, gameState, playerId, checkAutoPassConditions, pass, ui.autoPassMode, ui.autoPassUntilTurn, cancelAutoPass, store]);

  // Cast a spell from hand
  const castSpell = useCallback(
    (cardId: string) => {
      // Find the legal action for this card
      const action = gameState?.legal_actions.find(
        (a) => a.type === 'CAST_SPELL' && a.card_id === cardId
      );

      if (action) {
        selectAction(action);
        // Cast-time targeting is handled by GameBoard's drag-to-target UX
        // (which calls handleCastSpell/handleCastMultiTargetSpell with
        // targets already filled in); resolution-time choices come through
        // pending_choice. We no longer pre-populate UI targeting state here.
      }
    },
    [gameState, selectAction]
  );

  // Play a land from hand
  const playLand = useCallback(
    (cardId: string) => {
      const action = gameState?.legal_actions.find(
        (a) => a.type === 'PLAY_LAND' && a.card_id === cardId
      );

      if (action) {
        selectAction(action);
      }
    },
    [gameState, selectAction]
  );

  // Check if a card can be cast
  const canCast = useCallback(
    (cardId: string): boolean => {
      if (!gameState || !canAct()) return false;
      return gameState.legal_actions.some(
        (a) => a.type === 'CAST_SPELL' && a.card_id === cardId
      );
    },
    [gameState, canAct]
  );

  // Check if a land can be played
  const canPlayLand = useCallback(
    (cardId: string): boolean => {
      if (!gameState || !canAct()) return false;
      return gameState.legal_actions.some(
        (a) => a.type === 'PLAY_LAND' && a.card_id === cardId
      );
    },
    [gameState, canAct]
  );

  // Get available actions grouped by type
  const availableActions = useMemo(() => {
    if (!gameState) return { pass: false, spells: [], lands: [], abilities: [] };

    return {
      pass: gameState.legal_actions.some((a) => a.type === 'PASS'),
      spells: gameState.legal_actions.filter((a) => a.type === 'CAST_SPELL'),
      lands: gameState.legal_actions.filter((a) => a.type === 'PLAY_LAND'),
      abilities: gameState.legal_actions.filter((a) => a.type === 'ACTIVATE_ABILITY'),
    };
  }, [gameState]);

  // Combat: the board is in attack (block) mode while the person's
  // declare_attackers (declare_blockers) choice is open, whatever the step.
  const combatChoice = useMemo(
    () => (isSpectator ? null : combatChoiceOf(gameState, playerId)),
    [gameState, playerId, isSpectator],
  );

  return {
    // State
    gameState,
    ui,
    matchId,
    playerId,
    isSpectator,
    isConnected,

    // Actions
    sendAction,
    pass: () => pass(false), // Wrap to always pass false for manual calls
    castSpell,
    playLand,

    // Card selection
    selectCard,
    selectAction,

    // Combat
    combatChoice,
    combatClick,
    combatSelection,

    // Auto-pass
    setAutoPassMode,
    enablePassUntilEndOfTurn,
    cancelAutoPass,
    shouldAutoPass,
    hasActionsOtherThanPass,

    // Queries
    canCast,
    canPlayLand,
    availableActions,
    isMyTurn,
    canAct,
    getMyBattlefield,
    getOpponentBattlefield,

    // UI state
    setLoading,
    setError,
  };
}
