/**
 * FinanceGameView, the whole page the person sees.
 *
 * - A choice the engine asks shows the cards: a Dark Pool or Quote Stuffing
 *   Burst target as the board's Traders with their current numbers, the discard
 *   at Market Close as the hand's faces; any other choice opens ChoiceModal.
 * - At rest the page keeps the word budget of PLAN §3.2 (header included), and
 *   no card's rules text is on the page: it is on hover and in the Inspector.
 * - Once the game is over, the kit's EndScreen names the winner and the cause,
 *   and Rematch makes and starts the same match from `match_config`.
 *
 * The game hooks are mocked so the view renders from a fixture state.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

const api = vi.hoisted(() => ({ getState: vi.fn(), concede: vi.fn(), create: vi.fn(), start: vi.fn() }));
vi.mock('../services/api', () => ({ matchAPI: api }));

import { FinanceGameView } from './FinanceGameView';
import { useGameStore } from '../stores/gameStore';
import { checkAtRest, countWords } from '../test/wordsAtRest';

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
        <Route path="/game/:matchId/fin" element={<div data-testid="next-match" />} />
        <Route path="/draft" element={<div data-testid="draft" />} />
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
      expect(within(faces[i]).getByTitle(`Costs ${(i % 4) + 1} Liquidity`)).toBeInTheDocument();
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

// ---- The board at rest, mid-game -----------------------------------------------

const REST_TEXT: Record<string, string> = {
  m1: 'Alpha Strike.',
  m2: 'Alpha Strike. When this attacks alone, opponent cannot play Orders until Market Close.',
  o1: 'Arbitrage 1. (When this enters, if you control more Traders than your opponent, gain 1 Liquidity this turn.)',
  o3: 'Arbitrage 1. Static: your other Traders with Defense Rating 3 or greater get +0/+1.',
  x1: 'Attach to a Trader: it gains Alpha Strike.',
  h1: 'Alpha Strike. When this deals unblocked damage to Capital Reserve, draw a card.',
  h5: 'Target Trader you control gets +3/+0 and Alpha Strike until Market Close.',
  h6: 'Each of your Traders attacks this turn if able. Traders with Alpha Strike get +2/+0 until Market Close.',
  h7: 'Attach to a Trader: it gets +2/+0. When it attacks alone, draw a card.',
};

/** FIN-5's at-rest fixture: your turn 9, four Traders a side, a Derivative attached, seven cards in hand, three log lines. */
function restState(): GameState {
  const t = (id: string, name: string, controller: string, fields: Partial<CardData> = {}) =>
    trader(id, name, controller, { text: REST_TEXT[id] ?? '', ...fields });
  const mine = [
    t('m1', 'Retail Flow Chaser', 'p1', { power: 3, toughness: 2 }),
    t('m2', 'Spoofing Algo', 'p1', { power: 4, toughness: 1, tapped: true }),
    t('m3', 'Market Maker', 'p1', { power: 2, toughness: 4, damage: 2 }),
    t('m4', 'Latency Arbitrageur', 'p1', { power: 2, toughness: 2, summoning_sickness: true }),
  ];
  const theirs = [
    t('o1', 'Statistical Arb Clerk', 'p2', { power: 1, toughness: 4 }),
    t('o2', 'Risk Manager', 'p2', { power: 1, toughness: 4 }),
    t('o3', 'Correlation Trader', 'p2', { power: 2, toughness: 4 }),
    t('o4', 'Factor Model Analyst', 'p2', { power: 1, toughness: 4, tapped: true }),
  ];
  const deriv = t('x1', 'Ticker Tape Derivative', 'p1', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });
  const hand = [
    t('h1', 'Front-Running Algo', 'p1', { mana_cost: '{2}', power: 2, toughness: 1 }),
    t('h2', 'Bandwidth Predator', 'p1', { mana_cost: '{4}', power: 2, toughness: 3 }),
    t('h3', 'Flash Crash Bot', 'p1', { mana_cost: '{1}', power: 2, toughness: 1 }),
    t('h4', 'Fill-or-Kill Executor', 'p1', { mana_cost: '{3}', power: 3, toughness: 2 }),
    t('h5', 'Quote Stuffing Burst', 'p1', { mana_cost: '{2}', types: ['FIN_ORDER'], power: null, toughness: null }),
    t('h6', 'Momentum Ignition', 'p1', { mana_cost: '{3}', types: ['FIN_STRATEGY'], power: null, toughness: null }),
    t('h7', 'Speed Amplifier', 'p1', { mana_cost: '{2}', types: ['FIN_DERIVATIVE'], power: null, toughness: null }),
  ];
  const finance_hand = Object.fromEntries(hand.map((c) => {
    const cost = Number(c.mana_cost!.slice(1, -1));
    return [c.id, { cost, reason: cost <= 3 ? null : `Need ${cost} Liquidity, you have 3` }];
  }));
  return state({
    battlefield: [...mine, ...theirs, deriv],
    hand,
    players: {
      p1: { ...player('p1', 'You'), hand_size: 7, mana_crystals: 5, mana_crystals_available: 3 },
      p2: { ...player('p2', 'Bot'), hand_size: 6, mana_crystals: 5, mana_crystals_available: 0 },
    },
    game_log: [
      { turn: 8, text: 'Bot played Risk Manager.', event_type: 'fin_play_card', player: 'p2', icon: 'play', card_ids: ['o2'] },
      { turn: 9, text: 'You drew a card.', event_type: 'draw', player: 'p1', icon: 'draw', card_ids: [] },
      { turn: 9, text: 'You played Market Maker.', event_type: 'fin_play_card', player: 'p1', icon: 'play', card_ids: ['m3'] },
    ],
    mode_state: {
      finance_attachments: { x1: 'm1' },
      finance_hand,
      finance_attackers: { m1: null, m2: 'Spoofing Algo is tapped', m3: null, m4: 'Latency Arbitrageur entered this turn' },
    },
  } as Partial<GameState>);
}

