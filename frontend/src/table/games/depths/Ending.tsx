/**
 * The last page: a boat comes alongside, so near that only her flank is seen, and what there is to say is painted on it. Won, it is
 * yours, come up wet into the light; lost, it is what lies on the ground.
 */
import { useEffect, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import type { DepthsBoard } from './board-state';
import { goAgain } from './descent';
import { Face } from './Face';
import { hullOf, hullUrl } from './scene/hulls';
import { beginsAt, measure } from './scene/layout';
import { grainOf, seaOf } from './scene/paint';
import './ending.css';

/** She lies low, under the boats that are left; where the winner's Flagship is that deep itself, she lies above it. */
const above = ({ you, cards }: DepthsBoard) => (cards[you.flagship]?.depth ?? 0);

function leavesFor(end: HTMLElement, { you, foe, cards }: DepthsBoard): void {
  const m = measure(window.innerWidth, window.innerHeight);
  goAgain(end, seaOf(m, 0, grainOf(m)).done, ([['you', you.flagship], ['foe', foe.flagship]] as const).map(([who, id]) => {
    const hull = hullOf(cards[id]);
    return { url: hullUrl(hull), high: hull.h / hull.w, ...beginsAt(m, who, hull) };
  }));
}

export function Ending({ won, words, cause, told, did, story, record, again, decks, back, board, table }: EndingProps<DepthsBoard>) {
  useEffect(() => { // the water of the next match, painted before anybody presses
    const m = measure(window.innerWidth, window.innerHeight);
    const timer = setTimeout(() => void seaOf(m, 0, grainOf(m)), 900);
    return () => clearTimeout(timer);
  }, []);
  const card = did?.card, floats = card?.kind === 'boat' || card?.kind === 'mine';
  return (
    <div className="dp-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-deep={won ? above(board) : undefined}>
      <div className="dp-end-boat">
        <div className="dp-end-flank" aria-hidden />
        <h2 className="dp-end-words" style={{ '--n': words.length > 8 ? words.length : 7 } as CSSProperties}>{words}</h2>
        <i className="dp-end-water" aria-hidden />
        <div className="dp-end-side">
          <div className="dp-end-why">
            {did && card && (floats
              ? <span className="dp-end-mark" role="img" aria-label={card.name} data-theirs={won === false ? '' : undefined} style={{ '--of': `url("${hullUrl(hullOf(card))}")`, aspectRatio: `${hullOf(card).w} / ${hullOf(card).h}` } as CSSProperties} />
              : <span className="dp-end-card"><Face id={did.id} card={card} size="hand" /></span>)}
            <p>{cause}</p>
            {told && !did && !String(cause).includes(' by ') && <p className="dp-end-told">{told}</p>}
          </div>
          {story}
          <div
            className="dp-end-ways"
            onClickCapture={(e) => { // the next match begins in the same sea; a road leads to another page
              const end = (e.target as Element).closest<HTMLElement>('.dp-end');
              if (end && (e.target as Element).closest('.t-end-again:not([disabled], [aria-disabled=true])') && !table.page?.run) leavesFor(end, board);
            }}
          >{again}{decks}{back}{record}</div>{/* the signs at the end of the row: under it, their words lay on the big button (Y10, 2026-12-29) */}
        </div>
      </div>
      <i className="dp-end-silt" aria-hidden />
    </div>
  );
}
