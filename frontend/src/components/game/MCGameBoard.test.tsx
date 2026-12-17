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
import type { MinecraftOffer, MinecraftRequest } from '../../hooks/useMinecraftGame';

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
  /** `mode_state.legal`: the moves the server offers the viewer now. */
  legal?: MinecraftOffer[];
  /** Any other `mode_state` key, as a state may carry it. */
  extraModeState?: Record<string, unknown>;
  /** Bob's 3x3; row 2 is the front. */
  bobGrid?: (CardData | null)[][];
};

function boardProps(overrides: BoardOverrides = {}): ComponentProps<typeof MCGameBoard> {
  const { hand = [], mobs = [], biomes = [], legal = [], extraModeState = {}, bobGrid, ...props } = overrides;
  const gameState = {
    ...baseState,
    hand,
    battlefield: mobs,
    minecraft_biomes: { alice: biomes, bob: [] },
    minecraft_grid: { ...baseState.minecraft_grid, ...(bobGrid ? { bob: bobGrid } : {}) },
    mode_state: { oil: {}, oil_to_lose: 5, attack: {}, avatar: {}, legal, ...extraModeState },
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

function offer(kind: MinecraftOffer['kind'], request: MinecraftRequest, reason: string | null = null): MinecraftOffer {
  return { id: JSON.stringify(request), kind, label: '', disabled_reason: reason, request };
}

const EVERY_CELL = [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => ({ x, y })));

/** The card's plays: one per cell for a grid card, one per target, or one with neither. */
function plays(card: CardData, { cells, targets }: { cells?: { x: number; y: number }[]; targets?: string[] } = {}) {
  const base: MinecraftRequest = { action_type: 'MC_PLAY_CARD', card_id: card.id };
  if (cells) return cells.map((cell) => offer('play', { ...base, cell }));
  if (targets) return targets.map((t) => offer('play', { ...base, targets: [[t]] }));
  return [offer('play', base)];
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
    renderBoard({ hand: [wall], legal: plays(wall, { cells: EVERY_CELL }), canPlayCard: () => true, onPlayCard });

    fireEvent.click(screen.getByText('Cobblestone Wall'));
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(myCell(1, 2));

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-wall', { x: 1, y: 2 });
  });

  it('places a grid card dropped on an empty cell', () => {
    const onPlayCard = vi.fn();
    renderBoard({ hand: [wall], legal: plays(wall, { cells: EVERY_CELL }), canPlayCard: () => true, onPlayCard });

    const dataTransfer = fakeDataTransfer();
    fireEvent.dragStart(screen.getByText('Cobblestone Wall'), { dataTransfer });
    fireEvent.dragOver(myCell(2, 0), { dataTransfer });
    fireEvent.drop(myCell(2, 0), { dataTransfer });

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-wall', { x: 2, y: 0 });
  });

  it('leaves no zone lit after a mob is played from the card dialog', () => {
    const onPlayCard = vi.fn();
    renderBoard({ hand: [zombie], legal: plays(zombie), canPlayCard: () => true, onPlayCard });

    fireEvent.click(screen.getByText('Zombie'));
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));

    expect(onPlayCard).toHaveBeenCalledWith('c-zombie');
    // ZoneHighlight writes its pulse keyframes only while some zone is lit.
    expect(document.body.innerHTML).not.toContain('card-zone-pulse');
  });
});

function action(id: string, name: string): CardData {
  return makeCard({
    id, name, types: ['MC_ACTION'], power: null, toughness: null, controller: 'alice', owner: 'alice', mc_cost: { wood: 1 },
  } as Partial<CardData> & { id: string; name: string });
}

