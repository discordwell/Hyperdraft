/**
 * The Magic GameView on the real click path. The socket hook is stubbed and
 * every REST call goes through a mocked fetch, so the request bodies the
 * server would receive can be read.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { GameView } from './GameView';

const ME = 'p-me';
const BOT = 'p-bot';

function mtgState(over: Partial<GameState> = {}): GameState {
  return {
    match_id: 'm-1',
    turn_number: 5,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: ME,
    priority_player: ME,
    players: {
      [ME]: { id: ME, name: 'Human', life: 20, has_lost: false, hand_size: 0, library_size: 30 },
      [BOT]: { id: BOT, name: 'Bot', life: 20, has_lost: false, hand_size: 4, library_size: 30 },
    },
    battlefield: [],
    stack: [],
    pending_triggers: [],
    hand: [],
    graveyard: { [ME]: [], [BOT]: [] },
    legal_actions: [{ type: 'PASS', card_id: null, ability_id: null, source_id: null, description: 'Pass priority', requires_targets: false, requires_mana: false }],
    combat: null,
    is_game_over: false,
    winner: null,
    pending_choice: null,
    game_mode: 'mtg',
    game_log: [],
    ...over,
  } as GameState;
}

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

let fetchMock: ReturnType<typeof vi.fn>;
/** What the next /choice or /action answers; defaults to accepted with no state. */
let answer: Record<string, unknown>;

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/game/m-1']}>
      <Routes>
        <Route path="/game/:matchId" element={<GameView />} />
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

function start(state: GameState) {
  useGameStore.setState({ matchId: 'm-1', playerId: ME, isSpectator: false, gameState: state });
  useGameStore.getState().setAutoPassMode('off');
}

beforeEach(() => {
  installLocalStorage();
  answer = { success: true, message: 'Choice submitted', new_state: null };
  fetchMock = vi.fn(async () => jsonResponse(answer));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
});

describe('the header', () => {
  it('leaves a finished game without asking "Leave the match?"', async () => {
    start(mtgState({ is_game_over: true, winner: BOT, priority_player: null as unknown as string }));
    renderView();
    fireEvent.click(screen.getByRole('button', { name: '← Lab' }));
    expect(screen.queryByText('Leave the match?')).not.toBeInTheDocument();
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });

  it('asks "Leave the match?" during a live game', () => {
    start(mtgState());
    renderView();
    fireEvent.click(screen.getByRole('button', { name: '← Lab' }));
    expect(screen.getByText('Leave the match?')).toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });
});
