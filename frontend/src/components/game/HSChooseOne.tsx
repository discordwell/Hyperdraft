/**
 * HSChooseOne - A Choose One card's options, shown only while the person chooses: one button per
 * option the server offers, labelled with the card's own words for it. Escape and a click outside
 * cancel (the board handles both).
 */

import type { HSOption } from './HSModeState';

interface HSChooseOneProps {
  card: string;
  options: HSOption[];
  onChoose: (choice: number) => void;
}

export function HSChooseOne({ card, options, onChoose }: HSChooseOneProps) {
  return (
    <div
      role="group"
      aria-label={`${card}: choose one`}
      className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 gap-3 rounded-xl bg-gray-900/95 p-3 shadow-xl ring-1 ring-amber-500/60"
    >
      {options.map((option) => (
        <button
          key={option.choice}
          type="button"
          onClick={() => onChoose(option.choice)}
          className="max-w-[12rem] rounded-lg border-2 border-amber-400 bg-gray-800 px-3 py-2 text-sm font-semibold text-amber-100 hover:bg-gray-700"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
