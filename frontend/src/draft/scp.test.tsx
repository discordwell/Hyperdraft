/**
 * SCP on the Draft page (SCP-8): the person picks either faction's deck, the bot the other's, and a pick the
 * server refuses shows the server's reason on the page.
 */

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { botGameAPI, matchAPI } from '../services/api';
import { RulesSheet } from '../components/lab/RulesSheet';
import { Home } from '../pages/Home';

vi.mock('../services/api', () => ({
  matchAPI: { listDecks: vi.fn(), listYgoDecks: vi.fn(), create: vi.fn(), start: vi.fn() },
  botGameAPI: { start: vi.fn() },
}));

const FOUNDATION = [
  'SCP_site19_containment', 'SCP_blackfile_bait', 'SCP_recontainment', 'SCP_sentry_aggro', 'SCP_dr_light',
  'SCP_blacksite_interrogation',
];
const INSURGENCY = ['SCP_black_queen_cell', 'SCP_containment_breach', 'SCP_black_lodge_cell', 'SCP_discordwell_gambit'];

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(matchAPI.create).mockResolvedValue({ match_id: 'm-1', player_id: 'p-1', opponent_id: 'p-2', status: 'waiting' });
  vi.mocked(matchAPI.start).mockResolvedValue({ status: 'started', match_id: 'm-1' });
  vi.mocked(botGameAPI.start).mockResolvedValue({ game_id: 'bot-1', status: 'running' });
});

function openSCP() {
  render(
    <MemoryRouter initialEntries={['/draft']}>
      <RulesSheet />
      <Home />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'SCP: Subvert' }));
  fireEvent.click(screen.getByTestId('match-builder-toggle'));
  return {
    mine: screen.getByRole('combobox', { name: 'Your deck' }),
    theirs: screen.getByRole('combobox', { name: "Bot's deck" }),
  };
}

const groupsOf = (select: HTMLElement) =>
  Array.from(select.querySelectorAll('optgroup')).map((g) => [
    g.getAttribute('label'),
    Array.from(g.querySelectorAll('option')).map((o) => o.value),
  ]);

describe('SCP decks on the Draft page', () => {
  it('lists all ten decks for each seat, grouped Foundation and Insurgency', () => {
    const { mine, theirs } = openSCP();
    for (const select of [mine, theirs]) {
      expect(within(select).getAllByRole('option')).toHaveLength(10);
      expect(groupsOf(select)).toEqual([['Foundation', FOUNDATION], ['Insurgency', INSURGENCY]]);
    }
    expect((mine as HTMLSelectElement).value).toBe('SCP_site19_containment');
    expect((theirs as HTMLSelectElement).value).toBe('SCP_black_queen_cell');
  });

  it('sends an Insurgency deck for the person and a Foundation deck for the bot', async () => {
    const { mine, theirs } = openSCP();
    fireEvent.change(mine, { target: { value: 'SCP_black_lodge_cell' } });
    fireEvent.change(theirs, { target: { value: 'SCP_dr_light' } });
    fireEvent.click(screen.getByTestId('match-builder-open'));
    await waitFor(() =>
      expect(matchAPI.create).toHaveBeenCalledWith(expect.objectContaining({
        game_mode: 'scp', player_deck_id: 'SCP_black_lodge_cell', ai_deck_id: 'SCP_dr_light',
      })),
    );
  });

  it("shows the server's reason when it refuses two decks of one faction", async () => {
    const reason = 'Pick the bot an Insurgency deck: you play the Foundation';
    vi.mocked(matchAPI.create).mockRejectedValue(new Error(reason));
    const { theirs } = openSCP();
    fireEvent.change(theirs, { target: { value: 'SCP_blackfile_bait' } });
    fireEvent.click(screen.getByTestId('match-builder-open'));
    expect(await screen.findByText(reason)).toBeInTheDocument();
    expect(matchAPI.start).not.toHaveBeenCalled();
  });
});

describe('SCP bot against bot on the Draft page', () => {
  it('offers Watch Bot vs Bot, and its click starts an SCP bot game with the two picks', async () => {
    const { mine, theirs } = openSCP();
    fireEvent.change(mine, { target: { value: 'SCP_dr_light' } });
    fireEvent.change(theirs, { target: { value: 'SCP_black_lodge_cell' } });
    fireEvent.click(screen.getByRole('button', { name: /Watch Bot vs Bot/ }));
    await waitFor(() =>
      expect(botGameAPI.start).toHaveBeenCalledWith(expect.objectContaining({
        mode: 'scp', bot1_deck_id: 'SCP_dr_light', bot2_deck_id: 'SCP_black_lodge_cell',
      })),
    );
  });
});
