/**
 * Finance board: a person attacks with several Traders.
 *
 * Clicking one of your attack-ready Traders marks it ATK and sends the whole
 * attack; clicking it again takes it back and sends the rest. Enemy Traders
 * are not targets. The attack is forgotten once the Trading Session ends.
 */

import { fireEvent, render, screen, within } from '@testing-library/react';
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
import { countWords } from '../test/wordsAtRest';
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

// ---- FIN-5: what is in play, in one set of numbers ----------------------

function card(id: string, name: string, controller: string, fields: Partial<CardData> = {}): CardData {
  return { ...makeTrader(id, name, controller), ...fields };
}

function props(overrides: Partial<FinanceGameBoardProps> = {}): FinanceGameBoardProps {
  const noop = () => {};
  return {
    gameState: gameState(),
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
    canAttack: (c) => c.controller === 'p1' && !c.tapped && !c.summoning_sickness,
    canBlock: () => false,
    onPlayCard: noop,
    onDeclareAttackers: noop,
    onDeclareBlockers: noop,
    onActivateAbility: noop,
    onEndTurn: noop,
    ...overrides,
  };
}

/** The element a card's name sits in that answers a right-click: its tile or hand card. */
const faceOf = (name: string): HTMLElement =>
  screen.getAllByText(name).map((el) => el.closest('[title]')).find((el) => el !== null) as HTMLElement;

/** The open right-click card box: the panel its ✕ button sits in. */
const cardBox = () => screen.queryByText('✕')?.parentElement ?? null;

/** The tiles of one Trading Floor row, found from the row's label. */
const rowTiles = (label: string): HTMLElement[] =>
  Array.from(screen.getByText(label).parentElement!.lastElementChild!.children) as HTMLElement[];

afterEach(() => {
  useCardInspectorStore.getState().close();
});

// Damage stays on a Trader across turns: this one is printed 3/4 and has taken 2.
const hurt = card('h', 'Market Maker', 'p1', { power: 3, toughness: 4, damage: 2 });

describe('Finance board tiles', () => {
  it('lay the art under the name and numbers, and a hand card keeps its art strip', () => {
    const asset = card('s', 'Seed Fund', 'p1', { types: ['FIN_ASSET'], power: null, toughness: null });
    const inHand = card('k', 'Hand Desk', 'p1');
    render(<FinanceGameBoard {...props({
      gameState: { ...gameState(), battlefield: [traderA, traderB, enemy, asset], hand: [inHand] },
      myAssets: [asset],
      myHand: [inHand],
    })} />);

    const artRoot = (face: HTMLElement) =>
      Array.from(face.children).find((el) => el.getAttribute('aria-hidden') === 'true') as HTMLElement;
    for (const name of ['Alpha Desk', 'Seed Fund']) {
      const art = artRoot(faceOf(name)).className.split(/\s+/);
      expect(art).toContain('absolute');
      expect(art).not.toContain('relative');
    }
    expect(artRoot(faceOf('Hand Desk')).className.split(/\s+/)).toContain('relative');
  });
});

