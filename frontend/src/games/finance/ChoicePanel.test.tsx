/**
 * The Finance choice panel: which choices it takes, and how a selection is
 * held between the choice's minimum and maximum.
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { CardData, PendingChoice } from '../../types';
import { FinanceChoicePanel, choiceCards } from './ChoicePanel';

function card(id: string, name: string, fields: Partial<CardData> = {}): CardData {
  return {
    id,
    name,
    domain: 'FINA',
    mana_cost: '{2}',
    types: ['FIN_TRADER'],
    subtypes: [],
    power: 2,
    toughness: 3,
    text: '',
    tapped: false,
    counters: {},
    damage: 0,
    controller: 'p1',
    owner: 'p1',
    ...fields,
  };
}

function choice(fields: Partial<PendingChoice>): PendingChoice {
  return { id: 'c', choice_type: 'target', player: 'p1', prompt: 'Choose', options: [], source_id: 's', min_choices: 1, max_choices: 1, ...fields };
}

const mine = card('a', 'Alpha Desk');
const theirs = card('e', 'Rival Desk', { controller: 'p2', power: 4, toughness: 4, damage: 3 });
const fund = card('f', 'Seed Fund', { types: ['FIN_ASSET'], power: null, toughness: null });
const held = card('h', 'Hand Desk', { mana_cost: '{3}' });

describe('choiceCards', () => {
  it('takes a target or a discard whose every option is a card the client holds, in option order', () => {
    const target = choice({ options: [{ id: 'e' }, { id: 'f' }, { id: 'a' }] });
    expect(choiceCards(target, [mine, theirs, fund], [])?.map((o) => [o.card.name, o.inHand])).toEqual([
      ['Rival Desk', false], ['Seed Fund', false], ['Alpha Desk', false],
    ]);
    const discard = choice({ choice_type: 'discard', options: [{ id: 'h' }] });
    expect(choiceCards(discard, [mine], [held])?.map((o) => [o.card.name, o.inHand])).toEqual([['Hand Desk', true]]);
  });

  it('leaves any other choice to ChoiceModal', () => {
    expect(choiceCards(choice({ choice_type: 'modal', options: [{ id: 'a' }] }), [mine], [])).toBeNull();
    expect(choiceCards(choice({ options: [{ id: 'a' }, { id: 'p2' }] }), [mine], [])).toBeNull();
    expect(choiceCards(choice({ options: [] }), [mine], [])).toBeNull();
  });
});

describe('FinanceChoicePanel', () => {
  const panel = (c: PendingChoice, battlefield: CardData[], hand: CardData[], onSubmit = vi.fn(), isLoading = false) =>
    render(
      <FinanceChoicePanel
        choice={c}
        options={choiceCards(c, battlefield, hand)!}
        viewerId="p1"
        onSubmit={onSubmit}
        isLoading={isLoading}
      />,
    );

  it('draws a Trader with its current numbers and other cards with their faces', () => {
    panel(choice({ options: [{ id: 'e' }, { id: 'f' }] }), [theirs, fund], []);
    expect(screen.getByTitle('Aggression 4 · Defense 1 of 4')).toHaveTextContent(/^4\/1$/);
    expect(within(screen.getByRole('button', { name: /Seed Fund/ })).getByRole('img', { name: 'Asset' })).toBeInTheDocument();
  });

  it('moves a single choice to the card clicked last', () => {
    const submit = vi.fn();
    panel(choice({ options: [{ id: 'a' }, { id: 'e' }] }), [mine, theirs], [], submit);
    fireEvent.click(screen.getByText('Alpha Desk'));
    fireEvent.click(screen.getByText('Rival Desk'));
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(submit).toHaveBeenCalledWith(['e']);
  });

  it('confirms an empty selection when the choice allows none, and takes a card back on a second click', () => {
    const submit = vi.fn();
    panel(choice({ choice_type: 'discard', min_choices: 0, max_choices: 2, options: [{ id: 'h' }] }), [], [held], submit);
    const confirm = screen.getByRole('button', { name: 'Confirm' });
    expect(confirm).toBeEnabled();
    fireEvent.click(screen.getByText('Hand Desk'));
    expect(screen.getByRole('button', { name: /Hand Desk/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByText('Hand Desk'));
    fireEvent.click(confirm);
    expect(submit).toHaveBeenCalledWith([]);
  });

  it('holds Confirm while the answer is being sent', () => {
    panel(choice({ options: [{ id: 'a' }] }), [mine], [], vi.fn(), true);
    fireEvent.click(screen.getByText('Alpha Desk'));
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
  });
});
