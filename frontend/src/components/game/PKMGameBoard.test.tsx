/**
 * The Pokémon board on hand-built states: what it says, what it lights and what it sends, all from the server's
 * offers (`mode_state.actions`).
 */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PKMGameBoard } from './PKMGameBoard';
import { countWords } from '../../test/wordsAtRest';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import type { PKMOffer, PKMRequest } from '../../hooks/usePokemonGame';
import type { CardData, GameState, PendingChoice } from '../../types';

const ME = 'p-me';
const BOT = 'p-bot';

function card(id: string, name: string, over: Partial<CardData> = {}): CardData {
  return {
    id, name, mana_cost: null, types: ['POKEMON'], subtypes: [], power: null, toughness: null, text: '',
    tapped: false, counters: {}, damage: 0, controller: ME, owner: ME, hp: 70, damage_counters: 0,
    evolution_stage: 'Basic', pokemon_type: 'R', weakness_type: 'W', attacks: [], attached_energy: [], ...over,
  } as CardData;
}

const EMBER = { name: 'Ember', cost: [{ type: 'R', count: 1 }], damage: 30, text: 'Discard an Energy from this Pokemon.' };
const SLASH = { name: 'Slash', cost: [{ type: 'R', count: 3 }], damage: 70, text: '' };

function offer(id: string, type: string, payload: Record<string, unknown>, request: Partial<PKMRequest>, extra: Partial<PKMOffer> = {}): PKMOffer {
  return {
    id, type, label: id, payload: { action_type: type, ...payload },
    request: { action_type: type, card_id: null, source_id: null, targets: [], ...request }, disabled_reason: null, ...extra,
  };
}

const END = offer('end', 'PKM_END_TURN', {}, {});

function state(over: Partial<GameState> = {}, actions: PKMOffer[] = [END], choiceCards: Record<string, CardData> = {}): GameState {
  return {
    match_id: 'm-1', turn_number: 5, phase: 'MAIN', step: 'MAIN', active_player: ME, priority_player: ME,
    players: {
      [ME]: { id: ME, name: 'Ada', life: 0, has_lost: false, hand_size: 0, library_size: 30, prizes_remaining: 4 },
      [BOT]: { id: BOT, name: 'AI Opponent', life: 0, has_lost: false, hand_size: 5, library_size: 30, prizes_remaining: 3 },
    },
    active_pokemon: {
      [ME]: card('zard', 'Charmander', { attacks: [EMBER, SLASH], attached_energy: ['R', 'W'], retreat_cost: 1 }),
      [BOT]: card('squirt', 'Squirtle', { controller: BOT, owner: BOT, pokemon_type: 'W', weakness_type: 'L' }),
    },
    bench: { [ME]: [card('growl', 'Growlithe')], [BOT]: [] },
    stadium_card: null, battlefield: [], stack: [], hand: [], graveyard: { [ME]: [], [BOT]: [] },
    legal_actions: [], combat: null, is_game_over: false, winner: null, game_mode: 'pokemon', game_log: [],
    mode_state: { actions, choice_cards: choiceCards },
    ...over,
  } as GameState;
}

function draw(gameState: GameState, send = vi.fn(async () => ({ ok: true }))) {
  const submitChoice = vi.fn(async () => ({ ok: true }));
  const view = render(<PKMGameBoard gameState={gameState} playerId={ME} send={send} submitChoice={submitChoice} />);
  return { ...view, send, submitChoice };
}

afterEach(() => {
  cleanup();
  useCardZoneStore.getState().clearAll();
});

describe('the banner', () => {
  const choice = (source_id: string): PendingChoice => ({
    id: 'c', choice_type: 'target', player: ME, prompt: 'Choose.', options: [{ id: 'growl', label: 'Growlithe' }],
    source_id, min_choices: 1, max_choices: 1,
  });

  it.each([
    ['your turn', state(), 'Your turn'],
    ["the bot's turn", state({ active_player: BOT }, []), "AI Opponent's turn"],
    ['a promotion', state({ pending_choice: choice('promote') }, []), 'Choose your new Active'],
    ["a Trainer's target", state({ pending_choice: choice('Switch') }, []), 'Choose a target'],
  ])('says %s', (_, gameState, line) => {
    draw(gameState);
    expect(screen.getAllByRole('status')[0]).toHaveTextContent(line);
  });
});

