/** The road's way in on a game's door: its name, and the faces of six decks to beat, ringed as far as your best road there went. */
import { Painting } from '../kit/face';
import { LEVEL_WORDS, type Deck, type Level } from '../types';
import { roadsOf } from './api';
import './road.css';

const LEVELS: Level[] = ['hard', 'regular'];

export function RoadWay({ game, decks, you, busy, onRoad }: { game: string; decks: readonly Deck[]; you: string; busy: boolean; onRoad: () => void }) {
  const { best, of = 6 } = roadsOf(game), level = LEVELS.find((l) => best[l]), far = level ? best[level]! : 0;
  const side = decks.find((d) => d.id === you)?.side, others = decks.filter((d) => d.id !== you && (!side || d.side !== side)), six = others.length ? Array.from({ length: of }, (_, i) => others[i % others.length]) : [];
  return (
    <button
      type="button" className="t-button t-learn t-road" disabled={busy} onClick={onRoad}
      title={`Six decks, one after the other. Out of each one you beat you take cards.${level ? ` Your best on ${LEVEL_WORDS[level]}: ${far} of ${of}.` : ''}`}
    >
      <b>Road</b>
      <span className="rd-far" aria-hidden>{six.map((deck, i) => <i key={i} data-is={i < far ? 'beaten' : undefined}><Painting art={deck.art} width={60}><b>{deck.name.charAt(0)}</b></Painting></i>)}</span>
    </button>
  );
}
