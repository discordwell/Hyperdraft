/** The end of a road: how far it went, whom it beat and with what, and the deck that came of it. */
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { doorOf } from '../../routes';
import { Painting } from '../kit/face';
import type { GameModule } from '../module';
import type { Opening } from '../opening';
import { LEVEL_WORDS, type Board } from '../types';
import { beatenOf, roadOf, roads, type Road } from './api';
import { RoadCard, Rows } from './Cards';
import { Laid } from './Laid';
import { pilesOf } from './Take';

export function Over({ road, game, strip, opening: { busy, open } }: { road: Road; game: GameModule; strip: ReactNode; opening: Opening }) {
  const { decks, faces, record: [won], matches } = road, beaten = beatenOf(road), piles = useMemo(() => pilesOf('mine', road.cards, faces), [road.cards, faces]);
  const cards = useMemo(() => {
    const out: Board['cards'] = {};
    for (const { id, card } of piles) out[id] = faces[card];
    beaten.forEach(({ by }, i) => { if (by) out[`by/${i}`] = faces[by]; });
    return out;
  }, [piles, beaten, faces]);
  const last = road.stops[road.stops.length - 1], foe = decks[last.offers[last.matches[last.matches.length - 1].foe].deck];
  return (
    <Laid road={road} game={game} cards={cards} strip={strip}>
      <div className="rd-over" data-won={won === matches ? '' : undefined}>
        <header>
          <h1>{won === matches ? 'All six beaten' : `${foe.name} was too strong`}</h1>
          <p>{decks[road.deck].name} on {LEVEL_WORDS[road.level!]}: {won} of {matches}</p>
          <div className="t-ways">
            <button type="button" className="t-button t-main t-start" disabled={busy !== null} onClick={() => open('again', async () => ({ to: roadOf(await roads.begin(road.game, road.deck)) }))}>A new road</button>
            <Link className="t-button" to={doorOf(road.game)}>Other decks</Link>
          </div>
        </header>
        {beaten.length > 0 && (
          <ol className="rd-beaten" aria-label="Whom you beat, and with what">
            {beaten.map(({ offer, by }, i) => (
              <li key={i}><span className="rd-portrait"><Painting art={decks[offer.deck].art} width={160} focus="50% 20%" /></span><b>{decks[offer.deck].name}</b>{by && <RoadCard id={`by/${i}`} />}</li>
            ))}
          </ol>
        )}
        <section className="rd-made" aria-label="Your deck"><h2>Your deck</h2><Rows n={piles.length}>{piles.map((p) => <span key={p.id} className="rd-place"><RoadCard id={p.id} n={p.n} whose={p.whose ? decks[p.whose] : undefined} /></span>)}</Rows></section>
      </div>
    </Laid>
  );
}
