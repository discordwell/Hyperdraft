/**
 * The last page of a match: on the loser's side the wall of the carriage stands with a tall window for each letter. After a win the
 * blinds run up one after another, and the words stand on the glass with your own country going by; after a loss they come down, a
 * letter on each. The guard's green disc is the way on.
 */
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Step } from '../../types';
import { COLOURS, MagicFace, landColour, lastSaid, type Colour, type MagicBoard } from '../../magic';
import { Die, Disc, Lamp, Pane, Person } from './car';
import { faceOf } from './match';
import { before } from './run/api';
import { LostSign, NextSign, WonSign } from './run/signs';
import './ending.css';

const EACH = 60, ALL = 420; // ms from one blind to the next, and for all of them

/** The countries your lands lie in, the one with the most of them first. */
function countriesOf(board: MagicBoard): Colour[] {
  const many = new Map<Colour, number>();
  for (const id of board.you.lands) {
    const of = landColour(board.cards[id]?.name);
    if (of) many.set(of, (many.get(of) ?? 0) + 1);
  }
  return many.size ? [...many].sort((a, b) => b[1] - a[1]).map(([of]) => of) : [COLOURS[0]];
}

/** The words, a window for each letter; those of a word look out on one country. */
function Windows({ words, won, seen, countries }: { words: string; won: boolean; seen: boolean; countries: Colour[] }) {
  const all = words.toUpperCase().split(' '), n = all.join('').length, [moved, setMoved] = useState(() => (seen || still() ? n : 0));
  useEffect(() => {
    if (moved >= n) return;
    const timer = setTimeout(() => {
      say('pane', { gain: -5, pan: (moved / n - 0.5) * 0.8 });
      setMoved(moved + 1);
    }, moved ? Math.min(EACH, ALL / n) : 40);
    return () => clearTimeout(timer);
  }, [moved, n]);
  let at = 0;
  return (
    <h2 className="dc-end-words" aria-label={words} style={{ '--n': n + (all.length - 1) * 0.4, '--longest': Math.max(...all.map((w) => w.length)), '--lines': all.length } as CSSProperties}>
      {all.map((word, i) => (
        <span key={i} className="dc-end-word" data-panes="" aria-hidden>
          {[...word].map((letter, j) => {
            const down = (at++ < moved) !== won;
            return <Fragment key={j}><Pane of={countries[i % countries.length]} blind={down}><i className="dc-end-pane"><b data-wide={/[WM]/.test(letter) ? '' : undefined}>{letter}</b></i></Pane></Fragment>;
          })}
        </span>
      ))}
    </h2>
  );
}

const STAMPED_MS = 900;
/** In a draft: its three matches, and the sign of this one is stamped on. */
function Rounds({ match, won, seen }: { match: string; won: boolean; seen: boolean }) {
  const [was] = useState(() => before(match)), n = was ? was.won + was.lost : 0;
  useEffect(() => { if (was && !seen) say('stamp', { after: STAMPED_MS / 1000 }); }, [was, seen]);
  if (!was) return null;
  const now = { won: was.won + Number(won), lost: was.lost + Number(!won) };
  return (
    <p className="dc-end-rounds" role="img" aria-label={`${now.won} won, ${now.lost} lost in this draft`} data-seen={seen ? '' : undefined}>
      {[0, 1, 2].map((i) => <i key={i} data-won={i < was.won || (i === n && won) ? '' : undefined} data-now={i === n ? '' : undefined}>{i < was.won || (i === n && won) ? <WonSign /> : i <= n ? <LostSign /> : <NextSign now={i === n + 1} />}</i>)}
      <b>{now.won}–{now.lost}</b>
    </p>
  );
}

export function Ending({ won, words, cause, told, did, record, again, decks, back, seen, board, table }: EndingProps<MagicBoard>) {
  const { decks: played } = table.page!, card = did?.card.name && did.card.art ? did : null, line = lastSaid(table.steps as Step<MagicBoard>[], won) ?? told, disc = useRef<HTMLSpanElement>(null);
  // "Again against Claude the Great" is much for a disc.
  useLayoutEffect(() => { disc.current!.toggleAttribute('data-long', disc.current!.textContent!.length > 20); });
  return (
    <div className="dc-ending">
      <div className="dc-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'}>
        <div className="dc-end-wall" data-long={words.indexOf(' ') > 3 ? '' : undefined}>
          {won === false ? <span className="dc-end-who"><Die tone="you" broken={board.you.life <= 0}>{board.you.life}</Die><Lamp /></span>
            : <span className="dc-end-who"><span className="dc-end-head"><Person name={faceOf(played.foe.name, played.foe.id)} flip /></span><Die tone="foe" broken={board.foe.life <= 0}>{board.foe.life}</Die></span>}
          <Windows words={words} won={!!won} seen={seen} countries={countriesOf(board)} />
        </div>
        <div className="dc-end-foot">
          {card && <span className="dc-end-did"><MagicFace id={card.id} card={card.card} size="hand" /></span>}
          <div className="dc-end-why"><p>{cause}</p>{line && <p>{line}</p>}{record}{table.page!.run && won !== null && <Rounds match={table.page!.id} won={won} seen={seen} />}</div>
          <span className="dc-end-go" ref={disc}><Disc green />{again}</span>
          <span className="dc-end-small">{decks}{back}</span>
        </div>
      </div>
    </div>
  );
}
