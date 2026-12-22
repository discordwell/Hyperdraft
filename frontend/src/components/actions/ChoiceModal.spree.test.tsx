/**
 * A Spree cast's mode prompt in ChoiceModal, with the options the engine
 * sends (src/engine/spree.py's `open_spree_choice`: an `id`, the `index`,
 * a `label` and the `mode_cost`): each mode is a row with its label, and
 * Confirm submits the ids of the rows picked. The server half, a person's
 * session answering with these ids, is tests/test_mtg_end_to_end_w5.py.
 */

import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ChoiceModal } from './ChoiceModal';
import type { PendingChoice } from '../../types';

const spree = {
  id: 'pc-spree',
  choice_type: 'spree',
  player: 'alice',
  prompt: 'Three Steps Ahead: choose one or more modes',
  options: [
    { id: '0', index: 0, label: '+ {1}{U} — Counter target spell.', mode_cost: '{1}{U}' },
    {
      id: '1',
      index: 1,
      label: "+ {3} — Create a token that's a copy of target artifact or creature you control.",
      mode_cost: '{3}',
    },
    { id: '2', index: 2, label: '+ {2} — Draw two cards, then discard a card.', mode_cost: '{2}' },
  ],
  source_id: 'spell-tsa',
  min_choices: 1,
  max_choices: 3,
} as unknown as PendingChoice;

describe('ChoiceModal with a Spree mode prompt', () => {
  it('lists each mode by its label and submits the ids of the modes picked', () => {
    const onSubmit = vi.fn();
    render(<ChoiceModal pendingChoice={spree} battlefield={[]} hand={[]} graveyard={{}} onSubmit={onSubmit} />);

    const rows = screen.getAllByRole('button').filter((b) => !/^Confirm/.test(b.textContent ?? ''));
    expect(rows.map((b) => b.textContent)).toEqual([
      '1+ {1}{U} — Counter target spell.',
      "2+ {3} — Create a token that's a copy of target artifact or creature you control.",
      '3+ {2} — Draw two cards, then discard a card.',
    ]);

    fireEvent.click(screen.getByText('+ {1}{U} — Counter target spell.'));
    fireEvent.click(screen.getByText('+ {2} — Draw two cards, then discard a card.'));
    fireEvent.click(screen.getByRole('button', { name: /^Confirm/ }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual(['0', '2']);
  });
});
