/**
 * YGOPickBar - the line a Yu-Gi-Oh! move shows while it waits on the
 * person's picks, in place of the action bar: one short prompt, a button for
 * each lit pick the field does not show (a Graveyard, the banished cards) or
 * each of an activation's options, and Cancel. Lit cards on the field are
 * clicked where they are.
 */

interface YGOPickBarProps {
  prompt: string;
  /** Lit picks off the field, by the name the board shows. */
  cards: { id: string; name: string }[];
  /** An activation's options, each named by its cards. */
  options: { label: string; picks: string[] }[];
  onPickCard: (id: string) => void;
  onPickOption: (picks: string[]) => void;
  onCancel: () => void;
}

export function YGOPickBar({ prompt, cards, options, onPickCard, onPickOption, onCancel }: YGOPickBarProps) {
  return (
    <div
      role="group"
      aria-label={prompt}
      data-testid="ygo-pick-bar"
      className="bg-ygo-dark/90 backdrop-blur-sm border-t border-ygo-gold/40 px-4 py-2 flex gap-2 justify-center flex-wrap items-center"
    >
      <span className="text-sm font-bold text-ygo-gold-bright">{prompt}</span>
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          onClick={() => onPickCard(card.id)}
          className="px-3 py-1.5 bg-ygo-gold/90 hover:bg-ygo-gold text-ygo-dark text-xs font-bold rounded transition-colors"
        >
          {card.name}
        </button>
      ))}
      {options.map((option, i) => (
        <button
          key={`${i}-${option.picks.join('-')}`}
          type="button"
          onClick={() => onPickOption(option.picks)}
          className="px-3 py-1.5 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold rounded transition-colors"
        >
          {option.label}
        </button>
      ))}
      <button
        type="button"
        onClick={onCancel}
        className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold rounded transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}
