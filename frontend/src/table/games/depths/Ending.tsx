/**
 * The last page: a boat comes alongside, so near that only her flank is seen, and what there is to say is painted on it. Won, it is
 * yours, come up wet into the light; lost, it is what lies on the ground.
 */
import type { CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import type { DepthsBoard } from './board-state';
import { Face } from './Face';
import { hullOf, hullUrl } from './scene/hulls';
import './ending.css';

/** She lies low, under the boats that are left; where the winner's Flagship is that deep itself, she lies above it. */
const above = ({ you, cards }: DepthsBoard) => (cards[you.flagship]?.depth ?? 0);

export function Ending({ won, words, cause, told, did, story, record, again, decks, back, board }: EndingProps<DepthsBoard>) {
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
            {told && !did && <p className="dp-end-told">{told}</p>}
          </div>
          {story}
          <div className="dp-end-ways">{again}{decks}{back}{record}</div>{/* the signs at the end of the row: under it, their words lay on the big button (Y10, 2026-12-29) */}
        </div>
      </div>
      <i className="dp-end-silt" aria-hidden />
    </div>
  );
}
