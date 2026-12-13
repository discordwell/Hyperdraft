/**
 * MCGameView: the end screen and the Menu's leave check.
 *
 * The socket hook is mocked so the view renders from a fixture state; the
 * match API is mocked so Rematch can be followed to the new match's route.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState, PlayerData } from '../types';

let mockState: GameState | null = null;

vi.mock('../hooks/useMinecraftGame', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../hooks/useMinecraftGame')>();
  return {
    ...actual,
    useMinecraftGame: () => ({
      gameState: mockState,
      matchId: 'm1',
      playerId: 'alice',
      isConnected: true,
      myPlayer: mockState?.players.alice ?? null,
      opponentId: 'bob',
      opponentPlayer: mockState?.players.bob ?? null,
      myMobs: [],
      opponentMobs: [],
      isMyTurn: () => true,
      canPlayCard: () => false,
      canUseMob: () => false,
      canBlockMob: () => false,
      playCard: vi.fn(),
      mineWithWorker: vi.fn(),
      avatarMine: vi.fn(),
      avatarExplore: vi.fn(),
      avatarAttack: vi.fn(),
      attack: vi.fn(),
      declareBlockers: vi.fn(),
      endTurn: vi.fn(),
      sendMulliganDecision: vi.fn(),
      modeState: actual.readMinecraftModeState(mockState),
      refusal: null,
      dismissRefusal: vi.fn(),
      setError: vi.fn(),
      error: null,
    }),
  };
});

const api = vi.hoisted(() => ({
  create: vi.fn(),
  start: vi.fn(),
  getState: vi.fn(),
}));

vi.mock('../services/api', () => ({ matchAPI: api }));

import { MCGameView } from './MCGameView';
import { useGameStore } from '../stores/gameStore';

function player(id: string, name: string, extra: Partial<PlayerData> = {}): PlayerData {
  return {
    id,
    name,
    life: 20,
    has_lost: false,
    hand_size: 4,
    library_size: 20,
    mc_materials: { wood: 0, stone: 0, iron: 0, redstone: 0, diamond: 0 },
    mc_avatar_gear: {},
    mc_avatar_action_used: false,
    ...extra,
  };
}

function state(overrides: Partial<GameState> = {}, players?: Record<string, PlayerData>): GameState {
  return {
    match_id: 'm1',
    turn_number: 9,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: 'alice',
    priority_player: 'alice',
    players: players ?? { alice: player('alice', 'Alice'), bob: player('bob', 'AI Opponent') },
    battlefield: [],
    stack: [],
    pending_triggers: [],
    hand: [],
    graveyard: { alice: [], bob: [] },
    legal_actions: [],
    is_game_over: false,
    winner: null,
    game_mode: 'minecraft',
    minecraft_day_phase: 'day',
    minecraft_grid: {},
    minecraft_biomes: { alice: [], bob: [] },
    minecraft_combat: {},
    ...overrides,
  } as GameState;
}

function Where() {
  const location = useLocation();
  return <div data-testid="where">{location.pathname}</div>;
}

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/game/m1/mc']}>
      <Routes>
        <Route path="/game/:matchId/mc" element={<><MCGameView /><Where /></>} />
        <Route path="/draft" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
}

const where = () => screen.getByTestId('where').textContent;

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

beforeEach(() => {
  installLocalStorage();
  useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: null });
});

afterEach(() => {
  mockState = null;
  vi.clearAllMocks();
});

describe('MCGameView end screen', () => {
  it('names the winner, the cause and both HP when the game is over', () => {
    mockState = state({ is_game_over: true, winner: 'alice' }, {
      alice: player('alice', 'Alice', { life: 18 }),
      bob: player('bob', 'AI Opponent', { life: -2, has_lost: true }),
    });
    renderView();

    const dialog = screen.getByRole('dialog', { name: 'You win' });
    expect(dialog).toHaveTextContent('AI Opponent dropped to 0 HP.');
    expect(dialog).toHaveTextContent('You 18 HP');
    expect(dialog).toHaveTextContent('AI Opponent 0 HP');
    expect(screen.getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to Draft' })).toBeInTheDocument();
  });

  it('says the loss came from oil counters when the loser still had HP and cards', () => {
    mockState = state({
      is_game_over: true,
      winner: 'bob',
      mode_state: { oil: { alice: 5, bob: 0 }, oil_to_lose: 5, attack: {}, avatar: {} },
    }, {
      alice: player('alice', 'Alice', { life: 8, has_lost: true }),
      bob: player('bob', 'AI Opponent'),
    });
    renderView();

    const dialog = screen.getByRole('dialog', { name: 'AI Opponent wins' });
    expect(dialog).toHaveTextContent('You reached 5 oil counters.');
  });

  it('says the loss came from an empty deck when the loser had no card to draw', () => {
    mockState = state({ is_game_over: true, winner: 'alice' }, {
      alice: player('alice', 'Alice'),
      bob: player('bob', 'AI Opponent', { life: 12, library_size: 0, has_lost: true }),
    });
    renderView();

    expect(screen.getByRole('dialog', { name: 'You win' })).toHaveTextContent('AI Opponent had no card to draw.');
  });

  it('shows no end screen while the match is live', () => {
    mockState = state();
    renderView();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('goes back to the Draft on Back to Draft and on Escape', () => {
    mockState = state({ is_game_over: true, winner: 'alice' });
    const { unmount } = renderView();
    fireEvent.click(screen.getByRole('button', { name: 'Back to Draft' }));
    expect(where()).toBe('/draft');
    unmount();

    renderView();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(where()).toBe('/draft');
  });

  it('keeps Tab on its two buttons', () => {
    mockState = state({ is_game_over: true, winner: 'alice' });
    renderView();
    const rematch = screen.getByRole('button', { name: 'Rematch' });
    const back = screen.getByRole('button', { name: 'Back to Draft' });

    expect(rematch).toHaveFocus();
    fireEvent.keyDown(rematch, { key: 'Tab' });
    expect(back).toHaveFocus();
    fireEvent.keyDown(back, { key: 'Tab' });
    expect(rematch).toHaveFocus();
  });

  it('starts a new Minecraft match on Rematch and opens it', async () => {
    mockState = state({ is_game_over: true, winner: 'alice' });
    api.create.mockResolvedValue({ match_id: 'm2', player_id: 'alice2' });
    api.start.mockResolvedValue({ status: 'started', match_id: 'm2' });
    api.getState.mockResolvedValue(state({ match_id: 'm2' }));
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    await waitFor(() => expect(where()).toBe('/game/m2/mc'));

    expect(api.create).toHaveBeenCalledWith(expect.objectContaining({
      mode: 'human_vs_bot',
      game_mode: 'minecraft',
      player_name: 'Alice',
    }));
    expect(api.start).toHaveBeenCalledWith('m2');
    expect(useGameStore.getState().matchId).toBe('m2');
    expect(useGameStore.getState().playerId).toBe('alice2');
  });
});

describe('MCGameView Rematch', () => {
  it("posts the state's match_config, so the rematch keeps the difficulty and decks", async () => {
    const matchConfig = {
      mode: 'human_vs_bot',
      game_mode: 'minecraft',
      player_name: 'Alice',
      ai_difficulty: 'hard',
      player_deck_id: 'miner',
      ai_deck_id: 'trial_chambers',
    } as GameState['match_config'];
    mockState = state({ is_game_over: true, winner: 'alice', match_config: matchConfig });
    api.create.mockResolvedValue({ match_id: 'm2', player_id: 'alice2' });
    api.start.mockResolvedValue({ status: 'started', match_id: 'm2' });
    api.getState.mockResolvedValue(state({ match_id: 'm2' }));
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    await waitFor(() => expect(where()).toBe('/game/m2/mc'));

    expect(api.create).toHaveBeenCalledWith(matchConfig);
  });
});

describe('MCGameView Menu', () => {
  it('asks before leaving a live match', () => {
    mockState = state();
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(where()).toBe('/game/m1/mc');
    expect(screen.getByText('Leave the match?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Stay' }));
    expect(screen.queryByText('Leave the match?')).not.toBeInTheDocument();
    expect(where()).toBe('/game/m1/mc');

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(where()).toBe('/draft');
  });
});