describe('MCGameBoard targets', () => {
  const putrefy = action('c-putrefy', 'Putrefy');
  const tnt = action('c-tnt', 'TNT Blast');
  const enemyZombie = makeCard({ id: 'z-enemy', name: 'Zombie', controller: 'bob', owner: 'bob' });
  const myZombie = makeCard({ id: 'z-mine', name: 'Zombie', controller: 'alice', owner: 'alice' });
  const section = (heading: string) => screen.getByText(heading).closest('section') as HTMLElement;
  const handCard = (name: string) => within(screen.getByText('Hand').parentElement as HTMLElement).getByText(name);

  function play(name: string) {
    fireEvent.click(handCard(name));
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
  }

  it("lights Putrefy's targets on Play and sends the one clicked", () => {
    const onPlayCard = vi.fn();
    renderBoard({
      hand: [putrefy], mobs: [myZombie], opponentMobs: [enemyZombie],
      legal: plays(putrefy, { targets: ['z-enemy', 'z-mine'] }), canPlayCard: () => true, onPlayCard,
    });

    play('Putrefy');

    expect(onPlayCard).not.toHaveBeenCalled();
    expect(screen.getAllByTitle('Target Zombie')).toHaveLength(2);
    expect(screen.queryByTitle('Target Bob')).not.toBeInTheDocument();
    expect(screen.getByText('Pick a target')).toBeInTheDocument();

    fireEvent.click(within(section('Opponent Mobs')).getByTitle('Target Zombie'));

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-putrefy', undefined, 'z-enemy');
    expect(screen.queryByTitle('Target Zombie')).not.toBeInTheDocument();
    expect(screen.queryByText('Pick a target')).not.toBeInTheDocument();
  });

  it('lights the front card and the avatar for a "deal N" card', () => {
    const onPlayCard = vi.fn();
    const bobWall = makeCard({
      id: 'c-wall', name: 'Cobblestone Wall', types: ['MC_BLOCK'], power: null, toughness: 6,
    } as Partial<CardData> & { id: string; name: string });
    renderBoard({
      hand: [tnt], bobGrid: [[null, null, null], [null, null, null], [bobWall, null, null]],
      legal: plays(tnt, { targets: ['c-wall', 'bob'] }), canPlayCard: () => true, onPlayCard,
    });

    play('TNT Blast');

    expect(within(section('Opponent Base')).getByTitle('Target Cobblestone Wall')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Target Bob'));

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-tnt', undefined, 'bob');
  });

  it('cannot play a card with no legal target', () => {
    const onPlayCard = vi.fn();
    const refused = offer('play', { action_type: 'MC_PLAY_CARD', card_id: 'c-putrefy' }, 'No legal target for Putrefy');
    renderBoard({ hand: [putrefy], legal: [refused], canPlayCard: () => false, onPlayCard });

    expect(handCard('Putrefy').closest('[draggable]')).toHaveAttribute('draggable', 'false');
    fireEvent.click(handCard('Putrefy'));
    const playButton = screen.getByRole('button', { name: 'Play' });

    expect(playButton).toBeDisabled();
    expect(playButton).toHaveAttribute('title', 'No legal target for Putrefy');
    expect(onPlayCard).not.toHaveBeenCalled();
  });

  it('backs out of the target pick on Escape, sending nothing', () => {
    const onPlayCard = vi.fn();
    renderBoard({
      hand: [putrefy], opponentMobs: [enemyZombie],
      legal: plays(putrefy, { targets: ['z-enemy'] }), canPlayCard: () => true, onPlayCard,
    });
    play('Putrefy');
    expect(screen.getByTitle('Target Zombie')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByTitle('Target Zombie')).not.toBeInTheDocument();
    expect(screen.queryByText('Pick a target')).not.toBeInTheDocument();
    expect(onPlayCard).not.toHaveBeenCalled();
  });

  it('starts the target pick for a targeted card dropped on a column, and sends no column for any card', () => {
    const onPlayCard = vi.fn();
    renderBoard({
      hand: [putrefy, zombie], opponentMobs: [enemyZombie],
      legal: [...plays(putrefy, { targets: ['z-enemy'] }), ...plays(zombie)], canPlayCard: () => true, onPlayCard,
    });
    const column = screen.getByLabelText('Column 2 drop zone');
    const drop = (name: string) => {
      const dataTransfer = fakeDataTransfer();
      fireEvent.dragStart(handCard(name), { dataTransfer });
      fireEvent.dragOver(column, { dataTransfer });
      fireEvent.drop(column, { dataTransfer });
    };

    drop('Putrefy');
    expect(onPlayCard).not.toHaveBeenCalled();
    expect(screen.getByTitle('Target Zombie')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    drop('Zombie');
    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-zombie');
  });

  it('leaves no card lit when a card is played after a targeted one', () => {
    const onPlayCard = vi.fn();
    renderBoard({
      hand: [putrefy, zombie], opponentMobs: [enemyZombie],
      legal: [...plays(putrefy, { targets: ['z-enemy'] }), ...plays(zombie)], canPlayCard: () => true, onPlayCard,
      // What the client read before MC-9, so this test meets the bug itself at the cut.
      extraModeState: { targets: { 'c-putrefy': ['z-enemy'] } },
    });
    play('Putrefy');
    expect(screen.getByTitle('Target Zombie')).toBeInTheDocument();

    play('Zombie');

    expect(onPlayCard).toHaveBeenCalledTimes(1);
    expect(onPlayCard).toHaveBeenCalledWith('c-zombie');
    expect(screen.queryByTitle(/^Target /)).not.toBeInTheDocument();
    expect(screen.queryByText('Pick a target')).not.toBeInTheDocument();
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

/** Each untapped Worker's mine at each unmined biome, as the server offers them. */
function mines(workers: CardData[], at: Biome[] = biomes): MinecraftOffer[] {
  return workers.filter((w) => !w.tapped).flatMap((w) => at.map((b, idx) => offer(
    'mine', { action_type: 'MC_ASSIGN_WORKER', source_id: w.id, biome_index: idx },
    b.mined ? 'Biome already mined this turn' : null,
  )));
}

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
      legal: mines([worker('w1'), worker('w2')]),
    });

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'w1' } });
    fireEvent.click(workerButtons()[0]);
    expect(onMineWorker).toHaveBeenLastCalledWith('w1', 0);

    // The server's answer: w1 is now tapped and Forest is mined.
    const minedForest = biomes.map((b, i) => (i === 0 ? { ...b, mined: true } : b));
    rerender({
      mobs: [worker('w1', true), worker('w2')], biomes: minedForest, canUseMob: readyMob, onMineWorker,
      legal: mines([worker('w1', true), worker('w2')], minedForest),
    });
    fireEvent.click(workerButtons()[1]);

    expect(onMineWorker).not.toHaveBeenLastCalledWith('w1', 1);
  });

  it('turns the Worker buttons off once the only Worker has tapped', () => {
    const { rerender } = renderBoard({ mobs: [worker('w1')], biomes, canUseMob: readyMob, legal: mines([worker('w1')]) });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'w1' } });

    rerender({ mobs: [worker('w1', true)], biomes, canUseMob: readyMob, legal: [] });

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

