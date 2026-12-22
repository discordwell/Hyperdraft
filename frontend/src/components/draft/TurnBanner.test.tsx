import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { countWords } from '../../test/wordsAtRest';
import { TurnBanner } from './TurnBanner';

describe('TurnBanner', () => {
  it('says "Your turn" on the viewer\'s turn, in two words', () => {
    const { container } = render(<TurnBanner turn="mine" opponent="AI Opponent" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^Your turn$/);
    expect(countWords(container).total).toBe(2);
  });

  it('names the other seat on its turn, in three words', () => {
    const { container } = render(<TurnBanner turn="theirs" opponent="AI Opponent" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^AI Opponent's turn$/);
    expect(countWords(container).total).toBe(3);
  });

  it('shows the pending decision in place of the turn, on either seat\'s turn', () => {
    const { rerender } = render(<TurnBanner turn="mine" opponent="Bot" prompt="You won the trick · pick a pile" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^You won the trick · pick a pile$/);
    rerender(<TurnBanner turn="theirs" opponent="Bot" prompt="Block?" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^Block\?$/);
  });

  it('is never empty while the match is live, even with an empty prompt', () => {
    render(<TurnBanner turn="theirs" opponent="Bot" prompt="" />);
    expect(screen.getByRole('status')).toHaveTextContent(/^Bot's turn$/);
  });

  it('renders nothing once the game is over', () => {
    const { container } = render(<TurnBanner turn="over" opponent="Bot" prompt="Block?" />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('status')).toBeNull();
  });
});
