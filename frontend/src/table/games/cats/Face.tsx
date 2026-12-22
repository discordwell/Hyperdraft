/** One cat held up to be read, or small in a list: its picture on a card, and its number. */
import type { FaceProps } from '../../module';
import { Cat, Drawing, Num } from './Drawn';
import { Patch, Tag } from './Signs';
import type { CatCard } from './types';

const SIZE = { tiny: 0.42, hand: 0.72, unit: 1.1, large: 1.75 } as const;

export function Face({ card, size }: FaceProps<CatCard>) {
  const u = SIZE[size];
  return (
    <span className="cats-card" data-size={size} data-breed={card?.breed} style={{ '--u': u } as React.CSSProperties}>
      <span className="cats-card-floor" />
      {!card ? <Drawing name="blanket" u={u} style={{ left: '50%', top: '88%' }} />
        : card.key === 'points' ? <span className="cats-plate cats-card-points" style={{ '--h': `${u * 64}px` } as React.CSSProperties}><Num size={u * 44}>{card.number}</Num></span>
        : card.key === 'hedge' ? <><Drawing name="blanket" u={u * 0.9} style={{ left: '50%', top: '84%' }} /><span className="cats-plate cats-card-points" style={{ '--h': `${u * 34}px`, top: '66%' } as React.CSSProperties}><Num size={u * 24}>{card.number}</Num></span></>
        : card.kind === 'place' ? <Drawing name={card.key as 'couch'} u={u * 1.1} style={{ left: '50%', top: card.key === 'sunbeam' ? '50%' : '74%' }} />
          : <Cat k={card.key} pose="sit" u={u} live={false} first={size === 'large'} style={{ left: '50%', top: '88%' }} />}
      {card?.kind === 'cat' && <Tag r={u * 17} className="cats-card-tag" style={{}}>{card.number}</Tag>}
      {card?.kind === 'cat' && <Patch of={card.breed} size={Math.max(15, u * 34)} style={{ position: 'absolute', right: u * 7, top: u * 7 }} />}
      {card?.kind === 'cat' && size !== 'tiny' && size !== 'large' && <span className="cats-card-name">{card.name}</span>}
    </span>
  );
}
