/**
 * PKMGameView on the real render path: the header turn, one box per pending
 * choice, the end box and its ways out, and a second match in the same tab.
 * The socket is stubbed; every REST call goes through a mocked fetch.
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PendingChoice } from '../types';

vi.mock('../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { PKMGameView } from './PKMGameView';

const ME = 'p-me';
const BOT = 'p-bot';

function pokemon(id: string, owner: string, name: string, over: Partial<CardData> = {}): CardData {
  return {
    id, name, mana_cost: null, types: ['POKEMON'], subtypes: [], power: null, toughness: null,
    text: '', tapped: false, counters: {}, damage: 0, controller: owner, owner,
    hp: 70, damage_counters: 0, evolution_stage: 'Basic', pokemon_type: 'R', attacks: [],
    attached_energy: [], ...over,
  };
}

function pkmState(over: Partial<GameState> = {}, me = ME, matchId = 'm-1'): GameState {
  return {
    match_id: matchId,
    turn_number: 9,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: me,
    priority_player: me,
    players: {
      [me]: {
        id: me, name: 'Ada', life: 0, has_lost: false, hand_size: 0, library_size: 30,
        prizes_remaining: 4, energy_attached_this_turn: false, supporter_played_this_turn: false,
      },
      [BOT]: {
        id: BOT, name: 'AI Opponent', life: 0, has_lost: false, hand_size: 5, library_size: 30,
        prizes_remaining: 3,
      },
    },
    active_pokemon: {
      [me]: pokemon(`${matchId}-zard`, me, 'Charmander'),
      [BOT]: pokemon(`${matchId}-lapras`, BOT, 'Lapras'),
    },
    bench: { [me]: [pokemon(`${matchId}-growl`, me, 'Growlithe')], [BOT]: [] },
    stadium_card: null,
    battlefield: [],
    stack: [],
    hand: [],
    graveyard: { [me]: [], [BOT]: [] },
    legal_actions: [],
    combat: null,
    is_game_over: false,
    winner: null,
    game_mode: 'pokemon',
    game_log: [],
    ...over,
  } as GameState;
}

/** The final state of a game the human won: the bot's last Pokémon was KO'd
 *  with the human still on 2 Prizes. */
function wonByNoPokemon(): GameState {
  const s = pkmState({ is_game_over: true, winner: ME });
  s.active_pokemon = { ...s.active_pokemon, [BOT]: null };
  s.players[ME].prizes_remaining = 2;
  s.players[BOT].has_lost = true;
  return s;
}

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

let fetchMock: ReturnType<typeof vi.fn>;
let serverState: GameState;
const NEW_MATCH_STATE = () => pkmState({ turn_number: 1 }, 'p-me2', 'm-2');

function callsTo(urlPart: string) {
  return fetchMock.mock.calls.filter(([url]) => String(url).includes(urlPart));
}

function bodyOf(urlPart: string) {
  const call = callsTo(urlPart)[0];
  return call ? JSON.parse(String((call[1] as RequestInit).body)) : undefined;
}

function renderView(path = '/game/m-1/pkm') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/game/:matchId/pkm" element={<PKMGameView />} />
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
  serverState = pkmState();
  useGameStore.setState({ matchId: 'm-1', playerId: ME, gameState: serverState });
  fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith('/match/create')) return jsonResponse({ match_id: 'm-2', player_id: 'p-me2', status: 'created' });
    if (url.endsWith('/match/m-2/start')) return jsonResponse({ status: 'started', match_id: 'm-2' });
    if (url.includes('/match/m-2/state')) return jsonResponse(NEW_MATCH_STATE());
    if (url.includes('/match/m-1/state')) return jsonResponse(serverState);
    if (url.endsWith('/match/m-1/choice')) {
      return jsonResponse({ success: true, message: 'Choice submitted', new_state: pkmState({ pending_choice: null }), events: [] });
    }
    return jsonResponse({ success: true, message: 'Action accepted', new_state: null, events: [] });
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
});

