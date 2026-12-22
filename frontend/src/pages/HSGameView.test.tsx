/**
 * HSGameView on the real click path: hero power, the end overlay and the
 * header turn. The socket is stubbed; every REST call goes through a mocked
 * fetch so the request bodies the server would receive can be read. The
 * person's moves are the offers the state carries (`mode_state.legal`).
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { HSGameView } from './HSGameView';

const ME = 'p-me';
const BOT = 'p-bot';

function hsState(over: Partial<GameState> = {}): GameState {
  return {
    match_id: 'm-1',
    turn_number: 7,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: ME,
    priority_player: ME,
    players: {
      [ME]: {
        id: ME, name: 'Ada', life: 30, max_life: 30, has_lost: false,
        hand_size: 0, library_size: 20, hero_id: 'h-me',
        mana_crystals: 4, mana_crystals_available: 4,
        hero_power_name: 'Fireblast', hero_power_cost: 2,
        hero_power_text: 'Deal 1 damage.', hero_power_used: false,
      },
      [BOT]: {
        id: BOT, name: 'AI Opponent', life: 30, max_life: 30, has_lost: false,
        hand_size: 4, library_size: 20, hero_id: 'h-bot',
      },
    },
    battlefield: [],
    stack: [],
    hand: [],
    graveyard: {},
    legal_actions: [],
    combat: null,
    is_game_over: false,
    winner: null,
    game_mode: 'hearthstone',
    variant: 'riftclash',
    mode_state: {
      legal: [
        { id: 'hero_power', type: 'HS_HERO_POWER', label: 'Use hero power: Fireblast', request: { action_type: 'HS_HERO_POWER' } },
        { id: 'end_turn', type: 'HS_END_TURN', label: 'End turn', request: { action_type: 'HS_END_TURN' } },
      ],
      costs: {},
      refusals: {},
    },
    ...over,
  } as GameState;
}

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

let fetchMock: ReturnType<typeof vi.fn>;

function bodyOf(urlPart: string) {
  const call = fetchMock.mock.calls.find(([url]) => String(url).includes(urlPart));
  return call ? JSON.parse(String((call[1] as RequestInit).body)) : undefined;
}

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/game/m-1/hs']}>
      <Routes>
        <Route path="/game/:matchId/hs" element={<HSGameView />} />
        <Route path="/draft" element={<div>Draft page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

/** happy-dom's `window.localStorage` has no methods; the store saves the
 *  connection there, so give it an in-memory Storage. */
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

beforeEach(() => {
  installLocalStorage();
  useGameStore.setState({ matchId: 'm-1', playerId: ME, gameState: hsState() });
  fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith('/match/create')) return jsonResponse({ match_id: 'm-2', player_id: 'p-me2', status: 'created' });
    if (url.endsWith('/match/m-2/start')) return jsonResponse({ status: 'started', match_id: 'm-2' });
    if (url.includes('/match/m-2/state')) {
      return jsonResponse(hsState({ match_id: 'm-2', turn_number: 1, active_player: 'p-me2' }));
    }
    return jsonResponse({ success: true, message: 'Action accepted', new_state: null });
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
});

