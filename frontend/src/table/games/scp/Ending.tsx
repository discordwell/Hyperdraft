/**
 * The last page: the great curtain opens once more, on a wall of whoever has won. The guards cut the words into their plaster, the
 * thieves leave them in chalk on the bricks of the drain; under them open the curtains nobody opened (`Story`).
 */
import type { CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import { Face } from './Face';
import { Cloth, greatPower } from './Reveal';
import { known, sideOf, type Scp } from './types';
import './ending.css';

/** How wide the words stand, in letters of a middling width. */
const wideness = (words: string) => [...words].reduce((sum, c) => sum + (/[mwMWNO]/.test(c) ? 1.4 : /[ filtj'.]/.test(c) ? 0.6 : 1), 0);

export function Ending({ won, words, cause, told, did, story, record, again, decks, back, board }: EndingProps<Scp>) {
  const winner = won === null ? 'none' : (sideOf(board, 'guards') === 'you') === won ? 'guards' : 'thieves';
  return (
    <div className="scp-end" data-winner={winner} data-mood={won === null ? 'none' : won ? 'won' : 'lost'}>
      <div className="scp-end-room">
        <div className="scp-end-wall">
          <h2 style={{ '--n': wideness(words) } as CSSProperties}>{words}</h2>
          <p className="scp-end-cause">{cause}</p>
          {story ?? (told && <div className="scp-end-told">{did && known(did.card) && <span><Face id={did.id} card={did.card} size="unit" /></span>}<p>{told}</p></div>)}
          <div className="scp-end-ways">{again}{decks}{back}</div>
          {record}
        </div>
        {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-end-cloth scp-end-${side}`}><Cloth power={greatPower(won ? 3 : 1)} folds={7} seed={side === 'l' ? 2 : 5} small={150} /></div>)}
      </div>
    </div>
  );
}
