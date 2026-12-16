/**
 * The Hearthstone board as the server sends it: the battlefield holds every minion, both seats'
 * weapons and only the viewer's own secrets; `mode_state.seats` gives each seat's hero, class,
 * secret count and weapon card id; `mode_state.legal`, `costs` and `refusals` give the person's
 * moves. The board is driven through `useHSGame`, as HSGameView drives it, with the socket stubbed
 * and every request read from the mocked fetch: what a person sees and what the board sends.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState } from '../../types';

vi.mock('../../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../../stores/gameStore';
import { useCardPreviewStore } from '../../hooks/useCardPreview';
import { useCardInspectorStore } from '../../hooks/useCardInspector';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import { useHSGame } from '../../hooks/useHSGame';
import CardInspector from '../cards/CardInspector';
import { countWords } from '../../test/wordsAtRest';
import { HSGameBoard } from './HSGameBoard';

const ME = 'p-me';
const BOT = 'p-bot';

function card(over: Partial<CardData> & Pick<CardData, 'id' | 'name' | 'types' | 'controller'>): CardData {
  return {
    mana_cost: '{2}', subtypes: [], power: null, toughness: null, text: '', tapped: false,
    counters: {}, damage: 0, owner: over.controller, keywords: [], summoning_sickness: false,
    attacks_this_turn: 0, ...over,
  } as CardData;
}

// --- Offers, written as the server writes them (src/server/modes/hs.py `_offer`) ----------------

type Offer = Record<string, unknown> & { id: string; type: string; request: Record<string, unknown> };

function play(cardId: string, at: { target?: string; choice?: number; option?: string; slot?: number } = {}): Offer {
  const request: Record<string, unknown> = { action_type: 'HS_PLAY_CARD', card_id: cardId };
  if (at.target) request.targets = [[at.target]];
  if (at.choice !== undefined) request.choice = at.choice;
  if (at.slot !== undefined) request.slot = at.slot;
  const id = `play:${cardId}${at.target ? `:${at.target}` : ''}${at.choice !== undefined ? `:c${at.choice}` : ''}${at.slot !== undefined ? `:s${at.slot}` : ''}`;
  return { id, type: 'HS_PLAY_CARD', label: id, card_id: cardId, target_id: at.target, choice: at.choice, option: at.option, slot: at.slot, request };
}

function power(target?: string): Offer {
  return {
    id: `hero_power${target ? `:${target}` : ''}`, type: 'HS_HERO_POWER', label: 'Use hero power', target_id: target,
    request: target ? { action_type: 'HS_HERO_POWER', targets: [[target]] } : { action_type: 'HS_HERO_POWER' },
  };
}

function attack(attacker: string, target: string): Offer {
  return {
    id: `attack:${attacker}:${target}`, type: 'HS_ATTACK', label: 'Attack', attacker_id: attacker, target_id: target,
    request: { action_type: 'HS_ATTACK', source_id: attacker, targets: [[target]] },
  };
}

const END: Offer = { id: 'end_turn', type: 'HS_END_TURN', label: 'End turn', request: { action_type: 'HS_END_TURN' } };

// --- The position: the person's turn mid-game, five cards in hand, minions on both sides --------
// (the words-at-rest fixture: the same state was counted at the base, 72 words).

const RAPTOR = card({ id: 'm-raptor', name: 'Bloodfen Raptor', types: ['MINION'], controller: ME, power: 3, toughness: 2, subtypes: ['Beast'] });
const FARSEER = card({ id: 'm-farseer', name: 'Thrallmar Farseer', types: ['MINION'], controller: ME, power: 2, toughness: 3, keywords: ['windfury'], text: 'Windfury', attacks_this_turn: 1 });
const WATCHER = card({ id: 'm-watcher', name: 'Ancient Watcher', types: ['MINION'], controller: ME, power: 4, toughness: 5, text: "Can't Attack." });
const CROC = card({ id: 'm-croc', name: 'River Crocolisk', types: ['MINION'], controller: BOT, power: 2, toughness: 3, subtypes: ['Beast'] });
const SENJIN = card({ id: 'm-senjin', name: "Sen'jin Shieldmasta", types: ['MINION'], controller: BOT, power: 3, toughness: 5, keywords: ['taunt'], text: 'Taunt' });
const AXE = card({ id: 'w-axe', name: 'Fiery War Axe', types: ['WEAPON'], controller: BOT, power: 3, toughness: 2, text: 'An axe with an edge.' });
const TRAP = card({
  id: 's-trap', name: 'Explosive Trap', types: ['SECRET'], controller: ME,
  text: 'Secret: When your hero is attacked, deal 2 damage to all enemies.',
});

const FIREBALL = card({ id: 'c-fireball', name: 'Fireball', types: ['SPELL'], controller: ME, mana_cost: '{4}', text: 'Deal 6 damage.' });
const CLAW = card({ id: 'c-claw', name: 'Druid of the Claw', types: ['MINION'], controller: ME, mana_cost: '{5}', power: 4, toughness: 4, text: 'Choose One - Charge; or +2 Health and Taunt.' });
const ELEMENTAL = card({ id: 'c-elemental', name: 'Fire Elemental', types: ['MINION'], controller: ME, mana_cost: '{6}', power: 6, toughness: 5, text: 'Battlecry: Deal 3 damage.' });
const INTELLECT = card({ id: 'c-intellect', name: 'Arcane Intellect', types: ['SPELL'], controller: ME, mana_cost: '{3}', text: 'Draw 2 cards.' });
const CONTROL = card({ id: 'c-control', name: 'Mind Control', types: ['SPELL'], controller: ME, mana_cost: '{10}', text: 'Take control of an enemy minion.' });

const CHARACTERS = ['m-raptor', 'm-farseer', 'm-watcher', 'm-croc', 'm-senjin', 'h-me', 'h-bot'];
const CLAW_OPTIONS = ['Charge', '+2 Health and Taunt'];

/** Every move the rule takes in the position, in the legal list's order. */
function positionOffers(): Offer[] {
  return [
    ...CHARACTERS.map((target) => play('c-fireball', { target })),
    ...[0, 1].flatMap((choice) => [0, 1, 2, 3].map((slot) => play('c-claw', { choice, option: CLAW_OPTIONS[choice], slot }))),
    ...CHARACTERS.flatMap((target) => [0, 1, 2, 3].map((slot) => play('c-elemental', { target, slot }))),
    play('c-intellect'),
    ...CHARACTERS.map((target) => power(target)),
    attack('m-raptor', 'm-senjin'),
    attack('m-farseer', 'm-senjin'),
    END,
  ];
}

