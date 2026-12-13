/**
 * SCPGameView with the real useSCPGame hook: refusals, gated verbs, Contain at
 * threshold, the ending, the no-match screens and `?` on /scp.
 *
 * The socket is mocked as connected and silent, so the board renders from the
 * store's `scp` payload; the match API is mocked so actions and the route
 * bootstrap can answer or refuse.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

const api = vi.hoisted(() => ({
  getState: vi.fn(),
  submitAction: vi.fn(),
}));

vi.mock('../services/api', () => ({ matchAPI: api }));

import { SCPGameView } from './SCPGameView';
import { RulesSheet } from '../components/lab/RulesSheet';
import { useGameStore } from '../stores/gameStore';

type Raw = Record<string, unknown>;

const TARGETS = { containment: 6, liberation: 7, breach: 24 };

function handCard(id: string, name: string, extra: Raw = {}): Raw {
  return { id, name, hidden: false, kind: 'SCP_ANOMALY', text: '', cost: 0, threshold: 4, value: 2, trap: false, ...extra };
}

function cell(advancement: number, threshold?: number): Raw {
  return {
    id: 1,
    anomaly: {
      id: 'a1', advancement, name: 'SCP-0863 Anomalous Specimen', hidden: false,
      ...(threshold === undefined ? {} : { threshold }),
    },
    layers: [],
  };
}

function seat(faction: 'foundation' | 'insurgency', extra: Raw = {}): Raw {
  return {
    faction, credits: 5, ap: 4, containment_points: 0, liberation_points: 0, total_breach: 0, exposed: 0,
    cells: [], centrals: { hq: [], research: [], archives: [] }, rig: [], assets: [],
    hand: null, hand_count: 5, deck_count: 30, discard_count: 0, identity: null, ...extra,
  };
}

/** The server's `scp` payload for the human Foundation (alice) against the bot. */
function scp(over: { me?: Raw; top?: Raw } = {}): Raw {
  return {
    foundation_id: 'alice', insurgency_id: 'bot', viewer_faction: 'foundation', active_player: 'alice',
    your_turn: true, game_over: false, winner: null, win_reason: null,
    targets: TARGETS, foundation_reachable: 20,
    me: seat('foundation', {
      identity: 'Site-19 Command',
      hand: [
        handCard('h1', 'Blast Door', { kind: 'SCP_LAYER', ltype: 'barrier', strength: 4, rez: 4 }),
        handCard('h2', 'SCP-169 Containment Leviathan', { cost: 2, threshold: 5, value: 3 }),
      ],
      cells: [cell(4, 4)],
      ...over.me,
    }),
    opponent: seat('insurgency', { identity: 'Black Queen Cell' }),
    ...over.top,
  };
}

function gameState(payload: Raw | null, gameMode = 'scp'): GameState {
  return { match_id: 'm1', game_mode: gameMode, players: {}, scp: payload } as unknown as GameState;
}

function Where() {
  const location = useLocation();
  return <div data-testid="where">{location.pathname}</div>;
}

function renderAt(path: string) {
  const page = <><SCPGameView /><RulesSheet /><Where /></>;
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/game/:matchId/scp" element={page} />
        <Route path="/scp" element={page} />
        <Route path="/draft" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
}

// happy-dom's `window.localStorage` has no methods, and the store saves the
// connection there, so each test gets an in-memory Storage.
function installLocalStorage() {
  const items = new Map<string, string>();
  const storage: Storage = {
    get length() { return items.size; },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (i) => Array.from(items.keys())[i] ?? null,
    removeItem: (key) => { items.delete(key); },
    setItem: (key, value) => { items.set(key, String(value)); },
  };
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
}

function liveMatch(payload: Raw) {
  useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: gameState(payload) });
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const reasonOf = (el: HTMLElement) => el.closest('[title]')?.getAttribute('title') ?? null;

