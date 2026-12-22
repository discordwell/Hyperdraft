/**
 * DepthsGameView with the real useDepthsGame: what a person's Play and an
 * ability send, and a refusal on screen.
 *
 * The socket hook is mocked so the view renders from a fixture state; the
 * match API is mocked so each request can be read and answered.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PlayerData } from '../types';

vi.mock('../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

const api = vi.hoisted(() => ({
  submitAction: vi.fn(), getState: vi.fn(), concede: vi.fn(), create: vi.fn(), start: vi.fn(),
}));
vi.mock('../services/api', () => ({ matchAPI: api }));

import { DepthsGameView } from './DepthsGameView';
import { DRAFT } from '../routes';
import { useGameStore } from '../stores/gameStore';
import { useCardInspectorStore } from '../hooks/useCardInspector';

function player(id: string, extra: Partial<PlayerData> = {}): PlayerData {
  return {
    id, name: id, life: 25, has_lost: false, hand_size: 1, library_size: 20,
    tc: 3, sc: 3, tc_max: 5, sc_max: 5, flagship_id: null, ...extra,
  };
}

function card(id: string, name: string, types: string[], extra: Partial<CardData> = {}): CardData {
  return {
    id, name, domain: null, mana_cost: null, types, subtypes: [], power: null, toughness: null, text: '',
    tapped: false, counters: {}, damage: 0, controller: 'alice', owner: 'alice', depth_band: 'PERISCOPE', ...extra,
  } as CardData;
}

const reroute = card('d1', 'Battery Reroute', ['ENCHANTMENT']);
const raider = card('h1', 'Coastal Raider', ['DEPTHS_VESSEL'], { depths_cost: { tc: 2, sc: 0 } });

function state(me: Partial<PlayerData> = {}): GameState {
  return {
    match_id: 'm1', turn_number: 5, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: 'alice',
    priority_player: 'alice', players: { alice: player('alice', me), bob: player('bob') }, battlefield: [reroute],
    stack: [], hand: [raider], graveyard: { alice: [], bob: [] }, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'depths', depths_phase: 'PRECOMBAT_MAIN',
    mode_state: {
      depths_cards: {
        h1: { play: 'deploy', default_band: 'SURFACE', target: null },
        d1: { abilities: [{ index: 1, cost: { sc: 2 }, text: '{2S}: gain 1 TC', targets: 0, used: false }] },
      },
    },
  } as unknown as GameState;
}

function renderView(gameState: GameState) {
  act(() => {
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState });
  });
  return render(
    <MemoryRouter initialEntries={['/game/m1/depths']}>
      <Routes>
        <Route path="/game/:matchId/depths" element={<DepthsGameView />} />
        <Route path={DRAFT} element={<div>The Draft page</div>} />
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

beforeEach(installLocalStorage);

afterEach(() => {
  act(() => {
    useGameStore.setState({ matchId: null, playerId: null, gameState: null });
    useGameStore.getState().setError(null);
    useCardInspectorStore.getState().close();
  });
  vi.clearAllMocks();
});

const sent = () => api.submitAction.mock.calls.map(([, request]) => request);

describe('DepthsGameView', () => {
  it("shows the engine's reason when it refuses a Play, and clears it on the next move taken", async () => {
    api.submitAction.mockResolvedValueOnce({ success: false, message: 'Needs 2T 1S, you have 3T 0S' });
    renderView(state({ sc: 0 }));

    fireEvent.click(screen.getByText('Coastal Raider', { selector: 'div' }));
    await act(async () => {
      useCardInspectorStore.getState().actions[0].onClick();
    });

    expect(sent()[0]).toMatchObject({ action_type: 'DEPTHS_PLAY_CARD', card_id: 'h1', targets: [] });
    expect(useGameStore.getState().ui.error).toBe('Needs 2T 1S, you have 3T 0S');
    expect(screen.getByText('Needs 2T 1S, you have 3T 0S')).toBeTruthy();

    api.submitAction.mockResolvedValueOnce({ success: true, message: 'Turn ended' });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'End turn' }));
    });
    await waitFor(() => expect(screen.queryByText('Needs 2T 1S, you have 3T 0S')).toBeNull());
  });

  it('marks a card you cannot pay for as not playable', () => {
    renderView(state({ tc: 1 }));

    expect(screen.getByText('Coastal Raider', { selector: 'div' }).closest('button')!.className).toContain('opacity-50');
  });

  it("sends a Doctrine's ability by source and index", async () => {
    api.submitAction.mockResolvedValueOnce({ success: true, message: 'Ability activated' });
    renderView(state());

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '2S gain 1 TC' }));
    });

    expect(sent()[0]).toMatchObject({
      action_type: 'DEPTHS_ACTIVATE_ABILITY', source_id: 'd1', ability_index: 1, targets: [],
    });
    expect(sent()[0]).not.toHaveProperty('ability_id');
  });
});

describe('DepthsGameView refusals and X', () => {
  it("shows a refused play's reason beside the hand, not as a page banner", async () => {
    api.submitAction.mockResolvedValueOnce({ success: false, message: 'Needs 2T 1S, you have 3T 0S' });
    renderView(state({ sc: 0 }));

    // Played from the inspector: sent, and the engine's reason comes back.
    await act(async () => {
      fireEvent.click(screen.getByText('Coastal Raider', { selector: 'div' }));
      useCardInspectorStore.getState().actions[0].onClick();
    });

    const note = screen.getByRole('alert');
    expect(note.textContent).toBe('Needs 2T 1S, you have 3T 0S');
    expect(note.closest('footer')!.querySelector('[data-card="h1"]')).toBeTruthy();
  });

  it('asks X for a card whose cost has one, and sends it', async () => {
    api.submitAction.mockResolvedValueOnce({ success: true, message: 'Spell cast' });
    const plan = card('h2', 'Contingency Plan', ['INSTANT'], { depths_cost: { tc: 0, sc: 0, x: 'either' } as CardData['depths_cost'] });
    const withPlan = state({ tc: 2, sc: 1 });
    withPlan.hand = [plan];
    (withPlan.mode_state as { depths_cards: Record<string, unknown> }).depths_cards.h2 = { play: 'cast', target: null };
    renderView(withPlan);

    fireEvent.click(screen.getByText('Contingency Plan', { selector: 'div' }));
    act(() => useCardInspectorStore.getState().actions[0].onClick());
    expect(screen.getByRole('status').textContent).toBe('Choose X');
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    fireEvent.click(screen.getByRole('button', { name: 'More' }));
    // The pools pay at most 3.
    expect(screen.getByRole('button', { name: 'More' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Less' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    });

    expect(sent()).toEqual([expect.objectContaining({ action_type: 'DEPTHS_PLAY_CARD', card_id: 'h2', x_value: 2 })]);
  });

  it('lets Escape put the X back without sending', () => {
    const plan = card('h2', 'Contingency Plan', ['INSTANT'], { depths_cost: { tc: 0, sc: 0, x: 'either' } as CardData['depths_cost'] });
    const withPlan = state();
    withPlan.hand = [plan];
    (withPlan.mode_state as { depths_cards: Record<string, unknown> }).depths_cards.h2 = { play: 'cast', target: null };
    renderView(withPlan);

    fireEvent.click(screen.getByText('Contingency Plan', { selector: 'div' }));
    act(() => useCardInspectorStore.getState().actions[0].onClick());
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
    expect(sent()).toEqual([]);
  });
});

describe('DepthsGameView end screen', () => {
  function ended(cause: string, winner: string, loser: string, config: unknown = { mode: 'human_vs_bot', game_mode: 'depths' }) {
    const final = state();
    final.is_game_over = true;
    final.winner = winner;
    final.players.bob = player('bob', { name: 'AI Opponent', flagship_id: 'bob-flag' });
    final.players.alice = player('alice', { name: 'Human', flagship_id: 'alice-flag' });
    final.battlefield = [
      card('alice-flag', 'Human Flagship', ['DEPTHS_VESSEL'], { subtypes: ['Flagship'], toughness: 25, hull: 25, damage: cause === 'flagship_sunk' ? 25 : 4 }),
      card('bob-flag', 'AI Opponent Flagship', ['DEPTHS_VESSEL'], { subtypes: ['Flagship'], controller: 'bob', owner: 'bob', toughness: 25, hull: 25, damage: 9 }),
    ];
    (final.mode_state as Record<string, unknown>).depths_end = { winner, loser, cause };
    (final as { match_config?: unknown }).match_config = config;
    return final;
  }

  it.each([
    ['flagship_sunk', 'bob', 'alice', 'You lose', 'AI Opponent sank your Flagship'],
    ['empty_deck', 'alice', 'bob', 'You win', 'AI Opponent drew from an empty deck'],
    ['fleet_wiped', 'bob', 'alice', 'You lose', 'You have no Vessels left'],
    ['conceded', 'alice', 'bob', 'You win', 'AI Opponent conceded'],
  ])('names the cause of a %s end', (cause, winner, loser, heading, words) => {
    renderView(ended(cause, winner, loser));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading').textContent).toBe(heading);
    expect(within(dialog).getByText(words)).toBeTruthy();
    expect(within(dialog).getByText('Your hull').nextSibling?.textContent).toBe(cause === 'flagship_sunk' ? '0/25' : '21/25');
    expect(within(dialog).getByText("AI Opponent's hull").nextSibling?.textContent).toBe('16/25');
    expect(within(dialog).getByText('Turn').nextSibling?.textContent).toBe('5');
    expect(within(dialog).getByRole('button', { name: 'Rematch' })).toBeTruthy();
  });

  it('offers no Rematch without the match it came from, and Escape goes back to the Draft', () => {
    renderView(ended('flagship_sunk', 'bob', 'alice', null));

    expect(screen.queryByRole('button', { name: 'Rematch' })).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByText('The Draft page')).toBeTruthy();
  });

  it('starts the same match again from Rematch', async () => {
    const config = { mode: 'human_vs_bot', game_mode: 'depths', player_deck_id: 'SUBS_carrier' };
    api.create.mockResolvedValueOnce({ match_id: 'm2', player_id: 'alice2' });
    api.start.mockResolvedValueOnce({ status: 'started', match_id: 'm2' });
    api.getState.mockResolvedValueOnce({ ...state(), match_id: 'm2' });
    renderView(ended('flagship_sunk', 'bob', 'alice', config));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    });

    expect(api.create).toHaveBeenCalledWith(config);
    expect(useGameStore.getState().matchId).toBe('m2');
  });
});

describe('DepthsGameView fire', () => {
  it('offers no target to a Vessel with Defender, which never attacks', () => {
    // The walk met it: Listening Post was offered a target and the engine refused "defender keyword".
    const post = card('v1', 'Listening Post', ['DEPTHS_VESSEL'], { keywords: ['defender', 'silent_running'], power: 1, toughness: 3 });
    const raider = card('v2', 'Coastal Raider', ['DEPTHS_VESSEL'], { power: 3, toughness: 1, depth_band: 'SURFACE' });
    const ready = state();
    ready.battlefield = [post, raider];
    renderView(ready);

    fireEvent.click(screen.getByTitle('Listening Post — PERISCOPE'));
    expect(screen.getByRole('status').textContent).toBe('Your turn · Maneuver');

    fireEvent.click(screen.getByTitle('Coastal Raider — SURFACE'));
    expect(screen.getByRole('status').textContent).toBe('Pick a target');
  });
});

describe('DepthsGameView concede', () => {
  // The coordinator, 2026-12-15: one question, the layout's, and the game's end says "You conceded".
  const config = { mode: 'human_vs_bot', game_mode: 'depths', player_deck_id: 'SUBS_carrier' };
  const live = () => ({ ...state(), match_config: config }) as unknown as GameState;
  const spyOnConfirm = () => vi.spyOn(window, 'confirm').mockReturnValue(true);
  let confirmSpy: ReturnType<typeof spyOnConfirm>;

  beforeEach(() => {
    confirmSpy = spyOnConfirm();
  });
  afterEach(() => confirmSpy.mockRestore());

  /** "← Lab", which asks once, then the question's answer. */
  async function concedeBy(answer: 'Leave' | 'Stay') {
    fireEvent.click(screen.getByRole('button', { name: /← Lab/ }));
    expect(screen.getAllByRole('alertdialog', { name: 'Leave the match?' })).toHaveLength(1);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: answer }));
    });
  }

  it('asks "Leave the match?" once and no native question', async () => {
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'bob' });
    renderView(live());
    await concedeBy('Leave');
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('Leave concedes this match for this person, once', async () => {
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'bob' });
    renderView(live());
    await concedeBy('Leave');
    expect(api.concede).toHaveBeenCalledTimes(1);
    expect(api.concede).toHaveBeenCalledWith('m1', 'alice');
  });

  it('ends on "You lose", "You conceded", with Rematch and Back to Draft, and stays until Back to Draft', async () => {
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'bob' });
    renderView(live());
    await concedeBy('Leave');

    const end = screen.getByRole('dialog', { name: 'You lose' });
    expect(within(end).getByText('You conceded')).toBeTruthy();
    expect(within(end).getByText('Turn').nextSibling?.textContent).toBe('5');
    expect(within(end).getByRole('button', { name: 'Rematch' })).toBeTruthy();
    expect(screen.queryByText('The Draft page')).toBeNull();
    fireEvent.click(within(end).getByRole('button', { name: 'Back to Draft' }));
    expect(screen.getByText('The Draft page')).toBeTruthy();
  });

  it('Stay sends nothing and keeps the match', async () => {
    renderView(live());
    await concedeBy('Stay');
    expect(api.concede).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.queryByText('The Draft page')).toBeNull();
  });

  it('shows a refused concede\'s message, no end, and stays on the match', async () => {
    api.concede.mockRejectedValueOnce(new Error('Match not found'));
    renderView(live());
    await concedeBy('Leave');
    expect(screen.getByRole('alert').textContent).toBe('Match not found');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText('The Draft page')).toBeNull();
  });

  it('a rematch from the conceded end opens the new match\'s board, with no end on it', async () => {
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'bob' });
    api.create.mockResolvedValueOnce({ match_id: 'm2', player_id: 'alice' });
    api.start.mockResolvedValueOnce({ status: 'started', match_id: 'm2' });
    api.getState.mockResolvedValueOnce({ ...state(), match_id: 'm2', turn_number: 1 });
    renderView(live());
    await concedeBy('Leave');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    });
    expect(api.create).toHaveBeenCalledWith(config);
    expect(useGameStore.getState().matchId).toBe('m2');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(/MATCH M2/)).toBeTruthy();
    expect(screen.getByText('Coastal Raider', { selector: 'div' })).toBeTruthy();
  });
});
