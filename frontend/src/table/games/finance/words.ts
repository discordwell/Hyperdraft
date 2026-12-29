/** How moves are said, and which of them is on the big button. */
import type { Move, Step } from '../../types';
import type { Table } from '../../useTable';
import type { FinanceBoard } from './types';

const can = (m: Move) => m.why_not === null;

/** The attack that is lined up, the blocks, the opening hand; and when none of these waits, the end of the turn. */
export const endMove = (moves: Move[]): Move | undefined =>
  moves.find((m) => m.kind === 'fight' && can(m)) ?? moves.find((m) => m.kind === 'done' || m.kind === 'keep') ?? moves.find((m) => m.kind === 'end');

/** What the big button does now, also while a move of yours is on its way or still being shown: the bell stays where it is, to be pressed. */
export function bellMove({ yours, moves, page, steps, step, lookingBack }: Pick<Table, 'yours' | 'moves' | 'page' | 'steps' | 'step' | 'lookingBack'>): Move | undefined {
  const own = !lookingBack && page?.turn === 'you' && steps.slice((step?.n ?? 0) + 1).every((s) => s.by === 'you');
  return endMove(yours || !own ? moves : page.moves);
}

export function endWord(move: Move, board: FinanceBoard): string {
  if (move.kind === 'fight') return 'Attack';
  if (move.kind === 'done') {
    const n = Object.keys(board.attack?.blocks ?? {}).length;
    return n > 1 ? `Block with ${n}` : n ? 'Block' : 'Let it come';
  }
  if (move.kind === 'keep') return board.swapping.length ? `Swap ${board.swapping.length}` : 'Keep all';
  return 'End turn';
}

const VERBS: [RegExp, string][] = [
  [/^Play /, 'plays '], [/^Put /, 'puts '], [/^Lay /, 'lays '], [/^Lays /, 'lays '], [/^Borrow /, 'borrows '], [/^Repay /, 'repays '], [/^Use /, 'uses '], [/^Line up /, 'lines up '],
  [/^Call /, 'calls '], [/^Attack with /, 'attacks with '], [/^Block /, 'blocks '], [/^Takes? /, 'takes '],
  [/^Let it come/, 'lets it come'], [/^End the turn and pay (\d+) Capital.*/, 'ends the turn for $1 Capital'], [/^End the turn/, 'ends the turn'],
  [/^Keep this hand/, 'keeps the hand'], [/^Keep /, 'keeps '], [/^Swap (\d+) and begin/, 'swaps $1'], [/^Swap /, 'swaps '], [/^Looks /, 'looks '],
];
export function tell(step: Step): string {
  if (step.kind === 'done' && step.by === 'foe' && /^Block/.test(step.label)) return ''; // each of their blocks has had a line of its own (2026-12-29)
  const verb = VERBS.find(([from]) => from.test(step.label));
  return verb ? step.label.replace(verb[0], verb[1]) : step.label;
}
