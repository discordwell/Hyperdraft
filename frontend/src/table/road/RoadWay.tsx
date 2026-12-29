/** The road's way in on a game's door: its name, and the faces of six decks to beat, ringed as far as your best road there went. */
import type { GameModule } from '../module';
import { LEVEL_WORDS, type Deck, type Level } from '../types';
import { roadsOf } from './api';
import { DeckArt } from './Cards';
import { useTold } from '../YourRecord';
import './road.css';

const LEVELS: Level[] = ['hard', 'regular'];

export function RoadWay({ game, decks, you, busy, onRoad }: { game: GameModule; decks: readonly Deck[]; you: string; busy: boolean; onRoad: () => void }) {
  const { best, of = 6 } = roadsOf(game.id), level = LEVELS.find((l) => best[l]), far = level ? best[level]! : 0;
  const own = decks.find((d) => d.id === you), others = decks.filter((d) => d !== own && (d.side == null || d.side !== own?.side)), six = others.length ? Array.from({ length: of }, (_, i) => others[i % others.length]) : [];
  const { own: told, mouse, label } = useTold<HTMLButtonElement>(); // two of three newcomers could not tell what it is: a `title` comes late to a mouse and never to a finger (2026-12-29)
  return (<>
    <button ref={told} {...mouse}
      type="button" className="t-button t-learn t-road" disabled={busy} onClick={onRoad}
      data-tells={`Six decks, one after the other. Out of each one you beat you take cards.${level ? ` Your best on ${LEVEL_WORDS[level]}: ${far} of ${of}.` : ''}`}
    >
      <b>Road</b>
      <span className="rd-far" aria-hidden>{six.map((deck, i) => <i key={i} data-is={i < far ? 'beaten' : undefined}><DeckArt deck={deck} game={game} /></i>)}</span>
    </button>{label}
  </>);
}
