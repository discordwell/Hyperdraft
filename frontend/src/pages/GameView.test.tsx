/**
 * The Magic GameView on the real click path. The socket hook is stubbed and
 * every REST call goes through a mocked fetch, so the request bodies the
 * server would receive can be read.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PendingChoice } from '../types';

vi.mock('../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { useCardInspectorStore } from '../hooks/useCardInspector';
import CardInspector from '../components/cards/CardInspector';
import { GameView } from './GameView';

const ME = 'p-me';
const BOT = 'p-bot';

function creature(id: string, name: string, controller: string, over: Partial<CardData> = {}): CardData {
  return {
    id, name, mana_cost: '{1}', types: ['CREATURE'], subtypes: [], power: 2, toughness: 2,
    text: '', tapped: false, counters: {}, damage: 0, controller, owner: controller,
    ...over,
  } as CardData;
}

function mtgState(over: Partial<GameState> = {}): GameState {
  return {
    match_id: 'm-1',
    turn_number: 5,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: ME,
    priority_player: ME,
    players: {
      [ME]: { id: ME, name: 'Human', life: 20, has_lost: false, hand_size: 0, library_size: 30 },
      [BOT]: { id: BOT, name: 'Bot', life: 20, has_lost: false, hand_size: 4, library_size: 30 },
    },
    battlefield: [],
    stack: [],
    pending_triggers: [],
    hand: [],
    graveyard: { [ME]: [], [BOT]: [] },
    legal_actions: [{ type: 'PASS', card_id: null, ability_id: null, source_id: null, description: 'Pass priority', requires_targets: false, requires_mana: false }],
    combat: null,
    is_game_over: false,
    winner: null,
    pending_choice: null,
    game_mode: 'mtg',
    game_log: [],
    ...over,
  } as GameState;
}

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

let fetchMock: ReturnType<typeof vi.fn>;
/** What the next /choice or /action answers; defaults to accepted with no state. */
let answer: Record<string, unknown>;

function bodiesOf(urlPart: string) {
  return fetchMock.mock.calls
    .filter(([url]) => String(url).includes(urlPart))
    .map(([, init]) => JSON.parse(String((init as RequestInit).body)));
}

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/game/m-1']}>
      <Routes>
        <Route path="/game/:matchId" element={<><GameView /><CardInspector /></>} />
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

function start(state: GameState) {
  useGameStore.setState({ matchId: 'm-1', playerId: ME, isSpectator: false, gameState: state });
  useGameStore.getState().setAutoPassMode('off');
}

beforeEach(() => {
  installLocalStorage();
  answer = { success: true, message: 'Choice submitted', new_state: null };
  fetchMock = vi.fn(async () => jsonResponse(answer));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
  useCardInspectorStore.getState().close();
});

describe('the header', () => {
  it('leaves a finished game without asking "Leave the match?"', async () => {
    start(mtgState({ is_game_over: true, winner: BOT, priority_player: null as unknown as string }));
    renderView();
    fireEvent.click(screen.getByRole('button', { name: '← Lab' }));
    expect(screen.queryByText('Leave the match?')).not.toBeInTheDocument();
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });

  it('asks "Leave the match?" during a live game', () => {
    start(mtgState());
    renderView();
    fireEvent.click(screen.getByRole('button', { name: '← Lab' }));
    expect(screen.getByText('Leave the match?')).toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });
});

// A hand of seven pushed the sidebar, with Pass Priority, out of a 1440px window. happy-dom lays nothing out, so this
// reads the styles that let the hand and the area around it shrink.
it('lets a full hand shrink beside the sidebar instead of pushing it out', () => {
  start(mtgState({ hand: Array.from({ length: 7 }, (_, i) => creature(`c-${i}`, `Card ${i}`, ME)) }));
  const { container } = renderView();
  const slots = Array.from(container.querySelector('[data-hand-fan]')!.children) as HTMLElement[];
  expect(slots.map((slot) => slot.style.minWidth)).toEqual(Array(7).fill('0'));
  expect(slots.slice(0, -1).every((slot) => slot.style.flex.startsWith('0 1'))).toBe(true);
  // Each flex item from the hand up to the row that holds the sidebar may be narrower than its content.
  const row = screen.getByRole('button', { name: 'Concede' }).closest('.w-80')!.parentElement!;
  for (let el = container.querySelector('[data-hand-fan]')!.closest('.flex-1')!; el !== row; el = el.parentElement!) {
    if (el.classList.contains('flex-1')) expect(el.className).toContain('min-w-0');
  }
});

// ---------------------------------------------------------------------------
// Combat on the board
// ---------------------------------------------------------------------------

