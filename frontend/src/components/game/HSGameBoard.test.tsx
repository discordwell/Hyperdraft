/**
 * The Hearthstone board as the server now sends it: the battlefield holds every minion, both
 * seats' weapons and only the viewer's own secrets; `mode_state.seats` gives each seat's hero,
 * class, secret count and weapon card id. The board is driven through `useHSGame`, as
 * HSGameView drives it, with the socket stubbed and the actions spied.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState } from '../../types';

vi.mock('../../hooks/useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../../stores/gameStore';
import { useCardPreviewStore } from '../../hooks/useCardPreview';
import { useHSGame } from '../../hooks/useHSGame';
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

const RAPTOR = card({ id: 'm-raptor', name: 'Bloodfen Raptor', types: ['MINION'], controller: ME, power: 3, toughness: 2 });
const CROC = card({ id: 'm-croc', name: 'River Crocolisk', types: ['MINION'], controller: BOT, power: 2, toughness: 3 });
const AXE = card({ id: 'w-axe', name: 'Fiery War Axe', types: ['WEAPON'], controller: BOT, power: 3, toughness: 2, text: 'An axe with an edge.' });
const TRAP = card({
  id: 's-trap', name: 'Explosive Trap', types: ['SECRET'], controller: ME,
  text: 'Secret: When your hero is attacked, deal 2 damage to all enemies.',
});

function hsState(over: Partial<GameState> = {}): GameState {
  return {
    match_id: 'm-1', turn_number: 7, phase: 'PRECOMBAT_MAIN', step: 'MAIN',
    active_player: ME, priority_player: ME,
    players: {
      [ME]: {
        id: ME, name: 'Ada', life: 30, max_life: 30, has_lost: false, hand_size: 0, library_size: 20,
        hero_id: 'h-me', armor: 3, mana_crystals: 4, mana_crystals_available: 4,
        // Rogue's dagger: the seat's numbers with no weapon card.
        weapon_attack: 1, weapon_durability: 2,
        hero_power_name: 'Steady Shot', hero_power_cost: 2,
        hero_power_text: 'Deal 2 damage to the enemy hero.', hero_power_used: false,
      },
      [BOT]: {
        id: BOT, name: 'AI Opponent', life: 30, max_life: 30, has_lost: false, hand_size: 4, library_size: 20,
        hero_id: 'h-bot', weapon_attack: 3, weapon_durability: 2,
        hero_power_name: 'Fireblast', hero_power_cost: 2, hero_power_text: 'Deal 1 damage.',
      },
    },
    battlefield: [RAPTOR, TRAP, CROC, AXE],
    stack: [], hand: [], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'hearthstone', variant: null,
    mode_state: {
      seats: {
        [ME]: { hero_name: 'Rexxar', hero_class: 'Hunter', secrets: 1, weapon_id: null },
        [BOT]: { hero_name: 'Jaina Proudmoore', hero_class: 'Mage', secrets: 2, weapon_id: 'w-axe' },
      },
    },
    ...over,
  } as GameState;
}

const onAttack = vi.fn();
const onHeroPower = vi.fn();

function Board() {
  const hs = useHSGame();
  if (!hs.gameState || !hs.playerId) return null;
  return (
    <HSGameBoard
      gameState={hs.gameState}
      playerId={hs.playerId}
      isMyTurn={hs.isMyTurn()}
      canPlayCard={hs.canPlayCard}
      canAttuneCard={hs.canAttuneCard}
      canAttack={hs.canAttack}
      canUseHeroPower={hs.canUseHeroPower}
      getAttackableTargets={hs.getAttackableTargets}
      onPlayCard={vi.fn()}
      onAttuneCard={vi.fn()}
      onAttack={onAttack}
      onHeroPower={onHeroPower}
      onEndTurn={vi.fn()}
    />
  );
}

function renderBoard(state: GameState = hsState()) {
  useGameStore.setState({ matchId: 'm-1', playerId: ME, gameState: state });
  return render(<Board />);
}

/** Hover a tile as a person does and wait for the card panel to show it. */
async function hoverShows(el: Element, text: string) {
  fireEvent.mouseEnter(el);
  expect(await screen.findByText(text)).toBeInTheDocument();
  fireEvent.mouseLeave(el);
}

beforeEach(() => {
  onAttack.mockReset();
  onHeroPower.mockReset();
});

