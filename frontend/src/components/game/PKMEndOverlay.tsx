/**
 * PKMEndOverlay - the box a Pokémon match ends on: who won, why, and the way
 * out (Rematch, Back to Draft, Escape).
 *
 * The server sends no reason with the game over, so the cause is read from
 * the final state the client already holds.
 */

import { useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { GameState } from '../../types';

export type PKMEndCause = 'prizes' | 'no_pokemon' | 'deck_out';

/**
 * Why the game ended, or null when the final state does not show it (a
 * concession, a game with no winner).
 *
 * The order follows the engine: a game ends the moment the winner takes their
 * last Prize or the loser's last Pokémon leaves play, so either of those, when
 * true, is the cause; a deck-out ends the game only at the loser's draw.
 */
export function pkmEndCause(state: GameState): PKMEndCause | null {
  const winner = state.winner;
  if (!winner) return null;
  if (state.players[winner]?.prizes_remaining === 0) return 'prizes';

  const loser = Object.keys(state.players).find((id) => id !== winner);
  if (!loser) return null;
  const active = state.active_pokemon;
  const bench = state.bench;
  if (active && bench && loser in active && !active[loser] && (bench[loser]?.length ?? 0) === 0) {
    return 'no_pokemon';
  }
  if (state.players[loser]?.library_size === 0) return 'deck_out';
  return null;
}

/** The cause as one sentence from `playerId`'s seat, or null when unknown. */
export function pkmEndLine(state: GameState, playerId: string): string | null {
  const cause = pkmEndCause(state);
  if (!cause) return null;
  const iWon = state.winner === playerId;
  const opponent =
    Object.entries(state.players).find(([id]) => id !== playerId)?.[1].name || 'Your opponent';
  switch (cause) {
    case 'prizes':
      return iWon ? 'You took your last Prize card.' : `${opponent} took their last Prize card.`;
    case 'no_pokemon':
      return iWon ? `${opponent} has no Pokémon left in play.` : 'You have no Pokémon left in play.';
    case 'deck_out':
      return iWon
        ? `${opponent}'s deck is empty, so they could not draw.`
        : 'Your deck is empty, so you could not draw.';
  }
}

interface PKMEndOverlayProps {
  gameState: GameState;
  playerId: string;
  rematchPending: boolean;
  rematchError: string | null;
  onRematch: () => void;
  onLeave: () => void;
}

/**
 * Above everything on the page: the header strip (z-30), a pinned card panel
 * and the discard viewer (z-50). Focus stays on its two buttons; Escape
 * leaves to the Draft page.
 */
export function PKMEndOverlay({
  gameState,
  playerId,
  rematchPending,
  rematchError,
  onRematch,
  onLeave,
}: PKMEndOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onLeaveRef = useRef(onLeave);
  onLeaveRef.current = onLeave;

  useEffect(() => {
    dialogRef.current?.querySelector('button')?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onLeaveRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Tab cycles between the two buttons instead of reaching the board.
  const keepFocusInside = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const buttons = Array.from(dialogRef.current.querySelectorAll('button'));
    if (buttons.length === 0) return;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.shiftKey
      ? (at <= 0 ? buttons.length - 1 : at - 1)
      : (at === buttons.length - 1 ? 0 : at + 1);
    e.preventDefault();
    buttons[next].focus();
  };

  const title = !gameState.winner ? 'Game over' : gameState.winner === playerId ? 'You win' : 'You lose';
  const line = pkmEndLine(gameState, playerId);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[70]">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pkm-end-title"
        onKeyDown={keepFocusInside}
        className="bg-gray-800 border border-gray-600 rounded-xl p-8 text-center"
      >
        <h2 id="pkm-end-title" className="text-3xl font-bold mb-3 text-white">{title}</h2>
        {line && <p className="text-gray-300 mb-6">{line}</p>}
        <div className={`flex gap-3 justify-center ${line ? '' : 'mt-6'}`}>
          <button
            type="button"
            onClick={onRematch}
            disabled={rematchPending}
            className="px-4 py-2 rounded-lg font-bold text-sm bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="px-4 py-2 rounded-lg font-bold text-sm bg-gray-700 text-gray-200 hover:bg-gray-600"
          >
            Back to Draft
          </button>
        </div>
        {rematchError && <p className="mt-4 text-sm text-red-300">{rematchError}</p>}
      </div>
    </div>
  );
}