const POSITION_MOVES = {
  costs: { 'c-fireball': 4, 'c-claw': 5, 'c-elemental': 6, 'c-intellect': 3, 'c-control': 10 },
  refusals: {
    'c-control': 'Needs 10 mana',
    'm-watcher': 'It cannot attack',
    'h-me': 'Your hero has no weapon',
  },
};

function hsState(over: Partial<GameState> = {}, moves: Record<string, unknown> = {}): GameState {
  return {
    match_id: 'm-1', turn_number: 13, phase: 'PRECOMBAT_MAIN', step: 'MAIN',
    active_player: ME, priority_player: ME,
    players: {
      [ME]: {
        id: ME, name: 'Ada', life: 24, max_life: 30, has_lost: false, hand_size: 5, library_size: 14,
        hero_id: 'h-me', armor: 0, mana_crystals: 7, mana_crystals_available: 6,
        hero_power_id: 'hp-me', hero_power_name: 'Fireblast', hero_power_cost: 2,
        hero_power_text: 'Deal 1 damage.', hero_power_used: false,
      },
      [BOT]: {
        id: BOT, name: 'AI Opponent', life: 18, max_life: 30, has_lost: false, hand_size: 4, library_size: 13,
        hero_id: 'h-bot', hero_power_id: 'hp-bot', hero_power_name: 'Armor Up!', hero_power_cost: 2,
        hero_power_text: 'Gain 2 Armor.',
      },
    },
    battlefield: [RAPTOR, FARSEER, WATCHER, CROC, SENJIN],
    stack: [], hand: [FIREBALL, CLAW, ELEMENTAL, INTELLECT, CONTROL], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'hearthstone', variant: null,
    mode_state: {
      seats: {
        [ME]: { hero_name: 'Jaina Proudmoore', hero_class: 'Mage', secrets: 0, weapon_id: null },
        [BOT]: { hero_name: 'Garrosh Hellscream', hero_class: 'Warrior', secrets: 0, weapon_id: null },
      },
      legal: positionOffers(),
      ...POSITION_MOVES,
      ...moves,
    },
    ...over,
  } as GameState;
}