beforeEach(() => {
  installLocalStorage();
  useGameStore.setState({ matchId: null, playerId: null, gameState: null });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('SCPGameView refusals and moves in flight', () => {
  it('shows the server reason after a refused Draw, until the next accepted move', async () => {
    liveMatch(scp());
    api.submitAction
      .mockResolvedValueOnce({ success: false, message: 'Not your turn to act' })
      .mockResolvedValueOnce({
        success: true, message: 'Action accepted', new_state: gameState(scp({ me: { credits: 7, ap: 3 } })),
      });
    renderAt('/game/m1/scp');
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.click(button('Draw'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Not your turn to act');

    fireEvent.click(button(/^Gain/));
    expect(await screen.findByText('⌑ 7')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(api.submitAction).toHaveBeenCalledTimes(2);
  });

  it('sends one request for clicks made before the first response', async () => {
    liveMatch(scp());
    let answer: (value: unknown) => void = () => {};
    api.submitAction.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    renderAt('/game/m1/scp');

    fireEvent.click(button(/^Gain/));
    fireEvent.click(button(/^Gain/));
    fireEvent.click(button(/End Turn/));
    expect(api.submitAction).toHaveBeenCalledTimes(1);

    answer({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    await waitFor(() => expect(button(/^Gain/)).toBeEnabled());
  });
});

describe('SCPGameView gated verbs', () => {
  it('disables Gain, Draw, Play, advance and contain at 0 actions, with "No actions left"', () => {
    liveMatch(scp({ me: { ap: 0 } }));
    renderAt('/game/m1/scp');
    fireEvent.click(button(/Blast Door/));

    for (const name of [/^Gain/, 'Draw', /^Play/, 'advance', 'contain']) {
      expect(button(name)).toBeDisabled();
      expect(reasonOf(button(name))).toBe('No actions left');
    }
  });

  it('disables Play and advance with "Insufficient credits" when Funding is short', () => {
    liveMatch(scp({ me: { credits: 0, cells: [cell(1, 4)] } }));
    renderAt('/game/m1/scp');

    fireEvent.click(button(/Blast Door/));
    expect(button(/^Play/)).toBeEnabled();

    fireEvent.click(button(/Containment Leviathan/));
    expect(button(/^Play/)).toBeDisabled();
    expect(reasonOf(button(/^Play/))).toBe('Insufficient credits');
    expect(button('advance')).toBeDisabled();
    expect(reasonOf(button('advance'))).toBe('Insufficient credits');
  });

  it('offers contain only once heat reaches the threshold, and reads heat as 3/4', () => {
    liveMatch(scp({ me: { cells: [cell(3, 4)] } }));
    renderAt('/game/m1/scp');
    expect(screen.getByText('heat 3/4')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'contain' })).toBeNull();

    act(() => liveMatch(scp({ me: { cells: [cell(4, 4)] } })));
    expect(screen.getByText('heat 4/4')).toBeInTheDocument();
    expect(button('contain')).toBeEnabled();
  });

  it('offers no contain for an anomaly whose threshold it was not sent', () => {
    liveMatch(scp({ me: { cells: [cell(5)] } }));
    renderAt('/game/m1/scp');
    expect(screen.getByText('heat 5')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'contain' })).toBeNull();
  });
});

describe('SCPGameView ending', () => {
  // Targets other than the engine's, so the sentence is seen to take its number from the state.
  const ending = { containment: 5, liberation: 8, breach: 20 };

  it.each([
    ['containment', 'alice', 'You win. The Foundation contained 5 points.'],
    ['liberation', 'bot', 'You lose. The Insurgency freed 8 points.'],
    ['total_breach', 'bot', 'You lose. Total Breach reached 20.'],
    ['burnout', 'alice', 'You win. The Insurgency took damage with no cards in hand.'],
    ['foundation_collapse', 'bot', 'You lose. The Foundation can no longer reach 5 Containment.'],
  ])('names the winner and the cause in words for %s', (reason, winner, line) => {
    liveMatch(scp({ top: { game_over: true, your_turn: false, winner, win_reason: reason, targets: ending } }));
    renderAt('/game/m1/scp');

    expect(screen.getByRole('status').textContent).toBe(line);
    expect(screen.getByText('Game over')).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('_');
    const said = `${screen.getByText('Game over').textContent} ${screen.getByRole('status').textContent}`;
    for (const code of ['containment', 'liberation', 'total_breach', 'burnout', 'foundation_collapse']) {
      expect(said).not.toMatch(new RegExp(`\\b${code}\\b`));
    }
  });
});

describe('SCPGameView with no match', () => {
  it('says "No match open." at /scp with an empty store, and goes back to Draft', () => {
    renderAt('/scp');
    expect(screen.getByText('No match open.')).toBeInTheDocument();
    expect(button(/Back to HYPERDRAFT main/)).toHaveTextContent('← Home');

    fireEvent.click(button('Back to Draft'));
    expect(screen.getByTestId('where')).toHaveTextContent('/draft');
  });

  it('says "No match open." at /scp when the store holds another game', () => {
    useGameStore.setState({ matchId: 'mc1', playerId: 'alice', gameState: gameState(null, 'minecraft') });
    renderAt('/scp');
    expect(screen.getByText('No match open.')).toBeInTheDocument();
    expect(button('Back to Draft')).toBeInTheDocument();
  });

  it('says "Match not found." when the server has no such match', async () => {
    api.getState.mockRejectedValue(new Error('404'));
    renderAt('/game/gone/scp');
    expect(await screen.findByText('Match not found.')).toBeInTheDocument();
    expect(button('Back to Draft')).toBeInTheDocument();
    expect(button(/Back to HYPERDRAFT main/)).toHaveTextContent('← Home');
    expect(api.getState).toHaveBeenCalledWith('gone');
  });

  it('keeps "Connecting…" and "← Home" for a route match whose socket has not answered', async () => {
    api.getState.mockResolvedValue(gameState(scp()));
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: null });
    renderAt('/game/m1/scp');
    await waitFor(() => expect(api.getState).toHaveBeenCalledWith('m1'));
    expect(screen.getByText('Connecting…')).toBeInTheDocument();
    expect(button(/Back to HYPERDRAFT main/)).toHaveTextContent('← Home');
    expect(screen.queryByRole('button', { name: 'Back to Draft' })).toBeNull();
  });

  // The store restores the last match from localStorage, so a reload skips the route bootstrap.
  it('says "Match not found." on a reload of a match the server no longer has', async () => {
    api.getState.mockRejectedValue(new Error('404'));
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: null });
    renderAt('/game/m1/scp');
    expect(await screen.findByText('Match not found.')).toBeInTheDocument();
    expect(button('Back to Draft')).toBeInTheDocument();
  });

  it('says "No match open." at /scp when the saved match is gone', async () => {
    api.getState.mockRejectedValue(new Error('404'));
    useGameStore.setState({ matchId: 'old', playerId: 'alice', gameState: null });
    renderAt('/scp');
    expect(await screen.findByText('No match open.')).toBeInTheDocument();
    expect(api.getState).toHaveBeenCalledWith('old');
  });

  it('opens the SCP rules sheet with ? on /scp', () => {
    renderAt('/scp');
    fireEvent.keyDown(document, { key: '?' });
    expect(screen.getByRole('dialog', { name: 'SCP: Subvert rules sheet' })).toBeInTheDocument();
  });
});
