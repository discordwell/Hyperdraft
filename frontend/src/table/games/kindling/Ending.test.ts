/** The lanterns of the last page hang beside whoever won: over the face of a vast winner nobody could read them, nor see it. */
import { expect, it } from 'vitest';
import { hung } from './Ending';
import { measure } from './figures';
import { usePlanOfWindow } from './layout';
import type { Card, KinBoard, Size } from './types';
import { renderHook } from '@testing-library/react';

const plan = renderHook(() => usePlanOfWindow()).result.current;
const board = (form: string, size: Size) => ({ you: { front: 'a' }, foe: { front: 'a' }, cards: { a: { kind: 'creature', name: '', form, size } as unknown as Card } }) as unknown as KinBoard;

it.each([['furnace', 'vast'], ['finale', 'vast'], ['coinfang', 'grown'], ['stormchaser', 'grown'], ['sizzle', 'small']] as const)('hangs no lantern over %s', (form, size) => {
  for (const [won, words] of [[true, 'You won'], [false, 'You lost'], [false, 'Storm lost']] as const) {
    const { lines, cell, top, moved } = hung(words, plan, won, board(form, size));
    const [x, feet] = plan.half[won ? 'you' : 'foe'].front, tall = plan.half.you.tall[size], wide = tall * measure(form).r;
    const middle = (won ? 0.636 : 0.364) * plan.w + moved, half = (Math.max(...lines.map((l) => l.replace(' ', '').length)) * cell) / 2, low = top + (1.76 + 1.41 * (lines.length - 1)) * cell;
    const beside = Math.abs(x - middle) > half + wide / 2, over = low <= feet - tall + 1;
    expect(beside || over, `${words}: ${lines.join('/')} ${cell.toFixed()} at ${top.toFixed()}`).toBe(true);
    expect(cell).toBeGreaterThanOrEqual(64);
    expect(low).toBeLessThanOrEqual(318.5);
    expect(lines.join(' ')).toBe(words);
  }
});