// --- Rendering and reading what was sent ---------------------------------------------------------

function Board() {
  const hs = useHSGame();
  if (!hs.gameState || !hs.playerId) return null;
  return <HSGameBoard gameState={hs.gameState} playerId={hs.playerId} isMyTurn={hs.isMyTurn()} moves={hs.moves} send={hs.send} />;
}

let fetchMock: ReturnType<typeof vi.fn>;
let answer: { success: boolean; message: string };

function renderBoard(state: GameState = hsState()) {
  useGameStore.setState({ matchId: 'm-1', playerId: ME, gameState: state });
  return render(<><Board /><CardInspector /></>);
}

/** The request bodies the board posted, without the player id. */
function sent(): Record<string, unknown>[] {
  return fetchMock.mock.calls.map(([, init]) => {
    const { player_id: who, ...request } = JSON.parse(String((init as RequestInit).body));
    expect(who).toBe(ME);
    return request;
  });
}

function fakeDataTransfer() {
  const data: Record<string, string> = {};
  return {
    effectAllowed: '',
    dropEffect: '',
    setData: (key: string, value: string) => { data[key] = value; },
    getData: (key: string) => data[key] ?? '',
    get types() { return Object.keys(data); },
  };
}

/** Drag `from` and drop it on `to`, as a person does. */
function drag(from: Element, to: () => Element) {
  const dataTransfer = fakeDataTransfer();
  fireEvent.dragStart(from, { dataTransfer });
  const target = to();
  fireEvent.dragOver(target, { dataTransfer });
  fireEvent.drop(target, { dataTransfer });
  fireEvent.dragEnd(from, { dataTransfer });
}

const handCard = (name: string) => screen.getByRole('button', { name });
const character = (id: string) => document.querySelector(`[data-card-id="${id}"]`) as HTMLElement;
const gap = (slot: number) => document.querySelector(`[data-slot="${slot}"]`) as HTMLElement;
const myRow = () => screen.getByRole('region', { name: 'Your minions' });
const isLit = (id: string) => /ring-red-500/.test(character(id).className);
const heroPower = () => screen.getByRole('button', { name: /Fireblast/ });

/** Hover a tile as a person does and wait for the card panel to show it. */
async function hoverShows(el: Element, text: string) {
  fireEvent.mouseEnter(el);
  expect(await screen.findByText(text)).toBeInTheDocument();
  fireEvent.mouseLeave(el);
}