describe('A Trader reads one set of numbers', () => {
  const numbersIn = (scope: HTMLElement) => within(scope).getByTitle('Aggression 3 · Defense 2 of 4');
  const markedIn = (numbers: HTMLElement) => numbers.querySelector('[data-damaged]')?.textContent;

  it('on its tile, in its card box and in the attack list: its remaining Defense, marked', () => {
    render(<FinanceGameBoard {...props({
      gameState: { ...gameState(), battlefield: [traderA, hurt, enemy] },
      myTraders: [traderA, hurt],
    })} />);

    const onTile = numbersIn(faceOf('Market Maker'));
    expect(onTile).toHaveTextContent(/^3\/2$/);
    expect(markedIn(onTile)).toBe('2');

    fireEvent.click(faceOf('Market Maker'));
    const panel = screen.getByText('ATTACK').closest('section') as HTMLElement;
    expect(numbersIn(panel)).toHaveTextContent(/^3\/2$/);

    fireEvent.contextMenu(faceOf('Market Maker'));
    const inBox = numbersIn(cardBox()!);
    expect(inBox).toHaveTextContent(/^3\/2$/);
    expect(markedIn(inBox)).toBe('2');
    expect(cardBox()).not.toHaveTextContent(/DMG/);
  });

  it('in the block panel, for an attacker and for a blocker', () => {
    const raider = card('r', 'Market Maker', 'p2', { power: 3, toughness: 4, damage: 2 });
    const wall = card('w', 'Hedged Desk', 'p1', { power: 1, toughness: 5, damage: 1 });
    render(<FinanceGameBoard {...props({
      gameState: {
        ...gameState(),
        active_player: 'p2',
        battlefield: [wall, raider],
        mode_state: { finance_combat: {
          phase: 'declare_blockers', attacking_player: 'p2', defending_player: 'p1', attackers: [{ attacker_id: 'r' }],
        } },
      },
      myTraders: [wall],
      oppTraders: [raider],
      isMyTurn: false,
    })} />);

    const panel = screen.getByText('DECLARE BLOCKERS').closest('.border-rose-500') as HTMLElement;
    expect(numbersIn(panel)).toHaveTextContent(/^3\/2$/);
    expect(within(panel).getByRole('option', { name: 'Hedged Desk 1/4' })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/AGG|DEF|P\/T/);
  });

  it('in the hand and the inspector: its printed numbers, with no AGG or DEF', () => {
    const inHand = card('k', 'Retail Flow Chaser', 'p1', { power: 1, toughness: 2 });
    render(<>
      <FinanceGameBoard {...props({ gameState: { ...gameState(), hand: [inHand] }, myHand: [inHand], canPlayCard: () => true })} />
      <CardInspector />
    </>);

    expect(within(faceOf('Retail Flow Chaser')).getByTitle('Aggression 1 · Defense 2')).toHaveTextContent(/^1\/2$/);
    fireEvent.click(faceOf('Retail Flow Chaser'));
    const inspector = screen.getByRole('dialog');
    expect(inspector).toHaveTextContent('1/2');
    expect(document.body.textContent).not.toMatch(/AGG|DEF|P\/T/);
  });
});

describe('The right-click card box', () => {
  it('closes on Escape', () => {
    render(<FinanceGameBoard {...props()} />);
    fireEvent.contextMenu(faceOf('Alpha Desk'));
    expect(cardBox()).toHaveTextContent('Alpha Desk');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(cardBox()).toBeNull();
  });

  it('names the type once', () => {
    const activist = card('f', 'Proxy Fight Fund', 'p1', {
      types: ['FIN_ASSET'], subtypes: ['Activist', 'Asset'], power: null, toughness: null,
    });
    const plain = card('g', 'Plain Asset', 'p1', { types: ['FIN_ASSET'], subtypes: ['Asset'], power: null, toughness: null });
    render(<FinanceGameBoard {...props({
      gameState: { ...gameState(), battlefield: [traderA, traderB, enemy, activist, plain] },
      myAssets: [activist, plain],
    })} />);

    fireEvent.contextMenu(faceOf('Proxy Fight Fund'));
    expect(within(cardBox()!).getByText(/^ASSET/)).toHaveTextContent(/^ASSET — Activist$/);
    fireEvent.click(screen.getByText('✕'));

    fireEvent.contextMenu(faceOf('Plain Asset'));
    expect(within(cardBox()!).getByText(/^ASSET/)).toHaveTextContent(/^ASSET$/);
  });
});

describe('A card you cannot play says why', () => {
  const dear = card('d', 'Front-Running Algo', 'p1', { mana_cost: '{2}' });
  const cheap = card('c', 'Spoofing Algo', 'p1', { mana_cost: '{1}' });
  const affordable = (c: CardData) => parseInt((c.mana_cost ?? '0').replace(/\D/g, '') || '0', 10) <= 1;

  it('opens the inspector with Play disabled and the reason, also on hover', () => {
    const play = vi.fn();
    render(<>
      <FinanceGameBoard {...props({
        gameState: { ...gameState(), hand: [dear, cheap] },
        myHand: [dear, cheap],
        myLiquidity: 1,
        canPlayCard: affordable,
        onPlayCard: play,
      })} />
      <CardInspector />
    </>);

    expect(faceOf('Front-Running Algo')).toHaveAttribute('title', 'Need 2 Liquidity, you have 1');
    fireEvent.click(faceOf('Front-Running Algo'));
    const inspector = screen.getByRole('dialog');
    expect(within(inspector).getByRole('button', { name: 'Play' })).toBeDisabled();
    expect(inspector).toHaveTextContent('Need 2 Liquidity, you have 1');
    expect(play).not.toHaveBeenCalled();
  });

  it('says "Not your turn" on the bot\'s turn', () => {
    render(<FinanceGameBoard {...props({
      gameState: { ...gameState(), active_player: 'p2', hand: [cheap] },
      myHand: [cheap],
      isMyTurn: false,
    })} />);
    expect(faceOf('Spoofing Algo')).toHaveAttribute('title', 'Not your turn');
  });

  it('plays an affordable card from the inspector on your turn', () => {
    const play = vi.fn();
    render(<>
      <FinanceGameBoard {...props({
        gameState: { ...gameState(), hand: [dear, cheap] },
        myHand: [dear, cheap],
        myLiquidity: 1,
        canPlayCard: affordable,
        onPlayCard: play,
      })} />
      <CardInspector />
    </>);

    fireEvent.click(faceOf('Spoofing Algo'));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Play' }));
    expect(play).toHaveBeenCalledWith('c');
  });
});

