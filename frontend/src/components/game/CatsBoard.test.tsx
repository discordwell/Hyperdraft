/**
 * CatsBoard, the read-only board of Watch and replays: the empty state for a frame with no `cats`
 * payload, the same drawing as the live board with nothing that acts, and no end screen (the replay
 * and spectator pages own their end) but the final totals in place.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CatsBoard } from './CatsBoard';
import type { CatsCard, CatsState } from '../../hooks/useCatsGame';
import type { GameState, PlayerData } from '../../types';

function makePlayer(id: string, name: string): PlayerData {
  return { id, name, life: 20, has_lost: false, hand_size: 0, library_size: 50 } as unknown as PlayerData;
}

function makeBaseState(): GameState {
  return {
    match_id: 'cats-1',
    turn_number: 1,
    phase: 'MAIN',
    step: 'MAIN',
    active_player: 'alice',
    priority_player: 'alice',
    players: { alice: makePlayer('alice', 'Alice'), bob: makePlayer('bob', 'Bob') },
    battlefield: [],
    stack: [],
    pending_triggers: [],
    hand: [],
    graveyard: { alice: [], bob: [] },
    legal_actions: [],
    combat: null,
    is_game_over: false,
    winner: null,
    game_mode: 'cats',
  } as unknown as GameState;
}

const cat = (id: string, name: string, value: number): CatsCard => ({
  id,
  name,
  value,
  card_type: 'Cat',
  category: 'Sleek',
  text: `Rules of ${name}.`,
  flavor: `${name} sleeps.`,
  sneaky: null,
  effects: [],
});

const noPiles = () => ({ territory: [], nap: [], snack: [], attention: [] });

function makeCatsPayload(extra: Partial<CatsState> = {}): CatsState {
  return {
    round_number: 1,
    phase: 'pounce',
    lead_player: 'me',
    current_trick: { pounce_card: null, counter_card: null, winner: null, installed_rule: null },
    player: { hand: [cat('s0c01', 'Crumpet', 4), cat('s0c02', 'Tabitha', 2)], hand_size: 2, piles: noPiles(), commander: null },
    opponent: { hand: [cat('hidden-0', 'Hidden Cat', 0)], hand_size: 1, piles: noPiles(), commander: null },
    game_over: false,
    ...extra,
  };
}

function withCats(cats: CatsState): GameState {
  const state = makeBaseState();
  (state as unknown as { cats: CatsState }).cats = cats;
  return state;
}

describe('CatsBoard', () => {
  it('renders an empty placeholder when gameState.cats is missing', () => {
    render(<CatsBoard gameState={makeBaseState()} playerId="alice" />);
    expect(screen.getByText('No game in session.')).toBeInTheDocument();
    expect(screen.getByText('No Cats state on this frame.')).toBeInTheDocument();
  });

  it("draws the board read-only: the seat to move by name, the hand, and nothing that acts", () => {
    const { container } = render(<CatsBoard gameState={withCats(makeCatsPayload())} playerId="alice" readOnly />);
    expect(screen.getByRole('status')).toHaveTextContent("Bob's turn");
    expect(screen.getByText('Crumpet')).toBeInTheDocument();
    expect(container.querySelector('[data-primary-action]')).toBeNull();
    expect(container.querySelector('[role="button"]')).toBeNull();
    // The log's own toggle is the only button.
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Log']);
  });

  it('shows no end screen once the game is over, but the final totals in place', () => {
    const cats = makeCatsPayload({
      game_over: true,
      final_scores: {
        me: { territory: 2, nap: 8, snack: 6, attention: 1, total: 16, bonus: 0 },
        opponent: { territory: 1, nap: 4, snack: 6, attention: 0, total: 11, bonus: 0 },
      },
    });
    const { container } = render(<CatsBoard gameState={withCats(cats)} playerId="alice" readOnly />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(container.querySelector('[data-cats-board]')!.getAttribute('aria-hidden')).toBeNull();
    expect(container.querySelector('[data-final]')).toHaveTextContent('Alice won, 16 to 11');
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Log']);
  });
});
