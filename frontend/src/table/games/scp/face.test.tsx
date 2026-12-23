import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import game from './index';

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