describe('MCGameBoard biome buttons', () => {
  it('disables Explore on a level-3 biome, with the reason on hover', () => {
    const onAvatarExplore = vi.fn();
    const mansion: Biome = { name: 'Woodland Mansion', yields: { wood: 2, redstone: 1 }, mined: false, level: 3 };
    const explore = (idx: number, reason: string | null = null) => offer(
      'explore', { action_type: 'MC_AVATAR_ACTION', action_kind: 'explore', biome_index: idx }, reason,
    );
    renderBoard({
      biomes: [mansion, biomes[1]], onAvatarExplore,
      legal: [explore(0, 'Biome cannot be upgraded further'), explore(1)],
    });
    const [onMansion, onHills] = screen.getAllByRole('button', { name: 'Explore' }) as HTMLButtonElement[];

    expect(onMansion).toBeDisabled();
    expect(onMansion).toHaveAttribute('title', 'Biome cannot be upgraded further');
    expect(onHills).toBeEnabled();
    fireEvent.click(onMansion);
    fireEvent.click(onHills);
    expect(onAvatarExplore).toHaveBeenCalledTimes(1);
    expect(onAvatarExplore).toHaveBeenCalledWith(1);
  });
});

function gear(id: string, name: string, slot: 'weapon' | 'armor'): CardData {
  return makeCard({
    id, name, types: ['MC_TOOL'], subtypes: ['Gear'], power: null, toughness: null, mc_gear_slot: slot,
  } as Partial<CardData> & { id: string; name: string });
}

