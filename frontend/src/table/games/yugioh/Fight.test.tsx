/** What stands beside a life while a move is looked at. */
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { DuelBoard } from './types';
import { useLoss } from './Fight';

const side = { monsters: [null], backs: [null], hand: [], life: 8000 };
function lossOf(kind: string): string {
  const Shown = () => <>{useLoss('you')?.by ?? 'nothing'}</>;
  const play = {
    board: { you: side, foe: side, cards: {}, clashes: {}, chain: [], moment: null } as unknown as DuelBoard, table: { beats: [], coming: null }, aimed: null, sent: null,
    preview: { move: { kind }, sure: false, change: () => ({ by: -1500 }) },
  } as unknown as Play;
  const { container, unmount } = render(<Here.Provider value={play}><Shown /></Here.Provider>), said = container.textContent!;
  unmount();
  return said;
}

/** 2026-12-24: a guess was right, and while the card turned over "-1500" stood in red beside the life of who had guessed. */
it('says nothing beside your life of what a guess would cost if it were wrong', () => {
  expect(lossOf('guess')).toBe('nothing');
  expect(lossOf('play')).toBe('-1500'); // what a card costs is said as ever
});
