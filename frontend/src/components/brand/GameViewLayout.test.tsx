/**
 * GameViewLayout smoke tests.
 *
 * Verifies the header strip carries lab posture: HYPERDRAFT mark, mode
 * code, MATCH / TURN / PHASE breadcrumb, opponent vs player names,
 * ⌥P discoverability hint (hidden when pipelineOpen=true), and the
 * ← Lab exit button. Covers Phases C1 + D1 of docs/design/buildplan.md.
 * During a live match both exits ask "Leave the match?" first.
 *
 * The body below the strip is intentionally untouched — these tests
 * exercise the seam, not the per-engine game chrome.
 */

import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { GameViewLayout } from './GameViewLayout';

function Where() {
  return <div data-testid="where">{useLocation().pathname}</div>;
}

function renderLayout(props: Partial<React.ComponentProps<typeof GameViewLayout>> = {}) {
  return render(
    <MemoryRouter initialEntries={['/game/m1']}>
      <GameViewLayout mode="mtg" {...props}>
        <div data-testid="board-body">BOARD</div>
      </GameViewLayout>
      <Where />
    </MemoryRouter>,
  );
}

const where = () => screen.getByTestId('where').textContent;
const labButton = () => screen.getByRole('button', { name: /← Lab/ });
const dialog = () => screen.queryByRole('alertdialog', { name: 'Leave the match?' });

describe('GameViewLayout header strip', () => {
  it('renders the HYPERDRAFT mark, mode code, ← Lab button, and the body', () => {
    renderLayout({
      matchId: 'HD-ABC12345',
      turn: 4,
      phase: 'main 1',
      opponentName: 'Bot',
      playerName: 'Alice',
    });

    expect(screen.getByRole('button', { name: /HYPERDRAFT home/i })).toBeInTheDocument();
    expect(screen.getByText('MTG')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /← Lab/ })).toBeInTheDocument();
    expect(screen.getByTestId('board-body')).toBeInTheDocument();
  });

  it('builds the MATCH / TURN / PHASE breadcrumb from the props', () => {
    renderLayout({
      matchId: 'HD-1234CAFE',
      turn: 7,
      phase: 'declare attackers',
    });
    // shortMatchId is the first 8 chars uppercased; turn flows in; phase is uppercased.
    expect(
      screen.getByText('MATCH HD-1234C · TURN 7 · DECLARE ATTACKERS'),
    ).toBeInTheDocument();
  });

  it('renders the opponent vs player chip when names are provided', () => {
    renderLayout({ opponentName: 'Bot', playerName: 'Alice' });
    expect(screen.getByText('Bot')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('vs')).toBeInTheDocument();
  });

  it('shows the ⌥P · pipeline hint by default', () => {
    renderLayout();
    expect(screen.getByText(/⌥P · pipeline/i)).toBeInTheDocument();
  });

  it('hides the ⌥P · pipeline hint when pipelineOpen is true', () => {
    renderLayout({ pipelineOpen: true });
    expect(screen.queryByText(/⌥P · pipeline/i)).not.toBeInTheDocument();
  });

  it('hides the exit button when showExit is false', () => {
    renderLayout({ showExit: false });
    expect(screen.queryByRole('button', { name: /← Lab/ })).not.toBeInTheDocument();
  });
});

describe('GameViewLayout exits during a live match', () => {
  it('asks on ← Lab, and Stay keeps the match without calling onExit', () => {
    const onExit = vi.fn();
    renderLayout({ matchId: 'm1', onExit });

    fireEvent.click(labButton());
    expect(dialog()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stay' })).toHaveFocus();
    expect(where()).toBe('/game/m1');

    fireEvent.click(screen.getByRole('button', { name: 'Stay' }));
    expect(dialog()).not.toBeInTheDocument();
    expect(where()).toBe('/game/m1');
    expect(screen.getByTestId('board-body')).toBeInTheDocument();
    expect(onExit).not.toHaveBeenCalled();
  });

  it('Leave calls onExit once and goes to the Draft page', () => {
    const onExit = vi.fn();
    renderLayout({ matchId: 'm1', onExit });

    fireEvent.click(labButton());
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(onExit).toHaveBeenCalledTimes(1);
    expect(where()).toBe('/draft');
  });

  it('asks on the HYPERDRAFT mark too, and Leave goes to the front door', () => {
    const onExit = vi.fn();
    renderLayout({ matchId: 'm1', onExit });

    fireEvent.click(screen.getByRole('button', { name: /HYPERDRAFT home/i }));
    expect(dialog()).toBeInTheDocument();
    expect(where()).toBe('/game/m1');

    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));
    expect(where()).toBe('/');
    expect(onExit).not.toHaveBeenCalled();
  });

  it('Escape closes the question and stays', () => {
    const onExit = vi.fn();
    renderLayout({ matchId: 'm1', onExit });

    fireEvent.click(labButton());
    fireEvent.keyDown(screen.getByRole('button', { name: 'Stay' }), { key: 'Escape' });
    expect(dialog()).not.toBeInTheDocument();
    expect(where()).toBe('/game/m1');
    expect(onExit).not.toHaveBeenCalled();
  });

  it('a click outside the question closes it and stays', () => {
    const onExit = vi.fn();
    renderLayout({ matchId: 'm1', onExit });

    fireEvent.click(labButton());
    fireEvent.click(dialog()!.parentElement!);
    expect(dialog()).not.toBeInTheDocument();
    expect(where()).toBe('/game/m1');
    expect(onExit).not.toHaveBeenCalled();
  });

  it('with live={false}, ← Lab leaves at once', () => {
    const onExit = vi.fn();
    renderLayout({ matchId: 'm1', onExit, live: false });

    fireEvent.click(labButton());
    expect(dialog()).not.toBeInTheDocument();
    expect(onExit).toHaveBeenCalledTimes(1);
    expect(where()).toBe('/draft');
  });
});
