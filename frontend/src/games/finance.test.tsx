/**
 * Finance board: a person attacks with several Traders.
 *
 * Clicking one of your attack-ready Traders marks it ATK and sends the whole
 * attack; clicking it again takes it back and sends the rest. Enemy Traders
 * are not targets. The attack is forgotten once the Trading Session ends.
 */

import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

function makeTrader(id: string, name: string, controller: string): CardData {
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
  };
}

function makePlayer(id: string, name: string): PlayerData {
  return { id, name, life: 30, has_lost: false, hand_size: 0, library_size: 30 };
}

const traderA = makeTrader('a', 'Alpha Desk', 'p1');
const traderB = makeTrader('b', 'Beta Desk', 'p1');
const enemy = makeTrader('e', 'Rival Desk', 'p2');

function gameState(): GameState {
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
  } as GameState;
}

function board(
  currentPhase: string,
  onDeclareAttackers: (a: { attacker_id: string }[]) => void,
  opts: {
    state?: GameState;
    isMyTurn?: boolean;
    onDeclareBlockers?: (b: { attacker_id: string; blocker_id: string }[]) => void;
  } = {},
) {
  const noop = () => {};
  return (
    <FinanceGameBoard
      gameState={opts.state ?? gameState()}
      playerId="p1"
      opponentId="p2"
      myPlayer={makePlayer('p1', 'You')}
      opponentPlayer={makePlayer('p2', 'Bot')}
      myTraders={[traderA, traderB]}
      myAssets={[]}
      myStructures={[]}
      myHand={[]}
      myDerivDesk={[]}
      oppTraders={[enemy]}
      oppAssets={[]}
      currentPhase={currentPhase}
      myLiquidity={3}
      myLiquidityMax={3}
      darkPoolActive={false}
      isMyTurn={opts.isMyTurn ?? true}
      canPlayCard={() => false}
      canAttack={(c) => c.controller === 'p1' && !c.tapped && !c.summoning_sickness}
      canBlock={() => false}
      onPlayCard={noop}
      onDeclareAttackers={onDeclareAttackers}
      onDeclareBlockers={opts.onDeclareBlockers ?? noop}
      onActivateAbility={noop}
      onEndTurn={noop}
    />
  );
}

// A Trader's name shows on its tile and, once it attacks, in the ATTACK panel.
const tile = (name: string) =>
  screen.getAllByText(name).map((el) => el.closest('button')).find((b) => b !== null) as HTMLButtonElement;
const showsAtk = (name: string) => within(tile(name)).queryByText('ATK') !== null;

describe('FinanceGameBoard attack selection', () => {
  it('toggles each of your Traders into and out of one attack', () => {
    const declare = vi.fn();
    const { rerender } = render(board('TRADING_SESSION', declare));

    fireEvent.click(tile('Alpha Desk'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'a' }]);
    expect(showsAtk('Alpha Desk')).toBe(true);

    fireEvent.click(tile('Beta Desk'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'a' }, { attacker_id: 'b' }]);

    fireEvent.click(tile('Alpha Desk'));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'b' }]);
    expect(showsAtk('Alpha Desk')).toBe(false);
    expect(showsAtk('Beta Desk')).toBe(true);

    const calls = declare.mock.calls.length;
    expect(tile('Rival Desk')).toBeDisabled();
    fireEvent.click(tile('Rival Desk'));
    expect(declare).toHaveBeenCalledTimes(calls);

    expect(document.body.textContent).not.toMatch(/ATTACK DIRECT/i);
    expect(document.body.textContent).not.toMatch(/ENEMY TRADER/i);

    rerender(board('SETTLEMENT', declare));
    expect(screen.queryAllByText('ATK')).toHaveLength(0);
  });

  it('lists the attack in the right rail, and Clear sends an empty attack', () => {
    const declare = vi.fn();
    render(board('TRADING_SESSION', declare));

    fireEvent.click(tile('Alpha Desk'));
    fireEvent.click(tile('Beta Desk'));
    const panel = screen.getByText('ATTACK').closest('section') as HTMLElement;
    expect(within(panel).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'Alpha Desk2/3',
      'Beta Desk2/3',
    ]);
    expect(screen.getByText('Combat runs when you press CLOSE MARKET')).toBeInTheDocument();

    fireEvent.click(within(panel).getByRole('button', { name: 'Clear' }));
    expect(declare).toHaveBeenLastCalledWith([]);
    expect(screen.queryAllByText('ATK')).toHaveLength(0);
  });
});

describe('FinanceGameBoard block prompt', () => {
  // The bot (p2) attacks with Rival Desk; you (p1) are asked to block.
  const prompt = {
    phase: 'declare_blockers',
    attacking_player: 'p2',
    defending_player: 'p1',
    attackers: [{ attacker_id: 'e' }],
  };
  const botTurn = (fields: Partial<GameState>): GameState => ({
    ...gameState(),
    active_player: 'p2',
    priority_player: 'p2',
    ...fields,
  });
  const panel = () => screen.getByText('DECLARE BLOCKERS').closest('.border-rose-500') as HTMLElement;

  it('opens from mode_state, and Confirm sends the chosen block', () => {
    const declare = vi.fn();
    render(board('TRADING_SESSION', vi.fn(), {
      state: botTurn({ mode_state: { finance_combat: prompt } }),
      isMyTurn: false,
      onDeclareBlockers: declare,
    }));

    expect(within(panel()).getByText('Rival Desk')).toBeInTheDocument();
    expect(screen.getByText('CHOOSE YOUR BLOCKS')).toBeInTheDocument();
    expect(screen.queryByText('AWAITING OPPONENT')).toBeNull();

    fireEvent.change(within(panel()).getByRole('combobox'), { target: { value: 'a' } });
    fireEvent.click(within(panel()).getByRole('button', { name: 'Confirm' }));
    expect(declare).toHaveBeenLastCalledWith([{ attacker_id: 'e', blocker_id: 'a' }]);
  });

  it('sends no blocks on Take Hits', () => {
    const declare = vi.fn();
    render(board('TRADING_SESSION', vi.fn(), {
      state: botTurn({ mode_state: { finance_combat: prompt } }),
      isMyTurn: false,
      onDeclareBlockers: declare,
    }));

    fireEvent.click(within(panel()).getByRole('button', { name: 'Take Hits' }));
    expect(declare).toHaveBeenLastCalledWith([]);
  });

  it('reads the prompt only from mode_state', () => {
    render(board('TRADING_SESSION', vi.fn(), {
      state: botTurn({ finance_combat: prompt } as unknown as Partial<GameState>),
      isMyTurn: false,
    }));

    expect(screen.queryByText('DECLARE BLOCKERS')).toBeNull();
    expect(screen.getByText('AWAITING OPPONENT')).toBeInTheDocument();
  });
});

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
        render(board('TRADING_SESSION', vi.fn()));
        expect(tile('Alpha Desk')).toBeInTheDocument();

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
