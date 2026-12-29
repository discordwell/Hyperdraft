/** A card: what it is, standing in its own light, what it costs as things, and its numbers. */
import type { CSSProperties } from 'react';
import type { FaceProps } from '../../module';
import { useMaybePlay } from '../../here';
import { Picture, Price, Sign } from './art';
import { MOBS, STUFFS, known, type Mats, type McBoard, type McCard } from './board';

/** Where a long word may be parted when the next card of the hand leaves it too little room. */
const parted = (name: string): string => name.replace(/(?<=Reinforce|Sangro|Carno|Skin|Hero)(?=ments|mancer|phage|walker|brine)/, '\u00AD');

export function Face({ id, card, size }: FaceProps<McCard>) {
  const play = useMaybePlay();
  if (!known(card)) return <div className="mc-card mc-back"><div className="mc-card-in"><Picture of="Chest" /></div></div>;
  const have = (play?.board as McBoard | undefined)?.you.materials;
  const lack: Mats | undefined = size === 'hand' && have && card.cost
    ? Object.fromEntries(STUFFS.map((s) => [s, Math.max(0, (card.cost![s] ?? 0) - have[s])])) : undefined;
  const signs = card.keywords.filter((k) => k !== 'Bed');
  return (
    <div className="mc-card" data-kind={card.kind} data-size={size} data-refused={size === 'hand' && play?.notes?.at === `thing:${id}` ? '' : undefined}>
      <div className="mc-card-in">
        <div className="mc-card-art"><Picture of={card.name} /></div>
        {card.cost && <span className="mc-card-cost"><Price of={card.cost} lack={lack} /></span>}
        {signs.length > 0 && <span className="mc-card-signs">{signs.map((k) => <Sign key={k} of={k} />)}</span>}
        <span className="mc-card-name" data-long={card.name.length > 13 ? '' : undefined} style={{ '--long': Math.max(...card.name.split(',')[0].split(/[\s-]/).map((w) => w.length)) } as CSSProperties}><span>{parted(card.name.split(',')[0])}<i>{card.name.slice(card.name.split(',')[0].length)}</i></span></span>
        <span className="mc-card-plate">
          {MOBS.has(card.kind) && <span className="mc-num" data-is="attack"><Sign of="sword" />{card.attack}</span>}
          {card.health !== undefined && card.kind !== 'player' && <span className="mc-num" data-is="health"><Sign of="heart" />{card.health}</span>}
        </span>
      </div>
    </div>
  );
}
