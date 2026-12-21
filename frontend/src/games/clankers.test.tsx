/**
 * The Clankers page on its real path: the game store → useClankersGame →
 * projectClankersState → ClankersBoardInner. The socket is stubbed and the
 * action endpoint is mocked; everything else is the shipped code.
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ClankersGame from './clankers';
import { useGameStore } from '../stores/gameStore';
import { matchAPI } from '../services/api';
import type { GameState } from '../types';

vi.mock('../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));
vi.mock('../services/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../services/api')>();
  return { ...real, matchAPI: { ...real.matchAPI, submitAction: vi.fn() } };
});

const submitAction = vi.mocked(matchAPI.submitAction);
const PASS = { name: /^(pass|end turn)/ };

// ── Fixtures in the server's shape (session.py _serialize_clankers_state) ──

type Payload = Record<string, unknown>;

function chassis(overrides: Payload = {}): Payload {
  return {
    id: 'c1',
    name: 'Bulwark Frame',
    base_power: 3,
    base_integrity: 6,
    effective_power: 3,
    effective_integrity: 6,
    damage: 0,
    tapped: false,
    weapon_slots: 2,
    add_on_slots: 3,
    attached_parts: [],
    text: '',
    ...overrides,
  };
}

function side(overrides: Payload = {}): Payload {
  return {
    workshop_integrity: 25,
    compute_pool: 4,
    compute_cap: 10,
    scrap_pool: 0,
    hand: [],
    hand_size: 0,
    library_size: 50,
    scrap_heap_size: 0,
    floor: { chassis: [], solo_parts: [] },
    structures: [],
    core: { id: 'core', name: 'FORGE-Δ', text: '' },
    ...overrides,
  };
}

function serverState({
  clankers = {},
  me = {},
  opp = {},
  top = {},
}: {
  clankers?: Payload;
  me?: Payload;
  opp?: Payload;
  top?: Partial<GameState>;
} = {}): GameState {
  return {
    match_id: 'm1',
    is_game_over: false,
    winner: null,
    clankers: {
      turn_number: 3,
      phase: 'assemble',
      active_player: 'me',
      active_player_id: 'p1',
      deathclock_active: false,
      deathclock_turn: 0,
      player: side(me),
      opponent: side({ core: { id: 'core2', name: 'ETHOS-7', text: '' }, ...opp }),
      ...clankers,
    },
    ...top,
  } as unknown as GameState;
}

function openMatch(state: GameState | null) {
  useGameStore.setState({ matchId: 'm1', playerId: 'p1', gameState: state });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <ClankersGame />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useGameStore.setState((s) => ({
    matchId: null,
    playerId: null,
    gameState: null,
    ui: { ...s.ui, error: null },
  }));
  submitAction.mockReset();
});

describe('Clankers page', () => {
  it('shows an empty state with a way back to Draft when no match is open', () => {
    renderPage();
    expect(screen.getByText('No Clankers match is open in this browser.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Draft' })).toHaveAttribute('href', '/draft');
    expect(screen.queryByLabelText('Your area')).not.toBeInTheDocument();
    expect(screen.queryByText('Iron Frame')).not.toBeInTheDocument();
  });

  // The board had no way off a live match but the browser's Back button.
  it('leaves a live match for Draft through the header, after the one question', () => {
    openMatch(serverState());
    render(
      <MemoryRouter initialEntries={['/game/m1/clankers']}>
        <Routes>
          <Route path="/game/:matchId/clankers" element={<ClankersGame />} />
          <Route path="/draft" element={<div>the rack</div>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /← Lab/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(screen.getByText('the rack')).toBeInTheDocument();
  });

  it('shows the end overlay when the top-level state says the game is over', () => {
    openMatch(serverState({
      top: { is_game_over: true, winner: 'p1' },
      opp: { workshop_integrity: 0 },
    }));
    renderPage();
    const overlay = screen.getByRole('dialog', { name: 'Game over' });
    expect(overlay).toHaveTextContent('You won');
    expect(overlay).toHaveTextContent('ETHOS-7 0');
    expect(screen.getByRole('link', { name: 'Back to Draft' })).toHaveAttribute('href', '/draft');
  });

  it('names the bot as winner when the viewer lost', () => {
    openMatch(serverState({
      top: { is_game_over: true, winner: 'p2' },
      me: { workshop_integrity: 0 },
    }));
    renderPage();
    expect(screen.getByRole('dialog', { name: 'Game over' })).toHaveTextContent('You lost');
  });

  it('shows the server power and integrity once, with no bonus added on top', () => {
    // Bulwark Frame 3/6 carrying +3 and +2 power parts and a +2 integrity
    // add-on: the server says 8/8. A client sum on top would read 13/10.
    openMatch(serverState({
      me: {
        floor: {
          chassis: [chassis({
            effective_power: 8,
            effective_integrity: 8,
            attached_parts: [
              { id: 'w1', name: 'Bolt-Driver Mk-II', kind: 'Weapon', power_bonus: 3, integrity_bonus: 0, tapped: false, text: '' },
              { id: 'a1', name: 'Tungsten Carapace', kind: 'Add-On', power_bonus: 2, integrity_bonus: 2, tapped: false, text: '' },
            ],
          })],
          solo_parts: [],
        },
      },
    }));
    renderPage();
    const myArea = screen.getByLabelText('Your area');
    expect(myArea).toHaveTextContent('8/8');
    expect(myArea).not.toHaveTextContent('13/10');
  });

  it('shows a solo part with the server numbers, not a fixed 1/1', () => {
    openMatch(serverState({
      me: {
        floor: {
          chassis: [],
          solo_parts: [{ id: 'j1', name: 'Joybuzzer', kind: 'Weapon', power_bonus: 1, effective_power: 2, effective_integrity: 1, is_solo: true, text: '' }],
        },
      },
    }));
    renderPage();
    const myArea = screen.getByLabelText('Your area');
    expect(myArea).toHaveTextContent('2/1');
    expect(myArea).not.toHaveTextContent('bonus only when attached');
  });

  it('shows integrity with no invented maximum, the Core ability, and no 0 cost on installed cards', () => {
    openMatch(serverState({
      opp: {
        workshop_integrity: 24,
        core: { id: 'core2', name: 'BULWARK-9', text: 'At end of your turn, gain 1 scrap.' },
        floor: { chassis: [chassis()], solo_parts: [] },
        structures: [{ id: 's1', name: 'Foreman\'s Watch', kind: 'Part', power_bonus: 0, integrity_bonus: 0, tapped: false, text: '' }],
      },
    }));
    renderPage();
    const oppArea = screen.getByLabelText('Opponent area');
    expect(oppArea).not.toHaveTextContent('24/25');
    expect(oppArea).toHaveTextContent('At end of your turn, gain 1 scrap.');
    expect(screen.queryByTitle('Compute cost: 0')).not.toBeInTheDocument();
  });

  it('gives the deathclock damage the engine deals next', () => {
    // Three ticks dealt (2, 4, 8): the next one deals 16.
    openMatch(serverState({ clankers: { deathclock_active: true, deathclock_turn: 3 } }));
    renderPage();
    expect(screen.getByText(/CONTAINMENT FAILURE/)).toHaveTextContent('NEXT DAMAGE 16');
  });

  it('offers pass in Combat when no unit can attack', async () => {
    submitAction.mockResolvedValue({ success: true, message: 'Phase advanced', events: [] });
    openMatch(serverState({
      clankers: { phase: 'combat' },
      me: { floor: { chassis: [chassis({ tapped: true })], solo_parts: [] } },
    }));
    renderPage();
    expect(screen.queryByRole('button', { name: 'ATTACK' })).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', PASS));
    });
    expect(submitAction).toHaveBeenCalledWith('m1', { action_type: 'CLANKERS_END_PHASE', player_id: 'p1' });
  });

  it('lets a damaged, untapped chassis attack', () => {
    openMatch(serverState({
      clankers: { phase: 'combat' },
      me: { floor: { chassis: [chassis({ damage: 4 })], solo_parts: [] } },
    }));
    renderPage();
    expect(screen.getByRole('button', { name: 'ATTACK' })).toBeInTheDocument();
  });

  it('shows the server reason when an action is refused', async () => {
    submitAction.mockResolvedValue({ success: false, message: 'Not your turn to act', events: [] });
    openMatch(serverState());
    renderPage();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', PASS));
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Not your turn to act');

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the reason of a request the server rejects outright', async () => {
    submitAction.mockRejectedValue(new Error('Game is finished'));
    openMatch(serverState({ clankers: { phase: 'reassemble' } }));
    renderPage();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', PASS));
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Game is finished');
  });
});
