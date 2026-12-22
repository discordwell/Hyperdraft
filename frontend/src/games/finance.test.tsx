/**
 * The Finance board, drawn from what the server sends.
 *
 * - Attack: clicking one of your Traders the server says can attack sends the
 *   whole attack; the declared Traders (`finance_combat`) are marked on the
 *   attacker's board until the Trading Session ends; a Trader that cannot
 *   attack says why on hover. The primary button reads Attack, Skip combat or
 *   End turn.
 * - Hand: a card's cost is `finance_hand`'s price, and it is playable exactly
 *   when the server gives no reason; otherwise the reason shows on hover and in
 *   the play box.
 * - Blocks, abilities, the kit's Inspector, faces, the log and storage.
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PlayerData } from '../types';

// The board's sounds are stubbed, except where a test turns the real hook on.
const sounds = vi.hoisted(() => ({ real: false }));
vi.mock('../hooks/useFinanceSounds', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../hooks/useFinanceSounds')>();
  return {
    useFinanceSounds: (...args: Parameters<typeof actual.useFinanceSounds>) =>
      sounds.real ? actual.useFinanceSounds(...args) : undefined,
  };
});

import { FinanceGameBoard } from './finance';
import type { FinanceGameBoardProps } from './finance';
import CardInspector from '../components/cards/CardInspector';
import { useCardInspectorStore } from '../hooks/useCardInspector';
import { LOG_LINES_AT_REST } from '../components/draft/ActionLog';
import { SettingsPopover } from './finance/SettingsPopover';

// happy-dom's window.localStorage has no methods; the board's response-window
// timer reads it, so give it an in-memory Storage.
beforeEach(() => {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (i) => Array.from(store.keys())[i] ?? null,
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
});

afterEach(() => {
  useCardInspectorStore.getState().close();
});

function card(id: string, name: string, controller: string, fields: Partial<CardData> = {}): CardData {
  return {
    id,
    name,
    domain: 'FINA',
    mana_cost: '{2}',
    types: ['FIN_TRADER'],
    subtypes: [],
    power: 2,
    toughness: 3,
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

function makePlayer(id: string, name: string): PlayerData {
  return { id, name, life: 30, has_lost: false, hand_size: 0, library_size: 30 };
}

const traderA = card('a', 'Alpha Desk', 'p1');
const traderB = card('b', 'Beta Desk', 'p1');
const enemy = card('e', 'Rival Desk', 'p2');

function gameState(fields: Partial<GameState> = {}): GameState {
  return {
    match_id: 'finance-test',
    turn_number: 5,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: 'p1',
    priority_player: 'p1',
    players: { p1: makePlayer('p1', 'You'), p2: makePlayer('p2', 'Bot') },
    battlefield: [traderA, traderB, enemy],
    stack: [],
    hand: [],
    graveyard: { p1: [], p2: [] },
    legal_actions: [],
    combat: null,
    is_game_over: false,
    winner: null,
    game_mode: 'finance',
    finance_phase: 'TRADING_SESSION',
    ...fields,
  } as GameState;
}

function props(overrides: Partial<FinanceGameBoardProps> = {}): FinanceGameBoardProps {
  const noop = () => {};
  return {
    gameState: gameState({ mode_state: { finance_attackers: { a: null, b: null } } }),
    playerId: 'p1',
    opponentId: 'p2',
    myPlayer: makePlayer('p1', 'You'),
    opponentPlayer: makePlayer('p2', 'Bot'),
    myTraders: [traderA, traderB],
    myAssets: [],
    myStructures: [],
    myHand: [],
    myDerivDesk: [],
    oppTraders: [enemy],
    oppAssets: [],
    currentPhase: 'TRADING_SESSION',
    myLiquidity: 3,
    myLiquidityMax: 3,
    darkPoolActive: false,
    isMyTurn: true,
    canPlayCard: () => false,
    canAttack: () => false,
    canBlock: () => false,
    onPlayCard: noop,
    onDeclareAttackers: noop,
    onDeclareBlockers: noop,
    onActivateAbility: noop,
    onEndTurn: noop,
    ...overrides,
  };
}

/** A card's face: the element marked with its id. */
const face = (id: string) => document.querySelector(`[data-card="${id}"]`) as HTMLElement;
const attacking = (id: string) => within(face(id)).queryByRole('img', { name: 'Attacking' }) !== null;

