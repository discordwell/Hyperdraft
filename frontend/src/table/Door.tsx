/** `/draft/<game>`: a game's door. The even first match is picked already, or the decks played last, so one press plays. */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { late } from '../anew';
import { DRAFT, playOf, wikiOf } from '../routes';
import { isOldGame } from '../shelf/openMatch';
import { gamesHere } from './ahead';
import { table as server } from './api';
import { Dressed, Plain, Waiting, useGameModule } from './LoadGame';
import { dealLesson } from './lesson-steps';
import { chosenAt, introSeen, keepChosen, keepPicked, lastPicked, leftMatches, lessonAt } from './memory';
import type { GameModule } from './module';
import { NOT_OPENED, useOpening } from './opening';
import { levelFor } from './record';
import { LEVEL_WORDS, type Deck, type GameOnTable, type Level, type Who } from './types';
import { PRESS_MS } from './reading';
import { useTold } from './told';
import { Painting } from './kit/face';
import { BookSign } from './kit/icons';
import { MuteHere } from './SoundSwitch';
import { Ways } from './Ways';
import { roadOf, roads, roadsOf } from './road/api';
import { RoadWay } from './road/RoadWay';
import { GuestRecord, WonWith } from './YourRecord';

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

/** `ahead`: put up where nobody sees it (rehearse.tsx). */
export function Door({ game, served, ahead = false }: { game: GameModule; served: GameOnTable; ahead?: boolean }) {
  const [was] = useState(() => {
    const there = (decks?: { you: string; foe: string; own?: boolean }) => (decks && [decks.you, decks.foe].every((deck) => served.decks.some((d) => d.id === deck)) ? decks : undefined);
    return { ...served.first, level: levelFor(game.id), ...there(lastPicked(game.id)), ...there(chosenAt(game.id)) };
  });
  const [you, setYou] = useState(was.you);
  const [foe, setFoe] = useState(was.foe);
  // Where nobody has chosen the other deck, Hard puts one of the two that answer yours beside it, by the toss (`Deck.answers`; decided by the coordinator, 2026-12-29).
  const toss = (deck: string) => { const two = served.decks.find((d) => d.id === deck)?.answers ?? []; return two[Math.floor(Math.random() * two.length)] as string | undefined; };
  const [own, setOwn] = useState(!!(was as { own?: boolean }).own), [dealt, setDealt] = useState(() => toss(was.you)), [over, setOver] = useState<Level | null>(null);
  const against = (level: Level) => (level === 'hard' && !own && dealt ? dealt : foe), shown = over ?? was.level;
  const isFree = !own && !!dealt && over === null; // no deck is named that one of the two buttons would not bring (a player, 2026-12-29: "Against Dragapult", and Hard came with Chien-Pao)
  const rests = useRef<ReturnType<typeof setTimeout>>(), point = (level: Level | null) => { clearTimeout(rests.current); rests.current = setTimeout(setOver, RESTS_MS, level); }; // on its way to the other button it passes
  useEffect(() => () => clearTimeout(rests.current), []);
  useEffect(() => { if (!ahead) keepChosen(game.id, { you, foe, own }); }, [ahead, game.id, you, foe, own]);
  const [asked] = useSearchParams(), hookUp = asked.get('guest') === 'foe'; // from the shelf's "Hook it up"
  const [watch, setWatch] = useState(false);
  const { busy, failed, come, open } = useOpening();
  const left = leftMatches()[game.id];
  const decks = useMemo(() => new Map(served.decks.map((d) => [d.id, d])), [served]);
  const sideOf = (deck: string) => decks.get(deck)?.side ?? null;

  /** Two decks of one side cannot meet: the other seat takes the first deck that can. */
  const pick = (seat: 'you' | 'foe', deck: string) => {
    if (seat === 'you') setDealt(toss(deck));
    else if (own && deck === foe && dealt) { setOwn(false); setDealt(toss(you)); return; } // pressed once more it is given back to Hard
    else setOwn(true);
    const [set, other, setOther] = seat === 'you' ? [setYou, foe, setFoe] as const : [setFoe, you, setYou] as const;
    set(deck);
    if (sideOf(deck) !== null && sideOf(other) === sideOf(deck)) {
      const across = [served.first.you, served.first.foe, ...decks.keys()].find((d) => sideOf(d) !== sideOf(deck));
      if (across) setOther(across);
    }
  };
  const [isNew] = useState(() => lessonAt(game.id) === undefined && !introSeen(game.id) && !lastPicked(game.id));
  const { lesson, learn: begin = lesson && (() => dealLesson(game.id, lesson)) } = game;
  const learn = begin && (() => open('lesson', begin));
  const play = (level: Level, guest?: Who) => {
    const other = against(level);
    clearTimeout(rests.current);
    setOver(level); // it stands there before the match begins
    keepPicked(game.id, { you, foe: other, level, ...(own && { own }) });
    open(game.id, async () => ({ to: playOf((await server.open({ game: game.id, deck: you, foe_deck: other, level, guest })).id) }));
  };
  const [far] = useState(() => roadsOf(game.id)), road = served.road ? far.at : undefined;
  const walk = () => open('road', async () => ({ to: roadOf(await roads.begin(game.id, you)) }));
  const { Picture, DoorTop } = game;
  const [ready, setReady] = useState(!DoorTop || hookUp || asked.has('decks'));
  /** The ready decks lie where the game's own way in was, which steps aside, and the other way round: the page is where it was. */
  const page = useRef<HTMLElement>(null), swaps = (on: boolean) => { setReady(on); page.current?.closest('.t-table')?.scrollTo?.({ top: 0, behavior: 'smooth' }); };
  const match = left && !(left.run && (left.run === road?.id || game.keepsRun?.(left.run))) ? left : undefined;
  const goOn = road && (road.when ?? 0) >= (match?.at ?? 0) // of a match and a road, the one that was left last
    ? <Link className="t-button t-continue" to={roadOf({ game: game.id, id: road.id })}><b>Continue</b> <span>the road, {road.won} of {road.of}</span></Link>
    : match && <Link className="t-button t-continue" to={playOf(match.id)}><b>Continue</b> <span>{match.you} v {match.foe}, {typeof match.turn === 'string' ? match.turn[0].toLowerCase() + match.turn.slice(1) : `turn ${match.turn}`}</span></Link>;
  return (
    <main className="t-door" ref={page}>
      <div className="t-door-picture" aria-hidden>
        {Picture ? <Picture you={you} foe={against(shown)} going={busy !== null && !come} picks={ready} decks={served.decks} ahead={ahead} /> : <Painting art={decks.get(you)?.art} width={1280} />}
      </div>
      <nav className="t-door-nav"><Link to={DRAFT}>All card games</Link>{game.wiki && <Link className="t-button t-door-wiki" to={wikiOf(game.id)}><BookSign /> Wiki</Link>}<MuteHere game={game.id} /></nav>
      <header className="t-door-head">
        <h1>{game.name}</h1>
        <p>{game.line}</p>
        {game.grewFrom && <small>It grew out of {game.grewFrom}.</small>}
        <div className="t-door-record"><GuestRecord game={game.id} /></div>
      </header>
      {DoorTop && (
        <div className="t-door-top">
          <DoorTop level={was.level} onLevel={(level) => keepPicked(game.id, { you, foe, level })} isNew={isNew} onLearn={learn} busy={busy !== null} back={ready ? () => swaps(false) : undefined} />
          {!ready && <div className="t-door-ready">
            <button type="button" className="t-button" onClick={() => swaps(true)}>Play a deck that is ready</button>
            {goOn}
          </div>}
          {!ready && failed && <p role="alert">{NOT_OPENED}</p>}
        </div>
      )}
      {ready && <><section className="t-door-seats">
        <Seat title={watch ? 'Your AI plays' : 'You play'} decks={served.decks} chosen={you} onPick={(d) => pick('you', d)} game={game} yours />
        <span className="t-door-v" aria-hidden>v</span>
        <Seat title="Against" decks={served.decks} chosen={against(shown)} onPick={(d) => pick('foe', d)} game={game} tossed={shown === 'hard' && !own && !!dealt}
          free={isFree ? Object.fromEntries(served.levels.map((l) => [l, (l === 'hard' ? decks.get(you)?.answers ?? [] : [foe]).map((d) => decks.get(d)!.name)])) : undefined} />
      </section>
      <footer className="t-door-foot">
        {goOn}
        <div className="t-door-ai">
          <OwnAi main={hookUp} busy={busy !== null} onPlay={() => play(was.level, 'foe')} />
          <label className="t-watch"><input type="checkbox" checked={watch} onChange={(e) => setWatch(e.target.checked)} /> My AI plays, I watch</label>
        </div>
        <Ways game={game.id} levels={served.levels} first={was.level} busy={busy !== null} isNew={isNew} onPlay={(l) => play(l, watch ? 'you' : undefined)} onPoint={dealt && !own && busy === null ? point : undefined} road={served.road && <RoadWay game={game} decks={served.decks} you={you} busy={busy !== null} onRoad={walk} />} onLearn={DoorTop ? undefined : learn} />
        {failed && <p role="alert">{NOT_OPENED}</p>}
      </footer></>}
      {game.credit && <small className="t-credit">{game.credit}</small>}
    </main>
  );
}

