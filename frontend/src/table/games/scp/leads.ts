/** Where a card of the hand may be let go beside the very thing its move names: a door and the cell behind it are one to a card that speaks of doors. */
import type { Move } from '../../types';
import { known, placesOf, type Scp } from './types';

type Spots = ReadonlyMap<string, readonly Move[]>;
/** "Break in past one door", "every door before it", "Break into a cell". A monster or a door that is to be laid says it of itself, or nothing. */
const SPEAKS = /\bdoors?\b|\bbreak in/i;

export function leads(spot: string, spots: Spots, board: Scp, held: string): string | null {
  const card = board.cards[held];
  if (!known(card) || card.kind === 'door' || card.kind === 'monster' || card.kind === 'trap' || !SPEAKS.test(card.text)) return null;
  const at = placesOf(board).find((c) => spot === `place:${c.place}` || spot === `place:${c.corridor}` || c.doors.some((d) => spot === `thing:${d}`));
  if (!at) return null;
  const cell = `place:${at.place}`, doors = at.doors.map((d) => `thing:${d}`).filter((d) => spots.has(d));
  if (spots.get(cell)?.some((m) => m.kind !== 'lay')) return cell;
  return doors.length === 1 ? doors[0] : null;
}

/** Let go where nothing takes it and nothing says why. */
export function elsewhere(spots: Spots): string | null {
  const kinds = new Set([...spots.values()].flat().map((m) => m.kind));
  if (kinds.has('door')) return 'A door goes before a cell, or into one as a lie';
  return kinds.has('play') ? 'This goes on a cell' : kinds.has('lay') ? 'This goes into an empty cell' : null;
}
