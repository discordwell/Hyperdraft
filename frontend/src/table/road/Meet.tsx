/** Two decks to choose between: each with its painting, what is worth taking out of it, and what it has taken itself. */
import { useMemo, useState, type ReactNode } from 'react';
import { playOf } from '../../routes';
import { Sheet } from '../kit/Sheet';
import type { GameModule } from '../module';
import type { Opening } from '../opening';
import { LEVEL_WORDS, type Board, type Level } from '../types';
import { neverWalked, roads, type Road } from './api';
import { DeckArt, pilesOf, RoadCard } from './Cards';
import { Laid } from './Laid';

const LEVELS = Object.keys(LEVEL_WORDS) as Level[];

export function Meet({ road, game, strip, opening: { busy, open } }: { road: Road; game: GameModule; strip: (more: ReactNode) => ReactNode; opening: Opening }) {
  const { offers, matches } = road.stops[road.stops.length - 1];
  const took = useMemo(() => offers.map((offer, i) => pilesOf(`took/${i}`, offer.took, road.faces)), [offers, road.faces]);
  const gone = useMemo(() => offers.map((offer, i) => pilesOf(`lost/${i}`, (offer.lost ?? []).map((c) => [c, null] as const), road.faces)), [offers, road.faces]);
  const mine = useMemo(() => pilesOf('mine', road.cards, road.faces), [road.cards, road.faces]);
  const best = useMemo(() => offers.map((offer, i) => pilesOf(`best/${i}`, (offer.best ?? []).map((c) => [c, null] as const), road.faces)), [offers, road.faces]);
  const cards = useMemo(() => {
    const out: Board['cards'] = {};
    for (const { id, card } of [...best, ...took, ...gone, mine].flat()) out[id] = road.faces[card];
    return out;
  }, [best, took, gone, mine, road.faces]);
  const [first] = useState(neverWalked);
  const [seen, setSeen] = useState(false), you = road.decks[road.deck];
  const yours = (
    <button type="button" className="t-button rd-yours-way" data-opens="yours" aria-label="Your deck" title="Your deck" onClick={() => setSeen((is) => !is)}>
      <span className="rd-portrait"><DeckArt deck={you} game={game} /></span><span>Your deck</span>
    </button>
  );
  const play = (foe: number, level?: Level) => open(`${foe} ${level}`, async () => ({ to: playOf((await roads.play(road, foe, level)).match) }));
  return (
    <Laid road={road} game={game} cards={cards} strip={strip(yours)}>
      <div className="rd-meet">
        {offers.map((offer, i) => {
          const deck = road.decks[offer.deck], lost = matches.some((m) => m.foe === i && m.won === false);
          return (
            <section key={offer.deck} className="rd-offer" aria-label={deck.name}>
              <div className="rd-offer-art" aria-hidden><DeckArt deck={deck} game={game} large /></div>
              <header><h2>{deck.name}</h2>{lost && <em>You lost to it</em>}{(deck.across || deck.line) && <p>{deck.across || deck.line}</p>}</header>
              <div className="rd-offer-cards">
                {!!best[i].length && <div className="rd-best"><h3>Worth taking</h3><div>{best[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} whose={offer.lies && road.decks[offer.lies.deck]} />)}</div></div>}
                {!!took[i].length && <div className="rd-took" data-many={took[i].length > 6 ? '' : undefined}><h3>It took</h3><div>{took[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} whose={road.decks[p.whose!]} />)}</div></div>}
                {!!gone[i].length && <div className="rd-took rd-gone"><h3>Weaker without these</h3><div>{gone[i].map((p) => <RoadCard key={p.id} id={p.id} n={p.n} />)}</div></div>}
              </div>
              <div className="t-ways">
                {road.level
                  ? <button type="button" className="t-button t-main t-start" disabled={busy !== null} onClick={() => play(i)}>Play</button>
                  : LEVELS.map((l) => <button key={l} type="button" className="t-button t-main t-start" disabled={busy !== null} onClick={() => play(i, l)}>{LEVEL_WORDS[l]}</button>)}
              </div>
            </section>
          );
        })}
        {first && <p className="rd-first">Six decks to beat. Out of each one you beat you take cards.</p>}
      </div>
      {seen && (
        <Sheet title="Your deck" onClose={() => setSeen(false)} className="rd-yours" opened="yours">
          <div className="rd-yours-cards">{mine.map((p) => <RoadCard key={p.id} id={p.id} n={p.n} whose={p.whose ? road.decks[p.whose] : undefined} />)}</div>
        </Sheet>
      )}
    </Laid>
  );
}