function OwnAi({ main, busy, onPlay }: { main: boolean; busy: boolean; onPlay: () => void }) {
  const { own, on, label } = useTold<HTMLButtonElement>(), says = 'Play against Claude or another AI, on your own account';
  return <button ref={own} type="button" className={`t-button ${main ? 't-main' : ''}`} data-tells={says} aria-description={says} disabled={busy} {...on} onClick={onPlay}>{label}Your own AI</button>;
}

const RESTS_MS = 140; // a mouse on its way to a deck passes others

/** The deck a mouse rests on, or a finger holds: for as long as it does. A finger that has held one has read it, and picks nothing. */
function usePointed(on = false) {
  const [pointed, setPointed] = useState<Deck | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(), held = useRef(false);
  const soon = (to: Deck | null, ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setPointed(to), ms); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const lets = (e: PointerEvent) => e.pointerType !== 'mouse' && soon(null, 0);
  return {
    pointed,
    /** What a small picture of a deck listens to. `pick`: it was pressed, and not held. */
    of: (deck: Deck, pick: () => void) => (on ? {
      onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && soon(deck, pointed ? 0 : RESTS_MS),
      onPointerLeave: (e: PointerEvent) => (e.pointerType === 'mouse' ? soon(null, RESTS_MS) : lets(e)),
      onPointerDown: (e: PointerEvent) => { held.current = false; if (e.pointerType !== 'mouse') { clearTimeout(timer.current); timer.current = setTimeout(() => { held.current = true; setPointed(deck); }, PRESS_MS); } },
      onPointerUp: lets, onPointerCancel: lets,
      onContextMenu: (e: MouseEvent) => held.current && e.preventDefault(),
      onClick: () => { if (!held.current) pick(); held.current = false; },
    } : { onClick: pick }),
  };
}

