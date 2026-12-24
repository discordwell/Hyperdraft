import { render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { Gauge, Item } from './Bench';
import type { Hall } from './layout';
import type { Card, Clankers } from './types';

afterEach(() => { document.body.innerHTML = ''; });
const card = (name: string, cost: number) => ({ name, kind: 'chassis', text: '', art: '/x/it.png', printed_cost: cost, cost, power: 1, body: 1 }) as unknown as Card;

/** 2026-12-23 (the critic): compute 0, a card lifted, and 5, 2, 3, 4, 3 stood there as bright as what can be paid. */
it('while a card is held the others that cannot be paid stay grey, and also while a move is on its way', () => {
  const moves = [{ kind: 'send', source: 'r', targets: [], why_not: null }, { kind: 'build', source: 'dear', targets: [], why_not: 'It costs 5, you have 1' }, { kind: 'build', source: 'cheap', targets: [], why_not: null }];
  const shown = (hold: object | null, all: object[]) => {
    const standing = (id: string) => (hold ? null : id === 'dear' ? 'no' : 'use');
    const play = { standing, hold, board: { you: { compute: 3 } }, table: { yours: true, moves: all } } as unknown as Play;
    return <Here.Provider value={play}>{['dear', 'cheap'].map((id) => <Item key={id} id={id} card={card(id, 1)} i={0} box={{ w: 90, h: 90 }} />)}</Here.Provider>;
  };
  const page = render(shown(null, moves)), grey = () => [...page.container.querySelectorAll('.clk-item')].map((e) => e.hasAttribute('data-off'));
  expect(grey()).toEqual([true, false]);
  page.rerender(shown({ source: 'r', picked: [] }, moves));
  expect(grey()).toEqual([true, false]);
  page.rerender(shown(null, []));
  expect(grey()).toEqual([true, false]);
});

/** 2026-12-24 (the critic): grey was who has attacked and also what cannot be paid. */
it('a price that cannot be paid is red, and what does not go now for another reason is grey', () => {
  const board = { you: { compute: 2 } }, play = { standing: () => 'no', hold: null, preview: null, board, table: { yours: true, moves: [3, 2].map((cost) => ({ source: `c${cost}`, why_not: 'Not now' })) } } as unknown as Play;
  const { container } = render(<Here.Provider value={play}>{[3, 2].map((cost) => <Item key={cost} id={`c${cost}`} card={card(`c${cost}`, cost)} i={0} box={{ w: 90, h: 90 }} />)}</Here.Provider>);
  const glass = [...container.querySelectorAll('.clk-price svg circle:nth-of-type(2)')].map((e) => e.getAttribute('fill'));
  expect(glass).toEqual(['url(#clk-glass-poor)', 'url(#clk-glass-off)']);
});

/** 2026-12-24 (the critic): a program held over the place it may go to, and the two others stood there at 3 and 1, as before; it makes them cheaper. */
it('while a program is held, what the others will cost stands on them in chalk', () => {
  const cards = { a: card('a', 3), b: card('b', 1) }, move = (kind: string) => ({ kind, source: 'g', targets: [] });
  const shown = (preview: object | null) => <Here.Provider value={{ standing: () => 'use', preview, table: { yours: true, moves: [] } } as unknown as Play}>{(['a', 'b'] as const).map((id) => <Item key={id} id={id} card={cards[id]} i={0} box={{ w: 90, h: 90 }} />)}</Here.Provider>;
  const page = render(shown(null)), then = () => [...page.container.querySelectorAll<HTMLElement>('.clk-price')].map((e) => e.dataset.then), rings = () => page.container.querySelectorAll('.clk-price .clk-ring').length;
  expect([then(), rings()]).toEqual([[undefined, undefined], 0]);
  const board = { cards: { a: card('a', 2), b: card('b', 1) } };
  page.rerender(shown({ board, move: move('run') }));
  expect([then(), rings()]).toEqual([['2', undefined], 1]);
  page.rerender(shown({ board, move: move('end') })); // that they are dear again next turn is no news
  expect(rings()).toBe(0);
});

/** 2026-12-23 (the critic): the dial said its number twice, and what compute is it did not say. */
it('the dial has its numbers in its name, and says what compute is', () => {
  const board = { active: 'you', phase: 'building', you: { compute: 1, compute_next_turn: 4 } } as unknown as Clankers;
  const { container } = render(<Here.Provider value={{ preview: null, table: { coming: null, beats: [] } } as unknown as Play}><Gauge board={board} hall={{ s: 1, phone: false } as Hall} /></Here.Provider>);
  const dial = container.querySelector<HTMLElement>('.clk-gauge')!;
  expect(dial.getAttribute('aria-label')).toBe('1 compute left, 4 next turn');
  expect(dial.dataset.say).toBe('1 compute left, 4 next turn. It pays for everything, and what you do not spend is gone.');
});
