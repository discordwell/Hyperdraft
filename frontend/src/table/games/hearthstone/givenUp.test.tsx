/** A match given up in the middle of a turn: the red "-13" at a hero's life, what the next turn could take, stood on the last page (2026-12-24). */
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import ends from '../../recorded/last/hearthstone.json';
import type { Page } from '../../types';
import type { Hearthstone } from './types';

afterEach(() => vi.unstubAllGlobals());

const { lost } = ends as unknown as { lost: Page<Hearthstone> }, last = lost.steps[lost.steps.length - 1];
const side = (life: number) => ({ life, armor: 0, threat: 13 });
const stands = { ...last.board!, phase: 'main', you: { ...last.board!.you, ...side(22) }, foe: { ...last.board!.foe, ...side(17) } };
async function sit(over: Page['over']) {
  const page = { ...lost, over, steps: [{ ...last, n: 0, beats: [], board: stands }], last: 0, turn: over ? null : 'you' }; // no turn of theirs: the page would ask again and again
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  markIntro('hearthstone');
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
}

it('what the next turn could take stands at both heroes while the match goes on', async () => {
  await sit(null);
  await vi.waitFor(() => expect(document.querySelectorAll('.hs-threat')).toHaveLength(2), { timeout: 9000 });
}, 15_000);

it('and at none on the last page', async () => {
  await sit({ won: false, cause: 'conceded', turns: 0, broke: false });
  await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 9000 });
  expect(document.querySelectorAll('.hs-hero')).toHaveLength(2);
  expect(document.querySelectorAll('.hs-threat')).toHaveLength(0);
}, 15_000);
