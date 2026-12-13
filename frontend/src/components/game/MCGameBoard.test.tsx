/**
 * Minecraft card-art rendering smoke test.
 *
 * Confirms two contracts:
 *   1. When a mob carries an `image_url`, the CardTile renders an <img>
 *      whose src matches the backend-supplied URL.
 *   2. When `image_url` is missing, the CardTile falls back to the
 *      derived `/api/card-art/minecraft/<slug>.png` path so art still
 *      shows for any card whose PNG happens to be on disk.
 *
 * The fallback voxel glyph rendering itself is exercised by triggering
 * an onError on the <img> — happy-dom doesn't load the image at all
 * during tests, so we drive the error path explicitly.
 */

import type { ComponentProps } from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MCGameBoard } from './MCGameBoard';
import CardInspector from '../cards/CardInspector';
import { useCardInspectorStore } from '../../hooks/useCardInspector';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import type { CardData, GameState, PlayerData } from '../../types';

function makeCard(overrides: Partial<CardData> & { id: string; name: string }): CardData {
  return {
    domain: null,
    mana_cost: null,
    types: ['MC_MOB'],
    subtypes: [],
    power: 2,
    toughness: 2,
    text: '',
    tapped: false,
    counters: {},
    damage: 0,
    controller: 'bob',
    owner: 'bob',
    ...overrides,
  } as CardData;
}

function makePlayer(id: string, name: string): PlayerData {
  return {
    id,
    name,
    life: 20,
    has_lost: false,
    hand_size: 0,
    library_size: 50,
    mc_materials: { wood: 0, stone: 0, iron: 0, redstone: 0, diamond: 0 },
    mc_avatar_gear: {},
    mc_avatar_action_used: false,
  };
}

const baseState: GameState = {
  match_id: 'm1',
  turn_number: 1,
  phase: 'PRECOMBAT_MAIN',
  step: 'MAIN',
  active_player: 'alice',
  priority_player: 'alice',
  players: {
    alice: makePlayer('alice', 'Alice'),
    bob: makePlayer('bob', 'Bob'),
  },
  battlefield: [],
  stack: [],
  pending_triggers: [],
  hand: [],
  graveyard: { alice: [], bob: [] },
  legal_actions: [],
  game_mode: 'minecraft',
  minecraft_day_phase: 'day',
  minecraft_grid: {
    alice: [[null, null, null], [null, null, null], [null, null, null]],
    bob: [[null, null, null], [null, null, null], [null, null, null]],
  },
  minecraft_biomes: { alice: [], bob: [] },
  minecraft_combat: {},
  minecraft_exposed_targets: { alice: [], bob: [] },
} as unknown as GameState;

const noop = () => undefined;
const callbacks = {
  canPlayCard: () => false,
  canUseMob: () => false,
  canBlockMob: () => false,
  onPlayCard: noop,
  onMineWorker: noop,
  onAvatarMine: noop,
  onAvatarExplore: noop,
  onAvatarAttack: noop,
  onAttack: noop,
  onDeclareBlockers: noop,
  onEndTurn: noop,
};

