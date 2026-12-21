import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { botGameAPI, matchAPI } from '../services/api';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { LAB_ENGINES } from '../components/lab/engineMeta';
import { MINECRAFT_DECKS } from '../draft/minecraft';
import { Home } from './Home';

vi.mock('../services/api', () => ({
  matchAPI: {
    listDecks: vi.fn(),
    listYgoDecks: vi.fn(),
  },
  botGameAPI: {
    start: vi.fn(),
  },
}));

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useDiscoveryStore.setState({ playedEngines: [] });
  vi.mocked(matchAPI.listDecks).mockResolvedValue({
    decks: [
      {
        id: 'azorius_simulacrum_netdeck',
        name: 'Azorius Simulacrum',
        archetype: 'Control',
        colors: [],
        format: 'standard',
        mainboard_count: 60,
        land_count: 24,
        updated_at: '2026-05-10T00:00:00Z',
      },
      {
        id: 'mono_red_netdeck',
        name: 'Mono Red',
        archetype: 'Aggro',
        colors: [],
        format: 'standard',
        mainboard_count: 60,
        land_count: 20,
        updated_at: '2026-05-10T00:00:00Z',
      },
    ],
    total: 2,
  });
  vi.mocked(matchAPI.listYgoDecks).mockResolvedValue({ decks: [] });
  vi.mocked(botGameAPI.start).mockResolvedValue({ game_id: 'bot-game-1', status: 'running' });
});

describe('Home Minecraft starter deck options', () => {
  it('exposes every registered Minecraft starter deck', () => {
    const values = MINECRAFT_DECKS.map((deck) => deck.value);

    expect(values).toEqual(expect.arrayContaining([
      'builder',
      'miner',
      'raider',
      'compleated_dominion',
      'box_of_horrors',
      'trial_chambers',
      'tamed_trails',
      'copper_pulse',
      'deep_dark_echo',
      'bastion_raid',
      'end_voyage',
      'ender_warboss_midrange',
    ]));
    expect(new Set(values).size).toBe(values.length);
  });

  it('A3 — collapses the matchbuilder by default; Customize ↓ reveals it', () => {
    renderHome();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Choose a card game');
    expect(screen.getByText(/Pick a deck to play against a bot/)).toBeInTheDocument();
    expect(screen.queryByText(/sleepover|first-time play|uvicorn|no signup/i)).toBeNull();

    // Quick-CTA row is visible; the full form is hidden.
    expect(screen.getByTestId('match-builder-quick')).toBeInTheDocument();
    expect(screen.getByTestId('match-builder-open')).toBeInTheDocument();
    expect(screen.queryByTestId('match-builder-form')).toBeNull();

    const toggle = screen.getByTestId('match-builder-toggle');
    expect(toggle.textContent).toMatch(/customize/i);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    // Expand → form appears, toggle flips to "Hide ↑". (We don't assert the
    // collapse-back step because framer-motion's AnimatePresence keeps the
    // exiting node mounted across happy-dom's synchronous frame, so
    // `queryByTestId` would still see the form mid-animation.)
    fireEvent.click(toggle);
    expect(screen.getByTestId('match-builder-form')).toBeInTheDocument();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent).toMatch(/hide/i);
  });

  it('hides MTG-only bot presets in Minecraft mode and starts bot games as Minecraft', async () => {
    renderHome();

    // Pick the Minecraft tile from the engine grid.
    fireEvent.click(screen.getByRole('button', { name: 'Minecraft' }));

    // A3 — the full matchbuilder form is collapsed by default. Expand it so
    // we can reach the "Watch Bot vs Bot" preset that lives inside the
    // per-engine form pane.
    fireEvent.click(screen.getByTestId('match-builder-toggle'));

    expect(screen.getByRole('button', { name: 'Watch Bot vs Bot' })).toBeInTheDocument();

    // Ultra mirror + LLM duel live in the Magic config (they start Magic
    // games); Minecraft hides the entire Advanced section, so neither the
    // section header nor any of its buttons should render.
    expect(screen.queryByText(/Ultra mirror/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ultra vs Ultra' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Claude vs Ultra' })).not.toBeInTheDocument();
    expect(screen.queryByText(/LLM duel/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Watch Bot vs Bot' }));

    await waitFor(() => {
      expect(botGameAPI.start).toHaveBeenCalledWith(expect.objectContaining({
        mode: 'minecraft',
        bot1_deck_id: 'builder',
        bot2_deck_id: 'raider',
      }));
    });
  });

  // The Rules button (and the `?` key) open the selected game's rules
  // sheet. It must show in all three eyebrow states (fresh / some-played /
  // all-played) because it is not state-specific.
  it('shows the Rules button across every eyebrow state', () => {
    // 1) Fresh user — no engines played.
    const { unmount: unmountFresh } = renderHome();
    expect(screen.getByTestId('draft-rules')).toHaveTextContent(/rules/i);
    unmountFresh();

    // 2) Mid-discovery — at least one played, at least one unplayed.
    useDiscoveryStore.setState({ playedEngines: [LAB_ENGINES[0].id] });
    const { unmount: unmountMid } = renderHome();
    expect(screen.getByTestId('draft-rules')).toHaveTextContent(/rules/i);
    unmountMid();

    // 3) Completionist — every registered engine played, eyebrow chip drops.
    useDiscoveryStore.setState({ playedEngines: LAB_ENGINES.map((e) => e.id) });
    renderHome();
    expect(screen.getByTestId('draft-rules')).toHaveTextContent(/rules/i);
  });
});
