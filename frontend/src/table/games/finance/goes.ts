/** What goes on with what went before: the answer to an attack with the blow, and what they do again and again in one breath. Pure. */
import type { Step } from '../../types';
import { LARGE_LOAN } from './blow';
import type { FinanceBoard } from './types';

type Steps = readonly Step<FinanceBoard>[];

/** Parts of the pace: from a side's third attack on each more of it that steps forward takes no longer than this, and each more that borrows. */
const FORWARD = 0.06, BORROWS = 0.11, KNOWN = 2;

const owes = (at: Step<FinanceBoard>, by: Step<FinanceBoard>): number => at.board.cards[by.source ?? '']?.debt ?? 0;
export const goesOn = (step: Step<FinanceBoard>, last: Step<FinanceBoard>, steps: Steps): true | number | undefined => {
  if (/^(fight|block|unblock)$/.test(last.kind) && /^(block|done)$/.test(step.kind)) return true; // who blocks swings in, and it falls
  if (step.by === null || step.by !== last.by || step.kind !== last.kind) return undefined; // yours are told only while your AI plays them
  // 26 times a drum in three matches, and a second for each Debt (2026-12-24).
  if (step.kind === 'borrow') return owes(step, step) - owes(last, step) >= LARGE_LOAN ? undefined : BORROWS; // a large one is seen by itself (`Loans` in Blows.tsx)
  return step.kind === 'send' && steps.filter((s) => s.by === step.by && s.kind === 'fight' && s.n < step.n).length >= KNOWN ? FORWARD : undefined;
};

/** The how manieth it is of what a side does in one breath: 0 for one by itself, and for the first. */
export function nthIn(step: Step<FinanceBoard>, steps: Steps): number {
  let n = 0;
  while (steps[step.n - n - 1] && typeof goesOn(steps[step.n - n], steps[step.n - n - 1], steps) === 'number') n++;
  return n;
}