const CLAW = creature('c-claw', 'Hired Claw', ME);
const WATCHER = creature('c-watch', 'Watcher', ME);
const STAY = creature('c-stay', 'Stay Home', ME);
const UGIN = creature('c-ugin', 'Ugin, Eye of the Storms', BOT, { types: ['PLANESWALKER'], power: null, toughness: null } as Partial<CardData>);

function attackChoice(attackers: CardData[], defenders: { id: string; name: string }[]): PendingChoice {
  return {
    id: 'pc-attack',
    choice_type: 'declare_attackers',
    player: ME,
    prompt: 'Choose your attackers',
    options: attackers.flatMap((a) => defenders.map((d) => ({
      id: `${a.id}>${d.id}`, attacker_id: a.id, defender_id: d.id, label: `${a.name} → ${d.name}`,
    }))),
    source_id: ME,
    min_choices: 0,
    max_choices: attackers.length,
  } as unknown as PendingChoice;
}

function combatState(choice: PendingChoice, battlefield: CardData[], over: Partial<GameState> = {}): GameState {
  return mtgState({
    phase: 'COMBAT', step: 'DECLARE_ATTACKERS', priority_player: null as unknown as string,
    legal_actions: [], battlefield, pending_choice: choice, ...over,
  });
}

const click = (name: string) => fireEvent.click(screen.getByLabelText(name));
const confirm = () => fireEvent.click(within(screen.getByTestId('combat-bar')).getByRole('button', { name: 'Confirm' }));