describe('The attack controls come first', () => {
  it('puts CLOSE MARKET, then your Trading Floor, before the side panels', () => {
    render(<FinanceGameBoard {...props()} />);
    const before = (a: string, b: string) =>
      !!(screen.getByText(a).compareDocumentPosition(screen.getByText(b)) & Node.DOCUMENT_POSITION_FOLLOWING);

    expect(before('CLOSE MARKET', 'YOUR TRADING FLOOR')).toBe(true);
    expect(before('YOUR TRADING FLOOR', 'LIQUIDITY POOL')).toBe(true);
    expect(before('YOUR TRADING FLOOR', 'MARKET FEED')).toBe(true);
  });
});

describe('A Derivative attached to a Trader', () => {
  const amp = card('dv', 'Speed Amplifier', 'p1', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });
  const tape = card('dt', 'Ticker Tape Derivative', 'p1', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });
  const hedge = card('dh', 'Delta Hedge', 'p2', { types: ['FIN_DERIVATIVE'], power: null, toughness: null });

  it('shows on its host as a badge named on hover, whose right-click opens its card box', () => {
    render(<FinanceGameBoard {...props({
      gameState: {
        ...gameState(),
        battlefield: [traderA, traderB, enemy, amp, tape, hedge],
        mode_state: { finance_attachments: { dv: 'a', dt: 'a', dh: 'e' } },
      },
    })} />);

    const onAlpha = within(faceOf('Alpha Desk'));
    expect(onAlpha.getByTitle('Speed Amplifier')).toBeInTheDocument();
    expect(onAlpha.getByTitle('Ticker Tape Derivative')).toBeInTheDocument();
    expect(within(faceOf('Rival Desk')).getByTitle('Delta Hedge')).toBeInTheDocument();
    expect(within(faceOf('Beta Desk')).queryByTitle(/Amplifier|Tape|Hedge/)).toBeNull();

    fireEvent.contextMenu(onAlpha.getByTitle('Speed Amplifier'));
    expect(cardBox()).toHaveTextContent('Speed Amplifier');
    expect(cardBox()).not.toHaveTextContent('Alpha Desk');
  });

  it('counts copies of one Derivative on one badge', () => {
    const amp2 = { ...amp, id: 'dv2' };
    render(<FinanceGameBoard {...props({
      gameState: {
        ...gameState(),
        battlefield: [traderA, traderB, enemy, amp, amp2],
        mode_state: { finance_attachments: { dv: 'a', dv2: 'a' } },
      },
    })} />);

    const badge = within(faceOf('Alpha Desk')).getByTitle(/Speed Amplifier/);
    expect(badge).toHaveTextContent('2');
    expect(within(faceOf('Alpha Desk')).getAllByTitle(/Speed Amplifier/)).toHaveLength(1);
  });
});

// ---- The board at rest, mid-game: the word count may not rise ------------

const REST_HAND_TEXT = [
  'Alpha Strike. When this attacks alone, draw a card.',
  'Deal 2 damage to target Trader.',
  'Each of your Traders gets +1/+0 until end of turn.',
];

