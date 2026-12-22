/**
 * The store's saved connection. Where the browser blocks storage, starting
 * a match (setConnection) and leaving one (clearGame) still update the
 * store: the saved copy only restores a match after a reload.
 *
 * happy-dom's localStorage has no methods here, so each test installs a
 * small in-memory Storage and puts the original back afterwards.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from './gameStore';

const KEY = 'hyperdraft:lastConnection';
const original = Object.getOwnPropertyDescriptor(window, 'localStorage');

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key: string) => items.get(key) ?? null,
    key: (index: number) => [...items.keys()][index] ?? null,
    removeItem: (key: string) => {
      items.delete(key);
    },
    setItem: (key: string, value: string) => {
      items.set(key, String(value));
    },
  };
}

function blocked(): never {
  throw new DOMException('The operation is insecure.', 'SecurityError');
}

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    writable: true,
    value: memoryStorage(),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  if (original) Object.defineProperty(window, 'localStorage', original);
  else delete (window as { localStorage?: Storage }).localStorage;
  useGameStore.setState({ matchId: null, playerId: null, isSpectator: false });
});

function startAndLeave() {
  useGameStore.getState().setConnection('m1', 'p1');
  expect(useGameStore.getState()).toMatchObject({ matchId: 'm1', playerId: 'p1' });

  useGameStore.getState().clearGame();
  expect(useGameStore.getState()).toMatchObject({ matchId: null, playerId: null });
}

describe('gameStore saved connection', () => {
  it('saves the connection and clears it where storage works', () => {
    useGameStore.getState().setConnection('m1', 'p1', true);
    expect(JSON.parse(window.localStorage.getItem(KEY)!)).toEqual({
      matchId: 'm1',
      playerId: 'p1',
      isSpectator: true,
    });

    useGameStore.getState().clearGame();
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it('starts and leaves a match when setItem and removeItem throw', () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(blocked);
    vi.spyOn(window.localStorage, 'removeItem').mockImplementation(blocked);

    startAndLeave();
  });

  it('starts and leaves a match when reading window.localStorage throws', () => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get: blocked });

    startAndLeave();
  });
});

describe('gameStore auto-pass with lands untapped', () => {
  const pass = { type: 'PASS' as const, card_id: null, ability_id: null, source_id: null, description: 'Pass priority', requires_targets: false, requires_mana: false };
  const forestMana = { type: 'ACTIVATE_ABILITY' as const, card_id: null, ability_id: 'mana:0', source_id: 'forest', description: 'Activate Forest: {T}: Add {G}.', requires_targets: false, requires_mana: false };

  function withActions(legal_actions: (typeof pass | typeof forestMana)[]) {
    useGameStore.setState({
      playerId: 'p1',
      gameState: {
        turn_number: 3, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: 'p1', priority_player: 'p1',
        players: {}, battlefield: [], stack: [], pending_triggers: [], hand: [], graveyard: {},
        legal_actions, game_mode: 'mtg',
      } as never,
    });
    useGameStore.getState().setAutoPassMode('no_actions');
  }

  afterEach(() => useGameStore.setState({ gameState: null }));

  // A guard (it passes at the base): since MTG-7 the server leaves auto-paid mana
  // actions off a Magic client's list (session.py, `_auto_paid_mana_action`), so a
  // person holding only untapped lands is sent Pass alone, and "no actions" passes.
  it('passes in "no actions" mode when the server sends Pass alone', () => {
    withActions([pass]);
    expect(useGameStore.getState().hasActionsOtherThanPass()).toBe(false);
    expect(useGameStore.getState().checkAutoPassConditions()).toEqual({ shouldPass: true });
  });

  it('does not pass while a land button is on the list, as the base server sent it', () => {
    withActions([pass, forestMana]);
    expect(useGameStore.getState().checkAutoPassConditions().shouldPass).toBe(false);
  });
});

describe('gameStore auto-pass while a choice is open', () => {
  afterEach(() => useGameStore.setState({ gameState: null }));

  it("does not pass while the person's own choice is open (the server would refuse it)", () => {
    useGameStore.setState({
      playerId: 'p1',
      gameState: {
        turn_number: 3, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: 'p1', priority_player: 'p1',
        players: {}, battlefield: [], stack: [], pending_triggers: [], hand: [], graveyard: {}, game_mode: 'mtg',
        legal_actions: [{ type: 'PASS', card_id: null, ability_id: null, source_id: null, description: 'Pass priority', requires_targets: false, requires_mana: false }],
        pending_choice: { id: 'c1', choice_type: 'surveil', player: 'p1', prompt: 'Surveil 1', options: [], source_id: 's', min_choices: 0, max_choices: 1 },
      } as never,
    });
    useGameStore.getState().setAutoPassMode('no_actions');
    expect(useGameStore.getState().checkAutoPassConditions().shouldPass).toBe(false);
  });
});

describe('gameStore states that arrive out of order', () => {
  afterEach(() => useGameStore.setState({ gameState: null }));
  const sent = (match_id: string, state_seq: number | undefined, turn_number: number) =>
    ({ match_id, state_seq, turn_number, players: {}, battlefield: [], stack: [], legal_actions: [] }) as never;
  const shownTurn = () => useGameStore.getState().gameState?.turn_number;

  // The answer to a move landed after the push of the prompt that followed it: the person was never asked to block.
  it('keeps the later state when an earlier one of the match arrives after it', () => {
    const { setGameState } = useGameStore.getState();
    setGameState(sent('m1', 8, 14));
    setGameState(sent('m1', 7, 13));
    expect(shownTurn()).toBe(14);
    setGameState(sent('m1', 9, 15));
    expect(shownTurn()).toBe(15);
  });

  it('takes another match\'s state, and a state that does not say its order', () => {
    const { setGameState } = useGameStore.getState();
    setGameState(sent('m1', 8, 14));
    setGameState(sent('m2', 1, 1));
    expect(shownTurn()).toBe(1);
    setGameState(sent('m2', undefined, 2));
    expect(shownTurn()).toBe(2);
  });
});
