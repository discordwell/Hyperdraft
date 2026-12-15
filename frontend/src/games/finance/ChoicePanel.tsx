/**
 * A choice the engine asks of you, drawn as the cards it is about.
 *
 * A Dark Pool or targeted Order's target is chosen among the board's own
 * Trader faces, with their current numbers (the options' descriptions are
 * written by the card code from printed numbers); the discard at Market Close
 * is chosen among your hand's faces. The engine waits on the answer, so there
 * is no Cancel and Escape does nothing.
 */

import { useState } from 'react';
import type { CardData, PendingChoice } from '../../types';
import { HandFace, PermanentTile, TraderTile, pressable } from './faces';

/** One option of a choice, as a card the client holds. */
export interface ChoiceCard {
  card: CardData;
  /** In your hand, rather than on the battlefield. */
  inHand: boolean;
}

/**
 * The cards a choice's options name, in option order, when the choice is a
 * target or a discard and every option is a card the client holds; otherwise
 * null, and the choice is ChoiceModal's.
 */
export function choiceCards(choice: PendingChoice, battlefield: CardData[], hand: CardData[]): ChoiceCard[] | null {
  if (choice.choice_type !== 'target' && choice.choice_type !== 'discard') return null;
  const inHand = new Map(hand.map((c) => [c.id, c]));
  const inPlay = new Map(battlefield.map((c) => [c.id, c]));
  const cards: ChoiceCard[] = [];
  for (const option of choice.options) {
    const held = inHand.get(option.id) ?? inPlay.get(option.id);
    if (!held) return null;
    cards.push({ card: held, inHand: inHand.has(option.id) });
  }
  return cards.length > 0 ? cards : null;
}

export interface FinanceChoicePanelProps {
  choice: PendingChoice;
  /** The choice's options as cards, from `choiceCards`. */
  options: ChoiceCard[];
  viewerId: string;
  onSubmit: (selectedIds: string[]) => void;
  isLoading?: boolean;
}

export function FinanceChoicePanel({ choice, options, viewerId, onSubmit, isLoading = false }: FinanceChoicePanelProps) {
  const { min_choices: min, max_choices: max } = choice;
  const [chosen, setChosen] = useState<string[]>([]);

  const toggle = (id: string) =>
    setChosen((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (max === 1) return [id];
      return prev.length < max ? [...prev, id] : prev;
    });
  const ready = chosen.length >= min && chosen.length <= max && !isLoading;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.72)' }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="finance-choice-prompt"
        data-testid="finance-choice"
        className="max-h-full w-full max-w-4xl overflow-y-auto border-2 border-amber-400 p-4 font-mono"
        style={{ background: '#03080f', boxShadow: '0 0 32px #fbbf2455' }}
      >
        <div id="finance-choice-prompt" className="mb-3 text-sm font-black uppercase tracking-wider text-amber-200">
          {choice.prompt}
        </div>

        <div className="flex flex-wrap gap-2">
          {options.map(({ card, inHand }) => {
            const selected = chosen.includes(card.id);
            if (!inHand && card.types.includes('FIN_TRADER')) {
              return (
                <TraderTile
                  key={card.id}
                  card={card}
                  isMe={card.controller === viewerId}
                  selected={selected}
                  selectable
                  onClick={() => toggle(card.id)}
                />
              );
            }
            if (!inHand) {
              return (
                <PermanentTile
                  key={card.id}
                  card={card}
                  isMe={card.controller === viewerId}
                  selected={selected}
                  selectable
                  onClick={() => toggle(card.id)}
                />
              );
            }
            return (
              <div
                key={card.id}
                data-card={card.id}
                {...pressable(true, () => toggle(card.id))}
                aria-pressed={selected}
                title={card.text || undefined}
                className={`relative h-[80px] w-[108px] overflow-hidden border-2 bg-[#050d1a] text-left transition hover:brightness-125 ${selected ? 'border-yellow-300' : 'border-transparent'}`}
              >
                <HandFace card={card} />
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-end gap-3">
          <span className="font-mono text-xs text-amber-200" title="Chosen">
            {chosen.length}/{max}
          </span>
          <button
            type="button"
            onClick={() => onSubmit(chosen)}
            disabled={!ready}
            className="border border-emerald-500 bg-emerald-800 px-4 py-1 text-[11px] font-black uppercase tracking-wider text-white hover:bg-emerald-600 disabled:opacity-40"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
