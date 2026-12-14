/**
 * Depths board art coverage tests.
 *
 * Pins down the JSX paths that render card art via <DepthsArt>:
 *   1. Depth-ladder VesselTile (own + opponent sides of each band).
 *   2. Mines on the band-edge MineTile row.
 *   3. The hand-tile footer.
 *
 * Before this suite was added, Phase A's `DepthsArt` slot lived only on
 * VesselTile + the hand-tile, AND VesselTile suppressed art for ghosted
 * (opponent's undetected) vessels via `{!ghosted && ...}`. The wet test
 * spectator view picks one player's POV, so the 8 opponent-side
 * undetected vessels rendered with no <img>. Removing the ghosted-gate
 * + adding art to MineTile + Selected-Vessel sidebar means art shows on
 * every vessel-render path.
 *
 * Each test pins the URL the backend already populates (via
 * src/cards/depths/submarine_fleet/__init__.py::_wire_image_urls).
 */

import { act, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CardData, GameState, PlayerData } from '../types';

import { DepthsGameBoard } from './depths';
import { matchAPI } from '../services/api';
import { useGameStore } from '../stores/gameStore';
import { useCardInspectorStore } from '../hooks/useCardInspector';
import { useCardZoneStore } from '../stores/cardZoneStore';

vi.mock('../services/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../services/api')>();
  return { ...real, matchAPI: { ...real.matchAPI, submitChoice: vi.fn() } };
});

// ── Test fixtures ──────────────────────────────────────────────────────

function makeVessel(overrides: Partial<CardData>): CardData {
  return {
    id: 'v1',
    name: 'U-Boat Wolf Cub',
    domain: null,
    mana_cost: null,
    types: ['DEPTHS_VESSEL'],
    subtypes: ['Submarine'],
    power: 2,
    toughness: 3,
    text: '',
    tapped: false,
    counters: {},
    damage: 0,
    controller: 'p1',
    owner: 'p1',
    depth_band: 'PERISCOPE',
    detected: false,
    hull: 3,
    is_flagship: false,
    image_url: '/api/card-art/depths/submarine_fleet/u_boat_wolf_cub.png',
    ...overrides,
  };
}

function makeMine(overrides: Partial<CardData>): CardData {
  return {
    id: 'm1',
    name: 'Acoustic Decoy',
    domain: null,
    mana_cost: null,
    types: ['DEPTHS_MINE'],
    subtypes: [],
    power: null,
    toughness: null,
    text: '',
    tapped: false,
    counters: {},
    damage: 0,
    controller: 'p1',
    owner: 'p1',
    depth_band: 'MID',
    detected: false,
    hull: 0,
    is_flagship: false,
    image_url: '/api/card-art/depths/submarine_fleet/acoustic_decoy.png',
    ...overrides,
  };
}

function makePlayer(id: string, name: string): PlayerData {
  return {
    id,
    name,
    life: 25,
    has_lost: false,
    hand_size: 0,
    library_size: 30,
    tc: 3,
    sc: 3,
    tc_max: 5,
    sc_max: 5,
    flagship_id: null,
  };
}

function makeGameState(overrides: Partial<GameState> = {}): GameState {
  return {
    match_id: 'depths-test',
    turn_number: 5,
    phase: 'PRECOMBAT_MAIN',
    step: 'MAIN',
    active_player: 'p1',
    priority_player: 'p1',
    players: { p1: makePlayer('p1', 'You'), p2: makePlayer('p2', 'Opponent') },
    battlefield: [],
    stack: [],
    hand: [],
    graveyard: { p1: [], p2: [] },
    legal_actions: [],
    combat: null,
    is_game_over: false,
    winner: null,
    game_mode: 'depths',
    depths_phase: 'maneuver',
    ...overrides,
  };
}

function noop() {
  /* no-op */
}
function noopFalse() {
  return false;
}

function renderBoard(
  vessels: { mine: CardData[]; opp: CardData[] },
  options: { hand?: CardData[]; myMines?: CardData[]; oppMines?: CardData[] } = {},
) {
  const hand = options.hand ?? [];
  const myMines = options.myMines ?? [];
  const oppMines = options.oppMines ?? [];
  const battlefield = [...vessels.mine, ...vessels.opp, ...myMines, ...oppMines];
  return render(
    <DepthsGameBoard
      gameState={makeGameState({ battlefield, hand })}
      playerId="p1"
      opponentId="p2"
      myPlayer={makePlayer('p1', 'You')}
      opponentPlayer={makePlayer('p2', 'Opponent')}
      myFlagship={null}
      opponentFlagship={null}
      myVessels={vessels.mine}
      opponentVessels={vessels.opp}
      myMines={myMines}
      opponentMines={oppMines}
      isMyTurn={false}
      canPlayCard={noopFalse}
      canUseVessel={noopFalse}
      canIntercept={noopFalse}
      onPlayCard={noop}
      onDive={noop}
      onSurface={noop}
      onLayMine={noop}
      onDeclareAttackers={noop}
      onDetect={noop}
      onDeclareInterceptors={noop}
      onActivateAbility={noop}
      onEndTurn={noop}
    />,
  );
}

