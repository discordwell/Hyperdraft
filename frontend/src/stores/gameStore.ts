/**
 * Game State Store
 *
 * Zustand store for managing game state and player actions.
 */

import { create } from 'zustand';
import type {
  GameState,
  CardData,
  LegalActionData,
  ActionType,
  PendingChoice,
  PlayerActionRequest,
} from '../types';

/** The two Magic choices the board answers itself, by clicks on creatures. */
export type CombatChoiceType = 'declare_attackers' | 'declare_blockers';

/** One option of a combat choice as the server sends it (MTG-5): its id is
 *  `<attacker>><defender>` or `<blocker>><attacker>`. */
interface CombatOption {
  id: string;
  label?: string;
  attacker_id?: string;
  defender_id?: string;
  blocker_id?: string;
}

/** The person's pending attack or block choice, or null. */
export function combatChoiceOf(gameState: GameState | null, playerId: string | null): PendingChoice | null {
  const choice = gameState?.pending_choice;
  if (!choice || !playerId || choice.player !== playerId) return null;
  return choice.choice_type === 'declare_attackers' || choice.choice_type === 'declare_blockers' ? choice : null;
}

function combatOptions(choice: PendingChoice): CombatOption[] {
  return choice.options.filter((o): o is CombatOption => typeof o === 'object' && o !== null && 'id' in o);
}

/** The option ids a combat selection names, in the order they were made;
 *  pairs the choice does not offer are left out. */
export function combatOptionIds(choice: PendingChoice, picks: Map<string, string>): string[] {
  const offered = new Set(combatOptions(choice).map((o) => o.id));
  return Array.from(picks.entries())
    .map(([mine, theirs]) => `${mine}>${theirs}`)
    .filter((id) => offered.has(id));
}

// Auto-pass modes
export type AutoPassMode =
  | 'off'           // Never auto-pass
  | 'no_actions'    // Auto-pass when only PASS is available (no meaningful actions)
  | 'end_of_turn'   // Pass until end of turn (F6 style)
  | 'stack_empty';  // Pass until something goes on the stack

export interface UIState {
  // Selected elements
  selectedCardId: string | null;
  selectedAction: LegalActionData | null;

  // Combat, answering the person's declare_attackers / declare_blockers
  // choice. Both maps keep the order the picks were made in.
  selectedAttackers: Map<string, string>; // attacker_id -> defender_id (a player or a planeswalker)
  selectedBlockers: Map<string, string>; // blocker_id -> attacker_id
  pendingBlocker: string | null; // the blocker clicked, waiting for the attacker it blocks

  // Auto-pass settings
  autoPassMode: AutoPassMode;
  autoPassUntilTurn: number | null; // For 'end_of_turn' mode, the turn to stop at
  autoPassStoppedReason: string | null; // Why auto-pass stopped (for UI feedback)

  // UI flags
  isLoading: boolean;
  error: string | null;

  // Visual preferences
  animationsEnabled: boolean;
}

interface GameStore {
  // Connection state
  matchId: string | null;
  playerId: string | null;
  isConnected: boolean;
  isSpectator: boolean;

  // Game state
  gameState: GameState | null;

  // UI state
  ui: UIState;

  // Actions
  setConnection: (matchId: string, playerId: string, isSpectator?: boolean) => void;
  setConnected: (connected: boolean) => void;
  setGameState: (state: GameState) => void;
  clearGame: () => void;

  // Card selection
  selectCard: (cardId: string | null) => void;
  selectAction: (action: LegalActionData | null) => void;

  // Combat: a click on a card while the person's attack or block choice is open
  combatClick: (cardId: string) => void;
  toggleAttacker: (creatureId: string) => void;
  aimAttacker: (defenderId: string) => void;
  selectBlocker: (creatureId: string) => void;
  assignBlock: (attackerId: string) => void;
  combatSelection: () => string[];

  // Auto-pass
  setAutoPassMode: (mode: AutoPassMode) => void;
  enablePassUntilEndOfTurn: () => void;
  cancelAutoPass: () => void;
  shouldAutoPass: () => boolean;
  checkAutoPassConditions: () => { shouldPass: boolean; reason?: string };

  // Build action request
  buildActionRequest: () => PlayerActionRequest | null;

  // UI state
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAnimationsEnabled: (enabled: boolean) => void;