describe('MCGameBoard card art', () => {
  it('renders an <img> using the backend image_url when supplied', () => {
    const card = makeCard({
      id: 'mob-1',
      name: 'Lantern of the Lost',
      image_url: '/api/card-art/minecraft/lantern_of_the_lost.png',
    });

    render(
      <MCGameBoard
        gameState={baseState}
        playerId="alice"
        opponentId="bob"
        myPlayer={baseState.players.alice}
        opponentPlayer={baseState.players.bob}
        myMobs={[]}
        opponentMobs={[card]}
        isMyTurn
        {...callbacks}
      />,
    );

    // CardTile passes alt="" because the art is decorative — query by src instead.
    const imgs = document.querySelectorAll('img[src="/api/card-art/minecraft/lantern_of_the_lost.png"]');
    expect(imgs.length).toBeGreaterThan(0);
  });

  it('derives the canonical /api/card-art/minecraft path when image_url is absent', () => {
    const card = makeCard({ id: 'mob-2', name: 'Lantern of the Lost' });

    render(
      <MCGameBoard
        gameState={baseState}
        playerId="alice"
        opponentId="bob"
        myPlayer={baseState.players.alice}
        opponentPlayer={baseState.players.bob}
        myMobs={[]}
        opponentMobs={[card]}
        isMyTurn
        {...callbacks}
      />,
    );

    const imgs = document.querySelectorAll('img[src="/api/card-art/minecraft/lantern_of_the_lost.png"]');
    expect(imgs.length).toBeGreaterThan(0);
  });

  it('falls back to a voxel glyph when the <img> errors past every candidate', () => {
    const card = makeCard({ id: 'mob-3', name: 'Lantern of the Lost' });

    render(
      <MCGameBoard
        gameState={baseState}
        playerId="alice"
        opponentId="bob"
        myPlayer={baseState.players.alice}
        opponentPlayer={baseState.players.bob}
        myMobs={[]}
        opponentMobs={[card]}
        isMyTurn
        {...callbacks}
      />,
    );

    const imgs = Array.from(document.querySelectorAll('img[src*="/api/card-art/minecraft/"]'));
    expect(imgs.length).toBeGreaterThan(0);
    // Trigger the error path on every art img — only one in this fixture.
    imgs.forEach((img) => fireEvent.error(img));

    expect(screen.getAllByTestId('mc-card-art-fallback').length).toBeGreaterThan(0);
  });
});

afterEach(() => {
  act(() => {
    useCardZoneStore.getState().clearAll();
    useCardInspectorStore.getState().close();
  });
});

type Biome = { name: string; yields: Record<string, number>; mined?: boolean; level?: number };

type BoardOverrides = Partial<ComponentProps<typeof MCGameBoard>> & {
  hand?: CardData[];
  mobs?: CardData[];
  biomes?: Biome[];
};

function boardProps(overrides: BoardOverrides = {}): ComponentProps<typeof MCGameBoard> {
  const { hand = [], mobs = [], biomes = [], ...props } = overrides;
  const gameState = {
    ...baseState,
    hand,
    battlefield: mobs,
    minecraft_biomes: { alice: biomes, bob: [] },
  } as GameState;
  return {
    gameState,
    playerId: 'alice',
    opponentId: 'bob',
    myPlayer: baseState.players.alice,
    opponentPlayer: baseState.players.bob,
    myMobs: mobs,
    opponentMobs: [],
    isMyTurn: true,
    ...callbacks,
    ...props,
  };
}

function renderBoard(overrides: BoardOverrides = {}) {
  const result = render(
    <>
      <MCGameBoard {...boardProps(overrides)} />
      <CardInspector />
    </>,
  );
  const rerender = (next: BoardOverrides) => result.rerender(
    <>
      <MCGameBoard {...boardProps(next)} />
      <CardInspector />
    </>,
  );
  return { ...result, rerender };
}

