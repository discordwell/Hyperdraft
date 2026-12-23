/** What each thing that happens inside a move changes on the board there and then. */
import type { Beat, Step } from '../../types';
import { usedAsItCame } from './arrive';
import { still, strikeOf } from './strikes';
import type { PkBeat, PokemonBoard } from './types';

const HAND: Partial<Record<PkBeat['kind'], 1 | -1>> = { draw: 1, find: 1, recover: 1, prize: 1, discard: -1 };

export function beat(raw: Record<string, unknown>, board: PokemonBoard, step?: Pick<Step, 'kind' | 'beats'>): Beat | null {
  const b = raw as unknown as PkBeat;
  if (step && usedAsItCame(step) === (raw as unknown)) return null; // the one that has it is not there yet: `Fx.tsx` shows it when it is
  const set: Record<string, unknown> = {};
  if (b.on && board.cards[b.on]) {
    if (b.left !== undefined) set[`${b.on}.hp_left`] = b.left;
    if (b.kind === 'ko') set[`${b.on}.fallen`] = true;
  }
  if (b.seat && b.n) {
    if (HAND[b.kind]) set[`${b.seat}.hand_size`] = Math.max(0, board[b.seat].hand_size + HAND[b.kind]! * b.n);
    if (b.kind === 'prize') set[`${b.seat}.prizes_left`] = board[b.seat].prizes_left - b.n;
  }
  const last = b.kind === 'prize' && !!b.seat && !!b.n && board[b.seat].prizes_left <= b.n;
  // Cards the other side lays open are gone once the next thing begins (`Fx.tsx`): time to know them by.
  const open = b.seat === 'foe' && !!b.arts?.length && /^(find|recover|discard)$/.test(b.kind);
  return { ...raw, kind: b.kind, set, ...(last && { last }), ...(open && { lasts: 1.7 }), ...(b.kind === 'counters' && b.by && { lasts: 0.4 }), ...((b.kind === 'ko' || b.kind === 'prize') && !still() && { lasts: 1.6 }), ...(b.kind === 'strike' && { lasts: still() ? 0.2 : strikeOf(b.name, b.type).lasts, acts: true, down: true }) };
}