afterEach(() => {
  act(() => {
    useCardPreviewStore.getState().clearAll();
    useGameStore.getState().clearGame();
  });
});

describe('HSGameBoard', () => {
  it('holds only minions in the rows: no weapon and no secret', () => {
    renderBoard();
    expect(screen.queryByRole('button', { name: 'Fiery War Axe' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Explosive Trap' })).not.toBeInTheDocument();

    const theirs = screen.getByRole('region', { name: "Opponent's minions" });
    const mine = screen.getByRole('region', { name: 'Your minions' });
    expect(within(theirs).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['River Crocolisk']);
    expect(within(mine).getAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Bloodfen Raptor']);
  });

  it('draws one icon per secret by each hero, and the viewer’s own secret shows its card on hover', async () => {
    renderBoard();
    const theirs = screen.getByRole('group', { name: '2 secrets' });
    expect(theirs).toHaveAttribute('title', '2 secrets');
    expect(within(theirs).getAllByText('?')).toHaveLength(2);
    expect(within(theirs).queryByRole('img')).not.toBeInTheDocument();

    const mine = screen.getByRole('group', { name: '1 secret' });
    expect(within(mine).getAllByText('?')).toHaveLength(1);
    await hoverShows(within(mine).getByRole('img', { name: 'Explosive Trap' }), TRAP.text);
  });

  it('draws each weapon at its hero with its numbers named, a card weapon showing its card', async () => {
    renderBoard();
    expect(screen.getAllByTitle('Weapon attack').map((n) => n.textContent)).toEqual(['3', '1']);
    expect(screen.getAllByTitle('Weapon durability').map((n) => n.textContent)).toEqual(['2', '2']);
    // The dagger has no card; it still shows.
    expect(screen.getByRole('group', { name: 'Weapon' })).toBeInTheDocument();
    await hoverShows(screen.getByRole('group', { name: 'Weapon: Fiery War Axe' }), AXE.text);
  });

  it('names the opponent’s class and shows its hero power, which is not a control', () => {
    renderBoard();
    expect(screen.getByText('Mage')).toHaveAttribute('title', 'Jaina Proudmoore');
    expect(screen.getByText('Hunter')).toHaveAttribute('title', 'Rexxar');

    const power = screen.getByRole('img', { name: 'Hero power: Fireblast' });
    expect(power).toHaveTextContent(/^2$/);
    expect(power).toHaveAttribute('title', 'Fireblast (hero power, costs 2): Deal 1 damage.');
    expect(screen.queryByRole('button', { name: /Fireblast/ })).not.toBeInTheDocument();
    fireEvent.click(power);
    expect(onHeroPower).not.toHaveBeenCalled();
    expect(onAttack).not.toHaveBeenCalled();
  });

  it('names the armor badge', () => {
    renderBoard();
    expect(screen.getByTitle('Armor')).toHaveTextContent('3');
  });

  it('offers only the opponent’s minions and hero as attack targets', () => {
    let hs!: ReturnType<typeof useHSGame>;
    function Probe() {
      hs = useHSGame();
      return null;
    }
    renderBoard();
    render(<Probe />);
    expect([...hs.getAttackableTargets(RAPTOR.id)].sort()).toEqual(['h-bot', 'm-croc']);

    const raptor = screen.getByRole('button', { name: 'Bloodfen Raptor' });
    fireEvent.click(raptor);
    fireEvent.click(screen.getAllByLabelText(/Fiery War Axe/)[0]);
    fireEvent.click(raptor);
    fireEvent.click(screen.getByRole('group', { name: '2 secrets' }));
    expect(onAttack).not.toHaveBeenCalled();

    fireEvent.click(raptor);
    fireEvent.click(screen.getByRole('button', { name: 'River Crocolisk' }));
    expect(onAttack).toHaveBeenCalledWith(RAPTOR.id, CROC.id);
  });

  it('renders a state from before mode_state with no class, no secret icons and no error', async () => {
    renderBoard(hsState({ mode_state: undefined }));
    expect(screen.getByRole('button', { name: 'End Turn' })).toBeInTheDocument();
    expect(screen.queryByText('Mage')).not.toBeInTheDocument();
    expect(screen.queryByText('Hunter')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /secret/ })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Bloodfen Raptor' })).toBeInTheDocument());
  });
});
