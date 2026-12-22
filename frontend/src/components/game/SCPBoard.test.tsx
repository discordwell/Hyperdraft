/** The board on which a match of the older SCP is watched: it says why the match ended, and offers no move. */
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import type { GameState } from '../../types';
import { SCPBoard } from './SCPBoard';

const seat = (faction: string, extra = {}) => ({
  faction, credits: 5, ap: 4, containment_points: 0, liberation_points: 0, total_breach: 0, exposed: 0, cells: [], centrals: { hq: [], research: [], archives: [] },
  rig: [], assets: [], hand: null, hand_count: 5, hand_limit: 5, deck_count: 30, discard_count: 0, identity: null, contained: [], ...extra,
});

it('names the cause in words and draws no control', () => {
  const scp = {
    foundation_id: 'alice', insurgency_id: 'bot', viewer_faction: null, active_player: 'alice', your_turn: false, game_over: true, winner: 'bot', win_reason: 'foundation_collapse',
    targets: { containment: 6, liberation: 7, breach: 24 }, foundation_reachable: null, run: null, opponent: seat('insurgency'),
    me: seat('foundation', {
      cells: [{ id: 1, anomaly: { id: 'a1', advancement: 4, name: 'SCP-0863 Anomalous Specimen', hidden: false, threshold: 4, value: 2, trap: false, text: '' }, layers: [{ id: 'l1', name: 'Blast Door', rezzed: true, hidden: false, ltype: 'barrier', strength: 4, rez: 4, text: 'End the run.' }] }],
      assets: [{ id: 's1', name: 'Site Director', hidden: false, kind: 'SCP_ASSET', text: 'Draw a card.', cost: 2 }],
    }),
  };
  render(<MemoryRouter><SCPBoard gameState={{ match_id: 'm1', game_mode: 'scp', scp } as unknown as GameState} /></MemoryRouter>);
  expect(screen.getByRole('status')).toHaveTextContent('Game over. The Foundation can no longer reach 6 Containment.');
  expect(document.body.textContent).not.toContain('foundation_collapse');
  expect(document.querySelector('[data-card="a1"]')).not.toBeNull();
  expect(document.querySelector('[data-card="l1"]')).not.toBeNull();
  expect(screen.queryAllByRole('button')).toEqual([]);
});
