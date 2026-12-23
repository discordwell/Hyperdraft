/** A match by Magic's rules in the page, in both of its dresses: the drafted one and the eight decks'. */
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../Match';
import { markIntro } from '../memory';
import type { Move, Page } from '../types';
import type { Card, Item, MagicBoard, Side } from './index';

const side = (id: string, more: Partial<Side> = {}): Side => ({
  id, life: 20, hand: [], hand_size: 0, library: 30, top: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], mana: { total: 0 }, land_drop: false, ...more,
});
const card = (name: string, more: Partial<Card> = {}): Card => ({ name, line: 'Creature', text: '', types: ['Creature'], art: '', face: '', power: 1, toughness: 1, base: [1, 1], ...more });
const shot: Item = { id: 's1', card: 'gun', name: 'Goblin Bombardment', by: 'foe', kind: 'ability', text: '1 damage', targets: ['seer'], x: null };
const board = (more: Partial<MagicBoard> = {}): MagicBoard => ({
  turn: 6, active: 'foe', step: 'main1', you: side('p1', { creatures: ['seer'] }), foe: side('p2', { others: ['gun'] }), stack: [shot], combat: null,
  ask: { kind: 'respond', prompt: '', source: null, options: [], picked: [] }, stops: { hold: false, you: [], foe: [] },
  cards: { seer: card('Faerie Seer'), gun: card('Goblin Bombardment', { types: ['Enchantment'], line: 'Enchantment', power: undefined, toughness: undefined, base: undefined }) }, ...more,
});
const PASS: Move = { id: 'pass', label: 'Let Goblin Bombardment happen', kind: 'pass', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] };
const page = (game: string, b: MagicBoard, moves: Move[]): Page => ({
  id: 'm1', game, level: 'hard', decks: { you: { id: 'UB', name: 'Ninjas' }, foe: { id: 'BR', name: 'Bruno' } }, last: 0,
  steps: [{ n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board: b, beats: [], undoes: null }],
  turn: 'you', ask: b.ask!.kind, moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
});

let now: Page;
beforeEach(() => {
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(now)));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => setTimeout(() => f(performance.now()), 16));
});
afterEach(() => vi.unstubAllGlobals());

async function sit(game: string, b = board(), moves = [PASS]) {
  markIntro(game);
  now = page(game, b, moves);
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await screen.findAllByLabelText('Faerie Seer');
}

describe.each(['draft', 'mtg'])('%s, while it waits for your answer', (game) => {
  it('the line from their ability to your creature lies in no box of the board, which may be moved or filtered and would carry it off', async () => {
    await sit(game);
    await waitFor(() => expect(document.querySelector('.t-line[data-quiet]')).not.toBeNull());
    expect(document.querySelector('.t-line[data-quiet]')!.closest('.t-board')).toBeNull();
  });
});
