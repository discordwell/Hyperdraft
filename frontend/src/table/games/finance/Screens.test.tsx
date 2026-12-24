import { render } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { Deck } from '../../types';
import { Leads } from './Screens';

const said = vi.hoisted(() => vi.fn());
vi.mock('../../audio', async (real) => ({ ...(await real<object>()), say: said }));
beforeEach(() => said.mockClear());

it('a deck that is chosen is answered once: whoever leads it goes up and hangs over the street', () => {
  const at = (art: string) => <Leads deck={{ art } as Deck} yours />;
  const { rerender, container } = render(at('charging-bull'));
  expect(said).not.toHaveBeenCalled(); // the page is opened, nothing is chosen
  rerender(at('grizzly'));
  expect(said.mock.calls.map(([voice]) => voice)).toEqual(['airl']);
  expect(container.querySelector('img')!.src).toContain('grizzly');
  rerender(at('grizzly'));
  expect(said).toHaveBeenCalledTimes(1);
});