  // Helpers
  getMyBattlefield: () => CardData[];
  getOpponentBattlefield: () => CardData[];
  isMyTurn: () => boolean;
  canAct: () => boolean;
  hasActionsOtherThanPass: () => boolean;
}

/**
 * Whether `state` was built before the one shown, for the same match. A move's answer and the socket's push travel
 * apart, so the state the bot's turn begins with can land after the prompt the bot's attack opened.
 */
function isOlder(state: GameState, shown: GameState | null): boolean {
  return (
    shown !== null && shown.match_id === state.match_id &&
    shown.state_seq != null && state.state_seq != null && state.state_seq < shown.state_seq
  );
}

const initialUIState: UIState = {
  selectedCardId: null,
  selectedAction: null,
  selectedAttackers: new Map(),
  selectedBlockers: new Map(),
  pendingBlocker: null,
  autoPassMode: 'no_actions', // Default to smart auto-pass
  autoPassUntilTurn: null,
  autoPassStoppedReason: null,
  isLoading: false,
  error: null,
  animationsEnabled: true,
};

const CONNECTION_STORAGE_KEY = 'hyperdraft:lastConnection';

function loadSavedConnection() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONNECTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      matchId?: string;
      playerId?: string;
      isSpectator?: boolean;
    };
    if (!parsed.matchId || !parsed.playerId) return null;
    return {
      matchId: parsed.matchId,
      playerId: parsed.playerId,
      isSpectator: Boolean(parsed.isSpectator),
    };
  } catch {
    return null;
  }
}

// The saved connection only restores a match after a reload; the store is
// the page's truth. Where storage is blocked, reading `window.localStorage`
// itself can throw, so both writes swallow the error and the match goes on.
function saveConnection(matchId: string, playerId: string, isSpectator: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      CONNECTION_STORAGE_KEY,
      JSON.stringify({ matchId, playerId, isSpectator }),
    );
  } catch {
    // Storage blocked: nothing to restore after a reload.
  }
}

function clearSavedConnection() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CONNECTION_STORAGE_KEY);
  } catch {
    // Storage blocked: nothing was saved.
  }
}

