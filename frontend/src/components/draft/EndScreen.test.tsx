import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { countWords } from '../../test/wordsAtRest';
import { EndScreen } from './EndScreen';

const NUMBERS = [
  { label: 'Prizes left', value: 0 },
  { label: 'Their Prizes left', value: 3 },
];

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('EndScreen', () => {
  it('names the winner from the viewer\'s seat', () => {
    const { rerender } = render(<EndScreen outcome="win" onBack={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'You win' })).toBeInTheDocument();
    rerender(<EndScreen outcome="loss" onBack={() => {}} />);
    expect(screen.getByRole('heading')).toHaveTextContent(/^You lose$/);
    rerender(<EndScreen outcome="none" onBack={() => {}} />);
    expect(screen.getByRole('heading')).toHaveTextContent(/^Game over$/);
  });

  it('says the cause in words and shows the final numbers as label and value', () => {
    render(
      <EndScreen outcome="loss" cause="Blastoise ex took your last Prize" numbers={NUMBERS} onRematch={async () => {}} onBack={() => {}} />,
    );
    expect(screen.getByText('Blastoise ex took your last Prize')).toBeInTheDocument();
    const terms = screen.getAllByRole('term').map((t) => t.textContent);
    const values = screen.getAllByRole('definition').map((d) => d.textContent);
    expect(terms).toEqual(['Prizes left', 'Their Prizes left']);
    expect(values).toEqual(['0', '3']);
  });

  it('keeps its own words few: heading, cause, labels and two buttons', () => {
    const { container } = render(
      <EndScreen outcome="loss" cause="Blastoise ex took your last Prize" numbers={NUMBERS} onRematch={async () => {}} onBack={() => {}} />,
    );
    // You lose (2) + cause (6) + labels (2 + 3) + Rematch (1) + Back to Draft (3)
    expect(countWords(container).total).toBe(17);
  });

  it('covers the page above the header strip and a pinned card panel', () => {
    render(<EndScreen outcome="win" onRematch={async () => {}} onBack={() => {}} />);
    const overlay = screen.getByRole('dialog').parentElement!;
    expect(overlay.className).toContain('fixed');
    expect(overlay.className).toContain('inset-0');
    expect(overlay.className).toContain('z-[70]');
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
  });

  it('starts focus on Rematch, and Tab stays on the two buttons', () => {
    render(<EndScreen outcome="win" onRematch={async () => {}} onBack={() => {}} />);
    const rematch = screen.getByRole('button', { name: 'Rematch' });
    const back = screen.getByRole('button', { name: 'Back to Draft' });
    expect(rematch).toHaveFocus();
    fireEvent.keyDown(rematch, { key: 'Tab' });
    expect(back).toHaveFocus();
    fireEvent.keyDown(back, { key: 'Tab' });
    expect(rematch).toHaveFocus();
    fireEvent.keyDown(rematch, { key: 'Tab', shiftKey: true });
    expect(back).toHaveFocus();
  });

  it('goes Back to Draft on Escape and on its button', () => {
    const onBack = vi.fn();
    render(<EndScreen outcome="win" onRematch={async () => {}} onBack={onBack} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onBack).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Back to Draft' }));
    expect(onBack).toHaveBeenCalledTimes(2);
  });

  it('shows Rematch pending while the callback runs', async () => {
    const run = deferred();
    const onRematch = vi.fn(() => run.promise);
    render(<EndScreen outcome="win" onRematch={onRematch} onBack={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    expect(onRematch).toHaveBeenCalledTimes(1);
    const pending = screen.getByRole('button', { name: 'Starting…' });
    expect(pending).toBeDisabled();
    await act(async () => run.resolve());
    expect(screen.getByRole('button', { name: 'Rematch' })).toBeEnabled();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows an error line when the rematch fails, and lets the player try again', async () => {
    const run = deferred();
    render(<EndScreen outcome="win" onRematch={() => run.promise} onBack={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    await act(async () => run.reject(new Error('The server did not start the match')));
    expect(screen.getByRole('alert')).toHaveTextContent('The server did not start the match');
    expect(screen.getByRole('button', { name: 'Rematch' })).toBeEnabled();
  });

  it('offers only Back to Draft when the state has no match_config', () => {
    render(<EndScreen outcome="none" onBack={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Rematch' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Back to Draft' })).toHaveFocus();
  });
});