// ── Tests ──────────────────────────────────────────────────────────────

describe('DepthsGameBoard band headers', () => {
  it('price a ping at each band as combat does, Periscope the same as Mid', () => {
    // Detecting costs 1 + this many Sonar: 1, 2, 2, 3, 4 from Surface to Crush
    // (the engine's one detection table, src/engine/depths.py). Periscope used to read +0S.
    renderBoard({ mine: [], opp: [] });

    const headers = screen.getAllByText(/^ping \+\d+S$/i).map((el) => el.textContent);
    expect(headers).toEqual(['ping +0S', 'ping +1S', 'ping +1S', 'ping +2S', 'ping +3S']);
  });
});

describe('DepthsGameBoard depth-ladder art slot', () => {
  it('renders <img> with backend-populated src for an own vessel on the ladder', () => {
    const mine = makeVessel({
      id: 'mine-1',
      name: 'U-Boat Wolf Cub',
      controller: 'p1',
      image_url: '/api/card-art/depths/submarine_fleet/u_boat_wolf_cub.png',
    });
    renderBoard({ mine: [mine], opp: [] });

    // The ladder tile should mount an <img> with the backend-supplied src.
    const imgs = screen
      .getAllByRole('img', { hidden: true })
      .filter((el) => el.getAttribute('src')?.includes('u_boat_wolf_cub.png'));
    expect(imgs.length).toBeGreaterThanOrEqual(1);
  });

  it('renders <img> for opponent ghosted (undetected) vessel on the ladder', () => {
    // Previously the {!ghosted && ...} guard suppressed DepthsArt entirely.
    // Now opponent-undetected vessels render the same art with a blur/saturate
    // dim so the silent silhouette stays readable as "this is a hostile sub".
    const opp = makeVessel({
      id: 'opp-1',
      name: 'Acoustic Decoy',
      controller: 'p2',
      owner: 'p2',
      detected: false,
      depth_band: 'DEEP',
      image_url: '/api/card-art/depths/submarine_fleet/acoustic_decoy.png',
    });
    renderBoard({ mine: [], opp: [opp] });

    const imgs = screen
      .getAllByRole('img', { hidden: true })
      .filter((el) => el.getAttribute('src')?.includes('acoustic_decoy.png'));
    expect(imgs.length).toBeGreaterThanOrEqual(1);
  });

  it('renders <img> on MineTile (band-edge mine row)', () => {
    // Mines previously rendered only the ◇ glyph + name. Adding DepthsArt
    // means the mine slot shows the same per-card art as Vessels.
    const mine = makeMine({
      id: 'mine-tile-1',
      name: 'Acoustic Decoy',
      image_url: '/api/card-art/depths/submarine_fleet/acoustic_decoy.png',
    });
    renderBoard({ mine: [], opp: [] }, { myMines: [mine] });

    const imgs = screen
      .getAllByRole('img', { hidden: true })
      .filter((el) => el.getAttribute('src')?.includes('acoustic_decoy.png'));
    expect(imgs.length).toBeGreaterThanOrEqual(1);
  });

  it('renders <img> on the hand tile (Phase A baseline)', () => {
    // Pin the hand-tile art slot — Phase A already wired this; this test
    // protects the spot from accidental regression as the sidebar slots
    // expand.
    const card = makeVessel({
      id: 'hand-1',
      name: 'Coelacanth Class',
      controller: 'p1',
      image_url: '/api/card-art/depths/submarine_fleet/coelacanth_class.png',
    });
    renderBoard({ mine: [], opp: [] }, { hand: [card] });

    const imgs = screen
      .getAllByRole('img', { hidden: true })
      .filter((el) => el.getAttribute('src')?.includes('coelacanth_class.png'));
    expect(imgs.length).toBeGreaterThanOrEqual(1);
  });
});


// ── A person fights, discards and reads true numbers (DEP-5) ─────────────

function makeFlagship(id: string, controller: string): CardData {
  return makeVessel({
    id,
    name: `${controller} Flagship`,
    controller,
    owner: controller,
    power: 0,
    toughness: 25,
    hull: 25,
    depth_band: 'PERISCOPE',
    subtypes: ['Flagship'],
    is_flagship: true,
    image_url: undefined,
  });
}