function restFixture(): FinanceGameBoardProps {
  const mine = [
    card('m1', 'Retail Flow Chaser', 'p1', { power: 3, toughness: 2, text: 'Alpha Strike.' }),
    card('m2', 'Spoofing Algo', 'p1', { power: 4, toughness: 1, text: 'Alpha Strike.', tapped: true }),
    card('m3', 'Market Maker', 'p1', { power: 2, toughness: 4, damage: 2 }),
    card('m4', 'Latency Arbitrageur', 'p1', { power: 2, toughness: 2, summoning_sickness: true }),
  ];
  const theirs = [
    card('o1', 'Statistical Arb Clerk', 'p2', { power: 1, toughness: 4 }),
    card('o2', 'Risk Manager', 'p2', { power: 1, toughness: 4 }),
    card('o3', 'Correlation Trader', 'p2', { power: 2, toughness: 4 }),
    card('o4', 'Factor Model Analyst', 'p2', { power: 1, toughness: 4, tapped: true }),
  ];
  const deriv = card('x1', 'Ticker Tape Derivative', 'p1', { types: ['FIN_DERIVATIVE'], power: null, toughness: null, mana_cost: '{2}' });
  const hand = [
    card('h1', 'Front-Running Algo', 'p1', { mana_cost: '{2}', power: 2, toughness: 2, text: REST_HAND_TEXT[0] }),
    card('h2', 'Bandwidth Predator', 'p1', { mana_cost: '{3}', power: 3, toughness: 2, text: 'Alpha Strike.' }),
    card('h3', 'Flash Crash Bot', 'p1', { mana_cost: '{4}', power: 4, toughness: 1, text: 'Alpha Strike.' }),
    card('h4', 'Fill-or-Kill Executor', 'p1', { mana_cost: '{1}', power: 1, toughness: 1, text: '' }),
    card('h5', 'Quote Stuffing Burst', 'p1', { mana_cost: '{1}', types: ['FIN_ORDER'], power: null, toughness: null, text: REST_HAND_TEXT[1] }),
    card('h6', 'Momentum Ignition', 'p1', { mana_cost: '{2}', types: ['FIN_STRATEGY'], power: null, toughness: null, text: REST_HAND_TEXT[2] }),
    card('h7', 'Speed Amplifier', 'p1', { mana_cost: '{2}', types: ['FIN_DERIVATIVE'], power: null, toughness: null, text: 'Attach to a Trader. It gets +2/+0.' }),
  ];
  const state: GameState = {
    ...gameState(),
    turn_number: 9,
    battlefield: [...mine, ...theirs, deriv],
    hand,
    game_log: [
      { turn: 8, text: 'Bot played Risk Manager.', event_type: 'play_card' },
      { turn: 8, text: 'Bot ended the turn.', event_type: 'fin_end_turn' },
      { turn: 9, text: 'You played Market Maker.', event_type: 'fin_play_card' },
    ],
    mode_state: { finance_attachments: { x1: 'm1' } },
  } as GameState;
  return props({
    gameState: state,
    myTraders: mine,
    oppTraders: theirs,
    myHand: hand,
    myLiquidity: 3,
    myLiquidityMax: 5,
    canPlayCard: (c) => parseInt((c.mana_cost ?? '0').replace(/\D/g, '') || '0', 10) <= 3,
  });
}

/** The fixture's counts at the base commit, 360f486bf (step 0 of FIN-5's brief). */
const REST_AT_BASE = {
  total: 209,
  outside: 209,
  tiles: {
    'Retail Flow Chaser': 4,
    'Spoofing Algo': 4,
    'Market Maker': 3,
    'Latency Arbitrageur': 4,
    'Statistical Arb Clerk': 4,
    'Risk Manager': 3,
    'Correlation Trader': 3,
    'Factor Model Analyst': 5,
  } as Record<string, number>,
};

describe('Finance board at rest', () => {
  it('holds no more words than at the base, on the screen, outside the faces or on any tile', () => {
    const { container } = render(<FinanceGameBoard {...restFixture()} />);
    const count = countWords(container);
    const names = restFixture().gameState.battlefield.map((c) => c.name);
    const tiles: Record<string, number> = {};
    const tileWords: Record<string, string[]> = {};
    for (const tile of [...rowTiles('YOUR TRADING FLOOR'), ...rowTiles("Bot's TRADING FLOOR")]) {
      const name = names.find((n) => tile.textContent?.startsWith(n)) ?? tile.textContent ?? '';
      const words = countWords(tile);
      tiles[name] = words.total;
      tileWords[name] = [...words.faces.flatMap((f) => f.words), ...words.outside];
    }
    console.log(`FIN-5 rest count: ${JSON.stringify({ total: count.total, outside: count.outside.length, tiles })}`);
    console.log(`FIN-5 rest words outside: ${count.outside.join(' ')}`);
    console.log(`FIN-5 rest tile words: ${JSON.stringify(tileWords)}`);
    expect(count.total).toBeLessThanOrEqual(REST_AT_BASE.total);
    expect(count.outside.length).toBeLessThanOrEqual(REST_AT_BASE.outside);
    for (const [name, words] of Object.entries(REST_AT_BASE.tiles)) {
      expect(tiles[name], name).toBeLessThanOrEqual(words);
    }
  });
});
