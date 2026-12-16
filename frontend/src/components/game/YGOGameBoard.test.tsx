/**
 * The Yu-Gi-Oh! board as a person meets it: every move the server takes can be made on it.
 * The board is rendered inside YGOGameView, as the route renders it, with the socket stubbed
 * and every REST call going to a mocked fetch, so each test reads the request a click sends.
 * The server's picks travel in `mode_state.ygo_cards` (`src/server/modes/ygo.py`).
 */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState } from '../../types';

vi.mock('../../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../../stores/gameStore';
import { useCardInspectorStore } from '../../hooks/useCardInspector';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import { useDropChoiceStore } from '../../stores/dropChoiceStore';
import { YGOGameView } from '../../pages/YGOGameView';

const ME = 'p-me';
const BOT = 'p-bot';
const EMPTY = [null, null, null, null, null];

function ygo(id: string, name: string, controller: string, over: Partial<CardData> = {}): CardData {
  return {
    id, name, mana_cost: null, types: ['YGO_MONSTER'], subtypes: [], power: null, toughness: null,
    text: '', tapped: false, counters: {}, damage: 0, controller, owner: controller,
    level: 4, atk: 1900, def_val: 1600, ygo_position: 'face_up_atk', face_down: false, ...over,
  } as CardData;
}

function spell(id: string, name: string, controller: string, over: Partial<CardData> = {}): CardData {
  return ygo(id, name, controller, {
    types: ['YGO_SPELL'], level: undefined, atk: undefined, def_val: undefined, ygo_position: undefined,
    ygo_spell_type: 'Normal', ...over,
  });
}

function trap(id: string, name: string, controller: string, over: Partial<CardData> = {}): CardData {
  return spell(id, name, controller, { types: ['YGO_TRAP'], ygo_spell_type: undefined, ygo_trap_type: 'Normal', ...over });
}

function slots(...cards: (CardData | null)[]): (CardData | null)[] {
  return [...cards, ...EMPTY].slice(0, 5);
}

const LUSTER = ygo('f-luster', 'Luster Dragon', ME);
const THEIR_A = ygo('f-their-a', 'Gemini Elf', BOT);
const THEIR_B = ygo('f-their-b', 'Giant Soldier of Stone', BOT, { ygo_position: 'face_up_def' });
const ZABORG = ygo('h-zaborg', 'Zaborg the Thunder Monarch', ME, { level: 5, atk: 2400, ygo_position: undefined });
const GOLEM = ygo('h-golem', 'Lava Golem', ME, { level: 8, atk: 3000, ygo_position: undefined });
const REBORN = spell('h-reborn', 'Monster Reborn', ME);
const POT = spell('h-pot', 'Pot of Greed', ME);
const CONTROLLER = spell('h-ctrl', 'Enemy Controller', ME, { ygo_spell_type: 'Quick-Play' });
const GY_MINE = ygo('g-witch', 'Witch of the Black Forest', ME, { ygo_position: undefined });
const GY_THEIRS = ygo('g-sangan', 'Sangan', BOT, { ygo_position: undefined });
const GY_SPELL = spell('g-hole', 'Dark Hole', BOT);

function ygoState(over: Partial<GameState> = {}): GameState {
  return {
    match_id: 'm-1', turn_number: 4, phase: 'PRECOMBAT_MAIN', step: 'MAIN', active_player: ME, priority_player: ME,
    players: {
      [ME]: { id: ME, name: 'Ada', life: 8000, lp: 8000, has_lost: false, hand_size: 0, library_size: 30, normal_summon_used: false },
      [BOT]: { id: BOT, name: 'AI Opponent', life: 8000, lp: 8000, has_lost: false, hand_size: 4, library_size: 30 },
    },
    battlefield: [], stack: [], hand: [], graveyard: { [ME]: [], [BOT]: [] }, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'yugioh', game_log: [],
    monster_zones: { [ME]: slots(), [BOT]: slots() },
    spell_trap_zones: { [ME]: slots(), [BOT]: slots() },
    field_spells: { [ME]: null, [BOT]: null },
    banished: { [ME]: [], [BOT]: [] },
    ygo_phase: 'MAIN1',
    mode_state: { ygo_cards: {} },
    ...over,
  } as GameState;
}

let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

/** The bodies of the moves the board sent, in order. */
function sentMoves(): Record<string, unknown>[] {
  return fetchMock.mock.calls
    .filter(([url]) => String(url).includes('/match/m-1/action'))
    .map(([, init]) => JSON.parse(String((init as RequestInit).body)));
}

function show(state: GameState) {
  useGameStore.setState({ matchId: 'm-1', playerId: ME, gameState: state });
  return render(
    <MemoryRouter initialEntries={['/game/m-1/ygo']}>
      <Routes>
        <Route path="/game/:matchId/ygo" element={<YGOGameView />} />
        <Route path="/draft" element={<div>Draft page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function cardEl(id: string): HTMLElement {
  const el = document.querySelector(`[data-card-id="${id}"]`);
  if (!el) throw new Error(`no card ${id} on the board`);
  return el as HTMLElement;
}

/** The ids of the cards the pick mode lights on the field. */
function litIds(): string[] {
  return Array.from(document.querySelectorAll('[data-pick="lit"] [data-card-id]'))
    .map((el) => el.getAttribute('data-card-id') ?? '');
}

/** Click a hand card, then one of the actions its inspector offers. */
function handAction(cardId: string, label: string) {
  fireEvent.click(cardEl(cardId));
  const action = useCardInspectorStore.getState().actions.find((a) => a.label === label);
  if (!action) throw new Error(`no ${label} for ${cardId}`);
  act(() => { action.onClick(); });
}

function dataTransfer(cardId: string) {
  const data = new Map<string, string>([['application/x-yugioh-card', cardId]]);
  return {
    types: Array.from(data.keys()), effectAllowed: 'move', dropEffect: 'move',
    getData: (key: string) => data.get(key) ?? '', setData: (key: string, value: string) => data.set(key, value),
  };
}

beforeEach(() => {
  fetchMock = vi.fn(async () => jsonResponse({ success: true, message: 'Action accepted', new_state: null, events: [] }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
  useCardInspectorStore.getState().close();
  useCardZoneStore.getState().clearAll();
  useDropChoiceStore.getState().close();
});

describe('YGOGameBoard: summons', () => {
  it('lets a hand monster be dragged onto an empty Monster Zone at the first decision (guard)', () => {
    // The 5 empty slots the server now sends (tests/test_yugioh_server_slots.py).
    const imp = ygo('h-imp', 'Feral Imp', ME, { ygo_position: undefined });
    show(ygoState({ hand: [imp], mode_state: { ygo_cards: { [imp.id]: { tributes: 0 } } } }));
    const wrapper = cardEl(imp.id).closest('[draggable]') as HTMLElement;
    expect(wrapper.getAttribute('draggable')).toBe('true');

    fireEvent.dragStart(wrapper, { dataTransfer: dataTransfer(imp.id) });
    expect([...useCardZoneStore.getState().validZoneIds].sort()).toEqual(
      ['ygo-mzone-0', 'ygo-mzone-1', 'ygo-mzone-2', 'ygo-mzone-3', 'ygo-mzone-4']);
  });

  it('asks a Level 5 monster for 1 tribute among my monsters and sends it in targets', () => {
    show(ygoState({
      hand: [ZABORG],
      monster_zones: { [ME]: slots(LUSTER), [BOT]: slots(THEIR_A) },
      mode_state: { ygo_cards: { [ZABORG.id]: { tributes: 1 }, [LUSTER.id]: {} } },
    }));
    handAction(ZABORG.id, 'Normal Summon');

    expect(sentMoves()).toEqual([]);
    expect(screen.getByText('Pick 1 monster to tribute.')).toBeInTheDocument();
    expect(litIds()).toEqual([LUSTER.id]);

    fireEvent.click(cardEl(THEIR_A.id)); // not lit: nothing
    expect(sentMoves()).toEqual([]);
    fireEvent.click(cardEl(LUSTER.id));
    expect(sentMoves()).toEqual([
      expect.objectContaining({ action_type: 'YGO_NORMAL_SUMMON', card_id: ZABORG.id, targets: [[LUSTER.id]] }),
    ]);
    expect(screen.queryByTestId('ygo-pick-bar')).toBeNull();
  });

  it('asks Lava Golem for 2 of the opponent\'s monsters', () => {
    show(ygoState({
      hand: [GOLEM],
      monster_zones: { [ME]: slots(LUSTER), [BOT]: slots(THEIR_A, THEIR_B) },
      mode_state: {
        ygo_cards: {
          [GOLEM.id]: { targets: [{ what: '2 monsters your opponent controls', count: 2, ids: [THEIR_A.id, THEIR_B.id] }] },
        },
      },
    }));
    handAction(GOLEM.id, 'Normal Summon');

    expect(litIds().sort()).toEqual([THEIR_A.id, THEIR_B.id].sort());
    fireEvent.click(cardEl(THEIR_A.id));
    expect(sentMoves()).toEqual([]);
    expect(litIds()).toEqual([THEIR_B.id]);
    fireEvent.click(cardEl(THEIR_B.id));
    expect(sentMoves()).toEqual([
      expect.objectContaining({ action_type: 'YGO_NORMAL_SUMMON', card_id: GOLEM.id, targets: [[THEIR_A.id, THEIR_B.id]] }),
    ]);
  });

  it('selects my monster on the field and does not offer the summoned card again (break 8)', () => {
    const tomato = ygo('h-tomato', 'Mystic Tomato', ME, { ygo_position: undefined });
    const view = show(ygoState({ hand: [tomato], mode_state: { ygo_cards: { [tomato.id]: { tributes: 0 } } } }));
    handAction(tomato.id, 'Normal Summon');
    expect(sentMoves()).toEqual([expect.objectContaining({ action_type: 'YGO_NORMAL_SUMMON', card_id: tomato.id })]);

    // The server's next state: the Tomato is in slot 0.
    act(() => useGameStore.setState({
      gameState: ygoState({ monster_zones: { [ME]: slots({ ...tomato, ygo_position: 'face_up_atk' }), [BOT]: slots() } }),
    }));
    fireEvent.click(cardEl(tomato.id));
    expect(useDropChoiceStore.getState().card).toBeNull();
    expect(screen.getByRole('button', { name: 'To DEF' })).toBeInTheDocument();
    view.unmount();
  });
});

describe('YGOGameBoard: activations', () => {
  it('lights only the Graveyard monsters the server sent for Monster Reborn and sends the pick', () => {
    show(ygoState({
      hand: [REBORN],
      graveyard: { [ME]: [GY_MINE], [BOT]: [GY_THEIRS, GY_SPELL] },
      mode_state: { ygo_cards: { [REBORN.id]: { targets: [{ what: 'a monster in either Graveyard', count: 1, ids: [GY_MINE.id, GY_THEIRS.id] }] } } },
    }));
    handAction(REBORN.id, 'Activate');

    expect(sentMoves()).toEqual([]);
    const bar = screen.getByTestId('ygo-pick-bar');
    expect(Array.from(bar.querySelectorAll('button')).map((b) => b.textContent)).toEqual([
      'Witch of the Black Forest', 'Sangan', 'Cancel',
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'Sangan' }));
    expect(sentMoves()).toEqual([
      expect.objectContaining({ action_type: 'YGO_ACTIVATE', card_id: REBORN.id, targets: [[GY_THEIRS.id]] }),
    ]);
  });

  it('sends a card with no targets and no options at once (guard)', () => {
    show(ygoState({ hand: [POT], mode_state: { ygo_cards: { [POT.id]: {} } } }));
    handAction(POT.id, 'Activate');
    expect(sentMoves()).toEqual([expect.objectContaining({ action_type: 'YGO_ACTIVATE', card_id: POT.id })]);
    expect(screen.queryByTestId('ygo-pick-bar')).toBeNull();
  });

  it('lists an activation\'s options by their cards\' names and sends the one picked', () => {
    show(ygoState({
      hand: [CONTROLLER],
      monster_zones: { [ME]: slots(LUSTER), [BOT]: slots(ygo('f-set', 'Set Card', BOT, { face_down: true, ygo_position: 'face_down_def' })) },
      mode_state: {
        ygo_cards: {
          [CONTROLLER.id]: {
            options: [
              [{ id: 'f-set', name: 'Set card' }],
              [{ id: LUSTER.id, name: 'Luster Dragon' }, { id: 'f-set', name: 'Set card' }],
            ],
          },
        },
      },
    }));
    handAction(CONTROLLER.id, 'Activate');

    expect(screen.getByText('Pick one for Enemy Controller.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Set card' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Luster Dragon + Set card' }));
    expect(sentMoves()).toEqual([
      expect.objectContaining({ action_type: 'YGO_ACTIVATE', card_id: CONTROLLER.id, targets: [[LUSTER.id, 'f-set']] }),
    ]);
  });

  it('offers Activate for my set Trap', () => {
    const desserts = trap('f-desserts', 'Just Desserts', ME, { face_down: true });
    show(ygoState({
      spell_trap_zones: { [ME]: slots(desserts), [BOT]: slots() },
      mode_state: { ygo_cards: { [desserts.id]: {} } },
    }));
    fireEvent.click(cardEl(desserts.id));
    fireEvent.click(screen.getByRole('button', { name: 'Activate' }));
    expect(sentMoves()).toEqual([expect.objectContaining({ action_type: 'YGO_ACTIVATE', card_id: desserts.id })]);
  });

  it('offers a face-up monster\'s effect by its name when the server says it can be used', () => {
    const virus = ygo('f-virus', 'Tribe-Infecting Virus', ME, { atk: 1600 });
    show(ygoState({
      monster_zones: { [ME]: slots(virus, LUSTER), [BOT]: slots() },
      mode_state: { ygo_cards: { [virus.id]: { effect: true }, [LUSTER.id]: {} } },
    }));
    fireEvent.click(cardEl(LUSTER.id));
    expect(screen.queryByRole('button', { name: /^Use / })).toBeNull();

    fireEvent.click(cardEl(virus.id));
    fireEvent.click(screen.getByRole('button', { name: 'Use Tribe-Infecting Virus' }));
    expect(sentMoves()).toEqual([expect.objectContaining({ action_type: 'YGO_ACTIVATE', card_id: virus.id })]);
  });
});

describe('YGOGameBoard: attacks and pick mode', () => {
  it('offers Attack only in the Battle Phase', () => {
    const state = ygoState({ monster_zones: { [ME]: slots(LUSTER), [BOT]: slots(THEIR_A) } });
    show(state);
    fireEvent.click(cardEl(LUSTER.id));
    expect(screen.getByRole('button', { name: 'To DEF' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Attack' })).toBeNull();

    // The next state: the Battle Phase, Luster Dragon still selected.
    act(() => useGameStore.setState({ gameState: { ...state, ygo_phase: 'BATTLE_STEP' } }));
    fireEvent.click(screen.getByRole('button', { name: 'Attack' }));
    fireEvent.click(cardEl(THEIR_A.id));
    expect(sentMoves()).toEqual([
      expect.objectContaining({ action_type: 'YGO_DECLARE_ATTACK', source_id: LUSTER.id, targets: [[THEIR_A.id]] }),
    ]);
  });

  it('leaves a pick mode on Escape and sends nothing', () => {
    show(ygoState({
      hand: [ZABORG],
      monster_zones: { [ME]: slots(LUSTER), [BOT]: slots() },
      mode_state: { ygo_cards: { [ZABORG.id]: { tributes: 1 } } },
    }));
    handAction(ZABORG.id, 'Normal Summon');
    expect(screen.getByTestId('ygo-pick-bar')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('ygo-pick-bar')).toBeNull();
    expect(litIds()).toEqual([]);
    fireEvent.click(cardEl(LUSTER.id));
    expect(sentMoves()).toEqual([]);
  });

  it('leaves the first pick mode when a second card is started', () => {
    show(ygoState({
      hand: [REBORN, ZABORG],
      monster_zones: { [ME]: slots(LUSTER), [BOT]: slots(THEIR_A) },
      graveyard: { [ME]: [GY_MINE], [BOT]: [] },
      mode_state: {
        ygo_cards: {
          [REBORN.id]: { targets: [{ what: 'a monster in either Graveyard', count: 1, ids: [GY_MINE.id] }] },
          [ZABORG.id]: { tributes: 1 },
        },
      },
    }));
    handAction(REBORN.id, 'Activate');
    expect(screen.getByRole('button', { name: GY_MINE.name })).toBeInTheDocument();

    handAction(ZABORG.id, 'Normal Summon');
    expect(screen.queryByRole('button', { name: GY_MINE.name })).toBeNull();
    expect(screen.getByText('Pick 1 monster to tribute.')).toBeInTheDocument();
    expect(litIds()).toEqual([LUSTER.id]);
    fireEvent.click(cardEl(LUSTER.id));
    expect(sentMoves()).toEqual([
      expect.objectContaining({ action_type: 'YGO_NORMAL_SUMMON', card_id: ZABORG.id, targets: [[LUSTER.id]] }),
    ]);
  });

  it('fills the layout\'s body rather than the whole window (the class only)', () => {
    show(ygoState());
    const root = screen.getByTestId('ygo-board');
    expect(root.className).not.toMatch(/\bh-screen\b/);
    expect(root.className).toMatch(/\bh-full\b/);
  });
});