// The server's combat context carries keys game.ts does not type yet (SRV-3).
function context(fields: Record<string, unknown>): GameState['depths_combat'] {
  return fields as GameState['depths_combat'];
}

interface BoardOptions {
  mine?: CardData[];
  opp?: CardData[];
  myFlagship?: CardData | null;
  oppFlagship?: CardData | null;
  state?: Partial<GameState>;
  me?: Partial<PlayerData>;
  them?: Partial<PlayerData>;
  isMyTurn?: boolean;
  onDeclareAttackers?: (a: { attacker_id: string; target_id?: string; firing_band?: string }[]) => void;
  onDetect?: (ids: string[]) => void;
  onDeclareInterceptors?: (pairs: { attacker_id: string; interceptor_id: string }[]) => void;
}

function renderFight(options: BoardOptions = {}) {
  const mine = options.mine ?? [];
  const opp = options.opp ?? [];
  const myFlagship = options.myFlagship ?? null;
  const oppFlagship = options.oppFlagship ?? null;
  const me = { ...makePlayer('p1', 'You'), ...options.me };
  const them = { ...makePlayer('p2', 'Opponent'), ...options.them };
  const battlefield = [...mine, ...opp, ...[myFlagship, oppFlagship].filter((c): c is CardData => !!c)];
  return render(
    <DepthsGameBoard
      gameState={makeGameState({ battlefield, players: { p1: me, p2: them }, ...options.state })}
      playerId="p1"
      opponentId="p2"
      myPlayer={me}
      opponentPlayer={them}
      myFlagship={myFlagship}
      opponentFlagship={oppFlagship}
      myVessels={mine}
      opponentVessels={opp}
      myMines={[]}
      opponentMines={[]}
      isMyTurn={options.isMyTurn ?? false}
      canPlayCard={noopFalse}
      canUseVessel={(c) => c.controller === 'p1' && !c.tapped}
      canIntercept={noopFalse}
      onPlayCard={noop}
      onDive={noop}
      onSurface={noop}
      onLayMine={noop}
      onDeclareAttackers={options.onDeclareAttackers ?? noop}
      onDetect={options.onDetect ?? noop}
      onDeclareInterceptors={options.onDeclareInterceptors ?? noop}
      onActivateAbility={noop}
      onEndTurn={noop}
    />,
  );
}

describe('DepthsGameBoard volley', () => {
  it('stages each attack with its firing band and fires the whole volley once', () => {
    const deep = makeVessel({ id: 'deep', name: 'Black Smoker', depth_band: 'DEEP' });
    const shallow = makeVessel({ id: 'shallow', name: 'Coastal Raider', depth_band: 'SURFACE' });
    const flagship = makeFlagship('their-flag', 'p2');
    const onDeclareAttackers = vi.fn();
    renderFight({
      mine: [deep, shallow],
      oppFlagship: flagship,
      isMyTurn: true,
      state: { depths_phase: 'PRECOMBAT_MAIN' },
      onDeclareAttackers,
    });

    fireEvent.click(screen.getByTitle('Black Smoker — DEEP'));
    fireEvent.click(screen.getByTitle('p2 Flagship — PERISCOPE'));
    fireEvent.click(screen.getByTitle('Coastal Raider — SURFACE'));
    fireEvent.click(screen.getByTitle('p2 Flagship — PERISCOPE'));
    expect(onDeclareAttackers).not.toHaveBeenCalled();

    // The Smoker defaults to the Flagship's band; the Raider can fire only from its own.
    const smokerBand = screen.getByLabelText('Firing band for Black Smoker') as HTMLSelectElement;
    expect(smokerBand.value).toBe('PERISCOPE');
    expect(Array.from(smokerBand.options).map((o) => o.value)).toEqual(['SURFACE', 'PERISCOPE', 'MID', 'DEEP']);
    expect((screen.getByLabelText('Firing band for Coastal Raider') as HTMLSelectElement).value).toBe('SURFACE');
    fireEvent.change(smokerBand, { target: { value: 'MID' } });

    fireEvent.click(screen.getByRole('button', { name: 'Fire (2)' }));

    expect(onDeclareAttackers).toHaveBeenCalledTimes(1);
    expect(onDeclareAttackers).toHaveBeenCalledWith([
      { attacker_id: 'deep', target_id: 'their-flag', firing_band: 'MID' },
      { attacker_id: 'shallow', target_id: 'their-flag', firing_band: 'SURFACE' },
    ]);
  });
});

