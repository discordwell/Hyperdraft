// Whether a turn is being played just now, his or theirs, told by the fight's page (../room-quiet.tsx): what moves in a room
// with nobody at it waits for it (moves.ts `seldom`). One stage is drawn at a time. No three here.

let played: (() => boolean) | null = null;

/** The page's own answer for as long as its fight is there; what it gives back takes that away again. */
export function quietBut(playing: () => boolean): () => void {
  played = playing;
  return () => {
    if (played === playing) played = null;
  };
}
export const isQuiet = (): boolean => played === null || !played();
