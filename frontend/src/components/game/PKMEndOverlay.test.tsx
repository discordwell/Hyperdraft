/**
 * The Pokémon end box: the cause it names comes from the final state, and it
 * always offers a way out. The fixtures copy the shape of real end states
 * taken from GameSession.get_client_state after a bot game ended by Prizes,
 * by a deck-out and by no Pokémon in play.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { CardData, GameState } from '../../types';
import { PKMEndOverlay, pkmEndCause } from './PKMEndOverlay';

const ME = 'p-me';
const BOT = 'p-bot';

function pokemon(id: string, owner: string, name: string): CardData {
  return {
    id, name, mana_cost: null, types: ['POKEMON'], subtypes: [], power: null, toughness: null,
    text: '', tapped: false, counters: {}, damage: 0, controller: owner, owner,
    hp: 70, damage_counters: 0, evolution_stage: 'Basic', pokemon_type: 'W', attacks: [],
  };
}

interface Seat {
  prizes: number;
  deck: number;
  active: boolean;
  bench: number;
}

const FULL: Seat = { prizes: 3, deck: 20, active: true, bench: 2 };

function endState(winner: string | null, me: Partial<Seat>, bot: Partial<Seat>): GameState {
  const seats: Record<string, Seat> = { [ME]: { ...FULL, ...me }, [BOT]: { ...FULL, ...bot } };
  const names: Record<string, string> = { [ME]: 'Ada', [BOT]: 'AI Opponent' };
  return {
    match_id: 'm-1', turn_number: 22, phase: 'PRECOMBAT_MAIN', step: 'MAIN',
    active_player: BOT, priority_player: BOT,
    players: Object.fromEntries(Object.entries(seats).map(([id, s]) => [id, {
      id, name: names[id], life: 0, has_lost: winner !== null && winner !== id,
      hand_size: 4, library_size: s.deck, prizes_remaining: s.prizes,
    }])),
    active_pokemon: Object.fromEntries(Object.entries(seats).map(([id, s]) => [
      id, s.active ? pokemon(`${id}-a`, id, 'Lapras') : null,
    ])),
    bench: Object.fromEntries(Object.entries(seats).map(([id, s]) => [
      id, Array.from({ length: s.bench }, (_, i) => pokemon(`${id}-b${i}`, id, 'Squirtle')),
    ])),
    battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: true, winner, game_mode: 'pokemon',
  } as GameState;
}

function renderBox(state: GameState, handlers: { onRematch?: () => void; onLeave?: () => void } = {}) {
  return render(
    <PKMEndOverlay
      gameState={state}
      playerId={ME}
      rematchPending={false}
      rematchError={null}
      onRematch={handlers.onRematch ?? (() => {})}
      onLeave={handlers.onLeave ?? (() => {})}
    />,
  );
}

const CASES: { name: string; state: GameState; title: string; line: string }[] = [
  {
    name: 'I took my last Prize',
    state: endState(ME, { prizes: 0 }, {}),
    title: 'You win', line: 'You took your last Prize card.',
  },
  {
    name: 'the bot took its last Prize',
    state: endState(BOT, {}, { prizes: 0 }),
    title: 'You lose', line: 'AI Opponent took their last Prize card.',
  },
  {
    name: 'the bot could not draw',
    state: endState(ME, {}, { deck: 0 }),
    title: 'You win', line: "AI Opponent's deck is empty, so they could not draw.",
  },
  {
    name: 'I could not draw',
    state: endState(BOT, { deck: 0 }, {}),
    title: 'You lose', line: 'Your deck is empty, so you could not draw.',
  },
  {
    name: 'the bot has no Pokémon in play',
    state: endState(ME, {}, { active: false, bench: 0 }),
    title: 'You win', line: 'AI Opponent has no Pokémon left in play.',
  },
  {
    // The real bot game ended this way with the winner still on 1 Prize.
    name: 'I have no Pokémon in play, the bot one Prize short',
    state: endState(BOT, { active: false, bench: 0, prizes: 5 }, { prizes: 1 }),
    title: 'You lose', line: 'You have no Pokémon left in play.',
  },
];

describe('PKMEndOverlay', () => {
  it.each(CASES)('names the cause when $name', ({ state, title, line }) => {
    renderBox(state);
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.getByText(line)).toBeInTheDocument();
    expect(screen.queryByText(/collected all your prize cards/i)).not.toBeInTheDocument();
  });

  it('says only who won when the final state shows no cause', () => {
    // A concession: both seats still have Prizes, Pokémon and cards to draw.
    const state = endState(ME, {}, {});
    expect(pkmEndCause(state)).toBeNull();
    renderBox(state);
    const dialog = screen.getByRole('dialog');
    expect(screen.getByRole('heading', { name: 'You win' })).toBeInTheDocument();
    expect(dialog.querySelectorAll('p')).toHaveLength(0);
  });

  it('says Game over with no winner', () => {
    renderBox(endState(null, {}, {}));
    expect(screen.getByRole('heading', { name: 'Game over' })).toBeInTheDocument();
  });

  it('a deck-out with Pokémon still in play is a deck-out, a board wipe on an empty deck is no Pokémon', () => {
    expect(pkmEndCause(endState(ME, {}, { deck: 0, active: true, bench: 0 }))).toBe('deck_out');
    expect(pkmEndCause(endState(ME, {}, { deck: 0, active: false, bench: 0 }))).toBe('no_pokemon');
  });

  it('has Rematch and Back to Draft, and Escape leaves', () => {
    const onRematch = vi.fn();
    const onLeave = vi.fn();
    renderBox(endState(ME, { prizes: 0 }, {}), { onRematch, onLeave });

    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    expect(onRematch).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Back to Draft' }));
    expect(onLeave).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onLeave).toHaveBeenCalledTimes(2);
  });

  it('keeps focus on its own buttons', () => {
    renderBox(endState(ME, { prizes: 0 }, {}));
    const rematch = screen.getByRole('button', { name: 'Rematch' });
    const back = screen.getByRole('button', { name: 'Back to Draft' });
    expect(rematch).toHaveFocus();
    fireEvent.keyDown(rematch, { key: 'Tab' });
    expect(back).toHaveFocus();
    fireEvent.keyDown(back, { key: 'Tab' });
    expect(rematch).toHaveFocus();
  });
});