// ---- Attack ---------------------------------------------------------------

describe('The attack', () => {
  const declared = (ids: string[], by = 'p1') => ({
    phase: 'declared', attacking_player: by, defending_player: by === 'p1' ? 'p2' : 'p1',
    attackers: ids.map((attacker_id) => ({ attacker_id })),
  });
  const withAttack = (ids: string[]) => gameState({
    mode_state: { finance_attackers: { a: null, b: null }, ...(ids.length ? { finance_combat: declared(ids) } : {}) },
  });

  it('toggles each of your Traders into and out of the attack the server holds', () => {
    const declare = vi.fn();
    const { rerender } = render(<FinanceGameBoard {...props({ gameState: withAttack([]), onDeclareAttackers: declare })} />);

    fireEvent.click(face('a'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'a' }]);
    rerender(<FinanceGameBoard {...props({ gameState: withAttack(['a']), onDeclareAttackers: declare })} />);
    expect(attacking('a')).toBe(true);

    fireEvent.click(face('b'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'a' }, { attacker_id: 'b' }]);
    rerender(<FinanceGameBoard {...props({ gameState: withAttack(['a', 'b']), onDeclareAttackers: declare })} />);

    fireEvent.click(face('a'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'b' }]);
    rerender(<FinanceGameBoard {...props({ gameState: withAttack(['b']), onDeclareAttackers: declare })} />);
    expect(attacking('a')).toBe(false);
    expect(attacking('b')).toBe(true);

    const calls = declare.mock.calls.length;
    expect(face('e')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(face('e'));
    expect(declare).toHaveBeenCalledTimes(calls);
  });

  it('keeps a second click before the answer in the same attack', () => {
    const declare = vi.fn(() => new Promise<void>(() => {}));
    render(<FinanceGameBoard {...props({ gameState: withAttack([]), onDeclareAttackers: declare })} />);
    fireEvent.click(face('a'));
    expect(attacking('a')).toBe(true);
    fireEvent.click(face('b'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'a' }, { attacker_id: 'b' }]);
  });

  it('marks the declared Traders on the attacker\'s board, yours or the bot\'s, until the Trading Session ends', () => {
    const { rerender } = render(<FinanceGameBoard {...props({ gameState: withAttack(['a', 'b']) })} />);
    expect([attacking('a'), attacking('b'), attacking('e')]).toEqual([true, true, false]);

    rerender(<FinanceGameBoard {...props({
      gameState: gameState({ active_player: 'p2', mode_state: { finance_combat: declared(['e'], 'p2') } }),
      isMyTurn: false,
    })} />);
    expect([attacking('a'), attacking('e')]).toEqual([false, true]);

    rerender(<FinanceGameBoard {...props({ gameState: withAttack(['a']), currentPhase: 'SETTLEMENT' })} />);
    expect(attacking('a')).toBe(false);
  });

  it('offers only a Trader the server says can attack, and shows another\'s reason on hover', () => {
    const declare = vi.fn();
    render(<FinanceGameBoard {...props({
      gameState: gameState({ mode_state: { finance_attackers: { a: null, b: 'Beta Desk entered this turn' } } }),
      onDeclareAttackers: declare,
    })} />);
    expect(face('b')).toHaveAttribute('title', 'Beta Desk entered this turn');
    expect(face('b')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(face('b'));
    expect(declare).not.toHaveBeenCalled();
    fireEvent.click(face('a'));
    expect(declare).toHaveBeenCalledWith([{ attacker_id: 'a' }]);
  });

  it('names the primary button by what it does: Attack, Skip combat, End turn', () => {
    const end = vi.fn();
    const { rerender } = render(<FinanceGameBoard {...props({ gameState: withAttack([]), onEndTurn: end })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip combat' }));
    rerender(<FinanceGameBoard {...props({ gameState: withAttack(['a']), onEndTurn: end })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Attack' }));
    rerender(<FinanceGameBoard {...props({ gameState: withAttack([]), currentPhase: 'SETTLEMENT', onEndTurn: end })} />);
    fireEvent.click(screen.getByRole('button', { name: 'End turn' }));
    expect(end).toHaveBeenCalledTimes(3);
    expect(document.body.textContent).not.toMatch(/CLOSE MARKET/i);

    rerender(<FinanceGameBoard {...props({ gameState: gameState({ active_player: 'p2' }), isMyTurn: false })} />);
    expect(screen.queryByRole('button', { name: /Attack|Skip combat|End turn/ })).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent("Bot's turn");
  });
});

// ---- Blocks ---------------------------------------------------------------

describe('The block prompt', () => {
  const prompt = { phase: 'declare_blockers', attacking_player: 'p2', defending_player: 'p1', attackers: [{ attacker_id: 'e' }] };
  const botTurn = (modeState: Record<string, unknown>) => gameState({ active_player: 'p2', mode_state: modeState });
  const panel = () => screen.getByTestId('finance-blocks');

  it('opens from mode_state, asks "Block?", and Block sends the chosen block among the Traders the server allows', () => {
    const declare = vi.fn();
    render(<FinanceGameBoard {...props({
      gameState: botTurn({ finance_combat: prompt, finance_blockers: { a: null, b: 'Beta Desk is tapped' } }),
      isMyTurn: false,
      onDeclareBlockers: declare,
    })} />);
    expect(screen.getByRole('status')).toHaveTextContent('Block?');
    expect(within(panel()).getByText('Rival Desk')).toBeInTheDocument();
    expect(within(panel()).queryByRole('option', { name: /Beta Desk/ })).toBeNull();
    fireEvent.change(within(panel()).getByRole('combobox'), { target: { value: 'a' } });
    fireEvent.click(within(panel()).getByRole('button', { name: 'Block' }));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'e', blocker_id: 'a' }]);
  });

  it('sends no blocks on No blocks', () => {
    const declare = vi.fn();
    render(<FinanceGameBoard {...props({ gameState: botTurn({ finance_combat: prompt }), isMyTurn: false, onDeclareBlockers: declare })} />);
    fireEvent.click(within(panel()).getByRole('button', { name: 'No blocks' }));
    expect(declare).toHaveBeenLastCalledWith([]);
  });

  it('reads the prompt only from mode_state', () => {
    render(<FinanceGameBoard {...props({
      gameState: { ...botTurn({}), finance_combat: prompt } as unknown as GameState,
      isMyTurn: false,
    })} />);
    expect(screen.queryByTestId('finance-blocks')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent("Bot's turn");
  });
});

// ---- The hand: costs and refusals from the server ----------------------------

describe('A hand card costs what the server says', () => {
  // Printed {2}; a reduction makes it 1, and you have 1 Liquidity.
  const order = card('d', 'Pre-Positioned Strike', 'p1', {
    types: ['FIN_ORDER'], mana_cost: '{2}', power: null, toughness: null,
    text: 'Dark Pool. When this triggers, deal 2 damage to target player\'s Capital Reserve directly.',
  });
  const locked = card('l', 'Execution Glitch', 'p1', { types: ['FIN_ORDER'], mana_cost: '{2}', power: null, toughness: null, text: 'Counter target Order.' });
  const hand = (entries: Record<string, unknown>) => gameState({ hand: [order, locked], mode_state: { finance_hand: entries } });

  it('is playable when a reduction makes it affordable', () => {
    const play = vi.fn();
    render(<>
      <FinanceGameBoard {...props({
        gameState: hand({ d: { cost: 1, reason: null }, l: { cost: 2, reason: 'Nothing to counter' } }),
        myHand: [order, locked],
        myLiquidity: 1,
        onPlayCard: play,
      })} />
      <CardInspector />
    </>);
    expect(within(face('d')).getByTitle('Costs 1 Liquidity')).toHaveTextContent('1');
    expect(face('d').getAttribute('title')).not.toMatch(/Need/);
    fireEvent.click(face('d'));
    const box = screen.getByRole('dialog');
    fireEvent.click(within(box).getByRole('button', { name: 'Play' }));
    expect(play).toHaveBeenCalledWith('d');
  });

  it('shows the server\'s reason for a card it refuses, on hover and in the play box', () => {
    const play = vi.fn();
    render(<>
      <FinanceGameBoard {...props({
        gameState: hand({ d: { cost: 1, reason: null }, l: { cost: 2, reason: 'Nothing to counter' } }),
        myHand: [order, locked],
        onPlayCard: play,
      })} />
      <CardInspector />
    </>);
    expect(face('l')).toHaveAttribute('title', 'Nothing to counter');
    fireEvent.click(face('l'));
    const box = screen.getByRole('dialog');
    expect(within(box).getByRole('button', { name: 'Play' })).toBeDisabled();
    expect(box).toHaveTextContent('Nothing to counter');
    expect(play).not.toHaveBeenCalled();
  });

  it('says it cannot play in a view the server prices nothing for', () => {
    render(<FinanceGameBoard {...props({ gameState: gameState({ hand: [order] }), myHand: [order], isMyTurn: false })} />);
    expect(face('d')).toHaveAttribute('title', 'Cannot play right now');
  });
});

// ---- The response window ------------------------------------------------------------

describe('The response window', () => {
  const glitch = card('g', 'Execution Glitch', 'p1', { types: ['FIN_ORDER'], power: null, toughness: null, text: 'Counter target Order.' });
  const halt = card('t', 'Regulatory Halt', 'p1', { types: ['FIN_ORDER'], power: null, toughness: null });
  const desk = card('k', 'Cheap Desk', 'p1');
  const responding = gameState({
    active_player: 'p2',
    hand: [glitch, halt, desk],
    finance_pending_response: { prompted_player_id: 'p1', top_card_id: 'top', top_card_name: 'Quant Signal', top_controller: 'p2' },
    mode_state: { finance_hand: {
      g: { cost: 2, reason: null }, t: { cost: 1, reason: 'Regulatory Halt counters a Strategy' }, k: { cost: 1, reason: 'Cheap Desk is not an Order' },
    } },
  } as Partial<GameState>);

  it('asks "Respond?", offers an Order the server allows, and shows the reason on one it refuses', () => {
    const respond = vi.fn();
    render(<FinanceGameBoard {...props({ gameState: responding, myHand: [glitch, halt, desk], isMyTurn: false, onPlayResponse: respond })} />);
    expect(screen.getByRole('status')).toHaveTextContent('Respond?');
    const panel = screen.getByTestId('finance-response');
    expect(within(panel).getByText('Quant Signal')).toBeInTheDocument();
    expect(within(panel).queryByRole('button', { name: /Cheap Desk/ })).toBeNull();
    const refused = within(panel).getByRole('button', { name: /Regulatory Halt/ });
    expect(refused).toBeDisabled();
    fireEvent.mouseEnter(refused.parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Regulatory Halt counters a Strategy');
    fireEvent.click(within(panel).getByRole('button', { name: /Execution Glitch/ }));
    expect(respond).toHaveBeenCalledWith('g', 'top');
  });
});

// ---- Abilities -----------------------------------------------------------------

describe('An ability control', () => {
  const skimmer = card('s', 'Capital Skimmer', 'p1', { power: 1, toughness: 1, text: '{T}: Deal 1 damage to target Trader or opponent.' });
  const abilities = { s: [{ index: 0, cost: '{T}', text: 'Deal 1 damage to target Trader or opponent.', targets: 1, target_kind: 'trader_or_player' }] };
  const withSkimmer = (overrides: Partial<FinanceGameBoardProps> = {}) => props({
    gameState: gameState({ battlefield: [skimmer, enemy], mode_state: { finance_abilities: abilities, finance_attackers: { s: null } } }),
    myTraders: [skimmer],
    ...overrides,
  });

  it('sends ability_index 0 and the Trader clicked next', () => {
    const activate = vi.fn();
    render(<FinanceGameBoard {...withSkimmer({ onActivateAbility: activate })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Activate: Deal 1 damage to target Trader or opponent.' }));
    expect(screen.getByRole('status')).toHaveTextContent('Choose a target');
    fireEvent.click(face('e'));
    expect(activate).toHaveBeenCalledWith('s', 0, ['e']);
  });

  it('sends the opponent for "Trader or opponent", and Escape cancels', () => {
    const activate = vi.fn();
    render(<FinanceGameBoard {...withSkimmer({ onActivateAbility: activate })} />);
    const control = screen.getByRole('button', { name: /^Activate:/ });
    fireEvent.click(control);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('status')).not.toHaveTextContent('Choose a target');
    fireEvent.click(control);
    fireEvent.click(screen.getByTitle("Choose this firm's Capital Reserve"));
    expect(activate).toHaveBeenCalledTimes(1);
    expect(activate).toHaveBeenCalledWith('s', 0, ['p2']);
  });

  it('sends an ability with no target at once', () => {
    const activate = vi.fn();
    const plain = { s: [{ index: 0, cost: '{2}', text: 'Draw a card.', targets: 0 }] };
    render(<FinanceGameBoard {...withSkimmer({
      gameState: gameState({ battlefield: [skimmer, enemy], mode_state: { finance_abilities: plain } }),
      onActivateAbility: activate,
    })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Activate: Draw a card.' }));
    expect(activate).toHaveBeenCalledWith('s', 0);
  });
});

// ---- Faces, numbers and the Inspector ---------------------------------------------

// Damage stays on a Trader across turns: this one is printed 3/4 and has taken 2.
const hurt = card('h', 'Market Maker', 'p1', { power: 3, toughness: 4, damage: 2 });

describe('A Trader reads one set of numbers', () => {
  const numbersIn = (scope: HTMLElement) => within(scope).getByTitle('Aggression 3 · Defense 2 of 4');

  it('on its tile and in the Inspector: its remaining Defense, marked', () => {
    render(<FinanceGameBoard {...props({ gameState: gameState({ battlefield: [traderA, hurt, enemy] }), myTraders: [traderA, hurt] })} />);
    const onTile = numbersIn(face('h'));
    expect(onTile).toHaveTextContent(/^3\/2$/);
    expect(onTile.querySelector('[data-damaged]')?.textContent).toBe('2');

    fireEvent.contextMenu(face('h'));
    expect(screen.getByRole('dialog', { name: 'Market Maker' })).toHaveTextContent('3/2');
  });

  it('in the block panel, for an attacker and for a blocker', () => {
    const raider = card('r', 'Market Maker', 'p2', { power: 3, toughness: 4, damage: 2 });
    const wall = card('w', 'Hedged Desk', 'p1', { power: 1, toughness: 5, damage: 1 });
    render(<FinanceGameBoard {...props({
      gameState: gameState({
        active_player: 'p2',
        battlefield: [wall, raider],
        mode_state: {
          finance_combat: { phase: 'declare_blockers', attacking_player: 'p2', defending_player: 'p1', attackers: [{ attacker_id: 'r' }] },
          finance_blockers: { w: null },
        },
      }),
      myTraders: [wall],
      oppTraders: [raider],
      isMyTurn: false,
    })} />);
    const panel = screen.getByTestId('finance-blocks');
    expect(numbersIn(panel)).toHaveTextContent(/^3\/2$/);
    expect(within(panel).getByRole('option', { name: 'Hedged Desk 1/4' })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/AGG|DEF|P\/T/);
  });

  it('in the hand and the play box: its printed numbers', () => {
    const inHand = card('k', 'Retail Flow Chaser', 'p1', { power: 1, toughness: 2 });
    render(<>
      <FinanceGameBoard {...props({ gameState: gameState({ hand: [inHand] }), myHand: [inHand], canPlayCard: () => true })} />
      <CardInspector />
    </>);
    expect(within(face('k')).getByTitle('Aggression 1 · Defense 2')).toHaveTextContent(/^1\/2$/);
    fireEvent.click(face('k'));
    expect(screen.getByRole('dialog')).toHaveTextContent('1/2');
  });
});

describe('The Inspector', () => {
  it('opens on a right-click of a bot\'s tile and closes on Escape', () => {
    render(<FinanceGameBoard {...props({
      gameState: gameState({ battlefield: [traderA, traderB, { ...enemy, text: 'Alpha Strike. When this attacks alone, draw a card.' }] }),
      oppTraders: [{ ...enemy, text: 'Alpha Strike. When this attacks alone, draw a card.' }],
    })} />);
    fireEvent.contextMenu(face('e'));
    const box = screen.getByRole('dialog', { name: 'Rival Desk' });
    expect(box).toHaveTextContent('When this attacks alone, draw a card.');
    expect(box).toHaveTextContent('+3 power when it attacks alone.');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Rival Desk' })).toBeNull();
  });

  it('names the type once', () => {
    const activist = card('f', 'Proxy Fight Fund', 'p1', { types: ['FIN_ASSET'], subtypes: ['Activist', 'Asset'], power: null, toughness: null });
    render(<FinanceGameBoard {...props({ gameState: gameState({ battlefield: [traderA, activist] }), myAssets: [activist] })} />);
    fireEvent.contextMenu(face('f'));
    expect(screen.getByRole('dialog', { name: 'Proxy Fight Fund' })).toHaveTextContent('Asset — Activist');
    expect(screen.getByRole('dialog', { name: 'Proxy Fight Fund' })).not.toHaveTextContent('Activist Asset');
  });
});

describe('A card face', () => {
  it('lays the art under the name and numbers', () => {
    render(<FinanceGameBoard {...props()} />);
    const art = Array.from(face('a').children).find((el) => el.getAttribute('aria-hidden') === 'true') as HTMLElement;
    expect(art.className.split(/\s+/)).toEqual(expect.arrayContaining(['absolute', 'inset-0']));
    expect(art.className.split(/\s+/)).not.toContain('relative');
  });

  it('shows each keyword as an icon whose tooltip gives its rule, and Leverage counts what it carries', () => {
    const levered = card('v', 'Rho Opportunist', 'p1', { text: 'Leverage 2. Arbitrage 1. Alpha Strike.', counters: { leverage: 1 } });
    render(<FinanceGameBoard {...props({ gameState: gameState({ battlefield: [levered] }), myTraders: [levered] })} />);
    const icons = within(face('v'));
    expect(icons.getByLabelText('Leverage 2')).toHaveTextContent('⚖1');
    expect(icons.getByLabelText('Arbitrage 1')).toHaveTextContent('⇄1');
    expect(face('v').textContent).not.toMatch(/Leverage|Arbitrage|Alpha/);
    fireEvent.mouseEnter(icons.getByLabelText('Alpha Strike').closest('span.relative')!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Alpha Strike +3 power when it attacks alone.');
  });
});

describe('A Derivative attached to a Trader', () => {
  const amp = card('dv', 'Speed Amplifier', 'p1', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });
  const tape = card('dt', 'Ticker Tape Derivative', 'p1', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });
  const hedge = card('dh', 'Delta Hedge', 'p2', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });

  it('shows on its host as a badge named on hover, whose right-click opens its own card', () => {
    render(<FinanceGameBoard {...props({
      gameState: gameState({ battlefield: [traderA, traderB, enemy, amp, tape, hedge], mode_state: { finance_attachments: { dv: 'a', dt: 'a', dh: 'e' } } }),
    })} />);
    const onAlpha = within(face('a'));
    expect(onAlpha.getByTitle('Speed Amplifier')).toBeInTheDocument();
    expect(onAlpha.getByTitle('Ticker Tape Derivative')).toBeInTheDocument();
    expect(within(face('e')).getByTitle('Delta Hedge')).toBeInTheDocument();
    expect(within(face('b')).queryByTitle(/Amplifier|Tape|Hedge/)).toBeNull();

    fireEvent.contextMenu(onAlpha.getByTitle('Speed Amplifier'));
    expect(screen.getByRole('dialog', { name: 'Speed Amplifier' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Alpha Desk' })).toBeNull();
  });

  it('counts copies of one Derivative on one badge', () => {
    const amp2 = { ...amp, id: 'dv2' };
    render(<FinanceGameBoard {...props({
      gameState: gameState({ battlefield: [traderA, traderB, enemy, amp, amp2], mode_state: { finance_attachments: { dv: 'a', dv2: 'a' } } }),
    })} />);
    const badges = within(face('a')).getAllByTitle(/Speed Amplifier/);
    expect(badges).toHaveLength(1);
    expect(badges[0]).toHaveTextContent('2');
  });
});

describe('The first screen', () => {
  it('puts the banner and its button, both floors and your hand before the log, with no side rail', () => {
    const inHand = card('k', 'Retail Flow Chaser', 'p1');
    render(<FinanceGameBoard {...props({ gameState: gameState({ hand: [inHand] }), myHand: [inHand] })} />);
    const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const log = screen.getByRole('button', { name: 'Log' });
    expect(before(screen.getByRole('button', { name: 'Skip combat' }), document.querySelector('[data-floor="theirs"]')!)).toBe(true);
    expect(before(document.querySelector('[data-floor="mine"]')!, face('k'))).toBe(true);
    expect(before(face('k'), log)).toBe(true);
    expect(document.querySelectorAll('aside')).toHaveLength(0);
  });
});

// ---- The log -----------------------------------------------------------------

describe('The log', () => {
  const line = (turn: number, text: string, player: string, icon: string) => ({ turn, text, player, icon, event_type: 'x', card_ids: [] });

  it('shows at most its last lines at rest, and a staged Dark Pool Order unnamed', () => {
    const entries = Array.from({ length: 11 }, (_, i) => line(i, `Bot drew a card ${i}.`, 'p2', 'draw'));
    entries.push(line(12, 'Bot staged a Dark Pool Order.', 'p2', 'play'));
    render(<FinanceGameBoard {...props({ gameState: gameState({ game_log: entries }) })} />);
    const shown = document.querySelectorAll('[data-log-line]');
    expect(shown).toHaveLength(LOG_LINES_AT_REST);
    expect(LOG_LINES_AT_REST).toBe(6);
    expect(shown[shown.length - 1]).toHaveTextContent('Bot staged a Dark Pool Order.');
    expect(document.body.textContent).not.toMatch(/Dark Pool Flash Order/);
  });

  it('replays the bot\'s new lines one at a time', () => {
    vi.useFakeTimers();
    try {
      const first = [line(1, 'You played Alpha Desk.', 'p1', 'play')];
      const { rerender } = render(<FinanceGameBoard {...props({ gameState: gameState({ game_log: first }) })} />);
      const next = [...first, line(2, 'Bot drew a card.', 'p2', 'draw'), line(2, 'Rival Desk attacks.', 'p2', 'attack')];
      rerender(<FinanceGameBoard {...props({ gameState: gameState({ game_log: next }) })} />);
      expect(document.querySelectorAll('[data-log-line]')).toHaveLength(2);
      act(() => {
        vi.advanceTimersByTime(400);
      });
      expect(document.querySelectorAll('[data-log-line]')).toHaveLength(3);
    } finally {
      vi.useRealTimers();
    }
  });
});

// ---- Sounds ------------------------------------------------------------------------

describe('The order sounds', () => {
  it('play for a cast that arrives once the log is a full window of 50 lines', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
    sounds.real = true;
    try {
      const line = (i: number, event_type = 'draw') => ({ turn: i, text: `Line ${i}.`, event_type, player: 'p2', icon: 'draw', card_ids: [] });
      const full = Array.from({ length: 50 }, (_, i) => line(i));
      const { rerender } = render(<FinanceGameBoard {...props({ gameState: gameState({ game_log: full }) })} />);
      play.mockClear();
      const slid = [...full.slice(1), line(50, 'fin_card_cast')];
      rerender(<FinanceGameBoard {...props({ gameState: gameState({ game_log: slid }) })} />);
      expect(play).toHaveBeenCalledTimes(1);
    } finally {
      sounds.real = false;
      play.mockRestore();
    }
  });
});

// ---- Storage --------------------------------------------------------------------

describe('Finance board where the browser blocks storage', () => {
  const blocked = () => new DOMException('The operation is insecure.', 'SecurityError');
  const stubs: Record<string, PropertyDescriptor> = {
    'a getter that throws': {
      configurable: true,
      get() {
        throw blocked();
      },
    },
    'methods that throw': {
      configurable: true,
      writable: true,
      value: {
        get length() {
          return 0;
        },
        clear: () => {
          throw blocked();
        },
        getItem: () => {
          throw blocked();
        },
        key: () => {
          throw blocked();
        },
        removeItem: () => {
          throw blocked();
        },
        setItem: () => {
          throw blocked();
        },
      },
    },
  };

  for (const [name, stub] of Object.entries(stubs)) {
    it(`renders, and its settings change in memory, with ${name}`, () => {
      const saved = Object.getOwnPropertyDescriptor(window, 'localStorage');
      Object.defineProperty(window, 'localStorage', stub);
      sounds.real = true;
      try {
        render(<FinanceGameBoard {...props()} />);
        expect(face('a')).toBeInTheDocument();

        render(<SettingsPopover />);
        fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
        const fiveSeconds = screen.getByRole('button', { name: '5s' });
        fireEvent.click(fiveSeconds);
        expect(fiveSeconds).toHaveStyle({ color: '#00FF88' });
        const soundsBox = screen.getByRole('checkbox');
        expect(soundsBox).toBeChecked();
        fireEvent.click(soundsBox);
        expect(soundsBox).not.toBeChecked();
      } finally {
        sounds.real = false;
        if (saved) Object.defineProperty(window, 'localStorage', saved);
      }
    });
  }
});
