/** What has come to the court from one board to the next, and when it is set down there: `Lands.tsx` draws it and `sound.ts` lets it be heard. */
import type { PokemonBoard, Type } from './types';

export const BEAD_MS = 270;
export const DOWN_MS = 250;
/** So many cards at once are dealt, one after another. */
export const DEALT = 3;
export const DEAL_EVERY_MS = 65;

export interface Came { id: string; type: Type; on: string; from: 'hand' | 'discard' | 'deck' }

const standing = (b: PokemonBoard) => [b.you, b.foe].flatMap((s) => [s.active, ...s.bench]).filter((id): id is string => !!id);

/** Energy that lies on a Pokémon now and lay on none before. What a Pokémon brings along when it comes is not told by itself. */
export function energyCame(was: PokemonBoard, now: PokemonBoard): Came[] {
  const stood = standing(was), had = new Set(stood.flatMap((id) => was.cards[id]?.energy?.map((e) => e.id) ?? []));
  return standing(now).filter((on) => stood.includes(on)).flatMap((on) => (now.cards[on]?.energy ?? []).filter((e) => !had.has(e.id)).map((e): Came => {
    const side = now.cards[on].side ?? 'you';
    const from = was[side].hand.includes(e.id) || now[side].hand_size < was[side].hand_size ? 'hand' : was[side].discard.includes(e.id) ? 'discard' : 'deck';
    return { id: e.id, type: e.type, on, from };
  }));
}

/** Pokémon that stand there now and did not before. */
export function monCame(was: PokemonBoard, now: PokemonBoard): string[] {
  const had = new Set(standing(was));
  return standing(now).filter((id) => !had.has(id));
}

/** Your cards that were not in your hand before, as they lie there. */
export const handCame = (was: PokemonBoard, now: PokemonBoard): string[] => now.you.hand.filter((id) => !was.you.hand.includes(id));