describe('PKMGameView', () => {
  it('shows the turn the server sends in the header', () => {
    renderView();
    expect(screen.getByText(/TURN 9/)).toBeInTheDocument();
  });

  it('draws one box with one Confirm for a pending choice, and the reply closes it', async () => {
    const choice: PendingChoice = {
      id: 'c-1',
      choice_type: 'pkm_select_target',
      player: ME,
      prompt: 'Switch: choose a Benched Pokémon',
      options: [{ id: 'm-1-growl', label: 'Growlithe' }],
      source_id: 'switch-1',
      min_choices: 1,
      max_choices: 1,
    };
    useGameStore.setState({ gameState: pkmState({ pending_choice: choice }) });
    renderView();

    expect(screen.getAllByText('Switch: choose a Benched Pokémon')).toHaveLength(1);
    const confirms = screen.getAllByRole('button', { name: /Confirm/ });
    expect(confirms).toHaveLength(1);

    fireEvent.keyDown(window, { key: '1' });
    fireEvent.click(confirms[0]);

    await waitFor(() => expect(bodyOf('/match/m-1/choice')).toEqual({
      choice_id: 'c-1', player_id: ME, selected: ['m-1-growl'],
    }));
    await waitFor(() => expect(screen.queryByText('Switch: choose a Benched Pokémon')).not.toBeInTheDocument());
  });

  it('ends on the real cause with a way out, and nothing says it is anyone\'s turn', () => {
    useGameStore.setState({ gameState: wonByNoPokemon() });
    renderView();

    expect(screen.getByRole('heading', { name: 'You win' })).toBeInTheDocument();
    expect(screen.getByText('AI Opponent has no Pokémon left in play.')).toBeInTheDocument();
    expect(screen.queryByText(/collected all your prize cards/i)).not.toBeInTheDocument();
    expect(screen.getByText(/TURN 9 · GAME OVER/)).toBeInTheDocument();
    expect(screen.queryByText(/your turn/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to Draft' })).toBeInTheDocument();
  });

  it('makes the board behind the end box inert and hidden', () => {
    useGameStore.setState({ gameState: wonByNoPokemon() });
    const { container } = renderView();

    const board = container.querySelector('[data-pkm-board]')!;
    expect(board.hasAttribute('inert')).toBe(true);
    expect(board.getAttribute('aria-hidden')).toBe('true');
  });

  it('has no sidebar, no Info tab and no toast: the log is on the board', () => {
    useGameStore.setState({
      gameState: pkmState({ game_log: [{ turn: 9, text: 'Turn 9: Ada.', event_type: 'turn_start', player: ME, icon: 'turn' }] }),
    });
    renderView();

    expect(screen.queryByRole('button', { name: 'Info' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Energy Attachment/)).not.toBeInTheDocument();
    expect(screen.getByText('Turn 9: Ada.').closest('[data-log-line]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Concede' })).toBeInTheDocument();
  });

  it('Escape leaves the end box for the Draft page', () => {
    useGameStore.setState({ gameState: wonByNoPokemon() });
    renderView();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByText('Draft page')).toBeInTheDocument();
  });

  it('Back to Draft leaves for the Draft page', () => {
    useGameStore.setState({ gameState: wonByNoPokemon() });
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Back to Draft' }));
    expect(screen.getByText('Draft page')).toBeInTheDocument();
  });

  it('Rematch opens a new Pokémon match in place', async () => {
    useGameStore.setState({ gameState: wonByNoPokemon() });
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));

    // The header's turn: the new match's state is drawn.
    await waitFor(() => expect(screen.getByText(/TURN 1\b/)).toBeInTheDocument());
    expect(bodyOf('/match/create')).toMatchObject({
      mode: 'human_vs_bot', game_mode: 'pokemon', player_name: 'Ada',
    });
    expect(callsTo('/match/m-2/start')).toHaveLength(1);
    expect(useGameStore.getState()).toMatchObject({ matchId: 'm-2', playerId: 'p-me2' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });

  it('a second match in the same tab shows its own board, not the last one', async () => {
    // The tab's store still holds the first match's last state when the Draft
    // page connects it to the second match.
    useGameStore.setState({ gameState: wonByNoPokemon() });
    useGameStore.getState().setConnection('m-2', 'p-me2');
    renderView('/game/m-2/pkm');

    // The header's turn (the old state was on turn 9): the board is drawn,
    // from the new match's state.
    await waitFor(() => expect(screen.getByText(/TURN 1\b/)).toBeInTheDocument());
    expect(callsTo('/match/m-2/state?player_id=p-me2')).toHaveLength(1);
    expect(screen.getAllByText('Charmander').length).toBeGreaterThan(0);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useGameStore.getState().gameState?.match_id).toBe('m-2');
  });
});

describe('PKMGameView concede', () => {
  // The coordinator, 2026-12-15: one question, the layout's, and the game's end says "You conceded".
  const made = { mode: 'human_vs_bot', game_mode: 'pokemon', player_name: 'Ada', ai_difficulty: 'hard' } as unknown as GameState['match_config'];
  const spyOnConfirm = () => vi.spyOn(window, 'confirm').mockReturnValue(true);
  let confirmSpy: ReturnType<typeof spyOnConfirm>;
  const concedes = () => callsTo('/concede');

  beforeEach(() => {
    confirmSpy = spyOnConfirm();
    useGameStore.setState({ gameState: pkmState({ match_config: made }) });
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
    expect(end).toHaveTextContent(/Your Prizes left\s*4/);
    expect(end).toHaveTextContent(/AI Opponent's Prizes left\s*3/);
    expect(end).toHaveTextContent(/Turn\s*9/);
    expect(end).toContainElement(screen.getByRole('button', { name: 'Rematch' }));
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back to Draft' }));
    expect(screen.getByText('Draft page')).toBeInTheDocument();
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

  it('after a game that ended without a concede, ← Lab leaves at once without the question', () => {
    useGameStore.setState({ gameState: wonByNoPokemon() });
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /← Lab/ }));
    expect(screen.queryByRole('alertdialog', { name: 'Leave the match?' })).not.toBeInTheDocument();
    expect(screen.getByText('Draft page')).toBeInTheDocument();
  });

  it('a Rematch from the end box replays the request this match was made from', async () => {
    useGameStore.setState({ gameState: { ...wonByNoPokemon(), match_config: made } });
    renderView();
    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    await waitFor(() => expect(useGameStore.getState().matchId).toBe('m-2'));
    expect(bodyOf('/match/create')).toEqual(made);
  });
});
