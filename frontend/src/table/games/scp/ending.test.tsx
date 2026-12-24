/** The last page of a match that was won shows what won it. */
import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Page } from '../../types';
import { Ending } from './Ending';
import type { Scp } from './types';

const said = vi.hoisted(() => vi.fn());
vi.mock('../../audio', async (real) => ({ ...(await real<object>()), say: said }));
const recorded = import.meta.glob<Record<'won' | 'lost', Page<Scp>>>('../../recorded/last/scp.json', { import: 'default' });

/** The guards' last page, as it comes or as somebody returns to it. */
async function lastPage(of: 'won' | 'lost', seen = false) {
  said.mockClear();
  const { steps, over } = (await recorded['../../recorded/last/scp.json']())[of], { board } = steps[steps.length - 1];
  const page = render(<Ending won={over!.won} words="" cause="" told={null} did={null} story={null} record={null} again={<i />} decks={null} back={<i />} seen={seen} board={board} table={null as never} />);
  const hung = [...page.container.querySelectorAll('.scp-end-loot > span')].map((el) => Number(el.querySelector('b')!.textContent));
  return { hung, board, heard: said.mock.calls.filter(([voice]) => voice === 'kept').length };
}

// "Your loot is worth 9 points", on an empty wall (2026-12-24).
it('hangs up every monster that was won, one after the other, and they come to the score', async () => {
  const { hung, board, heard } = await lastPage('won');
  expect(hung).toHaveLength(board.you.won.length);
  expect(hung.reduce((sum, n) => sum + n, 0)).toBe(board.you.score);
  expect(heard).toBe(hung.length);
});

it('is silent when somebody comes back to it, and has nothing on the wall of a match that was lost', async () => {
  const again = await lastPage('won', true);
  expect(again.hung.length).toBeGreaterThan(0);
  expect(again.heard).toBe(0);
  expect((await lastPage('lost')).hung).toEqual([]);
});
