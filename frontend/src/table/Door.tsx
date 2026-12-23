/** `/draft/<game>`: a game's door. The even first match is picked already, so one press plays; any two decks can be. */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { late } from '../anew';
import { DRAFT, playOf } from '../routes';
import { isOldGame } from '../shelf/openMatch';
import { gamesHere } from './ahead';
import { table as server } from './api';
import { Dressed, Plain, Waiting, useGameModule } from './LoadGame';
import { dealLesson } from './lesson';
import { introSeen, keepPicked, lastPicked, leftMatches, lessonAt } from './memory';
import type { GameModule } from './module';
import { NOT_OPENED, useOpening } from './opening';
import { LEVEL_WORDS, type Deck, type GameOnTable, type Level, type Who } from './types';
import { Painting } from './kit/face';
import { GuestRecord, WonWith, YourRecord } from './YourRecord';

const OldDoor = lazy(late(() => import('../shelf/OldDoor')));

export default function DoorPage() {
  const { game: id = '' } = useParams();
  const loaded = useGameModule(id);
  const [games, setGames] = useState<GameOnTable[] | 'failed' | null>(gamesHere);
  useEffect(() => {
    let live = true;
    server.games().then((all) => live && setGames(all), () => live && setGames((had) => had ?? 'failed'));
    return () => {
      live = false;
    };
  }, []);
  // A game this client has no board for is not looked for on the table: its door stands whatever the table answers.
  const elsewhere = isOldGame(id) ? <Suspense fallback={<Waiting />}><OldDoor key={id} id={id} /></Suspense> : <Navigate to={DRAFT} replace />;
  if (loaded.state === 'none') return elsewhere;
  if (games === 'failed' || loaded.state === 'failed') {
    return <Plain title="The server does not answer."><button type="button" className="t-button t-main" onClick={() => location.reload()}>Try again</button></Plain>;
  }
  if (loaded.state === 'loading' || games === null) return <Waiting />;
  const served = games.find((g) => g.id === id);
  if (!served) return elsewhere;
  return <Dressed game={loaded.game} page="door"><Door key={id} game={loaded.game} served={served} /></Dressed>;
}

