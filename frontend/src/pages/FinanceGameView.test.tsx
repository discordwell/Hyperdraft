/**
 * FinanceGameView: a choice the engine asks shows the cards.
 *
 * A Dark Pool or Quote Stuffing Burst target shows the board's Traders as
 * faces with their current numbers, and the discard at Market Close shows the
 * hand's faces. Any other choice still opens ChoiceModal.
 *
 * The game hooks are mocked so the view renders from a fixture state.
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PendingChoice, PlayerData } from '../types';

let mockState: GameState | null = null;
let mockChoice: PendingChoice | null = null;
const submit = vi.fn();

vi.mock('../hooks/useFinanceSounds', () => ({ useFinanceSounds: () => undefined }));

vi.mock('../hooks/useFinanceGame', () => ({
  useFinanceGame: () => {
    const state = mockState;
    const field = (c: CardData, type: string, mine: boolean) =>
      c.types.includes(type) && (c.controller === 'p1') === mine;
    return {
      gameState: state,
      matchId: 'm1',
      playerId: 'p1',
      isConnected: true,
      myPlayer: state?.players.p1 ?? null,
      opponentId: 'p2',
      opponentPlayer: state?.players.p2 ?? null,
      myHand: state?.hand ?? [],
      myTraders: (state?.battlefield ?? []).filter((c) => field(c, 'FIN_TRADER', true)),
      myAssets: [],
      myStructures: [],
      myDerivDesk: [],
      oppTraders: (state?.battlefield ?? []).filter((c) => field(c, 'FIN_TRADER', false)),
      oppAssets: [],
      currentPhase: 'TRADING_SESSION',
      myLiquidity: 3,
      myLiquidityMax: 3,
      darkPoolActive: false,
      isMyTurn: () => state?.active_player === 'p1',
      canPlayCard: () => false,
      canAttack: () => false,
      canBlock: () => false,
      playCard: vi.fn(),
      declareAttackers: vi.fn(),
      declareBlockers: vi.fn(),
      activateAbility: vi.fn(),
      endTurn: vi.fn(),
      playResponse: vi.fn(),
      passResponse: vi.fn(),
      sendAction: vi.fn(),
      setError: vi.fn(),
      error: null,
    };
  },
}));

vi.mock('../hooks/usePendingChoice', () => ({
  usePendingChoice: () => ({ pendingChoice: mockChoice, handleChoiceSubmit: submit, isLoading: false, error: null }),
}));

vi.mock('../services/api', () => ({ matchAPI: { getState: vi.fn(), concede: vi.fn() } }));

import { FinanceGameView } from './FinanceGameView';
import { useGameStore } from '../stores/gameStore';

function player(id: string, name: string): PlayerData {
  return { id, name, life: 30, has_lost: false, hand_size: 0, library_size: 30 };
}

function trader(id: string, name: string, controller: string, fields: Partial<CardData> = {}): CardData {
  return {
    id,
    name,
    domain: 'FINA',
    mana_cost: '{2}',
    types: ['FIN_TRADER'],
    subtypes: [],
    power: 2,
    toughness: 2,
    text: '',
    tapped: false,
    counters: {},
    damage: 0,
    controller,
    owner: controller,
    summoning_sickness: false,
    ...fields,
  };
}

function state(fields: Partial<GameState> = {}): GameState {
  return {
    match_id: 'm1',
    turn_number: 9,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: 'p1',
    priority_player: 'p1',
    players: { p1: player('p1', 'You'), p2: player('p2', 'Bot') },
    battlefield: [],
    stack: [],
    hand: [],
    graveyard: { p1: [], p2: [] },
    legal_actions: [],
    combat: null,
    is_game_over: false,
    winner: null,
    game_mode: 'finance',
    ...fields,
  } as GameState;
}

function choice(fields: Partial<PendingChoice>): PendingChoice {
  return { id: 'choice-1', choice_type: 'target', player: 'p1', prompt: '', options: [], source_id: 'src', min_choices: 1, max_choices: 1, ...fields };
}

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/game/m1/finance']}>
      <Routes>
        <Route path="/game/:matchId/finance" element={<FinanceGameView />} />
      </Routes>
    </MemoryRouter>,
  );
}

const panel = () => screen.getByTestId('finance-choice');

beforeEach(() => {
  useGameStore.setState({ matchId: 'm1', playerId: 'p1' });
});

afterEach(() => {
  mockState = null;
  mockChoice = null;
  vi.clearAllMocks();
});

describe('FinanceGameView choices', () => {
  it('shows a target choice as the board\'s Traders, with their current numbers', () => {
    // Quote Stuffing Burst: its card code describes each option by printed numbers.
    const chaser = trader('t1', 'Retail Flow Chaser', 'p1', { power: 3, toughness: 2 });
    const spoof = trader('t2', 'Spoofing Algo', 'p1', { power: 4, toughness: 1 });
    mockState = state({ battlefield: [chaser, spoof] });
    mockChoice = choice({
      prompt: 'Choose one of your Traders to give +3/+0',
      options: [
        { id: 't1', label: 'Retail Flow Chaser', description: 'P/T 1/2' },
        { id: 't2', label: 'Spoofing Algo', description: 'P/T 2/1' },
      ],
    });
    renderView();

    expect(document.body).not.toHaveTextContent('P/T 1/2');
    const face = within(panel()).getByTitle('Aggression 3 · Defense 2');
    expect(face).toHaveTextContent(/^3\/2$/);
    expect(within(panel()).getByText('Choose one of your Traders to give +3/+0')).toBeInTheDocument();

    const confirm = within(panel()).getByRole('button', { name: 'Confirm' });
    expect(confirm).toBeDisabled();
    fireEvent.click(within(panel()).getByText('Retail Flow Chaser'));
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    expect(submit).toHaveBeenCalledWith(['t1']);
  });

  it('shows the discard at Market Close as the hand\'s faces, and confirms exactly the cards asked for', () => {
    const hand = Array.from({ length: 9 }, (_, i) =>
      trader(`h${i}`, `Desk ${String.fromCharCode(65 + i)}`, 'p1', { mana_cost: `{${(i % 4) + 1}}` }));
    mockState = state({ hand });
    mockChoice = choice({
      choice_type: 'discard',
      prompt: 'Discard 2 down to 7',
      source_id: 'p1',
      min_choices: 2,
      max_choices: 2,
      options: hand.map((c) => ({ id: c.id, label: c.name, description: `${(Number(c.id.slice(1)) % 4) + 1} Liquidity · Trader` })),
    });
    renderView();

    expect(document.body).not.toHaveTextContent('Liquidity · Trader');
    const faces = within(panel()).getAllByRole('button', { pressed: false });
    expect(faces).toHaveLength(9);
    hand.forEach((c, i) => {
      expect(faces[i]).toHaveTextContent(c.name);
      expect(faces[i]).toHaveTextContent(`${(i % 4) + 1}L`);
    });

    const confirm = within(panel()).getByRole('button', { name: 'Confirm' });
    fireEvent.click(faces[1]);
    expect(confirm).toBeDisabled();
    fireEvent.click(faces[6]);
    expect(confirm).toBeEnabled();
    fireEvent.click(faces[8]);
    expect(faces[8]).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(confirm);
    expect(submit).toHaveBeenCalledWith(['h1', 'h6']);
  });

  it('offers no way to dismiss a choice the engine waits on', () => {
    const chaser = trader('t1', 'Retail Flow Chaser', 'p1');
    mockState = state({ battlefield: [chaser] });
    mockChoice = choice({ prompt: 'Choose an opposing Trader', options: [{ id: 't1', label: 'Retail Flow Chaser' }] });
    renderView();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel()).toBeInTheDocument();
    expect(within(panel()).queryByRole('button', { name: /cancel|close|skip/i })).toBeNull();
  });

  it('still opens ChoiceModal for a modal choice, and for an option the client does not hold', () => {
    mockState = state();
    mockChoice = choice({
      choice_type: 'modal',
      prompt: 'Choose one',
      options: [{ id: '0', label: 'Draw a card' }, { id: '1', label: 'Gain 2 Liquidity' }],
    });
    const { unmount } = renderView();
    expect(screen.queryByTestId('finance-choice')).toBeNull();
    expect(screen.getByText('Draw a card')).toBeInTheDocument();
    unmount();

    mockChoice = choice({ prompt: 'Choose a target', options: [{ id: 'p2', label: 'The rival firm' }] });
    renderView();
    expect(screen.queryByTestId('finance-choice')).toBeNull();
    expect(screen.getByText('The rival firm')).toBeInTheDocument();
  });
});
