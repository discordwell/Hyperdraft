/**
 * The Draft page and the front door as App mounts them: one global
 * RulesSheet beside the page. The file imports only modules the wave-1 base
 * (7fdc571e6) already had, so it also runs against the base and shows there
 * which checks fail.
 */

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { botGameAPI, matchAPI } from '../services/api';
import { LAB_ENGINES } from '../components/lab/engineMeta';
import { RulesSheet } from '../components/lab/RulesSheet';
import { FrontDoor } from '../pages/FrontDoor';
import { Home } from '../pages/Home';

vi.mock('../services/api', () => ({
  matchAPI: {
    listDecks: vi.fn(),
    listYgoDecks: vi.fn(),
    create: vi.fn(),
    start: vi.fn(),
  },
  botGameAPI: {
    start: vi.fn(),
  },
}));

const MTG_DECK = {
  colors: [],
  format: 'standard',
  mainboard_count: 60,
  land_count: 24,
  updated_at: '2026-05-10T00:00:00Z',
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(matchAPI.listDecks).mockResolvedValue({
    decks: [
      { ...MTG_DECK, id: 'azorius_simulacrum_netdeck', name: 'Azorius Simulacrum', archetype: 'Control' },
      { ...MTG_DECK, id: 'mono_red_netdeck', name: 'Mono Red', archetype: 'Aggro' },
    ],
    total: 2,
  });
  vi.mocked(matchAPI.listYgoDecks).mockResolvedValue({
    decks: [
      { id: 'goat_control', name: 'Goat Control', archetype: 'Control', description: '', is_optimized: true },
      { id: 'dragon_beatdown', name: 'Dragon Beatdown', archetype: 'Beatdown', description: '', is_optimized: true },
      { id: 'yugi', name: 'Yugi Starter', archetype: 'Starter', description: '', is_optimized: false },
    ],
  });
  vi.mocked(matchAPI.create).mockResolvedValue({
    match_id: 'm-1',
    player_id: 'p-1',
    opponent_id: 'p-2',
    status: 'waiting',
  });
  vi.mocked(matchAPI.start).mockResolvedValue({ status: 'started', match_id: 'm-1' });
  vi.mocked(botGameAPI.start).mockResolvedValue({ game_id: 'bot-1', status: 'running' });
  // The front door asks for the roguelike shelf; no shelf here.
  vi.stubGlobal('fetch', vi.fn(async () => new Response('not found', { status: 404 })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderDraft() {
  return render(
    <MemoryRouter initialEntries={['/draft']}>
      <RulesSheet />
      <Home />
    </MemoryRouter>,
  );
}

/** Picks a game on the rack; each row is a button named after its game. */
function selectGame(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function openCustomize() {
  fireEvent.click(screen.getByTestId('match-builder-toggle'));
}

/** Waits until a start request has finished and the page can start another. */
async function settled() {
  await waitFor(() => expect(screen.getByTestId('match-builder-open')).not.toBeDisabled());
}

describe.each(LAB_ENGINES.map((e) => [e.name, e] as const))('the Draft page with %s selected', (name, engine) => {
  it('opens its rules sheet on `?`', () => {
    renderDraft();
    selectGame(name);
    fireEvent.keyDown(document, { key: '?' });
    const sheet = screen.getByRole('dialog', { name: `${engine.name} rules sheet` });
    expect(within(sheet).getByRole('heading', { level: 1 })).toHaveTextContent(engine.title);
  });

  it('opens its rules sheet from the visible Rules button', () => {
    renderDraft();
    selectGame(name);
    fireEvent.click(screen.getByRole('button', { name: `${engine.name} rules (?)` }));
    const sheet = screen.getByRole('dialog', { name: `${engine.name} rules sheet` });
    expect(within(sheet).getByRole('heading', { level: 1 })).toHaveTextContent(engine.title);
  });

  it('offers Regular and Hard only', () => {
    renderDraft();
    selectGame(name);
    openCustomize();
    const level = screen.getByRole('group', { name: 'Bot level' });
    expect(within(level).getAllByRole('button').map((b) => b.textContent)).toEqual(['Regular', 'Hard']);
    expect(screen.queryByRole('button', { name: /^easy$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^ultra$/i })).toBeNull();
    expect(screen.queryByText(/ultra agent/i)).toBeNull();
  });
});

describe('the bot level', () => {
  it('sends Regular as medium and Hard as hard', async () => {
    renderDraft();
    const level = screen.getByRole('group', { name: 'Bot level' });
    for (const [label, sent] of [
      ['Hard', 'hard'],
      ['Regular', 'medium'],
    ] as const) {
      fireEvent.click(within(level).getByRole('button', { name: label }));
      fireEvent.click(screen.getByTestId('match-builder-open'));
      await waitFor(() =>
        expect(matchAPI.create).toHaveBeenLastCalledWith(expect.objectContaining({ ai_difficulty: sent })),
      );
      await settled();
    }
    for (const [request] of vi.mocked(matchAPI.create).mock.calls) {
      expect(request).toBeDefined();
      expect(request!.ultra_agent).toBeUndefined();
      expect(request!.ultra_model).toBeUndefined();
    }
  });
});

// Each was on screen at the base and is false (docs/draft-door/wave-1/FE-0.md, Change 5).
const FALSE_COPY: RegExp[] = [
  /Mewtwo/i,
  /Twelve real Standard sets/i,
  /12 real Standard sets/i,
  /Chain links/i,
  /raid the End/i,
  /No metas/i,
  /no tutorial/i,
  /Live now/i,
  /HD-8F4A/,
  /runs locally/i,
  /arrows \+ return/i,
  /all 9 engines/i,
  /3,450/,
];

function expectNoFalseCopy(where: string) {
  const text = document.body.textContent ?? '';
  for (const pattern of FALSE_COPY) {
    expect(text, `${where}: ${pattern}`).not.toMatch(pattern);
  }
}

describe('copy', () => {
  it('the Draft page says nothing false, whichever game is open', () => {
    renderDraft();
    openCustomize();
    for (const engine of LAB_ENGINES) {
      selectGame(engine.name);
      expectNoFalseCopy(engine.name);
    }
  });

  it('the Draft page has no fake "Live now" match', () => {
    renderDraft();
    expect(screen.queryByText(/currently at turn/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /HD-8F4A/ })).toBeNull();
  });

  it('the front door says nothing false and points at the Rules button', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <FrontDoor />
      </MemoryRouter>,
    );
    expectNoFalseCopy('front door');
    expect(screen.getByTestId('door-pitch')).toHaveTextContent(/Rules button/);
  });

  it('the rack counts the Yu-Gi-Oh! decks the server lists', () => {
    renderDraft();
    expect(screen.getByTestId('engine-rack-row-yugioh')).toHaveTextContent('8 decks');
  });

  it('names the two Pokémon decks the server deals', () => {
    renderDraft();
    selectGame('Pokémon');
    openCustomize();
    expect(screen.getByTestId('draft-deck-note')).toHaveTextContent(/Charizard ex.*Blastoise ex/);
  });
});

describe('SCP decks', () => {
  it('lists all ten decks for each seat, grouped Foundation and Insurgency, and sends the picks', async () => {
    renderDraft();
    selectGame('SCP: Subvert');
    openCustomize();
    const mine = screen.getByRole('combobox', { name: 'Your deck' });
    const theirs = screen.getByRole('combobox', { name: "Bot's deck" });
    const values = (select: HTMLElement) => within(select).getAllByRole('option').map((o) => (o as HTMLOptionElement).value);
    const groups = (select: HTMLElement) => Array.from(select.querySelectorAll('optgroup')).map((g) => g.getAttribute('label'));
    const all = [
      'SCP_site19_containment', 'SCP_blackfile_bait', 'SCP_recontainment', 'SCP_sentry_aggro', 'SCP_dr_light',
      'SCP_blacksite_interrogation', 'SCP_black_queen_cell', 'SCP_containment_breach', 'SCP_black_lodge_cell',
      'SCP_discordwell_gambit',
    ];
    for (const select of [mine, theirs]) {
      expect(values(select)).toEqual(all);
      expect(groups(select)).toEqual(['Foundation', 'Insurgency']);
    }

    fireEvent.change(mine, { target: { value: 'SCP_blackfile_bait' } });
    fireEvent.click(screen.getByTestId('match-builder-open'));
    await waitFor(() =>
      expect(matchAPI.create).toHaveBeenCalledWith(
        expect.objectContaining({
          game_mode: 'scp',
          player_deck_id: 'SCP_blackfile_bait',
          ai_deck_id: 'SCP_black_queen_cell',
        }),
      ),
    );
  });
});

describe('requests the page sends', () => {
  it('sends each seat its deck', async () => {
    renderDraft();
    selectGame('Cats');
    openCustomize();
    const [, theirs] = screen.getAllByRole('combobox');
    fireEvent.change(theirs, { target: { value: 'Snack Rush' } });
    fireEvent.click(screen.getByTestId('match-builder-open'));
    await waitFor(() =>
      expect(matchAPI.create).toHaveBeenCalledWith(
        expect.objectContaining({
          mode: 'human_vs_bot',
          game_mode: 'cats',
          player_deck_id: 'Couch Empire',
          ai_deck_id: 'Snack Rush',
          ai_difficulty: 'medium',
        }),
      ),
    );
  });

  it('sends no deck for a game the server deals', async () => {
    renderDraft();
    selectGame('Finance');
    fireEvent.click(screen.getByTestId('match-builder-open'));
    await waitFor(() => expect(matchAPI.create).toHaveBeenCalled());
    const request = vi.mocked(matchAPI.create).mock.calls[0][0]!;
    expect(request.game_mode).toBe('finance');
    expect(request.player_deck_id).toBeUndefined();
    expect(request.ai_deck_id).toBeUndefined();
  });

  it('sends the Hearthstone variant and hero, and neither for Vanilla', async () => {
    renderDraft();
    selectGame('Hearthstone');
    openCustomize();
    fireEvent.click(screen.getByRole('button', { name: 'Frierenrift' }));
    fireEvent.click(screen.getByRole('button', { name: 'Macht' }));
    fireEvent.click(screen.getByTestId('match-builder-open'));
    await waitFor(() =>
      expect(matchAPI.create).toHaveBeenLastCalledWith(
        expect.objectContaining({ game_mode: 'hearthstone', variant: 'frierenrift', hero_class: 'Macht' }),
      ),
    );
    await settled();

    fireEvent.click(screen.getByRole('button', { name: 'Vanilla HS' }));
    fireEvent.click(screen.getByTestId('match-builder-open'));
    await waitFor(() => expect(matchAPI.create).toHaveBeenCalledTimes(2));
    const vanilla = vi.mocked(matchAPI.create).mock.calls[1][0]!;
    expect(vanilla.game_mode).toBe('hearthstone');
    expect(vanilla.variant).toBeUndefined();
    expect(vanilla.hero_class).toBeUndefined();
  });

  // The three presets moved unchanged into the Magic config: the same requests as at the base.
  it('starts the Magic duel presets with the requests they always sent', async () => {
    renderDraft();
    await waitFor(() => expect(matchAPI.listDecks).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: /show duel presets/i }));
    const decks = { bot1_deck_id: 'azorius_simulacrum_netdeck', bot2_deck_id: 'mono_red_netdeck' };

    fireEvent.click(screen.getByRole('button', { name: 'Ultra vs Ultra' }));
    await waitFor(() =>
      expect(botGameAPI.start).toHaveBeenLastCalledWith({
        ...decks,
        bot1_brain: 'heuristic',
        bot2_brain: 'heuristic',
        bot1_name: 'Ultra Bot A',
        bot2_name: 'Ultra Bot B',
        bot1_difficulty: 'ultra',
        bot2_difficulty: 'ultra',
        delay_ms: 900,
        max_replay_frames: 5000,
      }),
    );
    await settled();

    fireEvent.click(screen.getByRole('button', { name: 'Claude vs Ultra' }));
    await waitFor(() =>
      expect(botGameAPI.start).toHaveBeenLastCalledWith({
        ...decks,
        bot1_brain: 'claude_code',
        bot2_brain: 'heuristic',
        bot1_model: 'claude-opus-4-7',
        bot1_name: 'Claude',
        bot2_name: 'Ultra Bot',
        bot1_difficulty: 'ultra',
        bot2_difficulty: 'ultra',
        record_prompts: false,
        delay_ms: 900,
        max_replay_frames: 5000,
      }),
    );
    await settled();

    fireEvent.click(screen.getByRole('checkbox', { name: /record prompts/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Watch Claude vs GPT' }));
    await waitFor(() =>
      expect(botGameAPI.start).toHaveBeenLastCalledWith({
        ...decks,
        bot1_brain: 'claude_code',
        bot2_brain: 'openai',
        bot1_model: 'claude-opus-4-7',
        bot2_model: 'gpt-5.3',
        bot1_name: 'Claude',
        bot2_name: 'GPT-5.3',
        bot1_difficulty: 'medium',
        bot2_difficulty: 'medium',
        bot2_temperature: 0.2,
        record_prompts: true,
        delay_ms: 800,
        max_replay_frames: 5000,
      }),
    );
  });

  it('shows the duel presets with Magic only: they start Magic games', () => {
    renderDraft();
    selectGame('Yu-Gi-Oh!');
    expect(screen.queryByRole('button', { name: /duel presets/i })).toBeNull();
  });
});