describe('FinanceGameView at rest', () => {
  it('keeps the word budget: at most 100 words, 40 outside the faces, 8 on a face and in a log line', () => {
    mockState = restState();
    const { container } = renderView();
    const count = countWords(container);
    console.log(`FIN-8 rest count: ${JSON.stringify({
      total: count.total,
      outside: count.outside.length,
      largestFace: Math.max(...count.faces.map((f) => f.words.length)),
      faces: count.faces.length,
      outsideWords: count.outside,
    })}`);
    expect(count.faces).toHaveLength(15); // 8 Traders and 7 hand cards; the attached Derivative is a badge
    expect(checkAtRest(container)).toEqual([]);
  });

  it('holds no card\'s rules text: it is on hover and in the Inspector', () => {
    mockState = restState();
    renderView();
    const page = document.body.textContent ?? '';
    for (const [id, text] of Object.entries(REST_TEXT)) {
      expect(page, id).not.toContain(text);
    }
    const front = document.querySelector('[data-card="h1"]') as HTMLElement;
    expect(front).toHaveAttribute('title', REST_TEXT.h1);
    fireEvent.contextMenu(front);
    expect(screen.getByRole('dialog', { name: 'Front-Running Algo' })).toHaveTextContent(REST_TEXT.h1);
  });
});

// ---- The end ---------------------------------------------------------------------

