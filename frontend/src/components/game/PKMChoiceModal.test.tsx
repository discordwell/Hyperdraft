/**
 * The Pokémon choice modal: each choice the engine puts to the viewer (the
 * opening, a promotion, a Trainer's target, a discard, a search) draws its
 * options as card faces when the board holds the card and as labelled rows
 * otherwise, keeps Confirm to the pick's bounds, and answers "none" without
 * calling it "Cancel": the card is already played. The options copy the shape
 * the server sends (`src/engine/pokemon_choices.py`: id, index, label).
 *
 * A face is the card drawn by PKMCard, clicked anywhere; a row is a button
 * holding the option's label.
 */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PendingChoice, PlayerData } from '../../types';
import { PKMChoiceModal } from './PKMChoiceModal';
import { PKMGameBoard } from './PKMGameBoard';

const ME = 'p-me';
const BOT = 'p-bot';

function card(id: string, name: string, types: string[], owner = ME): CardData {
  return {
    id, name, mana_cost: null, types, subtypes: [], power: null, toughness: null,
    text: '', tapped: false, counters: {}, damage: 0, controller: owner, owner,
    hp: types.includes('POKEMON') ? 70 : undefined, damage_counters: 0,
    evolution_stage: types.includes('POKEMON') ? 'Basic' : undefined, pokemon_type: 'W', attacks: [],
  } as CardData;
}

const pokemon = (id: string, name: string, owner = ME) => card(id, name, ['POKEMON'], owner);
const trainer = (id: string, name: string) => card(id, name, ['TRAINER', 'ITEM']);

function choice(options: [string, string][], min: number, max: number, prompt = 'Choose.'): PendingChoice {
  return {
    id: 'c-1', choice_type: max <= 1 ? 'target' : 'pkm_select', player: ME, prompt, source_id: 'Card',
    options: options.map(([id, label], index) => ({ id, index, label })), min_choices: min, max_choices: max,
  };
}

/** The labels of the options drawn as rows: buttons other than None, Cancel and Confirm. */
function rows(box: HTMLElement): string[] {
  return Array.from(box.querySelectorAll('button'))
    .map((button) => button.textContent ?? '')
    .filter((text) => !/^(None|Cancel|Confirm)/.test(text));
}

/** True when ``name`` is drawn in ``box`` as a card face, not in a row. */
function isFace(box: HTMLElement, name: string): boolean {
  const drawn = within(box).queryAllByText(name);
  return drawn.length > 0 && drawn.every((el) => el.closest('button') === null);
}

afterEach(cleanup);

describe('PKMChoiceModal', () => {
  it('draws a card the board holds as its face and any other option as a labelled row', () => {
    const { container } = render(
      <PKMChoiceModal
        choice={choice([['h-lapras', 'Lapras'], ['b-pidgey', 'Pidgey'], ['d-wartortle', 'Wartortle'],
          ['b1/h2', 'Squirtle → Blastoise ex']], 0, 1)}
        cards={[pokemon('h-lapras', 'Lapras'), pokemon('b-pidgey', 'Pidgey')]}
        onSubmit={() => {}}
      />,
    );

    expect(isFace(container, 'Lapras')).toBe(true);
    expect(isFace(container, 'Pidgey')).toBe(true);
    expect(rows(container)).toEqual(['3.Wartortle', '4.Squirtle → Blastoise ex']);
  });

  it('keeps Confirm off until exactly two are picked, then submits both', () => {
    const onSubmit = vi.fn();
    const cards = [trainer('h-1', 'Nest Ball'), trainer('h-2', 'Potion'), trainer('h-3', 'Switch')];
    render(<PKMChoiceModal choice={choice([['h-1', 'Nest Ball'], ['h-2', 'Potion'], ['h-3', 'Switch']], 2, 2)}
      cards={cards} onSubmit={onSubmit} />);
    const confirm = screen.getByRole('button', { name: /Confirm/ });

    expect(confirm).toBeDisabled();
    fireEvent.click(screen.getByText('Switch'));
    expect(confirm).toBeDisabled();
    fireEvent.click(screen.getByText('Nest Ball'));
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);

    expect(onSubmit).toHaveBeenCalledWith('c-1', ['h-3', 'h-1']);
  });

  it('answers none with a button that is not "Cancel", and with Escape', () => {
    const onSubmit = vi.fn();
    render(<PKMChoiceModal choice={choice([['d-pidgey', 'Pidgey'], ['d-lapras', 'Lapras']], 0, 1)}
      cards={[]} onSubmit={onSubmit} />);

    expect(screen.queryAllByText(/cancel/i)).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'None' }));
    expect(onSubmit).toHaveBeenLastCalledWith('c-1', []);

    onSubmit.mockClear();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onSubmit).toHaveBeenCalledWith('c-1', []);
  });
});

