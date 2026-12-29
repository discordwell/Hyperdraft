/**
 * `/draft/<game>/run/<id>` of a game that has no `Run` of its own: the road, one deck through six others (`src/table/road.py`). The server's
 * page says where it stands, and this shows that part of it: whom to meet, the beaten deck lying open, the end. A match that is on has its own page.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { doorOf, playOf } from '../../routes';
import { useWikiHere, useWikiSoon } from '../../wiki/here';
import { TableError } from '../api';
import { Plain } from '../LoadGame';
import type { GameModule } from '../module';
import { useOpening, type Opening } from '../opening';
import { BookSign } from '../kit/icons';
import { MuteHere } from '../SoundSwitch';
import { beatenOf, dropRoad, handed, keepRoad, roads, type Road } from './api';
import { DeckArt } from './Cards';
import { Meet } from './Meet';
import { onRoad } from './Laid';
import { Over } from './Over';
import { Take } from './Take';
import './road.css';

const LATER = 'The server does not answer. Try again.';

export function RoadPage({ id, game }: { id: string; game: GameModule }) {
  const [road, setRoad] = useState<Road | null>(() => handed(id));
  const [wrong, setWrong] = useState<string | null>(null), [gone, setGone] = useState<string | null>(null);
  const first = useRef(road), opening = useOpening();
  useWikiSoon();
  const show = useCallback((next: Road) => {
    keepRoad(next);
    setRoad(next);
    setWrong(null);
  }, []);
  const look = useCallback(() => {
    roads.look(id).then(show, (e) => {
      if (!(e instanceof TableError && (e.status === 404 || e.status === 410))) return setWrong(LATER);
      dropRoad(game.id, id);
      setGone(e.message);
    });
  }, [id, game.id, show]);
  useEffect(() => (first.current ? keepRoad(first.current) : look()), [look]);
  const own = useMemo(() => onRoad(game), [game]);

  if (gone) return <Plain title={gone}><Link className="t-button t-main" to={doorOf(game.id)}>A new road</Link></Plain>;
  if (road?.phase === 'play') return <Navigate replace to={playOf(road.stops[road.stops.length - 1].matches.slice(-1)[0].match)} />;
  const head = (more?: ReactNode) => <Head game={game} road={road} wrong={wrong ?? (opening.failed ? LATER : null)} onAgain={road ? undefined : look}>{more}</Head>, strip = head();
  if (!road) return <>{strip}<span className="t-waiting rd-waiting" data-arriving="" aria-label="Loading" /></>;
  if (road.phase === 'take') return <Take key={road.stops.length} road={road} game={own} strip={strip} onGo={(swaps) => roads.take(road, swaps).then((next) => { show(next); return null; }, (e) => (e instanceof TableError && e.status < 500 ? e.message : LATER))} />;
  if (road.phase === 'over') return <Over road={road} game={own} strip={strip} opening={opening} />;
  return <Meet road={road} game={own} strip={head} opening={opening} />;
}
export type { Opening };

const SAYS: Partial<Record<Road['phase'], (road: Road) => string>> = {
  meet: ({ record: [won, lost] }) => (won + lost ? 'Whom do you meet next?' : 'Whom do you meet first?'),
  take: ({ takes }) => `Take up to ${takes} cards, each for one of yours`,
};

/** The frame's one line: the game, how far the road has come, what is to be done. */
function Head({ game, road, wrong, onAgain, children }: { game: GameModule; road: Road | null; wrong: string | null; onAgain?: () => void; children?: ReactNode }) {
  const wiki = useWikiHere();
  return (
    <header className="t-strip rd-head" data-said="">
      <Link className="t-strip-name" to={doorOf(game.id)} aria-label={`Back to ${game.name}`}><svg viewBox="0 0 10 16" width=".5em" height=".8em" aria-hidden><path d="M8.2 1.8L2 8l6.2 6.2" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg> {game.name}</Link>
      {road && <Track road={road} game={game} />}
      <span className="t-strip-said" role={wrong ? 'alert' : undefined}>{wrong ?? (road && SAYS[road.phase]?.(road))}</span>
      {wrong && onAgain && <button type="button" className="t-button" onClick={onAgain}>Try again</button>}
      {children}
      <MuteHere game={game.id} />
      {game.wiki && <button type="button" className="t-icon" aria-label="Wiki" title="Wiki" data-opens="wiki" onPointerEnter={wiki.ready} onClick={() => wiki.open()}><BookSign /></button>}
    </header>
  );
}

/** Six places, with those that were beaten in them, and the matches that may be lost. */
function Track({ road, game }: { road: Road; game: GameModule }) {
  const beaten = beatenOf(road), [won, lost] = road.record;
  return (
    <span className="rd-track">
      <span className="rd-stops" role="img" aria-label={`${won} of ${road.matches} decks beaten`} data-say={`${won} of ${road.matches} decks beaten`}>
        {Array.from({ length: road.matches }, (_, i) => {
          const deck = beaten[i] && road.decks[beaten[i].offer.deck];
          return <i key={i} data-is={deck ? 'beaten' : i === won && road.phase !== 'over' ? 'now' : undefined}>{deck && <DeckArt deck={deck} game={game} />}</i>;
        })}
      </span>
      <span className="rd-lost" role="img" aria-label={`${lost} of ${road.losses} matches lost`} data-say={`${lost} of ${road.losses} matches lost. With the ${road.losses === 2 ? 'second' : 'last'} the road is over.`}>
        {Array.from({ length: road.losses }, (_, i) => <svg key={i} viewBox="0 0 20 20" data-is={i < lost ? 'lost' : undefined} aria-hidden><path d="M5 5l10 10M15 5L5 15" /></svg>)}
      </span>
    </span>
  );
}