describe('FinanceGameView at the end', () => {
  const config = { mode: 'human_vs_bot', game_mode: 'finance', player_name: 'You', ai_difficulty: 'hard', player_deck_id: 'FINA_quant' };
  const ended = (end: Record<string, unknown>, winner: string | null) => state({
    is_game_over: true,
    winner,
    turn_number: 14,
    players: { p1: { ...player('p1', 'You'), life: winner === 'p1' ? 12 : 0 }, p2: { ...player('p2', 'Bot'), life: winner === 'p1' ? -3 : 8 } },
    match_config: config,
    mode_state: { finance_end: end },
  } as Partial<GameState>);

  it('names the winner and the cause, shows both seats\' Capital, and Rematch makes and starts the same match', async () => {
    mockState = ended({ winner: 'p1', cause: 'bankruptcy' }, 'p1');
    api.create.mockResolvedValue({ match_id: 'm2', player_id: 'p9' });
    api.start.mockResolvedValue({ status: 'started', match_id: 'm2' });
    api.getState.mockResolvedValue(state({ match_id: 'm2' }));
    renderView();

    const end = screen.getByRole('dialog', { name: 'You win' });
    expect(end).toHaveTextContent('Bot went bankrupt');
    expect(end).toHaveTextContent(/Your Capital\s*12/);
    expect(end).toHaveTextContent(/Bot's Capital\s*-3/);
    expect(end).toHaveTextContent(/Turn\s*14/);
    expect(document.body.textContent).not.toMatch(/MARKET DOMINANCE|BANKRUPTCY/);

    await act(async () => {
      fireEvent.click(within(end).getByRole('button', { name: 'Rematch' }));
    });
    expect(api.create).toHaveBeenCalledWith(config);
    await waitFor(() => expect(api.start).toHaveBeenCalledWith('m2'));
    expect(api.create.mock.invocationCallOrder[0]).toBeLessThan(api.start.mock.invocationCallOrder[0]);
    await waitFor(() => expect(screen.getByTestId('next-match')).toBeInTheDocument());
  });

  it('says how you lost, and Back to Draft leaves', () => {
    mockState = ended({ winner: 'p2', cause: 'fatigue' }, 'p2');
    renderView();
    const end = screen.getByRole('dialog', { name: 'You lose' });
    expect(end).toHaveTextContent('Your deck ran out');
    fireEvent.click(within(end).getByRole('button', { name: 'Back to Draft' }));
    expect(screen.getByTestId('draft')).toBeInTheDocument();
  });

  it('names Monopoly Position and a concession', () => {
    mockState = ended({ winner: 'p2', cause: 'monopoly_position' }, 'p2');
    const { unmount } = renderView();
    expect(screen.getByRole('dialog', { name: 'You lose' })).toHaveTextContent('Monopoly Position won it');
    unmount();
    mockState = ended({ winner: 'p1', cause: 'conceded' }, 'p1');
    renderView();
    expect(screen.getByRole('dialog', { name: 'You win' })).toHaveTextContent('Bot conceded');
  });
});

describe('FinanceGameView concede', () => {
  // The coordinator, 2026-12-15: one question, the layout's, and the game's end says "You conceded".
  const config = { mode: 'human_vs_bot', game_mode: 'finance', player_name: 'You', ai_difficulty: 'hard' };
  const spyOnConfirm = () => vi.spyOn(window, 'confirm').mockReturnValue(true);
  let confirmSpy: ReturnType<typeof spyOnConfirm>;

  beforeEach(() => {
    confirmSpy = spyOnConfirm();
    mockState = state({ match_config: config } as Partial<GameState>);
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
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'p2' });
    renderView();
    await concedeBy('Leave');
    expect(confirmSpy).not.toHaveBeenCalled();
  });

  it('Leave concedes this match for this person, once', async () => {
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'p2' });
    renderView();
    await concedeBy('Leave');
    expect(api.concede).toHaveBeenCalledTimes(1);
    expect(api.concede).toHaveBeenCalledWith('m1', 'p1');
  });

  it('ends on "You lose", "You conceded", with Rematch and Back to Draft, and stays until Back to Draft', async () => {
    api.concede.mockResolvedValueOnce({ status: 'conceded', winner: 'p2' });
    renderView();
    await concedeBy('Leave');

    const end = screen.getByRole('dialog', { name: 'You lose' });
    expect(end).toHaveTextContent('You conceded');
    expect(end).toHaveTextContent(/Your Capital\s*30/);
    expect(within(end).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(screen.queryByTestId('draft')).toBeNull();
    fireEvent.click(within(end).getByRole('button', { name: 'Back to Draft' }));
    expect(screen.getByTestId('draft')).toBeInTheDocument();
  });

  it('Stay sends nothing and keeps the match', async () => {
    renderView();
    await concedeBy('Stay');
    expect(api.concede).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.queryByTestId('draft')).toBeNull();
  });

  it('shows a refused concede\'s message, no end, and stays on the match', async () => {
    api.concede.mockRejectedValueOnce(new Error('Match not found'));
    renderView();
    await concedeBy('Leave');
    expect(screen.getByRole('alert')).toHaveTextContent('Match not found');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByTestId('draft')).toBeNull();
  });
});