/** The board with bob's seat and `mode_state` set; the rest as in `baseState`. */
function renderSeats(extra: Partial<GameState>, bob: Partial<PlayerData> = {}, alice: Partial<PlayerData> = {}) {
  const players = {
    alice: { ...baseState.players.alice, ...alice },
    bob: { ...baseState.players.bob, ...bob },
  };
  const gameState = { ...baseState, players, ...extra } as GameState;
  return render(
    <MCGameBoard
      gameState={gameState}
      playerId="alice"
      opponentId="bob"
      myPlayer={players.alice}
      opponentPlayer={players.bob}
      myMobs={[]}
      opponentMobs={(gameState.battlefield || []).filter((c) => c.types.includes('MC_MOB'))}
      isMyTurn
      {...callbacks}
    />,
  );
}

const opponentSeat = () => screen.getByText('Opponent').parentElement as HTMLElement;

describe('MCGameBoard numbers', () => {
  it("shows a seat's oil counters once it has one", () => {
    renderSeats({ mode_state: { oil: { alice: 0, bob: 3 }, oil_to_lose: 5, attack: {}, avatar: {} } });

    expect(within(opponentSeat()).getByText('Oil 3/5')).toBeInTheDocument();
    expect(screen.getAllByText(/Oil/)).toHaveLength(1);
  });

  it("shows the opponent's armor and weapon by the gear card's name", () => {
    renderSeats(
      {
        battlefield: [gear('g-armor', 'Diamond Armor', 'armor'), gear('g-sword', 'Diamond Sword', 'weapon')],
        mode_state: { oil: {}, oil_to_lose: 5, attack: {}, avatar: { bob: { attack: 6, armor: 4 }, alice: { attack: 1, armor: 0 } } },
      },
      { mc_avatar_gear: { armor: 'g-armor', weapon: 'g-sword' } },
    );

    const armor = screen.getByTitle(/Diamond Armor/);
    expect(armor).toHaveTextContent('4');
    expect(opponentSeat()).toContainElement(armor);
    const weapon = screen.getByTitle(/Diamond Sword/);
    expect(weapon).toHaveTextContent('6');
    expect(opponentSeat()).toContainElement(weapon);
  });

  it("shows both deck counts and the opponent's hand count", () => {
    renderSeats({}, { library_size: 27, hand_size: 4 }, { library_size: 31, hand_size: 5 });

    expect(screen.getByTitle('Deck: 31 cards')).toHaveTextContent('31');
    expect(screen.getByTitle('Deck: 27 cards')).toHaveTextContent('27');
    expect(screen.getByTitle('Hand: 4 cards')).toHaveTextContent('4');
    expect(screen.queryByTitle('Hand: 5 cards')).not.toBeInTheDocument();
  });

  it('shows what a mob hits for, not its printed power', () => {
    const wolf = makeCard({ id: 'wolf', name: 'Wolf Pack', power: 3, toughness: 2 });
    renderSeats({ battlefield: [wolf], mode_state: { oil: {}, oil_to_lose: 5, attack: { wolf: 5 }, avatar: {} } });

    expect(screen.getByTitle('Deals 5 in combat')).toHaveTextContent('5');
    expect(screen.queryByText(/3 \/ 2/)).not.toBeInTheDocument();
  });

  it("shows the engine's refusal by End Turn, outside the sidebar", () => {
    render(<MCGameBoard {...boardProps({ refusal: 'Worker is not ready' })} />);

    const note = screen.getByRole('alert');
    expect(note).toHaveTextContent('Worker is not ready');
    expect(note.closest('aside')).toBeNull();
    expect(within(note.parentElement as HTMLElement).getByRole('button', { name: 'End Turn' })).toBeInTheDocument();
  });
});

function mob(id: string, name: string, overrides: Partial<CardData> = {}): CardData {
  return makeCard({ id, name, controller: 'alice', owner: 'alice', ...overrides });
}

// The column buttons above the opponent's grid; column index i reads "Col i+1".
function columnButton(index: number): HTMLElement {
  const section = screen.getByText('Opponent Base').closest('section') as HTMLElement;
  return within(section).getAllByRole('button')[index];
}