describe('HSGameView', () => {
  it('sends the hero power as its offer’s request, with no DOM event in it', async () => {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Fireblast/ }));
    // Once the click event rode along as a target and JSON.stringify threw
    // "Converting circular structure to JSON" before any request.
    expect(useGameStore.getState().ui.error).toBeNull();

    await waitFor(() => expect(bodyOf('/match/m-1/action')).toBeDefined());
    expect(bodyOf('/match/m-1/action')).toEqual({ action_type: 'HS_HERO_POWER', player_id: ME });
  });

  it('shows a refused move’s reason at its control, not in the sidebar', async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ success: false, message: 'Hero Power already used this turn', events: [] }));
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Fireblast/ }));

    const note = await screen.findByRole('alert');
    expect(note).toHaveTextContent('Hero Power already used this turn');
    expect(screen.getByRole('button', { name: /Fireblast/ }).parentElement).toContainElement(note);
    expect(useGameStore.getState().ui.error).toBeNull();
  });

  it('shows the turn number in the header', () => {
    renderView();
    expect(screen.getByText(/TURN 7/)).toBeInTheDocument();
  });

  it('ends with Rematch and Back to Draft, and Escape goes to the Draft page', async () => {
    // The server offers nothing once the game is over.
    useGameStore.setState({ gameState: hsState({ is_game_over: true, winner: ME, mode_state: { legal: [] } }) });
    renderView();

    const dialog = screen.getByRole('dialog', { name: 'Victory!' });
    expect(within(dialog).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Back to Draft' })).toBeInTheDocument();
    // Nothing behind the overlay is live.
    expect(screen.getByRole('button', { name: 'End Turn' })).toBeDisabled();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });

  it('Back to Draft leaves a lost game', async () => {
    useGameStore.setState({ gameState: hsState({ is_game_over: true, winner: BOT }) });
    renderView();

    const dialog = screen.getByRole('dialog', { name: 'Defeat' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Back to Draft' }));
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });

  it('Rematch starts a new Hearthstone match in the same variant and opens it', async () => {
    useGameStore.setState({ gameState: hsState({ is_game_over: true, winner: BOT }) });
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));

    await waitFor(() => expect(useGameStore.getState().matchId).toBe('m-2'));
    expect(bodyOf('/match/create')).toMatchObject({
      mode: 'human_vs_bot',
      game_mode: 'hearthstone',
      variant: 'riftclash',
      player_name: 'Ada',
    });
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/match/m-2/start'))).toBe(true);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(useGameStore.getState().playerId).toBe('p-me2');
    // The new match's board, not the Draft page the URL guard falls back to.
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
    expect(screen.getByText(/MATCH M-2/)).toBeInTheDocument();
  });

  it('Rematch replays the match that was made: its variant, hero class and difficulty', async () => {
    const made = {
      mode: 'human_vs_bot', game_mode: 'hearthstone', variant: 'riftclash', hero_class: 'Cryomancer',
      ultra_agent: null, ultra_model: null, player_deck: [], player_deck_id: null, player_name: 'Ada',
      ai_difficulty: 'hard', ai_deck: [], ai_deck_id: null,
    } as unknown as GameState['match_config'];
    useGameStore.setState({ gameState: hsState({ is_game_over: true, winner: BOT, match_config: made }) });
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));

    await waitFor(() => expect(useGameStore.getState().matchId).toBe('m-2'));
    expect(bodyOf('/match/create')).toEqual(made);
  });
});

describe('HSGameView concede', () => {
  // The coordinator, 2026-12-15: one question, the layout's, and the game's end says "You conceded".
  const made = { mode: 'human_vs_bot', game_mode: 'hearthstone', variant: 'riftclash', ai_difficulty: 'hard' } as unknown as GameState['match_config'];
  const spyOnConfirm = () => vi.spyOn(window, 'confirm').mockReturnValue(true);
  let confirmSpy: ReturnType<typeof spyOnConfirm>;
  const concedes = () => fetchMock.mock.calls.filter(([url]) => String(url).includes('/concede'));

  beforeEach(() => {
    confirmSpy = spyOnConfirm();
    useGameStore.setState({ gameState: hsState({ match_config: made }) });
  });
  afterEach(() => confirmSpy.mockRestore());

  /** Concede, which asks once, then the question's answer. */
  function concedeBy(answer: 'Leave' | 'Stay') {
    renderView();
    fireEvent.click(screen.getByRole('button', { name: 'Concede' }));
    expect(screen.getAllByRole('alertdialog', { name: 'Leave the match?' })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: answer }));
  }

  it('asks "Leave the match?" once and no native question', async () => {
    concedeBy('Leave');
    await screen.findByRole('dialog', { name: 'You lose' });
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('Leave concedes this match for this person, once', async () => {
    concedeBy('Leave');
    await screen.findByRole('dialog', { name: 'You lose' });
    expect(concedes().map(([url]) => String(url))).toEqual(['/api/match/m-1/concede?player_id=p-me']);
  });

  it('ends on "You lose", "You conceded", with Rematch and Back to Draft, and stays until Back to Draft', async () => {
    concedeBy('Leave');
    const end = await screen.findByRole('dialog', { name: 'You lose' });
    expect(end).toHaveTextContent('You conceded');
    expect(end).toHaveTextContent(/Your Health\s*30/);
    expect(end).toHaveTextContent(/AI Opponent's Health\s*30/);
    expect(end).toHaveTextContent(/Turn\s*7/);
    expect(screen.queryByRole('dialog', { name: 'Defeat' })).not.toBeInTheDocument();
    expect(within(end).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
    fireEvent.click(within(end).getByRole('button', { name: 'Back to Draft' }));
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });

  it('Stay sends nothing and keeps the match', () => {
    concedeBy('Stay');
    expect(concedes()).toHaveLength(0);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });

  it('shows a refused concede\'s message, no end, and stays on the match', async () => {
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ detail: 'Match not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } }));
    concedeBy('Leave');
    expect(await screen.findByText('Match not found')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });

  it('after a game that ended without a concede, ← Lab leaves at once without the question', async () => {
    useGameStore.setState({ gameState: hsState({ is_game_over: true, winner: BOT, mode_state: { legal: [] } }) });
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /← Lab/ }));
    expect(screen.queryByRole('alertdialog', { name: 'Leave the match?' })).not.toBeInTheDocument();
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });
});
