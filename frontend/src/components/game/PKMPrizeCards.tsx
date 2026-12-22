/**
 * PKMPrizeCards: a seat's Prize cards, one slot each, the taken ones faded, and the number left.
 */

import { motion } from 'framer-motion';
import { springSnappy } from '../../utils/pkmAnimations';

interface PKMPrizeCardsProps {
  total: number;
  remaining: number;
  isOpponent?: boolean;
  compact?: boolean;
}

export function PKMPrizeCards({ total = 6, remaining, isOpponent = false, compact = false }: PKMPrizeCardsProps) {
  const size = compact ? 'w-3 h-4' : 'w-5 h-7';
  return (
    <div className="flex items-center gap-0.5" title={`Prize cards left: ${remaining}`} data-prizes={remaining}>
      <span aria-hidden="true" className="mr-1 text-xs tabular-nums text-yellow-300">🏆 {remaining}</span>
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={`prize-${i}`}
          initial={false}
          animate={{ scale: i < remaining ? 1 : 0.6, opacity: i < remaining ? 1 : 0.3 }}
          transition={springSnappy}
          className={`${size} rounded-sm ${
            i < remaining
              ? isOpponent ? 'border border-red-500 bg-red-700' : 'border border-yellow-300 bg-yellow-500'
              : 'border border-gray-600 bg-gray-700'
          }`}
        />
      ))}
    </div>
  );
}
