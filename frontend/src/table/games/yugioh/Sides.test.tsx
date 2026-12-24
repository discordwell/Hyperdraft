import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import recorded from '../../recorded/yugioh-scenes.json';
import { courtOf } from './layout';
import { Piles } from './Sides';
import { Place3 } from './Slab';

/** 2026-12-24: on a phone the number of the banished cards lay over the middle of the Frog who could come out of the graveyard, and a finger on him opened those. */
it.each([['stands beside whoever can come out of the pile', true], ['hangs at the head of the pile where nobody does', false]])('the number of the banished cards %s', (_, comes) => {
  const court = courtOf(390, 800), { board, moves } = recorded.frog, you = { ...board.you, banished: ['Sangan'] }, { left, top, width, height } = court.grave.you;
  const play = {
    board: { ...board, you }, table: { moves: comes ? moves : [], yours: true, steps: [] }, zone: () => [], things: () => ({}), bind: () => () => {}, open: () => false, gathered: new Set(), asked: { spots: new Map(), whole: [] },
    hold: null, sent: null, card: (id: string) => board.cards[id as keyof typeof board.cards], standing: () => null, game: {}, fires: null,
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={court}><Piles side="you" /></Place3.Provider></Here.Provider>);
  const heads = container.querySelector<HTMLElement>('.yg-heads')!; // it hangs to the left of where it is put
  expect(!!container.querySelector('.yg-rises')).toBe(comes);
  expect([parseFloat(heads.style.left), parseFloat(heads.style.top)]).toEqual(comes ? [left, top + height] : [left + width, top]);
});
