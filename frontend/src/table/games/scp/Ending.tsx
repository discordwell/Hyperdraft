/**
 * The last page: the great curtain opens once more, on a wall of whoever has won. The guards cut the words into their plaster, the
 * thieves leave them in chalk on the bricks of the drain; under them hangs what was won, and open the curtains nobody opened (`Story`).
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { say } from '../../audio';
import { Painting } from '../../kit';
import { still } from '../../kit/motion';
import type { EndingProps } from '../../module';
import { Face, focusOf } from './Face';
import { closeFore, leaveFore, openFore } from './fore';
import { Cloth, greatPower } from './Reveal';
import { known, sideOf, type Scp } from './types';
import './ending.css';

/** How wide the words stand, in letters of a middling width. */
const wideness = (words: string) => [...words].reduce((sum, c) => sum + (/[mwMWNO]/.test(c) ? 1.4 : /[ filtj'.]/.test(c) ? 0.6 : 1), 0);

/** ms after the page has come: the first picture is on its nail, and the next after it; many hang faster. */
const HANGS = { first: 700, next: 210, all: 1300 } as const;
/** What the winner has won, one picture after the other on the bare wall (2026-12-24: "your loot is worth 9 points", and none of it was there). */
function Loot({ board, seen }: Pick<EndingProps<Scp>, 'board' | 'seen'>) {
  const won = board.you.won.filter((id) => known(board.cards[id])), n = won.length, next = Math.min(HANGS.next, HANGS.all / n);
  useEffect(() => {
    if (seen) return;
    if (still()) return say('kept');
    for (let i = 0; i < n; i++) say('kept', { after: (HANGS.first + i * next) / 1000, gain: i === n - 1 ? 1 : -4, pan: n > 1 ? 0.5 * (i / (n - 1) - 0.5) : 0 });
    // Once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="scp-end-loot" data-two={n > 5 ? '' : undefined} style={{ '--n': n, '--row': n > 5 ? Math.ceil(n / 2) : n, '--first': `${HANGS.first}ms`, '--next': `${next}ms` } as CSSProperties}>
      {won.map((id, i) => {
        const card = board.cards[id];
        return <span key={id} data-look={id} style={{ '--i': i, '--tilt': [-1.6, 1.1, -0.6, 1.8, -1.2][i % 5] } as CSSProperties}><Painting art={card.art} width={240} focus={focusOf(card)} alt={card.name} /><b>+{card.worth}</b></span>;
      })}
    </div>
  );
}

export function Ending({ won, words, cause, told, did, story, record, again, decks, back, board, seen }: EndingProps<Scp>) {
  const winner = won === null ? 'none' : (sideOf(board, 'guards') === 'you') === won ? 'guards' : 'thieves';
  const busy = !!(again.props as { busy?: boolean }).busy, went = useRef(false);
  useEffect(() => { // the next match begins behind the same curtain as one from the door
    if (busy) closeFore();
    else if (went.current && document.querySelector('.t-end-failed')) openFore();
    else if (went.current) leaveFore();
    went.current = busy;
  }, [busy]);
  const loot = won === true && board.you.won.length > 0;
  return (
    <div className="scp-end" data-winner={winner} data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-loot={loot ? '' : undefined}>
      <div className="scp-end-room">
        <div className="scp-end-wall">
          <h2 style={{ '--n': wideness(words) } as CSSProperties}>{words}</h2>
          <p className="scp-end-cause">{cause}</p>
          {loot && <Loot board={board} seen={seen} />}
          {story ?? (told && <div className="scp-end-told">{did && known(did.card) && <span><Face id={did.id} card={did.card} size="unit" /></span>}<p>{told}</p></div>)}
          <div className="scp-end-ways">{again}{decks}{back}</div>
          {record}
        </div>
        {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-end-cloth scp-end-${side}`}><Cloth power={greatPower(won ? 3 : 1)} folds={7} seed={side === 'l' ? 2 : 5} small={150} /></div>)}
      </div>
    </div>
  );
}
