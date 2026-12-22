/** What each thing that happens inside a move changes on the board there and then. */
import type { Beat } from '../../types';
import { still, strikeOf } from './strikes';
import type { PkBeat, PokemonBoard } from './types';

const HAND: Partial<Record<PkBeat['kind'], 1 | -1>> = { draw: 1, find: 1, recover: 1, prize: 1, discard: -1 };

export function beat(raw: Record<string, unknown>, board: PokemonBoard): Beat {
  const b = raw as unknown as PkBeat;
  const set: Record<string, unknown> = {};
  if (b.on && board.cards[b.on]) {
    if (b.left !== undefined) set[`${b.on}.hp_left`] = b.left;
    if (b.kind === 'ko') set[`${b.on}.fallen`] = true;
  }
  if (b.seat && b.n) {
    if (HAND[b.kind]) set[`${b.seat}.hand_size`] = Math.max(0, board[b.seat].hand_size + HAND[b.kind]! * b.n);
    if (b.kind === 'prize') set[`${b.seat}.prizes_left`] = board[b.seat].prizes_left - b.n;
  }
  return { ...raw, kind: b.kind, set, ...(b.kind === 'strike' && { lasts: still() ? 0.2 : strikeOf(b.name, b.type).lasts, acts: true, down: true }) };
}
