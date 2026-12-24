/** What goes on with what went before: the answer to an attack with the blow, and what they do again and again in one breath. Pure. */
import type { Step } from '../../types';
import type { FinanceBoard } from './types';

type Steps = readonly Step<FinanceBoard>[];

/** Parts of the pace: from their third attack on each more of them that steps forward takes no longer than this, and each more that borrows. */
const FORWARD = 0.06, BORROWS = 0.11, KNOWN = 2;

export const goesOn = (step: Step<FinanceBoard>, last: Step<FinanceBoard>, steps: Steps): true | number | undefined => {
  if (/^(fight|block|unblock)$/.test(last.kind) && /^(block|done)$/.test(step.kind)) return true; // who blocks swings in, and it falls
  if (step.by !== 'foe' || last.by !== 'foe' || step.kind !== last.kind) return undefined;
  // 26 times a drum in three matches, and a second for each Debt (2026-12-24).
  if (step.kind === 'borrow') return BORROWS;
  return step.kind === 'send' && steps.filter((s) => s.by === 'foe' && s.kind === 'fight' && s.n < step.n).length >= KNOWN ? FORWARD : undefined;
};

/** The how manieth it is of what they do in one breath: 0 for one by itself, and for the first. */
export function nthIn(step: Step<FinanceBoard>, steps: Steps): number {
  let n = 0;
  while (steps[step.n - n - 1] && typeof goesOn(steps[step.n - n], steps[step.n - n - 1], steps) === 'number') n++;
  return n;
}