function Seat({ title, decks, chosen, onPick, game, yours = false, tossed = false, free }: {
  title: string; decks: Deck[]; chosen: string; onPick: (deck: string) => void; game: GameModule; yours?: boolean;
  /** Hard has put it there. */
  tossed?: boolean;
  /** Nobody has chosen: what each strength brings, by name. More than one: a die is thrown for it. */
  free?: Partial<Record<Level, string[]>>;
}) {
  const stands = decks.find((d) => d.id === chosen), deck = free ? undefined : stands, { DeckStands } = game;
  const row = useRef<HTMLDivElement>(null), face = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<Deck | null>(null);
  const { pointed, of } = usePointed(game.tellsPointed), told = pointed ?? deck;
  const lineOf = (d: Deck | undefined) => (!yours && d?.across) || d?.line || '', line = lineOf(told);
  /** What is in a deck is seen while a mouse is on it, and after a tap on the large one until the next tap. */
  const shows = (d: Deck | undefined) => (DeckStands && d ? {
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setShown(d),
    onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && setShown(null),
  } : {});
  useEffect(() => {
    if (!DeckStands) return;
    const tap = (e: globalThis.PointerEvent) => e.pointerType !== 'mouse' && setShown((was) => (!was && face.current?.contains(e.target as Node) ? deck ?? null : null));
    window.addEventListener('pointerup', tap);
    return () => window.removeEventListener('pointerup', tap);
  }, [DeckStands, deck]);
  useEffect(() => { // on a phone the decks lie in one row that slides: the chosen one is in sight
    const at = row.current?.querySelector<HTMLElement>('[aria-checked=true]');
    if (at) row.current!.scrollLeft = at.offsetLeft - (row.current!.clientWidth - at.offsetWidth) / 2;
  }, [chosen]);
  return (
    <div className="t-seat" role="radiogroup" aria-label={title}>
      <div className="t-seat-now">
        <div className="t-seat-face" ref={face} {...shows(deck)}>{stands && (DeckStands ? <DeckStands deck={stands} free={!!free} shown={shown} yours={yours} /> : deck && <DeckPicture deck={deck} game={game} width={420} />)}
          {free && <Die says={`You have not chosen it. ${(Object.keys(free) as Level[]).map((l) => (free[l]!.length > 1 ? `${LEVEL_WORDS[l]} throws a die for ${free[l]!.join(' or ')}, the two decks that do best against yours.` : `${LEVEL_WORDS[l]} plays ${free[l]![0]}.`)).join(' ')}`} />}</div>
        <div className="t-seat-words" data-pointed={told === deck ? undefined : ''}>
          <div><small>{title}</small>{free && !pointed ? (
            <dl className="t-seat-free">{(Object.keys(free) as Level[]).map((l) => <div key={l}><dt>{LEVEL_WORDS[l]}</dt><dd>{free[l]!.length > 1 && <Die />}{free[l]!.join(' or ')}</dd></div>)}</dl>
          ) : <><strong>{told?.name}</strong>{line && <p>{line}</p>}</>}</div>
          {decks.map((d) => <div key={d.id} className="t-seat-room" aria-hidden><small data-says={title} /><strong data-says={d.name} /><p data-says={lineOf(d)} /></div>)}
        </div>
      </div>
      <div className="t-seat-decks" ref={row}>
        {decks.map((d) => (
          <button key={d.id} type="button" role="radio" aria-checked={d === deck} aria-label={d.name} title={game.tellsPointed ? undefined : d.name} className="t-seat-deck" {...of(d, () => { setShown(null); onPick(d.id); })} {...shows(d)}>
            <DeckPicture deck={d} game={game} width={160} />
            {yours && <WonWith game={game.id} deck={d.id} />}
            {tossed && d === deck && <Die says="Hard has put it there: one of the two decks that do best against yours. Press it, or another one, and it stays." />}
            <span>{d.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Chosen by the toss. `says`: told when it is pointed at. */
function Die({ says }: { says?: string }) {
  const { own, on, label } = useTold<HTMLElement>(), dots = [[7.5, 7.5], [16.5, 7.5], [12, 12], [7.500, 16.5], [16.5, 16.5]];
  return (
    <i ref={own} className="t-die" {...(says ? { 'data-tells': says, ...on } : { 'aria-hidden': true })}>
      <svg viewBox="0 0 24 24" aria-hidden><rect x="2" y="2" width="20" height="20" rx="5" fill="#fff" stroke="#1b2230" strokeWidth="2" />{dots.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="2.100" fill="#1b2230" />)}</svg>
      {says && label}
    </i>
  );
}

function DeckPicture({ deck, game, width }: { deck: Deck; game: GameModule; width: number }) {
  const { DeckFace } = game;
  return DeckFace ? <DeckFace deck={deck} /> : <Painting art={deck.art} width={width}><span className="t-initial">{deck.name.charAt(0)}</span></Painting>;
}
