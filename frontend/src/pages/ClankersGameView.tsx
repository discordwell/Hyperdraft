import ClankersGame from '../games/clankers';

/**
 * Clankers game view — minimal wrapper that renders the clankers.tsx board.
 *
 * The board shows the open match: useClankersGame.ts reads the server state
 * from the game store (kept current by the socket) and sends each move to the
 * match action route.
 *
 * The pure rendering surface (`ClankersBoardInner`) is exported from
 * `frontend/src/games/clankers.tsx`, ready for a future read-only
 * spectator/replay adapter (same pattern as components/game/CatsBoard.tsx).
 */
export function ClankersGameView() {
  return <ClankersGame />;
}

export default ClankersGameView;