// Picks the first mob whose button reads "Attack", then a column (index 0 to 2).
function pickNext(column: number) {
  fireEvent.click(screen.getAllByRole('button', { name: 'Attack' })[0]);
  fireEvent.click(columnButton(column));
}

describe('MCGameBoard attacks', () => {
  const mobs = [mob('z1', 'Zombie'), mob('z2', 'Spider')];

  it('sends every picked attacker in one declaration, in pick order', () => {
    const onAttack = vi.fn();
    renderBoard({ mobs, canUseMob: () => true, onAttack });

    pickNext(1);
    expect(onAttack).not.toHaveBeenCalled();
    pickNext(2);
    expect(onAttack).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Col 2' })).toHaveAttribute('title', 'Attacks column 2. Click to remove');

    fireEvent.click(screen.getByTitle('Send 2 attackers'));

    expect(onAttack).toHaveBeenCalledTimes(1);
    expect(onAttack).toHaveBeenCalledWith([
      { attacker_id: 'z1', target_column: 1 },
      { attacker_id: 'z2', target_column: 2 },
    ]);
    expect(screen.queryByTitle(/^Send /)).not.toBeInTheDocument();
  });

  it('removes a picked mob when its button is clicked', () => {
    const onAttack = vi.fn();
    renderBoard({ mobs, canUseMob: () => true, onAttack });
    pickNext(1);
    pickNext(2);

    fireEvent.click(screen.getByRole('button', { name: 'Col 2' }));
    expect(screen.getByRole('button', { name: 'Attack 1' })).toHaveAttribute('title', 'Send 1 attacker');
    fireEvent.click(screen.getByRole('button', { name: 'Attack 1' }));

    expect(onAttack).toHaveBeenCalledWith([{ attacker_id: 'z2', target_column: 2 }]);
  });

  it('clears the picks when the turn passes', () => {
    const { rerender } = renderBoard({ mobs, canUseMob: () => true });
    pickNext(0);
    expect(screen.getByTitle('Send 1 attacker')).toBeInTheDocument();

    rerender({ mobs, canUseMob: () => false, isMyTurn: false });
    rerender({ mobs, canUseMob: () => true, isMyTurn: true });

    expect(screen.queryByTitle(/^Send /)).not.toBeInTheDocument();
  });
});

describe('MCGameBoard block prompt', () => {
  const attacker = makeCard({ id: 'g', name: 'Iron Golem', power: 3, toughness: 4 });

  function renderBlock(legal: string[], mine: CardData[], attack: Record<string, number> = {}) {
    const gameState = {
      ...baseState,
      active_player: 'bob',
      battlefield: [attacker, ...mine],
      minecraft_combat: {
        phase: 'declare_blockers',
        attacking_player: 'bob',
        defending_player: 'alice',
        attackers: [{ attacker_id: 'g', target_id: 'alice' }],
        legal_blockers: legal,
      },
      mode_state: { oil: {}, oil_to_lose: 5, attack, avatar: {} },
    } as unknown as GameState;
    render(<MCGameBoard {...boardProps({ gameState, myMobs: mine, isMyTurn: false, canBlockMob: () => true })} />);
    return within(screen.getByRole('combobox')).getAllByRole('option') as HTMLOptionElement[];
  }

  it('offers no mob when the server lists none', () => {
    const options = renderBlock([], [mob('a', 'Zombie')]);

    expect(options.map((o) => o.value)).toEqual(['']);
    expect(screen.getByText('No ready mobs can block.')).toBeInTheDocument();
  });

  it("offers exactly the server's legal blockers", () => {
    const options = renderBlock(['a'], [mob('a', 'Zombie'), mob('b', 'Spider')]);

    expect(options.map((o) => o.value)).toEqual(['', 'a']);
  });

  it('reads a blocker by its ATK, the number it deals back', () => {
    const wolf = mob('w', 'Wolf Pack', { power: 3, toughness: 2 });
    const options = renderBlock(['w'], [wolf], { w: 5 });

    expect(options[1]).toHaveTextContent('Wolf Pack (5/2)');
    expect(options[1]).toHaveAttribute('title', 'Deals 5 back to the attacker it blocks, none to a Ranged one');
  });
});
