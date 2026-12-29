/** The door: the Pokémon of the deck that is chosen stands on the court as it will at the table, large, and breathes. A new one comes down with the
 * sound it has there. While its deck is pointed at, the five cards that make that deck open out of it, towards the middle of the court. */
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { say } from '../../audio';
import { Painting } from '../../kit';
import type { Deck } from '../../types';
import { comeDown } from './Lands';
import { ahead } from './pictures';
import { Back, COLOURS } from './signs';
import { still } from './strikes';
import type { Type } from './types';

/** What the face of each deck is. */
const TYPES: Record<string, Type> = { Charizard: 'Darkness', 'Chien-Pao': 'Water', Miraidon: 'Lightning', Gardevoir: 'Psychic', Dragapult: 'Dragon', Festival: 'Grass' };
export const typeOfDeck = (id: string): Type => TYPES[id] ?? 'Colorless';
const WIDE = 360, FAN = 200;
const DOWN_MS = 230;

export function Leader({ deck: chosen, free = false, shown, yours }: { deck: Deck; free?: boolean; shown: Deck | null; yours: boolean }) {
  const deck = free ? null : chosen;
  const stands = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), was = useRef(deck?.id);
  const type = typeOfDeck(deck?.id ?? ''), seen = useRef(shown);
  if (shown) seen.current = shown; // it closes as it was
  const { current: fan } = seen;
  useLayoutEffect(() => {
    if (was.current === deck?.id) return;
    was.current = deck?.id;
    if (!deck) return;
    const mon = stands.current!, pan = yours ? -0.35 : 0.35, moves = !still() && typeof mon.animate === 'function';
    say('lands', { after: moves ? DOWN_MS / 1000 : 0, pan });
    say(`cast${type}`, { after: (moves ? DOWN_MS : 0) / 1000 + 0.12, pan, gain: -9 });
    if (!moves) return;
    mon.animate([{ transform: 'translateY(-16%) scale(1.07)', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'none' }], { duration: DOWN_MS, easing: 'cubic-bezier(.5,0,.9,.6)' });
    const lands = setTimeout(() => layer.current && comeDown(layer.current, mon, type, true), DOWN_MS);
    return () => clearTimeout(lands);
  }, [deck, type, yours]);
  useEffect(() => { // what opens is there when it does
    const soon = setTimeout(() => void deck?.makes?.forEach((art) => void ahead(art, FAN)), 1200);
    return () => clearTimeout(soon);
  }, [deck]);
  return (
    <div className="pk-leader" data-who={yours ? 'you' : 'foe'} data-open={shown ? '' : undefined} style={{ '--type': COLOURS[type] } as CSSProperties}>
      <i className="pk-disc" />
      <div ref={stands} className="pk-leader-stands" data-crosses={yours ? 'you' : 'foe'}><div className="pk-stand">{deck ? <Painting key={deck.id} art={deck.art} width={WIDE} /> : <Back />}</div></div>
      {!!fan?.makes?.length && <div className="pk-five" aria-hidden>{fan.makes.map((art, i) => <span key={art} style={{ '--i': i } as CSSProperties}><Painting art={art} width={FAN} /></span>)}</div>}
      <div ref={layer} className="pk-lands" />
    </div>
  );
}