// ---------------------------------------------------------------------------
// The board mounts the modal with the cards the viewer can see
// ---------------------------------------------------------------------------

function player(id: string, name: string): PlayerData {
  return { id, name, life: 0, has_lost: false, hand_size: 3, library_size: 40, prizes_remaining: 6 } as PlayerData;
}

function renderBoard(pending: PendingChoice, over: {
  turn?: number; active?: CardData | null; bench?: CardData[]; hand?: CardData[]; graveyard?: CardData[];
} = {}) {
  const state = {
    match_id: 'm-1', turn_number: over.turn ?? 5, phase: 'PRECOMBAT_MAIN', step: 'MAIN',
    active_player: BOT, priority_player: BOT,
    players: { [ME]: player(ME, 'Ada'), [BOT]: player(BOT, 'AI Opponent') },
    battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'pokemon', pending_choice: pending,
  } as GameState;
  const noop = () => {};
  render(
    <PKMGameBoard
      gameState={state}
      playerId={ME}
      isMyTurn={false}
      myPlayer={state.players[ME]}
      opponentPlayer={state.players[BOT]}
      myActivePokemon={over.active ?? null}
      opponentActivePokemon={pokemon('o-a', 'Charmander', BOT)}
      myBench={over.bench ?? []}
      opponentBench={[]}
      stadiumCard={null}
      hand={over.hand ?? []}
      myGraveyard={over.graveyard ?? []}
      opponentGraveyard={[]}
      canPlayCard={() => false}
      canAttachEnergy={() => false}
      onPlayCard={noop}
      onAttachEnergy={noop}
      onAttack={noop}
      onRetreat={noop}
      onEvolve={noop}
      onUseAbility={noop}
      onEndTurn={noop}
      onSubmitChoice={vi.fn()}
    />,
  );
  return screen.getByRole('heading', { name: pending.prompt }).parentElement as HTMLElement;
}

describe('PKMGameBoard and the choice modal', () => {
  it('asks the opening Active before any Pokémon is in play', () => {
    const hand = [pokemon('h-growlithe', 'Growlithe'), pokemon('h-pidgey', 'Pidgey')];
    const box = renderBoard(
      choice([['h-growlithe', 'Growlithe'], ['h-pidgey', 'Pidgey']], 1, 1, 'Choose your Active Pokémon.'),
      { turn: 0, hand },
    );

    expect(isFace(box, 'Growlithe')).toBe(true);
    expect(isFace(box, 'Pidgey')).toBe(true);
  });

  it('asks the promotion while the viewer\'s Active Spot is empty', () => {
    const bench = [pokemon('b-lapras', 'Lapras'), pokemon('b-pidgey', 'Pidgey')];
    const box = renderBoard(
      choice([['b-lapras', 'Lapras'], ['b-pidgey', 'Pidgey']], 1, 1, 'Choose your new Active Pokémon.'),
      { active: null, bench },
    );

    expect(isFace(box, 'Lapras')).toBe(true);
    expect(isFace(box, 'Pidgey')).toBe(true);
  });

  it('draws Super Rod\'s discard options as faces', () => {
    const graveyard = [pokemon('g-squirtle', 'Squirtle'), pokemon('g-blastoise', 'Blastoise ex')];
    const box = renderBoard(
      choice([['g-squirtle', 'Squirtle'], ['g-blastoise', 'Blastoise ex']], 0, 2,
        'Choose up to 3 cards to shuffle into your deck.'),
      { active: pokemon('a-1', 'Lapras'), graveyard },
    );

    expect(rows(box)).toEqual([]);
    expect(isFace(box, 'Squirtle')).toBe(true);
    expect(isFace(box, 'Blastoise ex')).toBe(true);
  });
});
