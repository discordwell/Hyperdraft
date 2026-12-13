/**
 * What the Hearthstone server sends beside the shared state: `mode_state.seats` maps each player
 * id to its hero's name and class, its secret count and its weapon card's id. The battlefield
 * holds every minion, both seats' weapons and only the viewer's own secrets.
 */

import type { CardData, GameState } from '../../types';

export interface HSSeat {
  heroName: string | null;
  heroClass: string | null;
  /** The seat's secrets on the battlefield, or null when the state does not say. */
  secrets: number | null;
  weaponId: string | null;
}

const UNKNOWN: HSSeat = { heroName: null, heroClass: null, secrets: null, weaponId: null };

const text = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null);

/** A seat's part of `mode_state`; a missing or malformed one reads as unknown, never an error. */
export function readHSSeat(gameState: GameState, playerId: string | null): HSSeat {
  const seats = (gameState.mode_state as { seats?: unknown } | undefined)?.seats;
  if (!playerId || typeof seats !== 'object' || seats === null) return UNKNOWN;
  const seat = (seats as Record<string, unknown>)[playerId];
  if (typeof seat !== 'object' || seat === null) return UNKNOWN;
  const { hero_name, hero_class, secrets, weapon_id } = seat as Record<string, unknown>;
  return {
    heroName: text(hero_name),
    heroClass: text(hero_class),
    secrets: typeof secrets === 'number' && Number.isInteger(secrets) && secrets >= 0 ? secrets : null,
    weaponId: text(weapon_id),
  };
}

/** A minion: the only thing a row holds, attacks or is attacked. A token made with no type is a creature. */
export function isHSMinion(card: CardData): boolean {
  return card.types.includes('MINION') || card.types.includes('CREATURE');
}

export function isHSSecret(card: CardData): boolean {
  return card.types.includes('SECRET');
}
