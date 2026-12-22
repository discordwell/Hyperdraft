/**
 * CatsBoard: the Cats board read-only, for Watch and replays (ReplayView, SpectatorGameBody).
 *
 * It draws one recorded or spectated client state with the live board (`CatsBoardInner`,
 * games/cats.tsx): the same drawing, with no action, no refusal note and no end screen (the
 * replay and spectator pages own their end); once the game is over the final totals show in
 * place. `playerId` is the seat the page follows: the log reads it as the viewer, and the names
 * come from it. A frame with no `cats` payload draws the empty state.
 */
import { CatsBoardInner, CatsEmptyState } from '../../games/cats';
import { catsView } from '../../hooks/useCatsGame';
import type { GameState } from '../../types';

export interface CatsBoardProps {
  gameState: GameState;
  playerId: string;
  /** The board is always read-only here; the prop is kept for the dispatchers' one call shape. */
  readOnly?: boolean;
}

export function CatsBoard({ gameState, playerId }: CatsBoardProps) {
  const view = catsView(gameState, playerId);
  if (!view) return <CatsEmptyState message="No Cats state on this frame." />;
  return <CatsBoardInner view={view} readOnly />;
}

export default CatsBoard;