// The empty cell of the viewer's grid at column x, row y (row 2 is the front).
function myCell(x: number, y: number): HTMLElement {
  const column = screen.getByLabelText(`Column ${x + 1} drop zone`);
  return column.querySelectorAll('button')[y] as HTMLElement;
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

const wall = makeCard({
  id: 'c-wall',
  name: 'Cobblestone Wall',
  types: ['MC_BLOCK'],
  power: null,
  toughness: 6,
  controller: 'alice',
  owner: 'alice',
  mc_cost: { stone: 2 },
} as Partial<CardData> & { id: string; name: string });

const zombie = makeCard({
  id: 'c-zombie',
  name: 'Zombie',
  subtypes: ['Hostile'],
  controller: 'alice',
  owner: 'alice',
  mc_cost: { wood: 1 },
});

describe('MCGameBoard grid placement', () => {
  it('places a grid card on the first click on an empty cell after Play', () => {
    const onPlayCard = vi.fn();
    renderBoard({ hand: [wall], canPlayCard: () => true, onPlayCard });

    fireEvent.click(screen.getByText('Cobblestone Wall'));
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(myCell(1, 2));

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-wall', { x: 1, y: 2 });
  });

  it('places a grid card dropped on an empty cell', () => {
    const onPlayCard = vi.fn();
    renderBoard({ hand: [wall], canPlayCard: () => true, onPlayCard });

    const dataTransfer = fakeDataTransfer();
    fireEvent.dragStart(screen.getByText('Cobblestone Wall'), { dataTransfer });
    fireEvent.dragOver(myCell(2, 0), { dataTransfer });
    fireEvent.drop(myCell(2, 0), { dataTransfer });

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-wall', { x: 2, y: 0 });
  });

  it('leaves no zone lit after a mob is played from the card dialog', () => {
    const onPlayCard = vi.fn();
    renderBoard({ hand: [zombie], canPlayCard: () => true, onPlayCard });

    fireEvent.click(screen.getByText('Zombie'));
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));

    expect(onPlayCard).toHaveBeenCalledWith('c-zombie');
    // ZoneHighlight writes its pulse keyframes only while some zone is lit.
    expect(document.body.innerHTML).not.toContain('card-zone-pulse');
  });
});

function worker(id: string, tapped = false): CardData {
  return makeCard({
    id,
    name: "Steve's Helper",
    subtypes: ['Worker'],
    power: 1,
    toughness: 2,
    controller: 'alice',
    owner: 'alice',
    tapped,
  });
}

const biomes: Biome[] = [
  { name: 'Forest', yields: { wood: 1 }, mined: false, level: 1 },
  { name: 'Hills', yields: { stone: 1 }, mined: false, level: 1 },
  { name: 'Cave', yields: { stone: 1, iron: 1 }, mined: false, level: 1 },
];

const readyMob = (card: CardData) => !card.tapped;

function workerButtons(): HTMLButtonElement[] {
  return screen.getAllByRole('button', { name: 'Worker' }) as HTMLButtonElement[];
}

describe('MCGameBoard Worker list', () => {
  it('offers no tapped Worker', () => {
    renderBoard({ mobs: [worker('w1', true), worker('w2')], biomes, canUseMob: readyMob });

    const options = within(screen.getByRole('combobox')).getAllByRole('option');
    expect(options.map((o) => (o as HTMLOptionElement).value)).not.toContain('w1');
    expect(options.map((o) => (o as HTMLOptionElement).value)).toContain('w2');
  });

  it('never sends a Worker that tapped after it was picked', () => {
    const onMineWorker = vi.fn();
    const { rerender } = renderBoard({
      mobs: [worker('w1'), worker('w2')], biomes, canUseMob: readyMob, onMineWorker,
    });

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'w1' } });
    fireEvent.click(workerButtons()[0]);
    expect(onMineWorker).toHaveBeenLastCalledWith('w1', 0);

    // The server's answer: w1 is now tapped and Forest is mined.
    const minedForest = biomes.map((b, i) => (i === 0 ? { ...b, mined: true } : b));
    rerender({ mobs: [worker('w1', true), worker('w2')], biomes: minedForest, canUseMob: readyMob, onMineWorker });
    fireEvent.click(workerButtons()[1]);

    expect(onMineWorker).not.toHaveBeenLastCalledWith('w1', 1);
  });

  it('turns the Worker buttons off once the only Worker has tapped', () => {
    const { rerender } = renderBoard({ mobs: [worker('w1')], biomes, canUseMob: readyMob });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'w1' } });

    rerender({ mobs: [worker('w1', true)], biomes, canUseMob: readyMob });

    expect(workerButtons().every((b) => b.disabled)).toBe(true);
  });

  it('tells two Workers with one name apart', () => {
    renderBoard({ mobs: [worker('w1'), worker('w2')], biomes, canUseMob: readyMob });

    const labels = within(screen.getByRole('combobox'))
      .getAllByRole('option')
      .map((o) => o.textContent);
    expect(labels).toContain("Steve's Helper 1");
    expect(labels).toContain("Steve's Helper 2");
  });
});
