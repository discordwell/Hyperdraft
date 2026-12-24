/** What a game keeps for whoever plays it for the tenth time (`GameModule.seasoned`): off until somebody wants it, and from then on there in every match
 *  of it. "To combat" and a hand sign without a word stood beside the big button in a first match, and the first of them cost somebody the land
 *  that was still to be played (2026-12-24). */
import { useSyncExternalStore } from 'react';
import { read, write } from './memory';

const KEY = 'hyperdraft:table:seasoned';
const hear = new Set<() => void>();
let kept: readonly string[] | null = null; // in a private window, which remembers nothing: until the page is left
const all = (): readonly string[] => kept ?? read<string[]>(KEY, []);
export function setSeasoned(game: string, on: boolean): void {
  if (all().includes(game) === on) return;
  const next = on ? [...all(), game] : all().filter((g) => g !== game);
  write(KEY, next);
  kept = read<string[] | null>(KEY, null) ? null : next;
  hear.forEach((f) => f());
}
const listen = (f: () => void) => { hear.add(f); return () => void hear.delete(f); };
export const useSeasoned = (game: string): boolean => useSyncExternalStore(listen, () => all().includes(game));
