/** A card: its painting, square and whole, with its price at the head and what the boat is worth at its side. */
import { Painting, pic } from '../../kit';
import type { FaceProps } from '../../module';
import { Back } from './Back';
import type { Card } from './board-state';
import { hullOf, hullUrl } from './scene/hulls';
import { Chart, Plate, Price, Reach } from './signs';

const LARGE = 300;
const asked = new Set<string>();
/** Fetches the large paintings of these cards, so that one that is held up is not blank at first. */
export function fetchPaintings(cards: Record<string, Card>): void {
  for (const { art } of Object.values(cards)) {
    if (typeof art !== 'string' || asked.has(art)) continue;
    asked.add(art);
    new Image().srcset = `${pic(art, LARGE)} 1x, ${pic(art, LARGE * 2)} 2x`;
  }
}

/** The boat itself, sharp, in the water she is made for: one picture wherever the card is seen, in the hand, taken up and read, and the same boat then swims in the sea. A
 * painting blurred behind a pale model made four cards of five look alike, and pointed at the card showed another picture (three who had never seen the game, 2026-12-29).
 * Her stern is under the numbers at the left, and what the next card covers is her bow. */
function Swims({ card, whole }: { card: Card; whole: boolean }) {
  const hull = hullOf(card), high = hull.h / hull.w, wide = Math.min(whole ? 0.9 : 1.16, Math.max(0.8, 0.5 / high)), flies = !!card.keys?.includes('Aircraft'), up = card.floor === 0;
  const at = up ? 0.56 - (flies ? 0.12 : 0) : 0.47; // where her waterline lies on the card, or below it her middle
  return (
    <span className="dp-face-boat" data-lies={flies ? 'over' : up ? 'on' : (card.floor ?? 4) > 3 ? 'deep' : 'under'}>
      <img src={hullUrl(hull)} alt="" draggable={false} style={{ width: `${100 * wide}%`, left: `${whole ? 7 : wide > 0.9 ? 11 : 20}%`, top: `${100 * (at - (up && !flies ? hull.line : hull.mid) * high * wide)}%` }} />
    </span>
  );
}

export function Face({ card, size }: FaceProps<Card>) {
  if (typeof card?.art !== 'string') { // a shape in the dark, or a card a preview cannot know yet
    return (
      <div className="dp-face" data-size={size} data-back="">
        {card?.kind !== 'dark' && <Back />}
        {card?.kind === 'dark' && <svg viewBox="0 0 100 100" aria-hidden><path d="M8 52C12 44 26 42 40 42L42 34H56L58 42C74 43 86 46 92 52C84 60 70 62 50 62S14 60 8 52Z" fill="#020b13" /></svg>}
        {card?.kind === 'dark' && card.paid && <span className="dp-face-price"><Price of={card.paid} /></span>}
      </div>
    );
  }
  const price: readonly [number, number] = card.price ?? card.paid ?? [card.torpedoes ?? 0, card.sonar ?? 0];
  const floats = card.kind === 'boat' || card.kind === 'mine';
  const large = size === 'large';
  return (
    <div className="dp-face" data-size={size} data-kind={card.kind}>
      {/* What stands there until the painting has come: a boat has its hull, which the page fetched at the start. */}
      {card.kind === 'boat' ? <Swims card={card} whole={large} /> : <>
        {size !== 'tiny' && <span className="dp-face-behind">{floats ? <img src={hullUrl(hullOf(card))} alt="" /> : <Chart />}</span>}
        <Painting art={card.art} width={large ? LARGE : size === 'tiny' ? 60 : 170} />
      </>}
      {!card.flagship && <span className="dp-face-price"><Price of={price} /></span>}
      {floats && (
        <span className="dp-face-worth">
          {card.kind === 'boat' && <Plate is="power">{card.power ?? 0}</Plate>}
          <Plate is="hull" max={card.hull}>{card.left ?? card.hull ?? 0}</Plate>
        </span>
      )}
      {floats && <Reach top={card.top} floor={card.floor} />}
      <span className="dp-face-name">{card.name}</span>
    </div>
  );
}