describe('attacks and blocks on the board', () => {
  it('sends exactly the two attackers clicked, each at the opponent', async () => {
    start(combatState(attackChoice([CLAW, WATCHER, STAY], [{ id: BOT, name: 'Bot' }]), [CLAW, WATCHER, STAY]));
    renderView();
    click('Hired Claw');
    click('Watcher');
    expect(within(screen.getByTestId('combat-bar')).getByText('Hired Claw → Bot')).toBeInTheDocument();
    confirm();
    await waitFor(() => expect(bodiesOf('/choice')).toHaveLength(1));
    expect(bodiesOf('/choice')[0]).toMatchObject({
      choice_id: 'pc-attack', player_id: ME, selected: [`${CLAW.id}>${BOT}`, `${WATCHER.id}>${BOT}`],
    });
  });

  it('a click on a second click of an attacker takes it back out', async () => {
    start(combatState(attackChoice([CLAW, WATCHER], [{ id: BOT, name: 'Bot' }]), [CLAW, WATCHER]));
    renderView();
    click('Hired Claw');
    click('Watcher');
    click('Hired Claw');
    confirm();
    await waitFor(() => expect(bodiesOf('/choice')).toHaveLength(1));
    expect(bodiesOf('/choice')[0].selected).toEqual([`${WATCHER.id}>${BOT}`]);
  });

  it("aims the attacker at an opposing planeswalker clicked after it", async () => {
    const defenders = [{ id: BOT, name: 'Bot' }, { id: UGIN.id, name: 'Ugin' }];
    start(combatState(attackChoice([CLAW, WATCHER], defenders), [CLAW, WATCHER, UGIN]));
    renderView();
    click('Watcher');
    click('Hired Claw');
    click('Ugin, Eye of the Storms');
    expect(within(screen.getByTestId('combat-bar')).getByText('Hired Claw → Ugin')).toBeInTheDocument();
    confirm();
    await waitFor(() => expect(bodiesOf('/choice')).toHaveLength(1));
    expect(bodiesOf('/choice')[0].selected).toEqual([`${WATCHER.id}>${BOT}`, `${CLAW.id}>${UGIN.id}`]);
  });

  it('"No attack" sends no attackers', async () => {
    start(combatState(attackChoice([CLAW], [{ id: BOT, name: 'Bot' }]), [CLAW]));
    renderView();
    fireEvent.click(screen.getByRole('button', { name: 'No attack' }));
    await waitFor(() => expect(bodiesOf('/choice')).toHaveLength(1));
    expect(bodiesOf('/choice')[0].selected).toEqual([]);
  });

  it('sends a block as the blocker, then the attacker it blocks', async () => {
    const brute = creature('c-brute', 'Brute', BOT, { power: 3, toughness: 3, tapped: true });
    const first = creature('c-first', 'First Guard', ME);
    const second = creature('c-second', 'Second Guard', ME, { toughness: 4 });
    const choice = {
      id: 'pc-block', choice_type: 'declare_blockers', player: ME, prompt: 'Choose your blockers',
      options: [first, second].map((b) => ({
        id: `${b.id}>${brute.id}`, blocker_id: b.id, attacker_id: brute.id, label: `${b.name} blocks Brute`,
      })),
      source_id: ME, min_choices: 0, max_choices: 2,
    } as unknown as PendingChoice;
    start(combatState(choice, [brute, first, second], {
      active_player: BOT, step: 'DECLARE_BLOCKERS',
      combat: { attackers: [{ attacker_id: brute.id, defending_player: ME }], blockers: [], blocked_attackers: [] },
    } as Partial<GameState>));
    renderView();
    click('First Guard');
    click('Brute');
    click('Second Guard');
    click('Brute');
    click('Second Guard');
    click('Second Guard');
    // Second Guard was picked, then picked again: unpicked and unassigned.
    expect(within(screen.getByTestId('combat-bar')).getByText('First Guard blocks Brute')).toBeInTheDocument();
    confirm();
    await waitFor(() => expect(bodiesOf('/choice')).toHaveLength(1));
    expect(bodiesOf('/choice')[0]).toMatchObject({ choice_id: 'pc-block', selected: [`${first.id}>${brute.id}`] });
  });

  it('a refused declaration shows its reason next to Confirm and keeps the choice and the picks', async () => {
    const bird = creature('c-bird', 'Storm Bird', BOT, { tapped: true });
    const bear = creature('c-bear', 'Ground Bear', ME);
    const choice = {
      id: 'pc-block', choice_type: 'declare_blockers', player: ME, prompt: 'Choose your blockers',
      options: [{ id: `${bear.id}>${bird.id}`, blocker_id: bear.id, attacker_id: bird.id, label: 'Ground Bear blocks Storm Bird' }],
      source_id: ME, min_choices: 0, max_choices: 1,
    } as unknown as PendingChoice;
    start(combatState(choice, [bird, bear], { active_player: BOT, step: 'DECLARE_BLOCKERS' }));
    answer = { success: false, message: 'Storm Bird has flying: only a creature with flying or reach can block it' };
    renderView();
    click('Ground Bear');
    click('Storm Bird');
    confirm();
    const bar = screen.getByTestId('combat-bar');
    expect(await within(bar).findByRole('alert')).toHaveTextContent(
      'Storm Bird has flying: only a creature with flying or reach can block it');
    expect(within(bar).getByText('Ground Bear blocks Storm Bird')).toBeInTheDocument();
    expect(useGameStore.getState().gameState?.pending_choice?.id).toBe('pc-block');
    expect(useGameStore.getState().combatSelection()).toEqual([`${bear.id}>${bird.id}`]);
  });

  it('opens no choice modal for an attack or a block choice', () => {
    start(combatState(attackChoice([CLAW], [{ id: BOT, name: 'Bot' }]), [CLAW]));
    renderView();
    expect(screen.getByTestId('combat-bar')).toBeInTheDocument();
    expect(screen.queryByText('Make a Choice')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Hired Claw → Bot/ })).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// A warp cast can be chosen
// ---------------------------------------------------------------------------

const HELLKITE = creature('c-hk', 'Nova Hellkite', ME, { mana_cost: '{3}{R}{R}', power: 4, toughness: 2 });
const cast = (ability_id: string | null, description: string) => ({
  type: 'CAST_SPELL' as const, card_id: HELLKITE.id, ability_id, source_id: null, description,
  requires_targets: false, requires_mana: true,
});
/** The hand card's face (the element whose click opens the inspector). */
const handCard = (name: string) => {
  const found = screen.getAllByLabelText(name);
  return found[found.length - 1];
};
const PASS = { type: 'PASS' as const, card_id: null, ability_id: null, source_id: null, description: 'Pass priority', requires_targets: false, requires_mana: false };

describe('a hand card with a warp cast', () => {
  it('offers the normal cast and the warp cast, and sends the warp one picked', async () => {
    start(mtgState({
      hand: [HELLKITE],
      legal_actions: [PASS, cast(null, 'Cast Nova Hellkite'), cast('hand:warp', 'Cast Nova Hellkite (warp {2}{R})')],
    }));
    answer = { success: true, message: '', new_state: null };
    renderView();
    // The action panel lists both by their descriptions.
    expect(screen.getAllByRole('button', { name: /^Cast Nova Hellkite/ }).map((b) => b.textContent)).toEqual([
      'Cast Nova Hellkite 💎', 'Cast Nova Hellkite (warp {2}{R}) 💎']);
    fireEvent.click(handCard('Nova Hellkite'));
    const inspector = await screen.findByRole('dialog');
    expect(within(inspector).getByRole('button', { name: 'Cast Nova Hellkite' })).toBeInTheDocument();
    fireEvent.click(within(inspector).getByRole('button', { name: 'Cast Nova Hellkite (warp {2}{R})' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Action' }));
    await waitFor(() => expect(bodiesOf('/action')).toHaveLength(1));
    expect(bodiesOf('/action')[0]).toMatchObject({ action_type: 'CAST_SPELL', card_id: HELLKITE.id, ability_id: 'hand:warp' });
  });

  it('a click casts the warp one when it is the only cast offered, and the card is playable', async () => {
    // A guard (it passes at the base): the engine offers the warp cast alone
    // when only it is affordable (step 0), and the hand takes it.
    start(mtgState({ hand: [HELLKITE], legal_actions: [PASS, cast('hand:warp', 'Cast Nova Hellkite (warp {2}{R})')] }));
    answer = { success: true, message: '', new_state: null };
    renderView();
    fireEvent.click(handCard('Nova Hellkite'));
    const inspector = await screen.findByRole('dialog');
    expect(within(inspector).queryByText('Not playable right now')).not.toBeInTheDocument();
    fireEvent.click(within(inspector).getByRole('button', { name: 'Cast' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Action' }));
    await waitFor(() => expect(bodiesOf('/action')).toHaveLength(1));
    expect(bodiesOf('/action')[0]).toMatchObject({ action_type: 'CAST_SPELL', card_id: HELLKITE.id, ability_id: 'hand:warp' });
  });
});

describe('a cast-time target', () => {
  const targeting = (options: { id: string; name: string }[]) =>
    ({
      id: 'ch-t', player: ME, choice_type: 'target', prompt: 'target spell', interaction_mode: 'overlay',
      options: options.map((o) => ({ ...o, label: o.name })), min_choices: 1, max_choices: 1, source_id: 's-1',
    }) as unknown as PendingChoice;

  // A counterspell's target is on the stack, which takes no click: the match stood still until the choice timed out.
  it('on the stack is picked from the modal', async () => {
    start(mtgState({
      stack: [{ id: 'st-1', type: 'SPELL', source_id: 's-shock', source_name: 'Shock', controller: BOT }],
      pending_choice: targeting([{ id: 's-shock', name: 'Shock' }]),
    } as Partial<GameState>));
    renderView();
    expect(screen.queryByTestId('choice-overlay')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^1\s*Shock/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Confirm/ }));
    await waitFor(() => expect(bodiesOf('/choice')).toEqual([expect.objectContaining({ choice_id: 'ch-t', selected: ['s-shock'] })]));
  });

  it('on the battlefield is still picked on the board', () => {
    start(mtgState({
      battlefield: [creature('c-claw', 'Hired Claw', BOT)],
      pending_choice: targeting([{ id: 'c-claw', name: 'Hired Claw' }]),
    }));
    renderView();
    expect(screen.getByTestId('choice-overlay')).toBeInTheDocument();
  });
});

describe('the concede', () => {
  // The coordinator, 2026-12-15: one question, the layout's, and the game's end says "You conceded".
  const made = { mode: 'human_vs_bot', game_mode: 'mtg', player_name: 'Human', ai_difficulty: 'hard' };
  const spyOnConfirm = () => vi.spyOn(window, 'confirm').mockReturnValue(true);
  let confirmSpy: ReturnType<typeof spyOnConfirm>;
  const concedes = () => fetchMock.mock.calls.filter(([url]) => String(url).includes('/concede'));

  beforeEach(() => {
    confirmSpy = spyOnConfirm();
    start(mtgState({ match_config: made } as Partial<GameState>));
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
    expect(end).toHaveTextContent(/Your life\s*20/);
    expect(end).toHaveTextContent(/Bot's life\s*20/);
    expect(end).toHaveTextContent(/Turn\s*5/);
    expect(within(end).getByRole('button', { name: 'Rematch' })).toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
    fireEvent.click(within(end).getByRole('button', { name: 'Back to Draft' }));
    expect(await screen.findByText('Draft page')).toBeInTheDocument();
  });

  it('Stay sends nothing and keeps the match', () => {
    concedeBy('Stay');
    expect(concedes()).toHaveLength(0);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });

  it('shows a refused concede\'s message, no end, and stays on the match', async () => {
    fetchMock.mockImplementation(async (url: string) => (String(url).includes('/concede')
      ? new Response(JSON.stringify({ detail: 'Match not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } })
      : jsonResponse(answer)));
    concedeBy('Leave');
    expect(await screen.findByText('Match not found')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Draft page')).not.toBeInTheDocument();
  });
});
