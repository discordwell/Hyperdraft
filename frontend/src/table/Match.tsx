/** `/play/<match>`: a board with the frame around it. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DRAFT, decksOf, doorOf } from '../routes';
import { useCovered, useTurning } from '../turning';
import { useWikiHere, useWikiSoon } from '../wiki/here';
import { table as server, type TableError } from './api';
import { courseOf, useDearest, type Way } from './dearest';
import { End } from './End';
import { backWords, CallBack, Connect, drafterWords, guestWords, quietWords, Said } from './Guest';
import { Intro } from './Intro';
import { LessonSlip, Taught } from './Lesson';
import { Dressed, Plain, Waiting, useGameModule } from './LoadGame';
import { Log, nameOf, standing, teller } from './Log';
import { PACES, codeOf, endLesson, forget, isLeft, isTaught, keepPicked, leftMatches, lessonAt, markIntro, readPace, remember, writePace, type Pace } from './memory';
import { endsIn, turnIn, turnOf, type GameModule } from './module';
import { comesToYou } from './pace';
import type { Dearest, Step, Who } from './types';
import { NOT_OPENED, useOpening } from './opening';
import { countMatch } from './record';
import { usePlay } from './here';
import { PlayProvider } from './play';
import { onTable } from './pointed';
import { useTable, type Table } from './useTable';
import { setSeasoned, useSeasoned } from './seasoned';
import { isAside } from './aside';
import { AskedChoice } from './kit/Choice';
import { Controls } from './kit/things';
import { Inspect } from './kit/Inspect';
import { Motion } from './kit/motion';
import { Announce, Banner, type Call, Held, LastCards, Notes, TakenUp, Wins } from './kit/Over';
import { Turns } from './kit/Turns';
import { Sheet } from './kit/Sheet';
import { Back, BookSign, LogSign, MenuSign, PlaceSign } from './kit/icons';
import { PLACE_LOUD, musicLoud, onSounds, placeLoud, say as hear, setMusicLoud, setPlaceLoud, soundOn, soundsOf, type PlaceLoud } from './audio';
import { Sounds } from './Sounds';
import { SoundSwitch, useHasMusic, useSoundOn } from './SoundSwitch';

const SHORT = 12; // letters that stand beside the game's name and the turn on a phone; more take their room
const STRIP = 100; // letters the strip has room for on a phone

export default function MatchPage() {
  const { matchId = '' } = useParams();
  return <Match key={matchId} id={matchId} />;
}

function Match({ id }: { id: string }) {
  const [pace, setPace] = useState<Pace>(readPace);
  const [game, setGame] = useState<GameModule | null>(null);
  const table = useTable(id, PACES[pace], game);
  const loaded = useGameModule(table.page?.game ?? null);
  useLayoutEffect(() => {
    if (loaded.state === 'ready') setGame(loaded.game);
  }, [loaded]);
  const { page, step, gone } = table;
  const turn = step && game ? turnIn(game, step.board) : null;
  const taught = useRef(false); // a tutorial: the match left standing and the decks picked last stay what they were
  const played = useRef(false); // here, and not only looked at once it was over
  useEffect(() => {
    if (!page || page.watch || turn === null) return;
    played.current ||= !page.over || isLeft(page);
    if (played.current) countMatch(page);
    taught.current ||= isTaught(page.id);
    const left = leftMatches()[page.game];
    if (!taught.current || !left || left.id === page.id) remember(page, turn);
    if (!page.guest && !page.run && !taught.current) keepPicked(page.game, { you: page.decks.you.id, foe: page.decks.foe.id, level: page.level });
  }, [page, turn]);
  const [was] = useState(() => Object.values(leftMatches()).find((m) => m.id === id) ?? null);
  useEffect(() => {
    if (gone) forget(id);
  }, [gone, id]);

  const door = page?.game ?? was?.game;
  if (gone) return <Gone why={gone} id={id} door={door} />;
  if (loaded.state === 'none') return <Plain title="This game has no board here yet." />;
  if (loaded.state === 'failed') return <Plain title="The game did not load."><button type="button" className="t-button t-main" onClick={() => location.reload()}>Try again</button></Plain>;
  if (loaded.state === 'loading' || !table.board) return <Waiting />;
  const keepPace = (p: Pace) => {
    writePace(p);
    setPace(p);
  };
  return (
    <Dressed game={loaded.game} page="match">
      <Framed table={table} game={loaded.game} pace={pace} setPace={keepPace} />
    </Dressed>
  );
}

/** The match cannot go on. Where the server still knows its decks, they are dealt again. */
function Gone({ why, id, door }: { why: TableError; id: string; door: string | undefined }) {
  const { busy, failed, open } = useOpening();
  return (
    <Plain title={why.message}>
      {why.status === 410 ? (
        <button type="button" className="t-button t-main" disabled={busy !== null} onClick={() => open('again', async () => ({ to: await server.again(id) }))}>
          Deal the same decks again
        </button>
      ) : door && <Link className="t-button t-main" to={doorOf(door)}>New match</Link>}
      {failed && <p role="alert">{NOT_OPENED}</p>}
    </Plain>
  );
}

