/** What a move would make of a thing is marked on it, and the arrow that says "it comes back" only where it does. */
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Here, type Play } from '../here';
import { Thing } from './things';

afterEach(cleanup);

const none = () => undefined;
function marked(from: string, to: string | null): boolean {
  const play = {
    table: { beat: null, coming: null }, hold: null, aim: null, gathered: new Set(), standing: () => 'spot', card: none, bind: () => none,
    preview: { move: { source: 'gear' }, fate: () => ({ kind: to === null ? 'leaves' : 'moves', from, to }) },
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Thing id="card" /></Here.Provider>);
  return container.querySelector('.t-fate[data-kind=moves]') !== null;
}

// SCP's Broken Auction sells a card of the hand: a large arrow that says "back" stood on it (2026-12-24).
it('says of what stands on the table that it goes back, and never of a card that leaves the hand', () => {
  expect([marked('you.table', 'you.hand'), marked('you.hand', 'you.graveyard'), marked('you.hand', null)]).toEqual([true, false, false]);
});
