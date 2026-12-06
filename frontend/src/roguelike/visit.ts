/**
 * What the front door remembers about a returning visitor: the last door
 * taken, and whether a roguelike on the shelf holds a run in progress. Both
 * live in this browser's localStorage; every read survives a blocked or
 * missing store by answering "nothing remembered".
 */
import type { Roguelike } from './shelf';

export type Door = 'draft' | 'roguelike';

const DOOR_KEY = 'hd.door';

function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function lastDoor(): Door | null {
  try {
    const v = store()?.getItem(DOOR_KEY);
    return v === 'draft' || v === 'roguelike' ? v : null;
  } catch {
    return null;
  }
}

export function rememberDoor(door: Door): void {
  try {
    store()?.setItem(DOOR_KEY, door);
  } catch {
    // A blocked store only costs the "last time" mark.
  }
}

/** Whether the game's client has a run in progress saved in this browser. */
export function hasRunInProgress(game: Roguelike): boolean {
  try {
    const saved = store()?.getItem(game.saveKey) ?? null;
    return saved !== null && game.runInProgress(saved);
  } catch {
    return false;
  }
}
