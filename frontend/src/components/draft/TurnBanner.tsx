/**
 * One line above the board that says whose turn it is and what to do now (PLAN §3.3 item 1). While a
 * match is live it is never empty; once the game is over it renders nothing, and the EndScreen speaks.
 */

export type TurnState = 'mine' | 'theirs' | 'over';

export interface TurnBannerProps {
  turn: TurnState;
  /** The other seat's name, as in "AI Opponent's turn". */
  opponent: string;
  /** The board's prompt for a pending decision ("You won the trick · pick a pile", "Block?"); it wins over the turn. */
  prompt?: string | null;
  className?: string;
}

export function TurnBanner({ turn, opponent, prompt, className = '' }: TurnBannerProps) {
  if (turn === 'over') return null;
  const line = prompt || (turn === 'mine' ? 'Your turn' : `${opponent}'s turn`);
  return (
    <div
      role="status"
      className={`truncate whitespace-nowrap px-3 py-1.5 text-center text-sm font-semibold ${
        turn === 'mine' ? 'text-amber-300' : 'text-gray-300'
      } ${className}`}
    >
      {line}
    </div>
  );
}
