/** How moves are said, and which of them is on the big button. */
import type { Move, Step } from '../../types';
import type { FinanceBoard } from './types';

const can = (m: Move) => m.why_not === null;

/** The attack that is lined up, the blocks, the opening hand; and when none of these waits, the end of the turn. */
export const endMove = (moves: Move[]): Move | undefined =>
  moves.find((m) => m.kind === 'fight' && can(m)) ?? moves.find((m) => m.kind === 'done' || m.kind === 'keep') ?? moves.find((m) => m.kind === 'end');

export function endWord(move: Move, board: FinanceBoard): string {
  if (move.kind === 'fight') return 'Attack';
  if (move.kind === 'done') return Object.keys(board.attack?.blocks ?? {}).length ? 'Let it come' : 'No block';
  if (move.kind === 'keep') return board.swapping.length ? `Swap ${board.swapping.length}` : 'Keep all';
  return 'End turn';
}

const VERBS: [RegExp, string][] = [
  [/^Play /, 'plays '], [/^Put /, 'puts '], [/^Lay /, 'lays '], [/^Lays /, 'lays '], [/^Borrow /, 'borrows '], [/^Repay /, 'repays '], [/^Use /, 'uses '], [/^Line up /, 'lines up '],
  [/^Call /, 'calls '], [/^Attack with /, 'attacks with '], [/^Block nothing/, 'blocks nothing'], [/^Block /, 'blocks '], [/^Takes? /, 'takes '],
  [/^Let the blocks stand/, 'lets the blocks stand'], [/^End the turn and pay (\d+) Capital.*/, 'ends the turn and pays $1 Capital'], [/^End the turn/, 'ends the turn'],
  [/^Keep this hand/, 'keeps the hand'], [/^Keep /, 'keeps '], [/^Swap (\d+) and begin/, 'swaps $1'], [/^Swap /, 'swaps '], [/^Looks /, 'looks '],
];
export function tell(step: Step): string {
  const verb = VERBS.find(([from]) => from.test(step.label));
  return verb ? step.label.replace(verb[0], verb[1]) : step.label;
}
