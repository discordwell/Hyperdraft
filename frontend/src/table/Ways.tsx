import type { ReactNode } from 'react';
import { useTold } from './told';
import { LEVEL_WORDS, type Level } from './types';
import { ScoreOn, scoreWords } from './YourRecord';

/** What each is, for whoever points at it. */
const LEVEL_SAYS: Readonly<Record<Level, string>> = {
  regular: 'The computer looks a little way ahead, and makes mistakes.',
  hard: 'The computer tries out many more moves and makes fewer mistakes. Its cards and the rules are the same.',
};
const LEARN_SAYS = 'A match against the computer that shows you the first turns, step by step.';

// Owner, 2026-12-24: "instead of the hard/easy start where you have to click new game and then difficulty every game should have a
// "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on". The three words are theirs, and one press
// of a strength begins.
/** The ways to sit down against the computer, on a game's door. Each stays in its place; one of them is the first button of the page (`data-first`), the other
 *  strength stands beside it, quieter (`data-second`). Twenty looks at twelve doors found the same button twice, and nobody saw which was for them (2026-12-29). */
export function Ways({ game, levels, first, busy, isNew, onPlay, onPoint, marks, road, says = LEVEL_SAYS, learnSays = LEARN_SAYS, onLearn }: {
  /** Whose score stands on the buttons. Not there: it stands elsewhere on this door. */
  game?: string; levels: readonly Level[]; busy: boolean; isNew: boolean; onPlay: (level: Level) => void;
  /** The strength played last, or the one to begin with (`levelFor`). */
  first: Level;
  /** A mouse rests on one of them, or has left it. */
  onPoint?: (level: Level | null) => void;
  /** What stands at the corner of a button, and is told with it: the deck it plays, where that is another than the one that is shown. */
  marks?: (level: Level) => { says: string; sign: ReactNode } | undefined;
  /** The road's way in (road/RoadWay.tsx). Not there: no road leads through this game. */
  road?: ReactNode;
  says?: Readonly<Record<Level, string>>; learnSays?: string;
  /** Not there: the tutorial stands elsewhere on this door. */
  onLearn?: () => void;
}) {
  return (
    <div className="t-ways">
      {levels.map((l) => (
        <Way key={l} className={`t-start${l === first ? ' t-main' : ''}`} is={l === first ? 'first' : 'second'} busy={busy} says={[says[l], marks?.(l)?.says, game && scoreWords(game, l)].filter(Boolean).join(' ')} onPress={() => onPlay(l)} onPoint={onPoint && ((on) => onPoint(on ? l : null))}>
          {LEVEL_WORDS[l]}{game && <ScoreOn game={game} level={l} />}{marks?.(l)?.sign}
        </Way>
      ))}
      {road}
      {onLearn && <Way className="t-learn" isNew={isNew} busy={busy} says={learnSays} onPress={onLearn}>Tutorial</Way>}
    </div>
  );
}

function Way({ className, is, isNew, busy, says, onPress, onPoint, children }: { className: string; is?: 'first' | 'second'; isNew?: boolean; busy: boolean; says: string; onPress: () => void; onPoint?: (on: boolean) => void; children: ReactNode }) {
  const { own, on, label } = useTold<HTMLButtonElement>();
  return (
    <button ref={own} type="button" className={`t-button ${className}`} data-first={is === 'first' ? '' : undefined} data-second={is === 'second' ? '' : undefined} data-new={isNew || undefined} disabled={busy} data-tells={says} aria-description={says} {...on} onClick={onPress}
      onMouseEnter={onPoint && (() => onPoint(true))} onMouseLeave={onPoint && (() => onPoint(false))}>
      {children}{label}
    </button>
  );
}
