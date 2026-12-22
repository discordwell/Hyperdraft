/** A card where it is not a thing on the board: in the hand, in a pile, held up to be read. */
import type { FaceProps } from '../../module';
import { Painting } from '../../kit';
import { Lit, Pane, useScale } from './Pane';
import { Gem } from './Gem';
import { Effects, Mark } from './signs';
import type { Edge, Shape } from './paint/pane';
import { known, type Card } from './types';

export const shapeOf = (card: Card): Shape => (card.kind === 'minion' ? 'pane' : card.kind === 'weapon' ? 'plate' : 'round');

/** Its words, and what it has counted by now where it counts what the table does not show. */
export const wordsOf = (card: Card): string => (card.count === undefined ? card.text : `${card.text} (This match: ${card.count})`);

export function Back({ edge = 'cool' }: { edge?: Edge }) {
  const k = useScale();
  return <Lit job={{ what: 'back', edge, w: Math.round(44 * k), h: Math.round(58 * k) }} className="hs-back" />;
}

/** What it does when burned, as a stone, or as a trap: a tab on its edge. */
export function Tabs({ card }: { card: Card }) {
  return (
    <span className="hs-tabs">
      {card.ember !== null && <span className="hs-tab" data-tab="ember"><Mark sign="flame" /><Effects text={card.ember} most={1} /></span>}
      {card.glow !== null && <span className="hs-tab" data-tab="glow"><Mark sign="lamp" /></span>}
      {card.trap !== null && <span className="hs-tab" data-tab="trap"><Mark sign="jaws" /></span>}
    </span>
  );
}

/** A card of the hand: a minion is a pane, a spell a round, a weapon a plate. `id` ties its numbers to the board. */
export function Held({ id, card, edge = 'warm' }: { id?: string; card: Card; edge?: Edge }) {
  const at = (path: string, n: number | undefined) => (id ? { of: `${id}.${path}` } : { n });
  return (
    <span className="hs-card" data-kind={card.kind}>
      <Pane art={card.art} shape={shapeOf(card)} edge={edge} />
      {card.trap === null && card.kind !== 'hero' && (
        <Gem kind="mana" {...at('cost', card.kind === 'power' ? card.power_cost : card.cost)} good="down" floats={false} className="hs-cost" label="Mana"
          printed={card.printed_cost} />
      )}
      {card.kind === 'spell' && card.trap === null && <span className="hs-plate"><Effects text={card.in_play} count={card.count} /></span>}
      {card.attack !== undefined && card.kind !== 'hero' && <Gem kind="attack" {...at('attack', card.attack)} floats={false} className="hs-attack" label="Attack" />}
      {card.health !== undefined && card.kind !== 'hero' && <Gem kind="health" {...at('health', card.health)} floats={false} className="hs-health" label={card.kind === 'weapon' ? 'Uses' : 'Health'} />}
      <Tabs card={card} />
    </span>
  );
}

/** The painting, whole. Beside it stand its words, or under it when it is held up on its way to the table. */
function Large({ card }: { card: Card }) {
  return (
    <span className="hs-large" data-kind={card.kind}>
      <span className="hs-canvas"><Painting art={card.art} width={300} /></span>
      {card.trap === null && card.kind !== 'hero' && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" />}
      {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" quiet={card.kind === 'hero'} />}
      <Gem kind="armor" n={card.armor} className="hs-armor" quiet label="Armor" />
      {card.health !== undefined && <Gem kind="health" n={card.health} most={card.max_health} className="hs-health" />}
      <span className="hs-scroll"><b>{card.name}</b>{wordsOf(card)}</span>
    </span>
  );
}

export function Face({ card, size }: FaceProps<Card>) {
  if (!known(card)) return <Back />;
  if (size === 'large') return <Large card={card} />;
  return <Held card={card} />;
}