type Panel = 'log' | 'menu' | 'intro' | 'call' | null;

function Framed({ table: now, game, pace, setPace }: { table: Table; game: GameModule; pace: Pace; setPace: (p: Pace) => void }) {
  const go = useTurning();
  const page = now.page!;
  const [panel, setPanel] = useState<Panel>(null);
  const [lesson, setLesson] = useState(() => {
    const at = lessonAt(game.id);
    return game.lesson && !page.watch && at && (at === page.id || at === page.run) ? game.lesson : null; // `run`: the draft that was the tutorial
  });
  const [opens] = useState(() => !!lesson && now.steps.filter((s) => s.by === 'you').length <= (lesson.before?.length ?? 0)); // a lesson's first moves are made before the board is seen
  const [ended, setEnded] = useState<'no' | 'told' | 'aside' | 'again'>('no');
  const look = useDearest(page), [way, setWay] = useState<Way>('yours'), [hung, setHung] = useState(false);
  const playAgain = (as: Way) => {
    setWay(as);
    setEnded('aside');
    now.replay(courseOf(now.steps, look!, as), look!.at);
  };
  const theEnd = () => {
    now.replay(null);
    setPanel(null);
    setEnded('again');
  };
  const table = useMemo<Table>(() => (ended !== 'aside' ? now : {
    ...now, ended: null, ...(now.replayed && look ? { onward: way === 'yours' ? { word: look.better, go: () => playAgain('better') } : { word: THE_END, go: theEnd } } : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [now, ended, look, way]);
  const { busy, failed, open } = useOpening();
  const tell = useMemo(() => teller(game, page), [game, page]);

  const over = !!table.over;
  const empty = !!page.guest && page.guest.name === null && !page.over; // the other seat waits for an AI
  const { wait } = table, wiki = useWikiHere();
  useWikiSoon();
  wiki.page.current = () => onTable(game, table.board!, table);
  const turned = !useCovered(), covered = empty || panel === 'intro' || wiki.over || !turned; // nothing is told, dealt or heard behind the page before; a game that deals by itself looks for `.t-covered`
  const [dealing, setDealing] = useState(false); // the first hand is still leaving the deck: they do not begin before that, and you are not called
  useLayoutEffect(() => wait(covered || dealing), [wait, covered, dealing]);
  useEffect(() => {
    if (!over) return;
    const timer = setTimeout(() => setEnded((was) => (was === 'no' ? 'told' : was)), endsIn(game, table.steps));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over, game]);

  const closeIntro = useCallback(() => {
    markIntro(game.id);
    setPanel(null);
  }, [game.id]);

  const endOfLesson = useCallback(() => {
    endLesson(game.id);
    setLesson(null);
  }, [game.id]);
  /** The strip stays within reach under a game's own ending; the record of the match is read with the ending put aside. */
  const show = (p: Panel) => {
    if (p === 'log') setEnded((was) => (was === 'no' ? was : 'aside'));
    setPanel(p);
  };

  const rematch = () => open('again', async () => ({ to: await server.again(page.id) }));

  const { Board } = game;
  return (
    <PlayProvider
      game={game} table={table} begins={dealing && game.looksAtHand !== undefined}
      over={(
        <>
          {covered && <i className="t-covered" hidden />}
          <Turns />
          <Motion covered={covered} opens={opens} onDeals={setDealing} />
          <Sounds covered={covered} opens={opens} ends={ended !== 'no'} />
          {page.guest?.name && <Said guest={page.guest} watch={page.watch} />}
          <TurnCalls table={table} game={game} opens={opens} covered={covered || dealing || !!table.held} />
          <Announce />
          <Held />
          <AskedChoice />
          <SpareControls />
          <Inspect />
          <LastCards />
          <Wins />
          <TakenUp />
          <Notes />
          {panel === 'log' && <Log table={table} game={game} tell={tell} onClose={() => setPanel(null)} cost={look && { at: look.at, says: look.says, onPress: () => { setPanel(null); playAgain('yours'); } }} />}
          {panel === 'menu' && (
            <Menu
              table={table} game={game} pace={pace} setPace={setPace} onClose={() => setPanel(null)}
              onIntro={() => setPanel('intro')} onCall={callOf(page) ? () => setPanel('call') : undefined}
            />
          )}
          {panel === 'call' && callOf(page) && <CallBack name={page.guest!.name!} words={callOf(page)!} onClose={() => setPanel(null)} />}
          {empty && <Connect words={guestWords(page.guest!.code!)} onLeave={() => go(doorOf(game.id))} />}
          {panel === 'intro' && !empty && (game.Intro ? <game.Intro onClose={closeIntro} /> : <Intro game={game} onClose={closeIntro} />)}
          {(ended === 'told' || ended === 'again') && over && (
            <End
              seen={ended === 'again'} table={table} game={game} tell={tell} again={busy ? 'busy' : failed ? 'failed' : 'ready'} onAgain={rematch} onDecks={() => go(decksOf(game.id))}
              dearest={look && { turn: look.turn, says: look.says, onPress: () => playAgain('yours'), hung, onHung: () => setHung(true) }}
              onLookBack={(n) => {
                setEnded('aside');
                if (n === undefined) setPanel('log');
                else table.revisit(n);
              }}
            />
          )}
        </>
      )}
      strip={(
        <>
          {table.replayed && look ? <Again table={table} tell={tell} look={look} way={way} onWay={playAgain} onEnd={theEnd} /> : <Strip
            begins={dealing}
            table={table} game={game} tell={tell} panel={panel} setPanel={show}
            onEnd={ended === 'aside' ? theEnd : undefined}
          />}
          {lesson && <LessonSlip lesson={lesson} onOver={endOfLesson} />}
        </>
      )}
    >
      <Taught lesson={lesson}><Board board={table.board!} table={table} /></Taught>
    </PlayProvider>
  );
}

const THE_END = 'The end';
const WAYS: readonly Way[] = ['yours', 'better'];
/** The strip while the turn that cost the match is played again: the two ways, what is done, and the way back to the last page. */
function Again({ table, tell, look, way, onWay, onEnd }: { table: Table; tell: ReturnType<typeof teller>; look: Dearest; way: Way; onWay: (way: Way) => void; onEnd: () => void }) {
  const { steps, step, coming } = table, say = coming ?? step!, done = say.n > look.at;
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !isAside()) onEnd(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onEnd]);
  return (
    <header className="t-strip" data-back="" data-ways="">
      <span className="t-strip-ways" role="group" aria-label={look.says}>
        {WAYS.map((as) => <button key={as} type="button" className="t-button" aria-pressed={as === way} onClick={() => onWay(as)}>{look[as]}</button>)}
      </span>
      <span className="t-strip-said" aria-live="polite">{done ? tell(say, steps[say.n - 1].board, STRIP) || say.label : look.says}</span>
      <button type="button" className="t-button t-main" onClick={onEnd}><Back />{THE_END}</button>
    </header>
  );
}

const ASKED: ReadonlySet<string> = new Set(['choice', 'target']); // a question of a card or of the rules, in whoever's turn: Kindling's bar said "Their turn ends" over "Who comes to the front?"
/** The step whose words a further part of it ("part", which has none) goes on under. */
const begunBy = (steps: readonly Step[], step: Step): Step => (step.kind === 'part' && step.n > 0 ? begunBy(steps, steps[step.n - 1]) : step);
/** The frame's one line: what game, whose turn, what is happening; the log and the menu. Looking back, it is the way through the steps. */
function Strip({ table, game, tell, panel, setPanel, onEnd, begins }: {
  /** The first hand is not dealt yet: it is nobody's turn. */
  begins: boolean;
  table: Table; game: GameModule; tell: ReturnType<typeof teller>; panel: Panel; setPanel: (p: Panel) => void; onEnd?: () => void;
}) {
  const { page, step, steps, coming, board } = table, wiki = useWikiHere();
  const lines = useMemo(() => standing(steps), [steps]);
  const next = steps[(step?.n ?? -1) + 1], own = !table.lookingBack && !page!.watch && next?.by === 'you', mine = own && next.kind === 'part'; // a spell of one's own is still doing what it does
  const alone = own && next.kind === 'alone' && !!step && step.n > 0; // what comes of it by itself is told in a moment: "Your turn" stood there for a quarter of a second (2026-12-24)
  const say = mine ? null : coming ?? (table.lookingBack || alone || (table.watching && (page!.watch || step?.by === 'foe')) ? step : null); // one's own last move is no news
  const said = !table.lookingBack && table.beat?.tells ? table.beat.tells : say && say.by !== null ? tell(begunBy(steps, say), steps[begunBy(steps, say).n - 1]?.board ?? say.board, STRIP) : null;
  const news = step?.kind === 'still' && step.label ? `${step.label}. ` : ''; // the match goes on under cards that have changed
  const at = lines.findIndex((s) => s.n === step?.n);
  const to = (i: number) => {
    const next = lines[i];
    if (next) table.revisit(next.n === steps.length - 1 ? null : next.n);
  };
  const live = useRef(to);
  live.current = to;
  const words = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { // on a phone it has two lines, and where they do not hold it three smaller ones
    const box = words.current;
    if (!box) return;
    delete box.dataset.long;
    if (box.scrollHeight > box.clientHeight + 1) box.dataset.long = '';
  });
  useEffect(() => {
    if (!table.lookingBack) return;
    const key = (e: KeyboardEvent) => {
      if (isAside()) return;
      if (e.key === 'ArrowLeft') live.current(at - 1);
      else if (e.key === 'ArrowRight') live.current(at + 1);
      else if (e.key === 'Escape') (onEnd ?? (() => table.revisit(null)))();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [table, at, onEnd]);
  const toggle = (p: Panel) => setPanel(panel === p ? null : p);
  /** Back to the last page, from the last board and from a look back: "Back to now" led to a board without its buttons (Cats, 2026-12-28). */
  const end = onEnd && <button type="button" className="t-button t-main" onClick={onEnd}><Back />{table.over?.won && !page!.watch ? 'You won' : THE_END}</button>;

  if (table.lookingBack) {
    return (
      <header className="t-strip" data-back="">
        <button type="button" className="t-icon" aria-label="The step before" disabled={at <= 0} onClick={() => to(at - 1)}>‹</button>
        <button type="button" className="t-icon" aria-label="The next step" onClick={() => to(at + 1)}>›</button>
        <span ref={words} className="t-strip-said">{said ?? step?.label}</span>
        <button type="button" className="t-icon" aria-label="What happened" data-opens="log" aria-pressed={panel === 'log'} onClick={() => toggle('log')}><LogSign /></button>
        {end ?? <button type="button" className="t-button t-main" onClick={() => table.revisit(null)}>Back to now</button>}
      </header>
    );
  }
  const guest = page!.guest;
  const mover = nameOf(page!, page!.watch ? page!.moving ?? 'you' : 'foe', game);
  const quiet = !!guest?.name && !guest.here && page!.moving === guest.side && table.thinking;
  const calls = quiet && callOf(page!) !== null;
  const goesOn = own && turnOf(board!, game) === 'you'; // an answer that the table gives by itself comes: their name stood there meanwhile
  const whose = table.over || begins || guest?.name === null ? null : table.yours || table.busy || table.answers || mine || goesOn ? game.yourMove?.(board!) ?? (table.yours && ASKED.has(page!.ask!) ? 'Your choice' : 'Your turn')
    : quiet ? quietWords(guest!.name!, calls) : table.thinking ? `${mover} ${mover === 'They' ? 'are' : 'is'} thinking` : mover === 'They' ? 'Their turn' : mover;
  const turn = turnIn(game, board!);
  return (
    <header className="t-strip" data-said={said || quiet || news || (whose?.length ?? 0) > SHORT ? '' : undefined} data-part={/\d/.test(turn) ? undefined : ''} data-ended={end ? '' : undefined}>
      <Link className="t-strip-name" to={doorOf(game.id)}>{game.name}</Link>
      <span className="t-strip-turn">{turn}</span>
      <span ref={words} className="t-strip-said" aria-live="polite">
        {table.offline ? 'The server does not answer. Trying again.' : said ?? `${news}${whose ?? ''}`}
      </span>
      {calls && <button type="button" className="t-button t-main t-strip-call" data-opens="call" onClick={() => setPanel('call')}>Call it back</button>}
      {end}
      <span className="t-strip-decks">{page!.watch && `${nameOf(page!, 'you')}, `}{page!.decks.you.name} <i>v</i> {page!.decks.foe.name}, {opponent(page!)}</span>
      <button type="button" className="t-icon" aria-label="What happened" title="What happened" data-opens="log" aria-pressed={panel === 'log'} onClick={() => toggle('log')}><LogSign /></button>
      <SoundAndPlace game={game.id} />
      {/* The owner, 2026-12-24: "Probably next to the menu, just have a wiki button." How it plays is in the menu, so that there is one book. */}
      {game.wiki && <button type="button" className="t-icon" aria-label="Wiki" title="Wiki" data-opens="wiki" onPointerEnter={wiki.ready} onClick={() => wiki.open()}><BookSign /></button>}
      <button type="button" className="t-icon" aria-label="Menu" title="Menu" data-opens="menu" aria-pressed={panel === 'menu'} onClick={() => toggle('menu')}><MenuSign /></button>
    </header>
  );
}

/** The switch, and beside it how loud the place is. */
function SoundAndPlace({ game }: { game: string }) {
  const on = useSoundOn(), [loud, setLoud] = useState(placeLoud), rooms = useSyncExternalStore(onSounds, () => hasRooms(game));
  return (
    <>
      <SoundSwitch />
      {on && rooms && (
        <button type="button" className="t-icon t-air" aria-label={`The sound of the place: ${LOUD_WORDS[loud]}`} title={`The sound of the place: ${LOUD_WORDS[loud]}`} onClick={() => setLoud(turnPlace(loud))}><PlaceSign loud={loud} /></button>
      )}
    </>
  );
}
const LOUD_WORDS: Record<PlaceLoud, string> = { off: 'off', quiet: 'quiet', made: 'as made' };
const LOUDS = Object.keys(PLACE_LOUD) as PlaceLoud[];
const hasRooms = (game: string): boolean => Object.keys(soundsOf(game)?.rooms ?? {}).length > 0;
/** As made, quiet, off, and round again. */
function turnPlace(loud: PlaceLoud): PlaceLoud {
  const next = LOUDS[(LOUDS.indexOf(loud) + LOUDS.length - 1) % LOUDS.length];
  setPlaceLoud(next);
  return next;
}

/** What brings the person's AI back to its seat, in the browser that opened it. */
function callOf({ id, run, guest, over }: NonNullable<Table['page']>): string | null {
  const code = guest?.name && !over ? codeOf(run ?? id) : undefined;
  return code ? (run ? drafterWords : guestWords)(code) : null;
}

/** Who plays the other side: our bot at its level, or the person's AI by its name. */
const opponent = (page: NonNullable<Table['page']>): string =>
  (page.guest?.side === 'foe' ? page.guest.name ?? 'your AI' : page.level === 'hard' ? 'Hard' : 'Regular');

const PACE_WORDS: Record<Pace, string> = { slow: 'Slow', normal: 'Normal', fast: 'Fast' };

function Menu({ table, game, pace, setPace, onClose, onIntro, onCall }: {
  table: Table; game: GameModule; pace: Pace; setPace: (p: Pace) => void; onClose: () => void; onIntro: () => void; onCall?: () => void;
}) {
  const page = table.page!;
  const [sure, setSure] = useState(false);
  return (
    <Sheet title={game.name} onClose={onClose} className="t-menu" opened="menu">
      <dl className="t-menu-facts">
        <div><dt>{page.watch ? page.guest?.name ?? 'Your AI' : 'You'}</dt><dd>{page.decks.you.name}</dd></div>
        <div><dt>Against</dt><dd>{page.decks.foe.name}</dd></div>
        {page.guest?.side === 'foe' ? <div><dt>Played by</dt><dd>{page.guest.name ?? 'Your AI'}</dd></div>
          : <div><dt>Level</dt><dd>{page.level === 'hard' ? 'Hard' : 'Regular'}</dd></div>}
      </dl>
      <div className="t-menu-pace" role="group" aria-label="How fast the other side moves">
        <span>Its moves</span>
        {(Object.keys(PACES) as Pace[]).map((p) => (
          <button key={p} type="button" className="t-button" aria-pressed={p === pace} onClick={() => setPace(p)}>{PACE_WORDS[p]}</button>
        ))}
      </div>
      <PlaceInMenu game={game.id} />
      <MusicInMenu game={game.id} />
      {game.seasoned && <MoreButtons game={game.id} are={game.seasoned.are} />}
      <div className="t-menu-ways">
        {onCall && <button type="button" className="t-button" onClick={onCall}>{backWords(page.guest!.name!)}</button>}
        <button type="button" className="t-button" onClick={onIntro}>How it plays</button>
        {table.over ? <Link className="t-button" to={decksOf(game.id)}>Other decks</Link>
          // From a tutorial one goes on to a match of one's own: the shelf of twelve games had only "Continue" for this one (SCP, 2026-12-29).
          : isTaught(page.id) ? <Link className="t-button" to={doorOf(game.id)}>{lessonAt(game.id) === page.id ? 'Leave the tutorial' : 'A match of your own'}</Link>
            : <Link className="t-button" to={DRAFT}>Leave, and come back later</Link>}
        {!table.over && !page.watch && (sure
          ? <button type="button" className="t-button t-danger" onClick={() => { void table.concede(); onClose(); }}>Yes, give up</button>
          : <button type="button" className="t-button" onClick={() => setSure(true)}>Give up</button>)}
      </div>
    </Sheet>
  );
}

/** What a first match does without. */
function MoreButtons({ game, are }: { game: string; are: string }) {
  const on = useSeasoned(game);
  return (
    <div className="t-menu-pace t-menu-more" role="group" aria-label={`More buttons: ${are}`}>
      <span>More buttons<small>{are}</small></span>
      {[false, true].map((is) => <button key={String(is)} type="button" className="t-button" aria-pressed={is === on} onClick={() => setSeasoned(game, is)}>{is ? 'On' : 'Off'}</button>)}
    </div>
  );
}

/** On a phone, whose strip has no room for it beside the switch. */
function PlaceInMenu({ game }: { game: string }) {
  const [loud, setLoud] = useState(placeLoud);
  if (!hasRooms(game) || !soundOn()) return null;
  const choose = (next: PlaceLoud) => {
    setPlaceLoud(next);
    setLoud(next);
  };
  return (
    <div className="t-menu-pace t-menu-air" role="group" aria-label="The sound of the place">
      <span>The place</span>
      {LOUDS.map((l) => <button key={l} type="button" className="t-button" aria-pressed={l === loud} onClick={() => choose(l)}>{l === 'made' ? 'As made' : l === 'quiet' ? 'Quiet' : 'Off'}</button>)}
    </div>
  );
}

/** The music of a game that has one: heard as the slider is moved, kept for all of them. */
function MusicInMenu({ game }: { game: string }) {
  const [loud, setLoud] = useState(musicLoud), on = useSoundOn();
  if (!useHasMusic(game) || !on) return null;
  const move = (e: ChangeEvent<HTMLInputElement>) => {
    const to = Number(e.target.value) / 100;
    setMusicLoud(to);
    setLoud(to);
  };
  return (
    <label className="t-menu-pace t-menu-music">
      <span>Music</span>
      <input type="range" min={0} max={100} step={5} value={Math.round(loud * 100)} style={{ '--is': loud } as CSSProperties} aria-valuetext={loud ? `${Math.round(loud * 100)} of 100` : 'Off'} onChange={move} />
    </label>
  );
}

const LIES_MS = 480;
/** How long the things on the table still move, in ms: not what is dealt to your hand, nor what only turns or changes its light. */
function comesDown(): number {
  const left = (document.getAnimations?.() ?? []).map((a) => {
    const on = a.effect instanceof KeyframeEffect ? a.effect.target : null, ends = Number(a.effect?.getComputedTiming().endTime);
    return a.playState === 'running' && !('transitionProperty' in a) && Number.isFinite(ends) && on?.closest('[data-thing], .t-moving') && !on.closest('[data-hand]') ? ends - Number(a.currentTime) : 0;
  });
  return Math.max(0, ...left);
}

const KNOWN = 2; // so often the same words are called out in full
const LANDS_S = 0.12; // the sign has come down, and is heard then
/** Calls the turn as it goes over: theirs as soon as yours has ended, yours as soon as theirs has (`comesToYou`: before your card is drawn and the button is lit), at the latest once it is your move, once each turn; not behind the rules or the page before, and not again when the
 * book is closed in the middle of it. From the third on the words are a breath: the light has gone over the table, and by then one knows what it says (critic-14, 2026-12-24). */
function TurnCalls({ table, game, opens, covered }: { table: Table; game: GameModule; opens: boolean; covered: boolean }) {
  const [call, setCall] = useState<Call | null>(null);
  const last = useRef<number | null>(null), first = useRef(opens), calls = useRef<Record<string, number>>({});
  const turn = table.board?.turn ?? 0;
  const calledOut = (words: string, to: Who) => {
    const known = calls.current[words] ?? 0;
    calls.current[words] = known + 1;
    setCall({ words, to, brief: known >= KNOWN }); // each a call of its own: the same words twice are said twice
  };
  const { coming } = table, comes = coming && !table.lookingBack && !table.page?.watch && (table.beat?.calls || comesToYou(table.steps, coming.n, game)) ? coming : null;
  // Their turn began without a sign: a thin line at the edge, and the first card was on its way (three games of three, 2026-12-29).
  const whose = table.board && !table.over && !table.lookingBack && !table.replayed ? turnOf(table.board, game) : null, whoseWas = useRef(whose);
  useEffect(() => {
    if (table.lookingBack) return;
    const before = whoseWas.current;
    whoseWas.current = whose;
    if (covered || table.page?.watch) return;
    if (before === 'foe' && whose === 'you' && coming && !comes && table.beats.length && last.current !== turn && coming.board.turn === turn) { // it goes over in the middle of what is told: now, and not before the deed that ended their turn
      const say = game.banner ? game.banner(table.board!) : 'Your turn';
      if (say === null) return;
      last.current = turn;
      first.current = false;
      calledOut(say, 'you');
      return hear('turn', { after: say ? LANDS_S : 0 });
    }
    if (before !== 'you' || whose !== 'foe') return;
    const say = game.theirBanner ? game.theirBanner(table.board!) : 'Their turn';
    if (say !== null) calledOut(say, 'foe');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whose, table.lookingBack, covered]);
  const theyBegin = !!game.callsFirst && !covered && !opens && whose === 'foe' && table.step?.n === 0 && !table.page?.watch;
  useEffect(() => {
    const say = !theyBegin ? null : game.theirBanner ? game.theirBanner(table.board!) : 'Their turn';
    if (say === null) return;
    calledOut(say, 'foe');
    hear('theirs');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theyBegin]);
  useEffect(() => {
    const say = !comes || covered || last.current === comes.board.turn ? null : game.banner ? game.banner(comes.board) : 'Your turn';
    if (say === null) return;
    last.current = comes!.board.turn;
    first.current = false;
    calledOut(say, 'you');
    hear('turn', { after: say ? LANDS_S : 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comes, covered]);
  useEffect(() => {
    if (covered || !table.yours || last.current === turn) return;
    // Asked in their turn (whom to send in), one only answers: "Your turn" stood over the question, and came again a moment later (Pokémon, 2026-12-29).
    const say = whose === 'foe' ? null : game.banner ? game.banner(table.board!) : 'Your turn';
    if (say === null) { // you only answer: the turn is still to be called out, and that is no longer the first moment
      first.current = false;
      return;
    }
    const before = last.current;
    let called = false;
    last.current = turn;
    // What they brought last is still coming down: it is seen to lie there before you are called.
    const timer = setTimeout(() => {
      called = true;
      calledOut(say, 'you');
      if (game.callsFirst || (table.step?.n && !first.current)) hear('turn', { after: say ? LANDS_S : 0 }); // the first of all begins with the match
      first.current = false;
    }, Math.max(table.rests(), Math.min(LIES_MS, table.pace * 0.3, comesDown())));
    return () => {
      clearTimeout(timer);
      if (!called) last.current = before; // the book was opened first: it is called when that is closed
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table.yours, turn, game, covered, whose === 'foe']);
  // A card that broke is told where the person looks.
  const { note } = usePlay();
  const { step } = table;
  useEffect(() => {
    if (step?.kind === 'fault' && !table.lookingBack) note(step.label);
  }, [step, table.lookingBack, note]);
  return <Banner call={call} />;
}

/** Undo and End turn for a board that does not place them itself. A board may measure itself first and place them a moment later. */
function SpareControls() {
  const { table } = usePlay();
  const [spare, setSpare] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSpare(![...document.querySelectorAll('.t-play .t-controls')].some((own) => !own.closest('.t-spare'))), 0);
    return () => clearTimeout(timer);
  }, [table.step]);
  return spare ? <div className="t-spare"><Controls /></div> : null;
}