const savedConnection = loadSavedConnection();

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  matchId: savedConnection?.matchId ?? null,
  playerId: savedConnection?.playerId ?? null,
  isConnected: false,
  isSpectator: savedConnection?.isSpectator ?? false,
  gameState: null,
  ui: { ...initialUIState },

  // Connection
  setConnection: (matchId, playerId, isSpectator = false) => {
    saveConnection(matchId, playerId, isSpectator);
    set({ matchId, playerId, isSpectator });
  },

  setConnected: (connected) => set({ isConnected: connected }),

  setGameState: (state) =>
    set((prev) => (isOlder(state, prev.gameState) ? prev : {
      gameState: state,
      // A combat selection answers one choice: a new choice (or none) starts
      // empty. A refused answer keeps the same choice open, and the picks.
      ui:
        prev.gameState?.pending_choice?.id !== state.pending_choice?.id
          ? { ...prev.ui, selectedAttackers: new Map(), selectedBlockers: new Map(), pendingBlocker: null }
          : prev.ui,
    })),

  clearGame: () => {
    clearSavedConnection();
    set({
      matchId: null,
      playerId: null,
      isConnected: false,
      isSpectator: false,
      gameState: null,
      ui: { ...initialUIState },
    });
  },

  // Card selection
  selectCard: (cardId) =>
    set((state) => ({
      ui: {
        ...state.ui,
        selectedCardId: cardId,
        selectedAction: null,
      },
    })),

  selectAction: (action) =>
    set((state) => ({
      ui: {
        ...state.ui,
        selectedAction: action,
        selectedCardId: action?.card_id || state.ui.selectedCardId,
      },
    })),

  // Combat
  combatClick: (cardId) => {
    const { gameState, playerId } = get();
    const choice = combatChoiceOf(gameState, playerId);
    if (!choice) return;
    const options = combatOptions(choice);
    if (choice.choice_type === 'declare_attackers') {
      if (options.some((o) => o.attacker_id === cardId)) get().toggleAttacker(cardId);
      else if (options.some((o) => o.defender_id === cardId)) get().aimAttacker(cardId);
    } else if (options.some((o) => o.blocker_id === cardId)) {
      get().selectBlocker(cardId);
    } else if (options.some((o) => o.attacker_id === cardId)) {
      get().assignBlock(cardId);
    }
  },

  // A creature named in an attack option: on, aimed at the opposing player,
  // or off.
  toggleAttacker: (creatureId) =>
    set((state) => {
      const choice = combatChoiceOf(state.gameState, state.playerId);
      if (!choice) return state;
      const attackers = new Map(state.ui.selectedAttackers);
      if (attackers.has(creatureId)) {
        attackers.delete(creatureId);
      } else {
        const mine = combatOptions(choice).filter((o) => o.attacker_id === creatureId);
        const atPlayer = mine.find((o) => o.defender_id && state.gameState?.players[o.defender_id]);
        const option = atPlayer ?? mine[0];
        if (!option?.defender_id) return state;
        attackers.set(creatureId, option.defender_id);
      }
      return { ui: { ...state.ui, selectedAttackers: attackers } };
    }),

  // Aim the attacker picked last at a planeswalker (or back at the player).
  aimAttacker: (defenderId) =>
    set((state) => {
      const choice = combatChoiceOf(state.gameState, state.playerId);
      const last = Array.from(state.ui.selectedAttackers.keys()).pop();
      if (!choice || !last) return state;
      if (!combatOptions(choice).some((o) => o.id === `${last}>${defenderId}`)) return state;
      const attackers = new Map(state.ui.selectedAttackers);
      attackers.delete(last);
      attackers.set(last, defenderId);
      return { ui: { ...state.ui, selectedAttackers: attackers } };
    }),

  // A creature that can block: picked, waiting for its attacker; clicked
  // again, unpicked and unassigned.
  selectBlocker: (creatureId) =>
    set((state) => {
      if (state.ui.pendingBlocker === creatureId) {
        const blockers = new Map(state.ui.selectedBlockers);
        blockers.delete(creatureId);
        return { ui: { ...state.ui, pendingBlocker: null, selectedBlockers: blockers } };
      }
      return { ui: { ...state.ui, pendingBlocker: creatureId } };
    }),

  // The picked blocker blocks this attacker; a second assignment replaces the first.
  assignBlock: (attackerId) =>
    set((state) => {
      const choice = combatChoiceOf(state.gameState, state.playerId);
      const blocker = state.ui.pendingBlocker;
      if (!choice || !blocker) return state;
      if (!combatOptions(choice).some((o) => o.id === `${blocker}>${attackerId}`)) return state;
      const blockers = new Map(state.ui.selectedBlockers);
      blockers.delete(blocker);
      blockers.set(blocker, attackerId);
      return { ui: { ...state.ui, selectedBlockers: blockers, pendingBlocker: null } };
    }),

  // The option ids Confirm sends through /choice.
  combatSelection: () => {
    const { gameState, playerId, ui } = get();
    const choice = combatChoiceOf(gameState, playerId);
    if (!choice) return [];
    return combatOptionIds(
      choice,
      choice.choice_type === 'declare_attackers' ? ui.selectedAttackers : ui.selectedBlockers,
    );
  },

  // Build action request
  buildActionRequest: () => {
    const { playerId, ui } = get();
    const { selectedAction } = ui;

    if (!playerId || !selectedAction) return null;

    const request: PlayerActionRequest = {
      action_type: selectedAction.type as ActionType,
      player_id: playerId,
    };

    // Add card_id if present
    if (selectedAction.card_id) {
      request.card_id = selectedAction.card_id;
    }

    // Add ability info if present
    if (selectedAction.ability_id) {
      request.ability_id = selectedAction.ability_id;
      request.source_id = selectedAction.source_id || undefined;
    }

    return request;
  },

  // UI state
  setLoading: (loading) =>
    set((state) => ({ ui: { ...state.ui, isLoading: loading } })),

  setError: (error) =>
    set((state) => ({ ui: { ...state.ui, error } })),

  setAnimationsEnabled: (enabled) =>
    set((state) => ({ ui: { ...state.ui, animationsEnabled: enabled } })),

  // Helpers
  getMyBattlefield: () => {
    const { gameState, playerId } = get();
    if (!gameState || !playerId) return [];
    return gameState.battlefield.filter((c) => c.controller === playerId);
  },

  getOpponentBattlefield: () => {
    const { gameState, playerId } = get();
    if (!gameState || !playerId) return [];
    return gameState.battlefield.filter((c) => c.controller !== playerId);
  },

  isMyTurn: () => {
    const { gameState, playerId } = get();
    return gameState?.active_player === playerId;
  },

  canAct: () => {
    const { gameState, playerId, isSpectator } = get();
    if (isSpectator) return false;
    return gameState?.priority_player === playerId;
  },

  // Check if there are any meaningful actions beyond just passing
  hasActionsOtherThanPass: () => {
    const { gameState } = get();
    if (!gameState) return false;
    return gameState.legal_actions.some((a) => a.type !== 'PASS');
  },

  // Auto-pass settings
  setAutoPassMode: (mode) =>
    set((state) => ({
      ui: {
        ...state.ui,
        autoPassMode: mode,
        autoPassUntilTurn: null,
        autoPassStoppedReason: null,
      },
    })),

  enablePassUntilEndOfTurn: () =>
    set((state) => ({
      ui: {
        ...state.ui,
        autoPassMode: 'end_of_turn',
        autoPassUntilTurn: state.gameState?.turn_number ?? null,
        autoPassStoppedReason: null,
      },
    })),

  cancelAutoPass: () =>
    set((state) => ({
      ui: {
        ...state.ui,
        autoPassMode: 'no_actions', // Reset to default smart mode
        autoPassUntilTurn: null,
        autoPassStoppedReason: null,
      },
    })),

  // Check if we should auto-pass based on current conditions
  checkAutoPassConditions: () => {
    const { gameState, playerId, ui } = get();

    // Can't auto-pass if not our turn to act
    if (!gameState || gameState.priority_player !== playerId) {
      return { shouldPass: false };
    }

    // A choice of ours is open: it is answered on /choice, and the server
    // refuses a pass until it is ("Choose first: ...").
    if (gameState.pending_choice && gameState.pending_choice.player === playerId) {
      return { shouldPass: false, reason: 'Choice open' };
    }

    const hasOtherActions = gameState.legal_actions.some((a) => a.type !== 'PASS');
    const stackHasItems = gameState.stack.length > 0;
    const pendingTriggers = gameState.pending_triggers ?? [];
    const triggersQueued = pendingTriggers.length > 0;
    const currentTurn = gameState.turn_number;

    // Priority-window guard (CR 603.2): once a trigger has fired the
    // player should see it before auto-passing through. The same applies
    // to spells/abilities the opponent has just cast — if I have an
    // available response, don't auto-pass past the stack-resolution
    // window. Tests still set 'off' so they aren't affected.
    const inPriorityWindow = triggersQueued || (stackHasItems && hasOtherActions);

    switch (ui.autoPassMode) {
      case 'off':
        return { shouldPass: false };

      case 'no_actions':
        // Don't auto-pass during a priority window — let the player
        // observe the trigger / stack item.
        if (inPriorityWindow) {
          return {
            shouldPass: false,
            reason: triggersQueued ? 'Triggers fired' : 'Stack activity',
          };
        }
        // Auto-pass when we have no meaningful actions
        if (!hasOtherActions) {
          return { shouldPass: true };
        }
        return { shouldPass: false, reason: 'Actions available' };

      case 'end_of_turn':
        // Pass until end of current turn, unless we have responses to the stack
        if (ui.autoPassUntilTurn !== null && currentTurn > ui.autoPassUntilTurn) {
          // Turn has advanced, stop auto-passing
          return { shouldPass: false, reason: 'New turn started' };
        }
        // If something is on the stack and we have instants, stop to let player respond
        if (stackHasItems && hasOtherActions) {
          return { shouldPass: false, reason: 'Stack activity - you may want to respond' };
        }
        return { shouldPass: true };

      case 'stack_empty':
        // Pass until something goes on the stack
        if (stackHasItems) {
          return { shouldPass: false, reason: 'Stack has items' };
        }
        if (!hasOtherActions) {
          return { shouldPass: true };
        }
        return { shouldPass: false, reason: 'Actions available' };

      default:
        return { shouldPass: false };
    }
  },

  shouldAutoPass: () => {
    return get().checkAutoPassConditions().shouldPass;
  },
}));
