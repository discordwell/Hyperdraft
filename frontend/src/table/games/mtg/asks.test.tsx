/** Where a question stands (the critic, 2026-12-24): it lay on the hand it asked about, and the search jumped to the edge of the table as it was answered. */
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { MagicBoard } from '../../magic';
import type { Move } from '../../types';
import { Ask, askedAt } from './Board';
import { layout } from './layout';

vi.mock('./Face', () => ({ Face: () => null }));
afterEach(cleanup);

const side = (more: object = {}) => ({ id: 'p', life: 20, hand: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], ...more });
const board = (more: object = {}) => ({ you: side({ hand: ['shock'], creatures: ['cub'], lands: ['swamp'] }), foe: side({ creatures: ['elf'] }), stack: [], combat: null, cards: { hoof: { name: 'Craterhoof Behemoth' } }, ...more }) as unknown as MagicBoard;
const ask = (...cards: string[]) => ({ ask: { kind: 'choice', prompt: 'Which', source: null, picked: [], options: cards.map((card) => ({ card })) } });

it('it never lies on what it asks about', () => {
  const at = (more: object) => askedAt(board(more), false);
  expect(at(ask())).toBe('between'); // "Discard a card" or "Pay 3 life"
  expect(at(ask('shock'))).toBe('between');
  expect(at(ask('swamp'))).toBe('aside'); // over the hand of a phone
  expect(at({ ...ask('shock'), stack: [{ id: 's', card: null }] })).toBe('above'); // what is on its way lies between the rows
});

it('answered it stays where it is until it goes, whatever happens on the table meanwhile', () => {
  const move = { id: 'choose:hoof', kind: 'choose', label: 'Take it', source: null, targets: ['hoof'], placement: null, x: null, why_not: null } as unknown as Move, none = () => undefined, l = layout(1728, 894);
  const play = (table: object, b = board(ask('hoof'))) => ({ game: {}, table: { moves: [move], yours: true, busy: false, ...table }, board: b, card: (id: string) => b.cards[id], el: none, rest: none, make: none, bind: () => none, pointer: { current: {} }, pressedAt: { current: {} }, aimed: null, hold: null }) as unknown as Play;
  const shown = (p: Play, at: ReturnType<typeof askedAt>) => <Here.Provider value={p}><div className="ty"><Ask l={l} at={at} free={1200} /></div></Here.Provider>;
  const page = render(shown(play({}), 'middle')), stands = () => page.container.querySelector<HTMLElement>('.ty-ask')?.dataset.stands, wide = () => page.container.querySelector<HTMLElement>('.ty-offer')?.style.getPropertyValue('--one');
  const was = [stands(), wide()];
  expect(was[0]).toBe('middle');
  page.rerender(shown(play({ yours: false, busy: true }, board({ ask: null, stack: [{ id: 's', card: null }] })), 'aside'));
  expect([stands(), wide()]).toEqual(was);
  page.rerender(shown(play({ yours: false }, board({ ask: null })), 'aside'));
  expect(stands()).toBeUndefined();
});
