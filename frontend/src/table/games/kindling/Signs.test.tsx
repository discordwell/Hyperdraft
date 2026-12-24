/** Every number and mark at a creature says itself what it means, on both sides, in front and on the bench. On a phone the paw of their creature in front
 * said "Their front is empty": the finger got the place behind it (2026-12-23). And the log says what happened in words, not in accounts. */
import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { tellOf, toldAt } from '../../kit/signs';
import { insideOf } from '../../Log';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import type { Page, Step } from '../../types';

beforeAll(async () => { await loadGame('kindling'); markIntro('kindling'); }, 30_000);
afterEach(() => { vi.unstubAllGlobals(); Reflect.deleteProperty(document, 'elementsFromPoint'); });

const being = (name: string, more: object = {}) => ({
  name, form: name.toLowerCase(), kind: 'creature', size: 'small', art: '', text: '', health: 3, full_health: 4, lights: ['ember'], powers: [], haunts: [{ name: 'Claw', text: 'Its attacks do 1 more damage.' }],
  candles_if_it_falls: 1, attacks: [{ name: 'Spit', cost: 0, damage: 3, times: 1, text: '', says: `Its attack does 3: Spit 2, and 1 from Claw. It asks for no light. (${name})` }], burns: 2, marks: { burns: 'At the end of this turn it takes 2 damage.' }, ...more,
});
const side = (front: string, bench: string[]) => ({ candles: 4, front, bench, ghosts: [], hand_size: 1, deck: 9, used: [] });
const board = {
  turn: 2, whose: 'you', deciding: 'main', turn_of: 'you', no_attack_yet: false,
  you: { ...side('a1', ['a2']), hand: [], cards_to_feed: 2 }, foe: side('b1', ['b2']),
  cards: { a1: being('Sizzle', { powers_left: 1, marks: { burns: 'It burns.', power: 'Once a turn: draw a card. It still can this turn.' } }), a2: being('Twiglet'), b1: being('Cackle'), b2: being('Windup') },
};
const page = { id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'The Old Orchard' }, foe: { id: 'storm', name: 'Storm in a Jar' } }, last: 0,
  steps: [{ n: 0, by: null, kind: 'deal', label: 'deal', source: null, targets: [], placement: null, beats: [], undoes: null, board }], turn: 'you', ask: 'main', moves: [], undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null };

it('a heart, a paw and a mark are told by what they say, and not by the creature or the place behind them', async () => {
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelectorAll('.kin-being')).toHaveLength(4));
  const root = document.querySelector('.t-table')!, behind = document.querySelector('[data-place=front_foe], .kin-front')!;
  const told = (el: Element) => {
    document.elementsFromPoint = () => [el, el.closest('.kin-num')!, el.closest('.kin-at')!, el.closest('.kin-being')!, behind];
    const at = toldAt(root, 0, 0, true, (id) => id in board.cards);
    return at && 'sign' in at ? tellOf(at.sign).text : null;
  };
  for (const [id, name] of [['a1', 'Sizzle'], ['a2', 'Twiglet'], ['b1', 'Cackle'], ['b2', 'Windup']] as const) {
    const signs = [...document.querySelectorAll(`[data-thing=${id}] .kin-at`)];
    expect(signs).toHaveLength(id === 'a1' ? 5 : 4); // heart, paw, haunt, burn; and its power
    for (const s of signs) expect((s as HTMLElement).dataset.say, name).toMatch(/[.)]$/);
    expect(told(document.querySelector(`[data-thing=${id}] .kin-paw b`)!)).toBe(`Its attack does 3: Spit 2, and 1 from Claw. It asks for no light. (${name})`);
    expect(told(document.querySelector(`[data-thing=${id}] .kin-heart b`)!)).toBe(`3 of 4 health left. At 0 it falls, and one of ${id[0] === 'a' ? 'your' : 'their'} candles goes out.`);
  }
});

it('a move of theirs on a creature of yours is told to the one who reads the log', async () => {
  const game = (await loadGame('kindling'))!;
  const said = (by: string) => game.tell!({ ...page.steps[0], n: 1, by, kind: 'play', label: 'Play Firecracker on their Sizzle' } as unknown as Step, board as never);
  expect(said('foe')).toBe('plays Firecracker on your Sizzle');
  expect(said('you')).toBe('plays Firecracker on their Sizzle');
});

it('what else a move did is a sentence in the log, and never "lights 4 → 5"', async () => {
  const game = (await loadGame('kindling'))!, cards = { ...board.cards, x: { name: 'Temper', kind: 'charm', art: '', text: '' } };
  const step = (kind: string, more: object) => ({ ...page.steps[0], n: 1, by: 'you', kind, label: kind, board: { ...board, cards }, ...more }) as unknown as Step;
  const lines = (s: Step) => insideOf(s, { ...board, cards } as never, game, page as unknown as Page).map((l) => l.says);
  expect(lines(step('attack', { source: 'a1', targets: ['b1'], beats: [
    { kind: 'attack', who: 'you', id: 'a1', on: 'b1', n: 0 }, { kind: 'hurt', id: 'b1', by: 'a1', n: 3 }, { kind: 'hurt', id: 'b2', by: 'a1', n: 1 }, { kind: 'draw', who: 'foe' }, { kind: 'candles', who: 'foe', n: 1, left: 3 }] })))
    .toEqual(['Windup takes 1 damage', 'Storm in a Jar draws a card', 'One of their candles goes out']);
  expect(lines(step('feed', { source: 'x', placement: 'mouth_a1', beats: [{ kind: 'feed', who: 'you', id: 'x', to: 'a1' }, { kind: 'light', id: 'a1', lights: ['ember'] }] }))).toEqual([]);
  const eaten = { ...cards, g: { name: 'Ghost of Twiglet', kind: 'ghost', art: '', text: '', haunt: { name: 'Glow', text: '' } } };
  expect(insideOf(step('feed', { source: 'g', placement: 'mouth_a1', beats: [{ kind: 'eat', who: 'you', id: 'g', to: 'a1' }] }), { ...board, cards: eaten } as never, game, page as unknown as Page).map((l) => l.says)).toEqual(['Sizzle has Glow now']);
  expect(insideOf(step('grow', { source: 'a1', beats: [{ kind: 'eat', who: 'you', id: 'g', to: 'a1' }] }), { ...board, cards: eaten } as never, game, page as unknown as Page).map((l) => l.says)).toEqual(['Sizzle is fed the ghost of Twiglet and has Glow now']);
});
