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