describe('the attacks', () => {
  const ember = offer('ember', 'PKM_ATTACK', { attack_index: 0, targets: [] }, { targets: [['0']] }, { damage: 60 });
  const slash = offer('slash', 'PKM_ATTACK', { attack_index: 1, targets: [] }, { targets: [['1']] },
    { damage: 140, disabled_reason: 'Charmander needs more Energy for Slash.' });

  it('enables an offered attack with its damage after Weakness and sends it', () => {
    const { container, send } = draw(state({}, [ember, slash, END]));
    const button = container.querySelector<HTMLButtonElement>('[data-attack="0"]')!;
    expect(button).toBeEnabled();
    expect(button.querySelector('[data-damage]')).toHaveTextContent('60');
    fireEvent.click(button);
    expect(send).toHaveBeenCalledWith(ember.request);
  });

  it('disables a refused attack and shows the engine\'s reason on hover', () => {
    const { container } = draw(state({}, [ember, slash, END]));
    const button = container.querySelector<HTMLButtonElement>('[data-attack="1"]')!;
    expect(button).toBeDisabled();
    fireEvent.mouseEnter(button.parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Charmander needs more Energy for Slash.');
  });

  it('asks which Energy Ember discards when it is offered once per Energy, and sends the second target group', () => {
    const fire = offer('ember-fire', 'PKM_ATTACK', { attack_index: 0, targets: [], discard_energy_ids: ['e-fire'] },
      { targets: [['0'], ['e-fire']] }, { damage: 60, discard: [{ id: 'e-fire', name: 'Fire Energy', type: 'R' }] });
    const water = offer('ember-water', 'PKM_ATTACK', { attack_index: 0, targets: [], discard_energy_ids: ['e-water'] },
      { targets: [['0'], ['e-water']] }, { damage: 60, discard: [{ id: 'e-water', name: 'Water Energy', type: 'W' }] });
    const { container, send } = draw(state({}, [fire, water, END]));
    fireEvent.click(container.querySelector('[data-attack="0"]')!);
    expect(send).not.toHaveBeenCalled();
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Choose the Energy to discard');
    const choices = within(container.querySelector<HTMLElement>('[data-energy-choice]')!).getAllByRole('button');
    expect(choices.map((b) => b.getAttribute('title'))).toEqual(['Fire Energy', 'Water Energy', null]);
    fireEvent.click(choices[1]);
    expect(send).toHaveBeenCalledWith({ ...water.request, targets: [['0'], ['e-water']] });
  });
});

describe('the hand', () => {
  it('lights only the Pokémon a Stage 1 can evolve', () => {
    const charmeleon = card('meleon', 'Charmeleon', { evolution_stage: 'Stage 1' });
    const evolve = offer('evolve', 'PKM_EVOLVE', { card_id: 'meleon', target_id: 'zard' }, { card_id: 'meleon', source_id: 'zard' });
    const { container } = draw(state({ hand: [charmeleon] }, [evolve, END]));
    fireEvent.click(container.querySelector('[data-hand] [data-card="meleon"]')!);
    const lit = [...container.querySelectorAll('[data-lit]')].map((el) => el.getAttribute('data-card'));
    expect(lit.sort()).toEqual(['meleon', 'zard']);
  });

  it('shows a refused submit\'s reason at the control', async () => {
    const pidgey = card('pidgey', 'Pidgey');
    const bench = offer('bench', 'PKM_PLAY_BASIC', { card_id: 'pidgey' }, { action_type: 'PKM_PLAY_CARD', card_id: 'pidgey' });
    const send = vi.fn(async () => ({ ok: false, reason: 'Your Bench is full.' }));
    const { container } = draw(state({ hand: [pidgey] }, [bench, END]), send);
    await act(async () => {
      fireEvent.click(container.querySelector('[data-hand] [data-card="pidgey"]')!);
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Your Bench is full.');
  });

  it('shows a Trainer as its name and kind, its rules text only on hover', () => {
    const candy = card('candy', 'Rare Candy', {
      types: ['TRAINER', 'ITEM'], hp: undefined, pokemon_type: undefined,
      text: 'Choose 1 of your Basic Pokemon in play. If you have a Stage 2 card in your hand that evolves from that Pokemon, put that card onto the Basic Pokemon to evolve it, skipping the Stage 1.',
    });
    const { container } = draw(state({ hand: [candy] }));
    const face = container.querySelector<HTMLElement>('[data-card="candy"]')!;
    const words = countWords(container).faces.find((f) => f.id === 'candy')!.words;
    expect(words).toEqual(['Rare', 'Candy', 'Item']);
    fireEvent.mouseEnter(face);
    expect(within(face).getByRole('tooltip')).toHaveTextContent('skipping the Stage 1');
  });
});

describe('the faces', () => {
  it('show HP left, not printed HP, and Energy pips on the Bench', () => {
    const hurt = state();
    hurt.active_pokemon![ME] = card('zard', 'Charmander', { damage_counters: 3, attached_energy: ['R'] });
    hurt.bench![ME] = [card('growl', 'Growlithe', { attached_energy: ['R', 'R'] })];
    const { container } = draw(hurt);
    expect(container.querySelector('[data-card="zard"] [data-hp]')).toHaveTextContent('40');
    expect(container.querySelector('[data-card="growl"] [data-energy]')!.getAttribute('data-energy')).toBe('RR');
  });

  it('open the Inspector on right-click with the attacks and current HP, and Escape closes it', () => {
    const { container } = draw(state());
    fireEvent.contextMenu(container.querySelector('[data-card="zard"]')!);
    const panel = document.querySelector('[data-inspector]')!;
    expect(panel).toHaveTextContent('HP 70/70');
    expect(panel).toHaveTextContent('Ember 30: Discard an Energy from this Pokemon.');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('[data-inspector]')).toBeNull();
  });
});

describe('the choices', () => {
  it("draws a Nest Ball's deck options as faces from choice_cards, not as text rows", () => {
    const nest: PendingChoice = {
      id: 'c-nest', choice_type: 'target', player: ME, prompt: 'Choose a Basic Pokémon to bench.',
      options: [{ id: 'lib-pidgey', label: 'Pidgey' }, { id: 'lib-lapras', label: 'Lapras' }],
      source_id: 'Nest Ball', min_choices: 0, max_choices: 1,
    };
    const faces = { 'lib-pidgey': card('lib-pidgey', 'Pidgey'), 'lib-lapras': card('lib-lapras', 'Lapras') };
    const { container } = draw(state({ pending_choice: nest }, [], faces));
    expect(container.querySelector('[data-option="lib-pidgey"] [data-card="lib-pidgey"]')).not.toBeNull();
    expect(container.querySelector('[data-option="lib-lapras"] [data-card="lib-lapras"]')).not.toBeNull();
    expect(screen.queryByRole('button', { name: /^\d\.\s*Pidgey/ })).toBeNull();
  });
});

describe('the discard view', () => {
  it("holds every card of the pile, a knocked-out Pokémon's lower stage included, with no damage badge", () => {
    const pile = [card('d-zard', 'Charizard ex', { evolution_stage: 'Stage 2', hp: 330 }), card('d-meleon', 'Charmeleon', { evolution_stage: 'Stage 1', hp: 90 })];
    draw(state({ graveyard: { [ME]: pile, [BOT]: [] } }));
    fireEvent.click(screen.getAllByTitle('Discard pile')[1]);
    // A face shows HP left as its only number; no badge counts damage on any card of the pile.
    for (const [id, hp] of [['d-zard', '330'], ['d-meleon', '90']]) {
      const face = document.querySelector<HTMLElement>(`[data-card="${id}"]`)!;
      expect(face.querySelector('[data-hp]')).toHaveTextContent(hp);
      const numbers = [...face.querySelectorAll('*')].filter(
        (el) => el.children.length === 0 && /\d/.test(el.textContent ?? '') && !el.closest('[aria-label="Weakness"]'),
      );
      expect(numbers.map((el) => el.textContent)).toEqual([hp]);
    }
  });
});