describe('DepthsGameBoard defence prompts', () => {
  it('prices each detection from the context and sends the chosen attackers', () => {
    const raider = makeVessel({ id: 'raider', name: 'Coastal Raider', controller: 'p2', owner: 'p2' });
    const stalker = makeVessel({
      id: 'stalker', name: 'Snorkel Stalker', controller: 'p2', owner: 'p2', keywords: ['silent_running'],
    });
    const blocker = makeVessel({ id: 'blocker', name: 'Mine Tender' });
    const onDetect = vi.fn();
    renderFight({
      mine: [blocker],
      opp: [raider, stalker],
      me: { sc: 5 },
      state: {
        active_player: 'p2',
        depths_phase: 'COMBAT',
        depths_combat: context({
          phase: 'detection_resolution',
          attacking_player: 'p2',
          defending_player: 'p1',
          attackers: [
            { attacker_id: 'raider', target_id: 'my-flag', firing_band: 'PERISCOPE', power: 3, detected: false, cost: 2, interceptors: ['blocker'] },
            // Silent Running: 2 at PERISCOPE, +1.
            { attacker_id: 'stalker', target_id: 'my-flag', firing_band: 'PERISCOPE', power: 3, detected: false, cost: 3, interceptors: ['blocker'] },
          ],
          legal_interceptors: ['blocker'],
        }),
      },
      onDetect,
    });

    const window = screen.getByText('Detection Window').closest('section')!;
    expect(within(window).getByLabelText('Detect Coastal Raider').parentElement!.textContent).toBe('2S');
    expect(within(window).getByLabelText('Detect Snorkel Stalker').parentElement!.textContent).toBe('3S');

    fireEvent.click(within(window).getByLabelText('Detect Coastal Raider'));
    fireEvent.click(within(window).getByLabelText('Detect Snorkel Stalker'));
    fireEvent.click(within(window).getByRole('button', { name: 'Detect (5S)' }));

    expect(onDetect).toHaveBeenCalledWith(['raider', 'stalker']);
  });

  it('sends no detection from Detect none', () => {
    const onDetect = vi.fn();
    renderFight({
      opp: [makeVessel({ id: 'raider', name: 'Coastal Raider', controller: 'p2', owner: 'p2' })],
      state: {
        depths_combat: context({
          phase: 'detection_resolution', attacking_player: 'p2', defending_player: 'p1',
          attackers: [{ attacker_id: 'raider', cost: 2, detected: false, interceptors: [] }],
        }),
      },
      onDetect,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Detect none' }));

    expect(onDetect).toHaveBeenCalledWith([]);
  });

  it('offers each detected attacker only its own interceptors', () => {
    const a1 = makeVessel({ id: 'a1', name: 'Coastal Raider', controller: 'p2', owner: 'p2', detected: true });
    const a2 = makeVessel({ id: 'a2', name: 'Pack Runner', controller: 'p2', owner: 'p2', detected: true });
    const near = makeVessel({ id: 'near', name: 'Mine Tender' });
    const far = makeVessel({ id: 'far', name: 'Listening Post', depth_band: 'DEEP' });
    const idle = makeVessel({ id: 'idle', name: 'Pilot Cadet' });
    const onDeclareInterceptors = vi.fn();
    renderFight({
      mine: [near, far, idle],
      opp: [a1, a2],
      state: {
        depths_combat: context({
          phase: 'declare_interceptors', attacking_player: 'p2', defending_player: 'p1',
          attackers: [
            { attacker_id: 'a1', target_id: 'my-flag', detected: true, cost: 0, interceptors: ['near'] },
            { attacker_id: 'a2', target_id: 'my-flag', detected: true, cost: 0, interceptors: ['far'] },
          ],
          legal_interceptors: ['near', 'far'],
        }),
      },
      onDeclareInterceptors,
    });

    const options = (label: string) =>
      Array.from((screen.getByLabelText(label) as HTMLSelectElement).options).map((o) => o.value);
    expect(options('Interceptor for Coastal Raider')).toEqual(['', 'near']);
    expect(options('Interceptor for Pack Runner')).toEqual(['', 'far']);

    fireEvent.change(screen.getByLabelText('Interceptor for Coastal Raider'), { target: { value: 'near' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Intercept' }));

    expect(onDeclareInterceptors).toHaveBeenCalledWith([{ attacker_id: 'a1', interceptor_id: 'near' }]);
  });
});

describe('DepthsGameBoard discards', () => {
  afterEach(() => {
    act(() => {
      useGameStore.setState({ gameState: null, matchId: null, playerId: null });
    });
    vi.mocked(matchAPI.submitChoice).mockReset();
  });

  it('opens the choice for your discard and posts the cards you pick', async () => {
    const choice = {
      id: 'choice-1',
      choice_type: 'discard',
      player: 'p1',
      prompt: 'Discard 2 (hand limit 8)',
      options: [
        { id: 'h3', label: 'Pack Runner' },
        { id: 'h2', label: 'Coastal Raider' },
        { id: 'h1', label: 'U-Boat Wolf-cub' },
      ],
      source_id: 'p1',
      min_choices: 2,
      max_choices: 2,
    };
    const state = makeGameState({ pending_choice: choice } as Partial<GameState>);
    vi.mocked(matchAPI.submitChoice).mockResolvedValue({ success: true, message: '', new_state: undefined } as never);
    act(() => {
      useGameStore.setState({ gameState: state, matchId: 'depths-test', playerId: 'p1' });
    });
    renderFight({ state: { pending_choice: choice } as Partial<GameState> });

    expect(screen.getByText('Discard 2 (hand limit 8)')).toBeTruthy();
    fireEvent.click(screen.getByText('Coastal Raider'));
    fireEvent.click(screen.getByText('U-Boat Wolf-cub'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Confirm/ }));
    });

    expect(matchAPI.submitChoice).toHaveBeenCalledWith('depths-test', 'choice-1', 'p1', ['h2', 'h1']);
  });
});

describe('DepthsGameBoard numbers', () => {
  it("reads both seats' charge caps from the state and drops the false lines", () => {
    renderFight({
      me: { tc: 2, sc: 1, tc_max: 3, sc_max: 3 },
      them: { tc: 3, sc: 0, tc_max: 3, sc_max: 3 },
      oppFlagship: makeFlagship('their-flag', 'p2'),
      opp: [makeVessel({ id: 'o1', controller: 'p2', owner: 'p2' })],
      state: { turn_number: 51 },
    });

    expect(screen.getAllByText('/ 3')).toHaveLength(4);
    expect(screen.getAllByTitle('Dive refills to 3')).toHaveLength(4);
    expect(screen.queryByText('/ 51')).toBeNull();
    expect(screen.queryByText(/untargetable/i)).toBeNull();
    expect(screen.queryByText(/\+ flag/i)).toBeNull();
    expect(screen.queryByText(/fleet \d/i)).toBeNull();
  });
});


// ── A person plays every card type, uses abilities and reads true costs (DEP-7) ──

function makeCard(id: string, name: string, types: string[], overrides: Partial<CardData> = {}): CardData {
  return makeVessel({
    id, name, types, subtypes: [], power: null, toughness: null, hull: undefined, image_url: undefined, ...overrides,
  });
}

interface PlayOptions {
  hand?: CardData[];
  mine?: CardData[];
  opp?: CardData[];
  extra?: CardData[];
  cards?: Record<string, unknown>;
  me?: Partial<PlayerData>;
  isMyTurn?: boolean;
  canPlayCard?: (card: CardData) => boolean;
}

function renderPlay(options: PlayOptions = {}) {
  const calls = { onPlayCard: vi.fn(), onActivateAbility: vi.fn(), onLayMine: vi.fn() };
  const mine = options.mine ?? [];
  const opp = options.opp ?? [];
  const myFlagship = makeFlagship('my-flag', 'p1');
  const oppFlagship = makeFlagship('their-flag', 'p2');
  const me = { ...makePlayer('p1', 'You'), ...options.me };
  const them = makePlayer('p2', 'Opponent');
  const view = render(
    <DepthsGameBoard
      gameState={makeGameState({
        battlefield: [myFlagship, oppFlagship, ...mine, ...opp, ...(options.extra ?? [])],
        hand: options.hand ?? [],
        players: { p1: me, p2: them },
        depths_phase: 'PRECOMBAT_MAIN',
        mode_state: { depths_cards: options.cards ?? {} },
      })}
      playerId="p1"
      opponentId="p2"
      myPlayer={me}
      opponentPlayer={them}
      myFlagship={myFlagship}
      opponentFlagship={oppFlagship}
      myVessels={mine}
      opponentVessels={opp}
      myMines={[]}
      opponentMines={[]}
      isMyTurn={options.isMyTurn ?? true}
      canPlayCard={options.canPlayCard ?? (() => true)}
      canUseVessel={(c) => c.controller === 'p1' && !c.tapped}
      onPlayCard={calls.onPlayCard}
      onDive={noop}
      onSurface={noop}
      onLayMine={calls.onLayMine}
      onDeclareAttackers={noop}
      onDetect={noop}
      onDeclareInterceptors={noop}
      onActivateAbility={calls.onActivateAbility}
      onEndTurn={noop}
    />,
  );
  return { ...view, ...calls };
}

const inspected = () => useCardInspectorStore.getState();

// Open a hand card's inspector and press its Play.
function play(name: string) {
  fireEvent.click(screen.getByText(name, { selector: 'div' }));
  const action = inspected().actions[0];
  act(() => {
    action.onClick();
  });
}

const aimedTitles = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-aimed]')).map((el) => el.getAttribute('title'));

describe('DepthsGameBoard costs', () => {
  afterEach(() => act(() => inspected().close()));

  it('shows a hand card its real cost and, short of it, the shortfall', () => {
    const raider = makeCard('h1', 'Coastal Raider', ['DEPTHS_VESSEL'], { depths_cost: { tc: 2, sc: 0 } });
    renderPlay({ hand: [raider], me: { tc: 1, sc: 0 }, canPlayCard: () => false });

    const tile = screen.getByText('Coastal Raider', { selector: 'div' }).closest('button')!;
    expect(within(tile).getByText('2T')).toBeTruthy();
    expect(screen.queryByText('Free')).toBeNull();
    expect(tile.className).toContain('opacity-50');

    fireEvent.click(tile);
    expect(inspected().card?.cost).toBe('2T');
    expect(inspected().actions[0]).toMatchObject({ disabled: true, disabledReason: 'Needs 2T, you have 1T' });
  });

  it('reads either-pool and X parts', () => {
    // game.ts types only tc and sc (SRV-3); the server sends the other two.
    const cost = { tc: 1, sc: 0, either: 2, x: 'either' } as CardData['depths_cost'];
    const plan = makeCard('h1', 'Contingency Plan', ['INSTANT'], { depths_cost: cost });
    renderPlay({ hand: [plan] });

    const tile = screen.getByText('Contingency Plan', { selector: 'div' }).closest('button')!;
    expect(['1T', '2T/S', 'XT/S'].every((part) => within(tile).queryByText(part))).toBe(true);
  });
});

describe('DepthsGameBoard plays each card type', () => {
  afterEach(() => act(() => {
    inspected().close();
    useCardZoneStore.getState().clearAll();
  }));

  it('casts an Action with no target at once', () => {
    const strike = makeCard('h1', 'Saturation Strike', ['INSTANT'], { depths_cost: { tc: 2, sc: 0 } });
    const { onPlayCard } = renderPlay({ hand: [strike], cards: { h1: { play: 'cast', target: null } } });

    play('Saturation Strike');

    expect(onPlayCard).toHaveBeenCalledWith('h1');
  });

  it("aims a targeted Action at the opponent's Vessels only and sends the one clicked", () => {
    const charges = makeCard('h1', 'Crush-Depth Charges', ['INSTANT'], { depths_cost: { tc: 2, sc: 2 } });
    const theirs = makeVessel({ id: 'o1', name: 'Pack Runner', controller: 'p2', owner: 'p2', depth_band: 'MID' });
    const ours = makeVessel({ id: 'v1', name: 'Coastal Raider', depth_band: 'SURFACE' });
    const { container, onPlayCard } = renderPlay({
      hand: [charges],
      mine: [ours],
      opp: [theirs],
      // DEP-6 sets this on each targeted Action; the server sends it as `target`.
      cards: { h1: { play: 'cast', target: { side: 'opp', flagship: false, count: 1 } } },
    });

    play('Crush-Depth Charges');

    expect(onPlayCard).not.toHaveBeenCalled();
    expect(aimedTitles(container)).toEqual(['Pack Runner — MID']);
    fireEvent.click(screen.getByTitle('Pack Runner — MID'));
    expect(onPlayCard).toHaveBeenCalledWith('h1', undefined, [['o1']]);
    expect(aimedTitles(container)).toEqual([]);
  });

  it('leaves the target mode on Escape and on Cancel', () => {
    const charges = makeCard('h1', 'Crush-Depth Charges', ['INSTANT']);
    const theirs = makeVessel({ id: 'o1', name: 'Pack Runner', controller: 'p2', owner: 'p2' });
    const { container, onPlayCard } = renderPlay({
      hand: [charges],
      opp: [theirs],
      cards: { h1: { play: 'cast', target: { side: 'any', flagship: true, count: 1 } } },
    });

    play('Crush-Depth Charges');
    expect(aimedTitles(container)).toHaveLength(3);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(aimedTitles(container)).toEqual([]);

    play('Crush-Depth Charges');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(aimedTitles(container)).toEqual([]);
    expect(onPlayCard).not.toHaveBeenCalled();
  });

  it('attaches a Crew to the Vessel clicked, never the Flagship', () => {
    const lead = makeCard('h1', 'Veteran Squadron Lead', ['DEPTHS_CREW'], { depths_cost: { tc: 2, sc: 1 } });
    const host = makeVessel({ id: 'v1', name: 'Coastal Raider', depth_band: 'SURFACE', summoning_sickness: true });
    const theirs = makeVessel({ id: 'o1', name: 'Pack Runner', controller: 'p2', owner: 'p2' });
    const { container, onPlayCard } = renderPlay({
      hand: [lead], mine: [host], opp: [theirs], cards: { h1: { play: 'attach', target: null } },
    });

    play('Veteran Squadron Lead');

    expect(aimedTitles(container)).toEqual(['Coastal Raider — SURFACE']);
    fireEvent.click(screen.getByTitle('Coastal Raider — SURFACE'));
    expect(onPlayCard).toHaveBeenCalledWith('h1', undefined, [['v1']]);
  });

  it('lets only Vessels and Mines go to a band', () => {
    const doctrine = makeCard('h1', 'Battery Reroute', ['ENCHANTMENT']);
    const raider = makeCard('h2', 'Coastal Raider', ['DEPTHS_VESSEL']);
    const { onPlayCard } = renderPlay({
      hand: [doctrine, raider],
      cards: { h1: { play: 'cast', target: null }, h2: { play: 'deploy', default_band: 'SURFACE', target: null } },
    });
    // The band's label sits in the row whose click takes a primed card.
    const midBand = () => screen.getByText('MID').parentElement!.parentElement!;

    // Click-priming a Doctrine readies no band, so a band click plays nothing.
    fireEvent.click(screen.getByText('Battery Reroute', { selector: 'div' }));
    act(() => inspected().close());
    fireEvent.click(midBand());
    expect(onPlayCard).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Coastal Raider', { selector: 'div' }));
    act(() => inspected().close());
    fireEvent.click(midBand());
    expect(onPlayCard).toHaveBeenCalledWith('h2', 'MID');
  });

  it('takes a click on a tile as the tile, not as its band', () => {
    const raider = makeCard('h1', 'Coastal Raider', ['DEPTHS_VESSEL']);
    const diver = makeVessel({ id: 'v1', name: 'Salvage Diver', depth_band: 'DEEP' });
    const { onPlayCard } = renderPlay({
      hand: [raider], mine: [diver], cards: { h1: { play: 'deploy', default_band: 'SURFACE', target: null } },
    });

    // The hand Vessel stays primed after its inspector closes; a click on a
    // Vessel in play selects it and deploys nothing there.
    fireEvent.click(screen.getByText('Coastal Raider', { selector: 'div' }));
    act(() => inspected().close());
    fireEvent.click(screen.getByTitle('Salvage Diver — DEEP'));

    expect(onPlayCard).not.toHaveBeenCalled();
    expect(screen.getByText('Salvage Diver', { selector: '.text-sm' })).toBeTruthy();
  });
});

describe('DepthsGameBoard abilities', () => {
  const gain = { index: 0, cost: { tc: 2 }, text: '{2T}: gain 1 SC', targets: 0, used: false };

  it("offers the selected Vessel's ability with its cost and uses it", () => {
    const diver = makeVessel({ id: 'v1', name: 'Salvage Diver', depth_band: 'DEEP', summoning_sickness: true });
    const { onActivateAbility } = renderPlay({ mine: [diver], cards: { v1: { abilities: [gain] } } });

    fireEvent.click(screen.getByTitle('Salvage Diver — DEEP'));
    const button = screen.getByRole('button', { name: '2T gain 1 SC' });
    fireEvent.click(button);

    expect(onActivateAbility).toHaveBeenCalledWith('v1', 0);
  });

  it('disables a used ability and one you cannot pay, with the reason', () => {
    const diver = makeVessel({ id: 'v1', name: 'Salvage Diver', depth_band: 'DEEP' });
    const dear = { index: 1, cost: { sc: 9 }, text: '{9S}: dive 1 band', targets: 0, used: false };
    renderPlay({ mine: [diver], cards: { v1: { abilities: [{ ...gain, used: true }, dear] } } });

    fireEvent.click(screen.getByTitle('Salvage Diver — DEEP'));

    const used = screen.getByRole('button', { name: '2T gain 1 SC' });
    expect(used).toBeDisabled();
    expect(used.getAttribute('title')).toBe('Already used');
    expect(screen.getByRole('button', { name: '9S dive 1 band' }).getAttribute('title')).toBe('Needs 9S, you have 3S');
  });

  it('aims an ability that needs a target at every Vessel', () => {
    const host = makeVessel({ id: 'v1', name: 'Coastal Raider', depth_band: 'SURFACE' });
    const theirs = makeVessel({ id: 'o1', name: 'Pack Runner', controller: 'p2', owner: 'p2' });
    const tube = { index: 0, cost: { tc: 1 }, text: '{1T}: deal 1 damage to a target Vessel', targets: 1, used: false };
    const { container, onActivateAbility } = renderPlay({ mine: [host], opp: [theirs], cards: { v1: { abilities: [tube] } } });

    fireEvent.click(screen.getByTitle('Coastal Raider — SURFACE'));
    fireEvent.click(screen.getByRole('button', { name: '1T deal 1 damage to a target Vessel' }));

    expect(aimedTitles(container)).toHaveLength(4);
    fireEvent.click(screen.getByTitle('Pack Runner — PERISCOPE'));
    expect(onActivateAbility).toHaveBeenCalledWith('v1', 0, [['o1']]);
  });
});

describe('DepthsGameBoard Doctrines and attachments', () => {
  afterEach(() => act(() => inspected().close()));

  it('lists the Doctrines in play, yours with their abilities, and nothing with none', () => {
    const reroute = makeCard('d1', 'Battery Reroute', ['ENCHANTMENT']);
    const pack = makeCard('d2', 'Wolfpack Doctrine', ['ENCHANTMENT'], { controller: 'p2', owner: 'p2' });
    const abilities = [gainSc(0, { tc: 2 }, '{2T}: gain 1 SC'), gainSc(1, { sc: 2 }, '{2S}: gain 1 TC')];
    const { onActivateAbility } = renderPlay({ extra: [pack, reroute], cards: { d1: { abilities } } });

    const panel = screen.getByRole('region', { name: 'Doctrines' });
    expect(Array.from(panel.querySelectorAll('.font-bold.text-emerald-200, .font-bold.text-rose-200')).map((el) => el.textContent))
      .toEqual(['Battery Reroute', 'Wolfpack Doctrine']);
    expect(screen.queryByText('No active Doctrines.')).toBeNull();
    fireEvent.click(within(panel).getByRole('button', { name: '2S gain 1 TC' }));
    expect(onActivateAbility).toHaveBeenCalledWith('d1', 1);
  });

  it('draws no Doctrine panel when none is in play', () => {
    renderPlay();
    expect(screen.queryByRole('region', { name: 'Doctrines' })).toBeNull();
    expect(screen.queryByText('No active Doctrines.')).toBeNull();
  });

  it("shows each attachment under its host, a Weapon's charges with it", () => {
    const host = makeVessel({ id: 'v1', name: 'Coastal Raider', depth_band: 'SURFACE' });
    const lead = makeCard('c1', 'Veteran Squadron Lead', ['DEPTHS_CREW']);
    const tube = makeCard('w1', 'Forward Torpedo Tube', ['DEPTHS_WEAPON']);
    renderPlay({
      mine: [host], extra: [lead, tube],
      cards: { c1: { attached_to: 'v1' }, w1: { attached_to: 'v1', charges: 2 } },
    });

    const under = screen.getByTitle('Coastal Raider — SURFACE').parentElement!;
    expect(within(under).getByTitle('Veteran Squadron Lead')).toBeTruthy();
    expect(within(under).getByTitle('Forward Torpedo Tube').textContent).toBe('Forward Torpedo Tube2');
  });
});

describe('DepthsGameBoard inspect', () => {
  afterEach(() => act(() => inspected().close()));

  it("opens the inspector on a right-click on an opponent's Vessel", () => {
    const theirs = makeVessel({
      id: 'o1', name: 'Snorkel Stalker', controller: 'p2', owner: 'p2', depth_band: 'MID', power: 3, toughness: 2, hull: 2,
      text: 'Silent Running.', depths_cost: { tc: 2, sc: 1 },
    });
    renderPlay({ opp: [theirs] });

    const tile = screen.getByTitle('Snorkel Stalker — MID');
    const event = createEvent.contextMenu(tile);
    fireEvent(tile, event);

    expect(event.defaultPrevented).toBe(true);
    expect(inspected().card).toMatchObject({ name: 'Snorkel Stalker', text: 'Silent Running.', cost: '2T 1S', stats: '3 / 2' });
  });

  it('opens the inspector on a right-click on a Doctrine and on an attachment', () => {
    const host = makeVessel({ id: 'v1', name: 'Coastal Raider', depth_band: 'SURFACE' });
    const lead = makeCard('c1', 'Veteran Squadron Lead', ['DEPTHS_CREW'], { text: 'Equipped Vessel: your Drones get +1/+1.' });
    const reroute = makeCard('d1', 'Battery Reroute', ['ENCHANTMENT'], { text: '{2T}: gain 1 SC.' });
    renderPlay({ mine: [host], extra: [lead, reroute], cards: { c1: { attached_to: 'v1' } } });

    fireEvent.contextMenu(screen.getByTitle('Veteran Squadron Lead'));
    expect(inspected().card).toMatchObject({ name: 'Veteran Squadron Lead', meta: [{ label: 'On', value: 'Coastal Raider' }] });
    fireEvent.contextMenu(screen.getByText('Battery Reroute'));
    expect(inspected().card?.text).toBe('{2T}: gain 1 SC.');
  });
});

function gainSc(index: number, cost: Record<string, number>, text: string) {
  return { index, cost, text, targets: 0, used: false };
}
