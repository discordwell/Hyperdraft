/** Two decks to choose between: each with its painting, what is worth taking out of it, and what it has taken itself. */
import { useMemo, type ReactNode } from 'react';
import { playOf } from '../../routes';
import { Painting } from '../kit/face';
import type { GameModule } from '../module';
import type { Opening } from '../opening';
import { LEVEL_WORDS, type Board, type Level } from '../types';
import { roads, type Road } from './api';
import { RoadCard } from './Cards';
import { Laid } from './Laid';

const LEVELS = Object.keys(LEVEL_WORDS) as Level[];

export function Meet({ road, game, strip, opening: { busy, open } }: { road: Road; game: GameModule; strip: ReactNode; opening: Opening }) {
  const { offers, matches } = road.stops[road.stops.length - 1];
  const cards = useMemo(() => {
    const out: Board['cards'] = {};
    offers.forEach((offer, i) => {
      offer.best?.forEach((card, n) => { out[`best/${i}/${n}`] = road.faces[card]; });
      offer.took.forEach(([card], n) => { out[`took/${i}/${n}`] = road.faces[card]; });
    });
    return out;
  }, [offers, road.faces]);
  const play = (foe: number, level?: Level) => open(`${foe} ${level}`, async () => ({ to: playOf((await roads.play(road, foe, level)).match) }));
  return (
    <Laid road={road} game={game} cards={cards} strip={strip}>
      <div className="rd-meet">
        {offers.map((offer, i) => {
          const deck = road.decks[offer.deck], lost = matches.some((m) => m.foe === i && m.won === false);
          return (
            <section key={offer.deck} className="rd-offer" aria-label={deck.name}>
              <div className="rd-offer-art" aria-hidden><Painting art={deck.art} width={1280} focus="50% 20%" /></div>
              <header><h2>{deck.name}</h2>{deck.line && <p>{deck.line}</p>}{lost && <em>You lost to it</em>}</header>
              <div className="rd-offer-cards">
                {!!offer.best?.length && <div className="rd-best"><h3>Worth taking</h3><div>{offer.best.map((_, n) => <RoadCard key={n} id={`best/${i}/${n}`} />)}</div></div>}
                {!!offer.took.length && <div className="rd-took" data-many={offer.took.length > 6 ? '' : undefined}><h3>It took</h3><div>{offer.took.map(([, whose], n) => <RoadCard key={n} id={`took/${i}/${n}`} whose={road.decks[whose]} />)}</div></div>}
              </div>
              <div className="t-ways">
                {road.level
                  ? <button type="button" className="t-button t-main t-start" disabled={busy !== null} onClick={() => play(i)}>Play</button>
                  : LEVELS.map((l) => <button key={l} type="button" className="t-button t-main t-start" disabled={busy !== null} onClick={() => play(i, l)}>{LEVEL_WORDS[l]}</button>)}
              </div>
            </section>
          );
        })}
      </div>
    </Laid>
  );
}
