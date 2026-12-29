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
import { fetchAhead } from './ahead';
import { closeFore, leaveFore, openFore } from './fore';
import { leaderOf } from './Front';
import { Cloth, greatPower } from './Reveal';
import { known, sideOf, type Scp } from './types';
import './ending.css';

/** How wide the words stand, in letters of a middling width. */
const wideness = (words: string) => [...words].reduce((sum, c) => sum + (/[mwMWNO]/.test(c) ? 1.4 : /[ filtj'.]/.test(c) ? 0.6 : 1), 0);

/** ms after the page has come: the first picture is on its nail, and the next after it; many hang faster. */
const HANGS = { first: 700, next: 210, all: 1300 } as const;
/** What the winner has won, one picture after the other on the bare wall (2026-12-24: "your loot is worth 9 points", and none of it was there). */
function Loot({ board, whose, seen }: Pick<EndingProps<Scp>, 'board' | 'seen'> & { whose: 'you' | 'foe' }) {
  const won = board[whose].won.filter((id) => known(board.cards[id])), n = won.length, next = Math.min(HANGS.next, HANGS.all / n);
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

/** How it ended for whoever looks: what the light on the leader is, and which stage they stand on. */
type How = 'away' | 'locked' | 'robbed' | 'burned' | 'caught';
const howOf = (won: boolean | null, side: string, cause: string | undefined): How | undefined => (won === null ? undefined
  : side === 'thieves' ? (won ? 'away' : cause === 'burned out' ? 'burned' : 'caught') : won ? 'locked' : 'robbed');

const painted = import.meta.glob<string>('./ends/*.webp', { eager: true, query: '?url', import: 'default' });
/** Where it ends, painted. `sees`: a page higher than wide shows a part of it only, so far across. `low`: px of its upper edge that a phone held sideways leaves out.
 *  Who led the thieves stands in it: `feet`, in hundredths of the painting across and down, and how high they are, and `thin`, the same on a page higher than wide. Who leads the
 *  guards is painted to the hip only, and stands in front of it. */
interface Stage { src: string; sees: number; low: number; feet?: [number, number, number]; thin?: [number, number, number] }
const STAGES: Record<How, Stage> = {
  away: { src: painted['./ends/got-away.webp'], sees: 0.56, low: 58, feet: [22, 64.5, 47], thin: [39.5, 62, 31] },
  burned: { src: painted['./ends/burned-out.webp'], sees: 0.1, low: 108, feet: [13.5, 75, 58], thin: [15.5, 70, 34] },
  caught: { src: painted['./ends/caught.webp'], sees: 0.1, low: 56, feet: [26, 68, 43], thin: [23, 57, 30] },
  locked: { src: painted['./ends/locked-up.webp'], sees: 0.62, low: 70 },
  robbed: { src: painted['./ends/robbed.webp'], sees: 0.94, low: 20 },
};
/** Fetched as soon as the match is over: the last page comes two seconds later. */
export const fetchStage = (won: boolean | null, side: string, cause: string | undefined) => {
  const how = howOf(won, side, cause);
  if (how) void fetchAhead(STAGES[how].src);
};

export function Ending({ won, words, cause, told, did, story, record, again, decks, back, board, table, seen }: EndingProps<Scp>) {
  const winner = won === null ? 'none' : (sideOf(board, 'guards') === 'you') === won ? 'guards' : 'thieves';
  const busy = !!(again.props as { busy?: boolean }).busy, went = useRef(false);
  useEffect(() => { // the next match begins behind the same curtain as one from the door
    if (busy) closeFore([leader, leaderOf(table.page?.decks.foe.id)]);
    else if (went.current && document.querySelector('.t-end-failed')) openFore();
    else if (went.current) leaveFore();
    went.current = busy;
  }, [busy]);
  // Also when it is lost: "10 points", and nobody could tell of what (2026-12-29).
  const whose = won ? 'you' : 'foe', loot = won !== null && board[whose].won.length > 0 && (won || /^(stolen|locked up)$/.test(table.over?.cause ?? ''));
  const how = howOf(won, board.you.side, table.over?.cause), leader = leaderOf(table.page?.decks.you.id);
  const stage = how && STAGES[how], inIt = !!stage?.feet, [x, y, tall] = stage?.feet ?? [], [tx, ty, thin] = stage?.thin ?? [];
  const stands = leader && how && <div className="scp-end-leader" aria-hidden><img src={leader.src} alt="" draggable={false} data-turned={leader.right ? undefined : ''} style={{ '--under': inIt ? 0 : 1 - (leader.over ?? 1) } as CSSProperties} /></div>;
  return (
    <div className="scp-end" data-winner={winner} data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-loot={loot ? '' : undefined} data-how={how} data-stage={stage ? (inIt ? 'in' : 'behind') : undefined}>
      <div className="scp-end-room">
        {stage && (
          <div className="scp-end-stage" style={{ '--x': `${x}%`, '--y': `${y}%`, '--tall': `${tall}%`, '--thin-x': `${tx}%`, '--thin-y': `${ty}%`, '--thin': `${thin}%`, '--sees': stage.sees, '--low': `${stage.low}px` } as CSSProperties}>
            <img src={stage.src} alt="" draggable={false} />{inIt && stands}
          </div>
        )}
        <div className="scp-end-wall">
          <h2 style={{ '--n': wideness(words) } as CSSProperties}>{words}</h2>
          <p className="scp-end-cause">{cause}</p>
          {loot && <Loot board={board} whose={whose} seen={seen} />}
          {story ?? (told && <div className="scp-end-told">{did && known(did.card) && <span><Face id={did.id} card={did.card} size="unit" /></span>}<p>{told}</p></div>)}
          <div className="scp-end-ways">{again}{decks}{back}</div>
          {record}
        </div>
        {!inIt && stands}
        {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-end-cloth scp-end-${side}`}><Cloth power={greatPower(won ? 3 : 1)} folds={7} seed={side === 'l' ? 2 : 5} small={150} /></div>)}
      </div>
    </div>
  );
}
