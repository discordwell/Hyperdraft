import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import game from './index';
import { Face } from './Face';
import type { Card } from './types';

it('has no coin in the corner of a door, which costs nothing to lay: its price stands beside its strength, behind a bar', () => {
  const cost = (card: object) => render(<Face id="k1" card={{ name: 'It', art: '', text: '', ...card } as Card} size="hand" />).container;
  const door = cost({ kind: 'door', door: 'wall', strength: 5, cost: 2 }), order = cost({ kind: 'order', cost: 2 });
  expect([door.querySelector('.scp-card-cost'), door.querySelector('.scp-door-price')?.textContent]).toEqual([null, '2']);
  expect([order.querySelector('.scp-card-cost')?.textContent, order.querySelector('.scp-door-price')]).toEqual(['2', null]);
});

/** The guards' chair, 2026-12-23: the thieves held a card up with the guards' own back on it, and it turned over into one of theirs. */
it('turns over a back of whoever holds the card up, and deals you your own', () => {
  const back = (you: string, size: 'large' | 'hand') => {
    const play = { board: { you: { side: you }, foe: { side: you === 'guards' ? 'thieves' : 'guards' } } } as unknown as Play;
    const { container } = render(<Here.Provider value={play}><game.Face id="?" card={undefined} size={size} /></Here.Provider>);
    return container.querySelector<HTMLElement>('.scp-card')!.dataset.side;
  };
  expect([back('guards', 'large'), back('guards', 'hand')]).toEqual(['thieves', 'guards']);
  expect([back('thieves', 'large'), back('thieves', 'hand')]).toEqual(['guards', 'thieves']);
});

/** critic-14a, 2026-12-24: a card came up out of the hand as an empty sheet, until the large painting had been fetched. */
it('has the painting of the hand under the large one, which may take a while to come', () => {
  const widths = (size: 'hand' | 'large') => [...render(<Face id="k1" card={{ name: 'It', art: 'scp/core/it.png', text: '', kind: 'crew', cost: 2 } as Card} size={size} />).container.querySelectorAll('.scp-card-art > img')].map((img) => /w=(\d+)/.exec(img.getAttribute('src')!)![1]);
  expect([widths('hand'), widths('large')]).toEqual([['160'], ['160', '320']]);
});