function Door({ game, served }: { game: GameModule; served: GameOnTable }) {
  const [was] = useState(() => {
    const last = lastPicked(game.id);
    const there = (deck: string) => served.decks.some((d) => d.id === deck);
    return last && there(last.you) && there(last.foe) ? last : { ...served.first, level: last?.level ?? 'hard' };
  });
  const [you, setYou] = useState(was.you);
  const [foe, setFoe] = useState(was.foe);
  const [level, setLevel] = useState<Level>(was.level);
  const [asked] = useSearchParams(); // the shelf's "Hook it up" comes with ?guest=foe
  const [guest, setGuest] = useState<Who | null>(asked.get('guest') === 'foe' ? 'foe' : null);
  const { busy, failed, open } = useOpening();
  const left = leftMatches()[game.id];
  const decks = useMemo(() => new Map(served.decks.map((d) => [d.id, d])), [served]);
  const sideOf = (deck: string) => decks.get(deck)?.side ?? null;

  /** Two decks of one side cannot meet: the other seat takes the first deck that can. */
  const pick = (seat: 'you' | 'foe', deck: string) => {
    const [set, other, setOther] = seat === 'you' ? [setYou, foe, setFoe] as const : [setFoe, you, setYou] as const;
    set(deck);
    if (sideOf(deck) !== null && sideOf(other) === sideOf(deck)) {
      const across = [served.first.you, served.first.foe, ...decks.keys()].find((d) => sideOf(d) !== sideOf(deck));
      if (across) setOther(across);
    }
  };
  const { lesson } = game;
  const [isNew] = useState(() => lessonAt(game.id) === undefined && !introSeen(game.id) && !lastPicked(game.id)); // a level chosen here is kept at once
  const learn = () => open('lesson', () => dealLesson(game.id, lesson!, level));
  const play = () => {
    if (lesson && isNew && guest === null && you === served.first.you && foe === served.first.foe) { // the first match, as it lies there: it is its own lesson
      learn();
      return;
    }
    keepPicked(game.id, { you, foe, level });
    open(game.id, async () => ({ to: playOf((await server.open({ game: game.id, deck: you, foe_deck: foe, level, guest: guest ?? undefined })).id) }));
  };
  const choose = (next: Level) => { // the way in on top and the ready decks below ask for one and the same
    setLevel(next);
    keepPicked(game.id, { you, foe, level: next });
  };
  const { Picture, DoorTop } = game;
  const [ready, setReady] = useState(!DoorTop || guest !== null);
  const seats = useRef<HTMLElement>(null);
  useEffect(() => { // the ready decks open under the game's own way in
    if (DoorTop && ready) seats.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [DoorTop, ready]);
  const goOn = left && (
    <Link className="t-button t-continue" to={playOf(left.id)}><b>Continue</b> <span>{left.you} v {left.foe}, turn {left.turn}</span></Link>
  );
  return (
    <main className="t-door">
      <div className="t-door-picture" aria-hidden>
        {Picture ? <Picture you={you} foe={foe} /> : <Painting art={decks.get(you)?.art} width={1280} />}
      </div>
      <nav className="t-door-nav"><Link to={DRAFT}>All card games</Link>{game.wiki && <Link to={`${DRAFT}/${game.id}/wiki`}>Wiki</Link>}</nav>
      <header className="t-door-head">
        <h1>{game.name}</h1>
        <p>{game.line}</p>
        {game.grewFrom && <small>It grew out of {game.grewFrom}.</small>}
        {game.credit && <small className="t-credit">{game.credit}</small>}
        <div className="t-door-record"><YourRecord game={game.id} level={level} /><GuestRecord game={game.id} /></div>
      </header>
      {DoorTop && (
        <div className="t-door-top">
          <DoorTop level={level} onLevel={choose} />
          <div className="t-door-ready">
            <button type="button" className="t-button" aria-expanded={ready} onClick={() => setReady(!ready)}>Play a deck that is ready</button>
            {!ready && goOn}
          </div>
        </div>
      )}
      {ready && <><section className="t-door-seats" ref={seats}>
        <Seat title={guest === 'you' ? 'Your AI plays' : 'You play'} decks={served.decks} chosen={you} onPick={(d) => pick('you', d)} game={game} yours />
        <span className="t-door-v" aria-hidden>v</span>
        <Seat title="Against" decks={served.decks} chosen={foe} onPick={(d) => pick('foe', d)} game={game} />
      </section>
      <footer className="t-door-foot">
        {goOn}
        <div className="t-level" role="radiogroup" aria-label="How well it plays">
          {served.levels.map((l) => (
            <button key={l} type="button" role="radio" aria-checked={guest !== 'foe' && l === level} className="t-button" onClick={() => { choose(l); if (guest === 'foe') setGuest(null); }}>{LEVEL_WORDS[l]}</button>
          ))}
          <button type="button" role="radio" aria-checked={guest === 'foe'} className="t-button" title="Claude or another AI, on your own account" onClick={() => setGuest(guest === 'foe' ? null : 'foe')}>Your own AI</button>
        </div>
        {guest !== 'foe' && (
          <label className="t-watch"><input type="checkbox" checked={guest === 'you'} onChange={(e) => setGuest(e.target.checked ? 'you' : null)} /> My AI plays, I watch</label>
        )}
        {lesson && <button type="button" className="t-learn" disabled={busy !== null} onClick={learn}>{lessonAt(game.id) === undefined ? 'First lesson' : 'The first lesson again'}</button>}
        <button type="button" className="t-button t-main t-start" disabled={busy !== null} onClick={play}>Play</button>
        {failed && <p role="alert">{NOT_OPENED}</p>}
      </footer></>}
    </main>
  );
}

function Seat({ title, decks, chosen, onPick, game, yours = false }: {
  title: string; decks: Deck[]; chosen: string; onPick: (deck: string) => void; game: GameModule; yours?: boolean;
}) {
  const deck = decks.find((d) => d.id === chosen);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { // on a phone the decks lie in one row that slides: the chosen one is in sight
    const at = row.current?.querySelector<HTMLElement>('[aria-checked=true]');
    if (at) row.current!.scrollLeft = at.offsetLeft - (row.current!.clientWidth - at.offsetWidth) / 2;
  }, [chosen]);
  return (
    <div className="t-seat" role="radiogroup" aria-label={title}>
      <div className="t-seat-now">
        <div className="t-seat-face">{deck && <DeckPicture deck={deck} game={game} width={420} />}</div>
        <div className="t-seat-words"><small>{title}</small><strong>{deck?.name}</strong>{deck?.line && <p>{deck.line}</p>}</div>
      </div>
      <div className="t-seat-decks" ref={row}>
        {decks.map((d) => (
          <button key={d.id} type="button" role="radio" aria-checked={d.id === chosen} aria-label={d.name} title={d.name} className="t-seat-deck" onClick={() => onPick(d.id)}>
            <DeckPicture deck={d} game={game} width={160} />
            {yours && <WonWith game={game.id} deck={d.id} />}
            <span>{d.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function DeckPicture({ deck, game, width }: { deck: Deck; game: GameModule; width: number }) {
  const { DeckFace } = game;
  return DeckFace ? <DeckFace deck={deck} /> : <Painting art={deck.art} width={width}><span className="t-initial">{deck.name.charAt(0)}</span></Painting>;
}
