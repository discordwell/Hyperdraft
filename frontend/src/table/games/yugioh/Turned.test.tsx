/** A card of the hand whose painting has not come yet lies there with its back up, and turns over when it has (2026-12-25: five empty boards were dealt on the very first visit). */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { HandCard } from './Board';

afterEach(() => {
  cleanup();
  delete (HTMLImageElement.prototype as Partial<HTMLImageElement>).decode;
});

it('shows its back until its painting is here, and then its face', async () => {
  let here = () => {};
  Object.assign(HTMLImageElement.prototype, { decode: () => new Promise<void>((come) => { here = come; }) });
  const card = { name: 'Lava Golem', kind: 'monster', art: 'ygo/102380.jpg', atk: 3000, answers: [], yours: true };
  const play = { card: () => card, table: { yours: false, moves: [] } } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><HandCard id="golem" /></Here.Provider>), seen = () => [!!container.querySelector('.yg-spiral'), !!container.querySelector('img'), container.textContent];
  expect(seen()).toEqual([true, false, '']);
  await act(async () => here());
  expect(seen()).toEqual([false, true, '3000']);
});