beforeEach(() => {
  answer = { success: true, message: '' };
  fetchMock = vi.fn(async () => new Response(JSON.stringify({ ...answer, new_state: null, events: [] }), {
    status: 200, headers: { 'Content-Type': 'application/json' },
  }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  act(() => {
    useCardPreviewStore.getState().clearAll();
    useCardZoneStore.getState().clearAll();
    useCardInspectorStore.getState().close();
    useGameStore.getState().clearGame();
  });
});

// --- What the board shows (the seats, HS-5) -----------------------------------------------------

function seatsState(): GameState {
  const base = hsState({}, { legal: [attack('m-raptor', 'm-croc'), attack('m-raptor', 'h-bot'), END], costs: {}, refusals: {} });
  return {
    ...base,
    battlefield: [RAPTOR, TRAP, CROC, AXE],
    hand: [],
    players: {
      [ME]: { ...base.players[ME], armor: 3, weapon_attack: 1, weapon_durability: 2, hero_power_name: 'Steady Shot', hero_power_text: 'Deal 2 damage to the enemy hero.' },
      [BOT]: { ...base.players[BOT], weapon_attack: 3, weapon_durability: 2, hero_power_name: 'Fireblast', hero_power_text: 'Deal 1 damage.' },
    },
    mode_state: {
      ...base.mode_state,
      seats: {
        [ME]: { hero_name: 'Rexxar', hero_class: 'Hunter', secrets: 1, weapon_id: null },
        [BOT]: { hero_name: 'Jaina Proudmoore', hero_class: 'Mage', secrets: 2, weapon_id: 'w-axe' },
      },
    },
  } as GameState;
}

describe('HSGameBoard: the seats', () => {
  it('holds only minions in the rows: no weapon and no secret', () => {
    renderBoard(seatsState());
    expect(screen.queryByRole('button', { name: 'Fiery War Axe' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Explosive Trap' })).not.toBeInTheDocument();

    const theirs = screen.getByRole('region', { name: "Opponent's minions" });
    expect(within(theirs).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['River Crocolisk']);
    expect(within(myRow()).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Bloodfen Raptor']);
  });

  it('draws one icon per secret by each hero, and the viewer’s own secret shows its card on hover', async () => {
    renderBoard(seatsState());
    const theirs = screen.getByRole('group', { name: '2 secrets' });
    expect(theirs).toHaveAttribute('title', '2 secrets');
    expect(within(theirs).getAllByText('?')).toHaveLength(2);
    expect(within(theirs).queryByRole('img')).not.toBeInTheDocument();

    const mine = screen.getByRole('group', { name: '1 secret' });
    expect(within(mine).getAllByText('?')).toHaveLength(1);
    await hoverShows(within(mine).getByRole('img', { name: 'Explosive Trap' }), TRAP.text);
  });

  it('draws each weapon at its hero with its numbers named, a card weapon showing its card', async () => {
    renderBoard(seatsState());
    expect(screen.getAllByTitle('Weapon attack').map((n) => n.textContent)).toEqual(['3', '1']);
    expect(screen.getAllByTitle('Weapon durability').map((n) => n.textContent)).toEqual(['2', '2']);
    // The dagger has no card; it still shows.
    expect(screen.getByRole('group', { name: 'Weapon' })).toBeInTheDocument();
    await hoverShows(screen.getByRole('group', { name: 'Weapon: Fiery War Axe' }), AXE.text);
  });

  it('names the opponent’s class and shows its hero power, which is not a control', () => {
    renderBoard(seatsState());
    expect(screen.getByText('Mage')).toHaveAttribute('title', 'Jaina Proudmoore');
    expect(screen.getByText('Hunter')).toHaveAttribute('title', 'Rexxar');

    const theirPower = screen.getByRole('img', { name: 'Hero power: Fireblast' });
    expect(theirPower).toHaveTextContent(/^2$/);
    expect(theirPower).toHaveAttribute('title', 'Fireblast (hero power, costs 2): Deal 1 damage.');
    expect(screen.queryByRole('button', { name: /Fireblast/ })).not.toBeInTheDocument();
    fireEvent.click(theirPower);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('names the armor badge', () => {
    renderBoard(seatsState());
    expect(screen.getByTitle('Armor')).toHaveTextContent('3');
  });

  it('offers only the targets the server offers: a weapon or a secret is not one', () => {
    renderBoard(seatsState());
    const raptor = screen.getByRole('button', { name: 'Bloodfen Raptor' });
    fireEvent.click(raptor);
    expect(isLit('m-croc') && isLit('h-bot')).toBe(true);
    fireEvent.click(screen.getByRole('group', { name: '2 secrets' }));
    fireEvent.click(raptor);
    fireEvent.click(screen.getAllByLabelText(/Fiery War Axe/)[0]);
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(raptor);
    fireEvent.click(screen.getByRole('button', { name: 'River Crocolisk' }));
    expect(sent()).toEqual([{ action_type: 'HS_ATTACK', source_id: 'm-raptor', targets: [['m-croc']] }]);
  });

  it('renders a state from before mode_state with no class, no secret icons, no move and no error', async () => {
    renderBoard(hsState({ mode_state: undefined }));
    expect(screen.getByRole('button', { name: 'End Turn' })).toBeDisabled();
    expect(screen.queryByText('Mage')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /secret/ })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Bloodfen Raptor' })).toBeInTheDocument());
  });
});

// --- What the board plays -----------------------------------------------------------------------

describe('HSGameBoard: the moves the server offers', () => {
  it('sends Fireball dragged onto an enemy minion with that target', () => {
    renderBoard();
    drag(handCard('Fireball'), () => character('m-croc'));
    expect(sent()).toEqual([{ action_type: 'HS_PLAY_CARD', card_id: 'c-fireball', targets: [['m-croc']] }]);
  });

  it('lights only Fireball’s legal targets while it is dragged', () => {
    const legal = [play('c-fireball', { target: 'm-croc' }), play('c-fireball', { target: 'h-bot' }), END];
    renderBoard(hsState({}, { legal }));
    const dataTransfer = fakeDataTransfer();
    fireEvent.dragStart(handCard('Fireball'), { dataTransfer });
    expect(CHARACTERS.filter(isLit)).toEqual(['m-croc', 'h-bot']);
    fireEvent.dragEnd(handCard('Fireball'), { dataTransfer });
    expect(CHARACTERS.filter(isLit)).toEqual([]);
  });

  it('plays Fireball from the inspector: target mode lights its targets, a click sends one, Escape cancels', async () => {
    renderBoard();
    fireEvent.click(handCard('Fireball'));
    fireEvent.click(await screen.findByRole('button', { name: 'Play' }));
    expect(screen.getByText(/Choose a target/)).toBeInTheDocument();
    expect(CHARACTERS.filter(isLit)).toEqual(CHARACTERS);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/Choose a target/)).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(handCard('Fireball'));
    fireEvent.click(await screen.findByRole('button', { name: 'Play' }));
    fireEvent.click(character('h-bot'));
    expect(sent()).toEqual([{ action_type: 'HS_PLAY_CARD', card_id: 'c-fireball', targets: [['h-bot']] }]);
  });

  it('places Fire Elemental where it is dropped, then asks its Battlecry target and sends both', () => {
    renderBoard();
    drag(handCard('Fire Elemental'), () => gap(1));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText(/Choose a target/)).toBeInTheDocument();
    fireEvent.click(character('m-croc'));
    expect(sent()).toEqual([{ action_type: 'HS_PLAY_CARD', card_id: 'c-elemental', targets: [['m-croc']], slot: 1 }]);
  });

  it('shows Druid of the Claw’s two options in the card’s words and sends the one chosen', () => {
    renderBoard();
    drag(handCard('Druid of the Claw'), () => gap(3));
    const picker = screen.getByRole('group', { name: /choose one/ });
    expect(within(picker).getAllByRole('button').map((b) => b.textContent)).toEqual(['Charge', '+2 Health and Taunt']);
    fireEvent.click(within(picker).getByRole('button', { name: '+2 Health and Taunt' }));
    expect(sent()).toEqual([{ action_type: 'HS_PLAY_CARD', card_id: 'c-claw', choice: 1, slot: 3 }]);
    expect(screen.queryByRole('group', { name: /choose one/ })).not.toBeInTheDocument();
  });

  it('sends Fireblast at the target clicked in its target mode', () => {
    renderBoard();
    fireEvent.click(heroPower());
    expect(CHARACTERS.filter(isLit)).toEqual(CHARACTERS);
    fireEvent.click(character('m-senjin'));
    expect(sent()).toEqual([{ action_type: 'HS_HERO_POWER', targets: [['m-senjin']] }]);
  });

  it('sends a Hero Power with no target at the click', () => {
    renderBoard(hsState({}, { legal: [power(), END] }));
    fireEvent.click(heroPower());
    expect(sent()).toEqual([{ action_type: 'HS_HERO_POWER' }]);
  });

  it('attacks with the own hero while it holds a weapon', () => {
    renderBoard(hsState({}, { legal: [attack('h-me', 'h-bot'), attack('h-me', 'm-croc'), END], refusals: {} }));
    drag(character('h-me'), () => character('h-bot'));
    fireEvent.click(character('h-me'));
    fireEvent.click(character('m-croc'));
    expect(sent()).toEqual([
      { action_type: 'HS_ATTACK', source_id: 'h-me', targets: [['h-bot']] },
      { action_type: 'HS_ATTACK', source_id: 'h-me', targets: [['m-croc']] },
    ]);
  });

  it('lets a Windfury minion that attacked once attack again while it has an offer', () => {
    renderBoard();
    expect(FARSEER.attacks_this_turn).toBe(1);
    drag(screen.getByRole('button', { name: 'Thrallmar Farseer' }), () => character('m-senjin'));
    expect(sent()).toEqual([{ action_type: 'HS_ATTACK', source_id: 'm-farseer', targets: [['m-senjin']] }]);
  });

  it('does not make an Ancient Watcher with no offer an attacker, and says why on hover', async () => {
    renderBoard();
    const watcher = screen.getByRole('button', { name: 'Ancient Watcher' });
    expect(watcher).toHaveAttribute('draggable', 'false');
    fireEvent.click(watcher);
    expect(screen.queryByText(/Choose a target/)).not.toBeInTheDocument();
    fireEvent.mouseEnter(watcher);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('It cannot attack');
  });

  it('says why an unplayable card cannot be played, in the server’s words', async () => {
    renderBoard();
    const control = handCard('Mind Control');
    expect(control).toHaveAttribute('draggable', 'false');
    fireEvent.mouseEnter(control);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Needs 10 mana');
  });

  it('shows the cost the server charges, beside the printed one, and plays a card a discount makes affordable', () => {
    const legal = [play('c-control', { target: 'm-croc' }), END];
    renderBoard(hsState({}, { legal, costs: { 'c-control': 4 }, refusals: {} }));
    const control = handCard('Mind Control');
    expect(within(control).getByTitle('Cost')).toHaveTextContent(/^4$/);
    expect(within(control).getByTitle('Printed cost')).toHaveTextContent(/^10$/);
    expect(within(handCard('Fireball')).queryByTitle('Printed cost')).not.toBeInTheDocument();
    drag(control, () => character('m-croc'));
    expect(sent()).toEqual([{ action_type: 'HS_PLAY_CARD', card_id: 'c-control', targets: [['m-croc']] }]);
  });

  it('shows a Hero Power that costs 0 as 0', () => {
    const state = hsState({}, { legal: [power(), END] });
    state.players[ME] = { ...state.players[ME], hero_power_cost: 0 };
    renderBoard(state);
    expect(within(heroPower()).getByTitle('Cost')).toHaveTextContent(/^0$/);
    expect(heroPower()).toHaveAttribute('title', expect.stringContaining('(Cost: 0)'));
    expect(heroPower()).toBeEnabled();
  });

  it('shows a refused move’s reason at the control that sent it', async () => {
    answer = { success: false, message: 'Not a legal target' };
    renderBoard();
    fireEvent.click(heroPower());
    fireEvent.click(character('m-croc'));
    const note = await screen.findByRole('alert');
    expect(note).toHaveTextContent('Not a legal target');
    expect(heroPower().parentElement).toContainElement(note);
  });

  it('lights every target a Swipe’s offers name and sends the one it is dropped on', () => {
    // The contract with HS-7b (PLAN §4.5): no Swipe-specific code; its targets are its offers'.
    const swipe = card({ id: 'c-swipe', name: 'Swipe', types: ['SPELL'], controller: ME, mana_cost: '{4}', text: 'Deal 4 damage to an enemy and 1 damage to all other enemies.' });
    const enemies = ['m-croc', 'm-senjin', 'h-bot'];
    renderBoard(hsState({ hand: [swipe] }, { legal: [...enemies.map((target) => play('c-swipe', { target })), END], costs: {}, refusals: {} }));
    const dataTransfer = fakeDataTransfer();
    fireEvent.dragStart(handCard('Swipe'), { dataTransfer });
    expect(CHARACTERS.filter(isLit)).toEqual(enemies);
    fireEvent.dragOver(character('m-senjin'), { dataTransfer });
    fireEvent.drop(character('m-senjin'), { dataTransfer });
    expect(sent()).toEqual([{ action_type: 'HS_PLAY_CARD', card_id: 'c-swipe', targets: [['m-senjin']] }]);
  });

  it('holds no more words at rest than the base board on the same position (72)', () => {
    const { container } = renderBoard();
    expect(countWords(container).total).toBeLessThanOrEqual(72);
  });
});

// --- Every offer is reachable, and the board sends exactly its request ----------------------------

/** The gesture a person makes for `offer` in the rendered position. */
async function make(offer: Offer, state: GameState) {
  const o = offer as Offer & { card_id?: string; attacker_id?: string; target_id?: string; choice?: number; option?: string; slot?: number };
  const name = (id: string) => [...state.hand, ...state.battlefield].find((c) => c.id === id)!.name;
  const choose = () => {
    if (o.choice === undefined || o.choice === null) return;
    const picker = screen.queryByRole('group', { name: /choose one/ });
    if (picker) fireEvent.click(within(picker).getByRole('button', { name: o.option! }));
  };
  if (o.type === 'HS_END_TURN') fireEvent.click(screen.getByRole('button', { name: 'End Turn' }));
  else if (o.type === 'HS_ATTUNE_CARD') fireEvent.click(within(handCard(name(o.card_id!))).getByRole('button', { name: 'Attune' }));
  else if (o.type === 'HS_HERO_POWER') {
    fireEvent.click(heroPower());
    if (o.target_id) fireEvent.click(character(o.target_id));
  } else if (o.type === 'HS_ATTACK') drag(character(o.attacker_id!), () => character(o.target_id!));
  else if (o.slot !== undefined && o.slot !== null) {
    drag(handCard(name(o.card_id!)), () => gap(o.slot!));
    choose();
    if (o.target_id) fireEvent.click(character(o.target_id));
  } else if (o.target_id) {
    drag(handCard(name(o.card_id!)), () => character(o.target_id!));
    choose();
  } else {
    drag(handCard(name(o.card_id!)), myRow);
    choose();
  }
}

/** For each offer of `state`, the gesture's request equals the offer's request. Answers the counts. */
async function playEveryOffer(state: GameState): Promise<{ offers: number; sentAsOffered: number }> {
  const offers = ((state.mode_state as { legal?: Offer[] }).legal ?? []);
  let sentAsOffered = 0;
  renderBoard(state);
  for (const offer of offers) {
    fetchMock.mockClear();
    act(() => useCardZoneStore.getState().clearAll());
    fireEvent.keyDown(window, { key: 'Escape' });
    await make(offer, state);
    const requests = sent();
    expect(requests, offer.id).toEqual([offer.request]);
    sentAsOffered += 1;
    await act(async () => {});
  }
  return { offers: offers.length, sentAsOffered };
}

describe('HSGameBoard: every offer', () => {
  it('reaches each offer of the position by a drag or a click and sends its request unchanged', async () => {
    const state = hsState();
    const counts = await playEveryOffer(state);
    expect(counts).toEqual({ offers: positionOffers().length, sentAsOffered: positionOffers().length });
  }, 120_000);
});
