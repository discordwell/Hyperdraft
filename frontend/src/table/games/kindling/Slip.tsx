/** A card: a small photograph on paper, with the light it gives when it is fed, and for a creature its paw and its heart. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Painting } from '../../kit';
import { toReader } from '../../kit/sides';
import type { FaceProps } from '../../module';
import { Bead, HauntSign, Heart, Paw } from './signs';
import type { Card } from './types';
import { cover } from './warm';

export function Back() {
  return <span className="kin-slip" data-back=""><i /></span>;
}

/** Wherever a card is made anew (it comes back to the hand, it rises to be read), its photograph is there with the first picture of it. */
function Photo({ art, width }: { art: string | undefined; width: number }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const img = own.current?.querySelector('img');
    return img ? cover(img) : undefined;
  }, [art, width]);
  return <span ref={own} className="kin-photo"><Painting art={art} width={width} /></span>;
}

export function Slip({ card, size }: FaceProps<Card>) {
  if (!card?.name) return <Back />;
  const paws = card.attacks ?? [];
  const hit = paws[paws.length - 1];
  const creature = card.kind === 'creature';
  const beads = card.lights ?? card.gives ?? [];
  return (
    <span className="kin-slip" data-size={size} data-kind={card.kind} style={{ '--n': beads.length } as CSSProperties}>
      <Photo art={card.art} width={size === 'large' ? 480 : size === 'tiny' ? 120 : 280} />
      {size === 'large' && <span className="kin-slip-name">{card.name}</span>}
      {size === 'large' && <span className="kin-slip-text">{toReader(card)}</span>}
      <span className="kin-slip-side">
        {creature && <span className="kin-slip-heart"><Heart share={(card.health ?? 1) / (card.full_health ?? card.health ?? 1)}>{card.health}</Heart></span>}
        {card.kind === 'ghost' && card.haunt && <span className="kin-slip-heart"><HauntSign name={card.haunt.name} /></span>}
        {creature && hit && <span className="kin-slip-paw"><Paw cost={hit.cost} has={card.lights?.length ?? hit.cost}>{hit.damage ?? '?'}</Paw></span>}
        <span className="kin-beads">{beads.slice(0, 6).map((l, i) => <Bead key={i} of={l} />)}</span>
      </span>
    </span>
  );
}
