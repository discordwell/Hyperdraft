import type { ReactNode } from 'react';
import { say } from './audio';
import { LEVEL_WORDS, type Level } from './types';
import { ScoreOn, scoreWords } from './YourRecord';

// Owner, 2026-12-24: "instead of the hard/easy start where you have to click new game and then difficulty every game should have a
// "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on". The three words are theirs, and one press
// of a strength begins.
/** The ways to sit down against the computer, on a game's door. */
export function Ways({ game, levels, busy, isNew, onPlay, road, onLearn }: {
  /** Whose score stands on the buttons. Not there: it stands elsewhere on this door. */
  game?: string; levels: readonly Level[]; busy: boolean; isNew: boolean; onPlay: (level: Level) => void;
  /** The road's way in (road/RoadWay.tsx). Not there: no road leads through this game. */
  road?: ReactNode;
  /** Not there: the tutorial stands elsewhere on this door. */
  onLearn?: () => void;
}) {
  return (
    <div className="t-ways">
      {levels.map((l) => <button key={l} type="button" className="t-button t-main t-start" disabled={busy} aria-description={game && scoreWords(game, l)} onPointerEnter={(e) => e.pointerType === 'mouse' && say('over')} onClick={() => onPlay(l)}>{LEVEL_WORDS[l]}{game && <ScoreOn game={game} level={l} />}</button>)}
      {road}
      {onLearn && <button type="button" className="t-button t-learn" data-new={isNew || undefined} disabled={busy} onClick={onLearn}>Tutorial</button>}
    </div>
  );
}
