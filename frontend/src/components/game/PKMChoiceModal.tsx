/**
 * PKMChoiceModal - every choice the Pokémon engine puts to the viewer.
 *
 * The opening Active and Bench, a promotion, a Trainer's target, a discard and a search. An option that is a card
 * draws as that card's face: a card the board holds (hand, in play, discard), or one the server sends for this
 * choice (`mode_state.choice_cards`: a card in the deck a search offers; a Rare Candy pair as its Stage 2, under
 * which the Pokémon it evolves is named). Only an option that is no card is a row with its label. A choice that
 * allows none has a "None" button, and Escape answers none: the card is already played.
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PKMCard } from './PKMCard';
import { modalBackdrop, modalContent } from '../../utils/pkmAnimations';
import type { FaceHandlers } from '../draft';
import type { CardData, PendingChoice } from '../../types';

interface PKMChoiceModalProps {
  choice: PendingChoice;
  cards: CardData[];  // All field/hand cards for reference
  /** The server's faces for this choice's options, by option id. */
  choiceCards?: Record<string, CardData>;
  onSubmit: (choiceId: string, selected: string[]) => void;
  /** The Inspector's handlers for a face. */
  inspect?: (card: CardData) => FaceHandlers;
}

const optionId = (opt: PendingChoice['options'][number]): string => (typeof opt === 'string' ? opt : opt.id);

/** A Rare Candy pair's caption: the Pokémon it evolves, from its label "Charmander → Charizard ex (Bench 1)". */
const pairFrom = (label: string | undefined): string | null => label?.split(' → ')[0] ?? null;

export function PKMChoiceModal({ choice, cards, choiceCards = {}, onSubmit, inspect }: PKMChoiceModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // Reset selection when the choice changes
  useEffect(() => setSelected(new Set()), [choice.id]);

  const faceOf = (id: string): CardData | null => cards.find((c) => c.id === id) ?? choiceCards[id] ?? null;
  const optionCards = choice.options
    .map((opt) => ({ id: optionId(opt), card: faceOf(optionId(opt)), label: typeof opt === 'string' ? undefined : opt.label }))
    .filter((o): o is { id: string; card: CardData; label: string | undefined } => o.card !== null);

  // Text-only options (for non-card choices)
  const textOptions = choice.options.filter((opt) => faceOf(optionId(opt)) === null);

  const toggleOption = useCallback((id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (choice.max_choices === 1) {
          next.clear();
        }
        if (next.size < choice.max_choices) {
          next.add(id);
        }
      }
      return next;
    });
  }, [choice.max_choices]);

  const handleConfirm = useCallback(() => {
    if (selected.size < choice.min_choices) return;
    onSubmit(choice.id, Array.from(selected));
  }, [selected, choice, onSubmit]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && choice.min_choices === 0) {
        onSubmit(choice.id, []);
        return;
      }
      if (e.key === 'Enter' && selected.size >= choice.min_choices) {
        handleConfirm();
        return;
      }
      // Number keys 1-9 to select options
      const num = parseInt(e.key);
      if (num >= 1 && num <= 9) {
        const allIds = [...optionCards.map((o) => o.id), ...textOptions.map(optionId)];
        const id = allIds[num - 1];
        if (id) toggleOption(id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [choice, selected, handleConfirm, optionCards, textOptions, toggleOption, onSubmit]);

  const canConfirm = selected.size >= choice.min_choices && selected.size <= choice.max_choices;
  const hint = choice.min_choices === choice.max_choices
    ? `Select ${choice.min_choices}.`
    : choice.min_choices === 0
      ? `Select up to ${choice.max_choices}.`
      : `Select ${choice.min_choices} to ${choice.max_choices}.`;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
        variants={modalBackdrop}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <motion.div
          className="bg-gray-900 border border-emerald-700 rounded-xl p-6 max-w-2xl w-full mx-4"
          variants={modalContent}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Title */}
          <h2 className="text-lg font-bold text-white mb-1">{choice.prompt}</h2>
          <p className="text-gray-400 text-sm mb-4">{hint}</p>

          {/* Card options */}
          {optionCards.length > 0 && (
            <div className="flex flex-wrap gap-3 justify-center mb-4">
              {optionCards.map(({ id, card, label }) => {
                const pair = id.includes('/') ? pairFrom(label) : null;
                return (
                  <div key={id} data-option={id} className="flex flex-col items-center gap-1">
                    <PKMCard card={card} selected={selected.has(id)} onClick={() => toggleOption(id)} inspect={inspect?.(card)} />
                    {pair && <span data-card={`from:${id}`} className="text-[10px] text-gray-300">from {pair}</span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Text options */}
          {textOptions.length > 0 && (
            <div className="space-y-2 mb-4">
              {textOptions.map((opt, idx: number) => {
                const id = typeof opt === 'string' ? opt : opt.id;
                const label = typeof opt === 'string' ? opt : (opt.label || opt.description || opt.id);
                return (
                  <button
                    key={id}
                    onClick={() => toggleOption(id)}
                    className={`w-full text-left px-4 py-2 rounded-lg border transition-all ${
                      selected.has(id)
                        ? 'border-emerald-500 bg-emerald-900/30 text-emerald-300'
                        : 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    <span className="text-gray-500 text-xs mr-2">{optionCards.length + idx + 1}.</span>
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-center gap-3">
            {choice.min_choices === 0 && (
              <button
                onClick={() => onSubmit(choice.id, [])}
                className="px-5 py-2 bg-gray-700 text-gray-300 rounded-lg font-bold hover:bg-gray-600 transition-all"
              >
                None
              </button>
            )}
            <button
              onClick={handleConfirm}
              disabled={!canConfirm}
              className={`px-5 py-2 rounded-lg font-bold transition-all ${
                canConfirm
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              Confirm ({selected.size})
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
