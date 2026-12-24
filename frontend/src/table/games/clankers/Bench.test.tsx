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
    const play = { standing, hold, table: { yours: true, moves: all } } as unknown as Play;
    return <Here.Provider value={play}>{['dear', 'cheap'].map((id) => <Item key={id} id={id} card={card(id, 1)} i={0} box={{ w: 90, h: 90 }} />)}</Here.Provider>;
  };
  const page = render(shown(null, moves)), grey = () => [...page.container.querySelectorAll('.clk-item')].map((e) => e.hasAttribute('data-off'));
  expect(grey()).toEqual([true, false]);
  page.rerender(shown({ source: 'r', picked: [] }, moves));
  expect(grey()).toEqual([true, false]);
  page.rerender(shown(null, []));
  expect(grey()).toEqual([true, false]);
});

/** 2026-12-23 (the critic): the dial said its number twice, and what compute is it did not say. */
it('the dial has its numbers in its name, and says what compute is', () => {
  const board = { active: 'you', phase: 'building', you: { compute: 1, compute_next_turn: 4 } } as unknown as Clankers;
  const { container } = render(<Here.Provider value={{ preview: null, table: { coming: null, beats: [] } } as unknown as Play}><Gauge board={board} hall={{ s: 1, phone: false } as Hall} /></Here.Provider>);
  const dial = container.querySelector<HTMLElement>('.clk-gauge')!;
  expect(dial.getAttribute('aria-label')).toBe('1 compute left, 4 next turn');
  expect(dial.dataset.say).toBe('1 compute left, 4 next turn. It pays for everything, and what you do not spend is gone.');
});
