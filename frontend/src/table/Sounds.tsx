/** Lets the match be heard: it watches what is shown and what the hand does, and draws nothing. */
import { useEffect, useRef } from 'react';
import { ahead, enter, leave, listen, say, saidSoFar, soundsOf, touched, type Cue, type Moment } from './audio';
import { heardFirst, heardIn } from './heard';
import { usePlay } from './here';
import { dealsHand, handOf } from './kit/compare';
import { still, type Lands } from './kit/motion';
import { landsAt } from './kit/strike';
import type { Beat, Board } from './types';

/** What a move does is heard this long after the move, where both are shown at once. */
const THEN = 0.18;
/** A hand that its game deals itself, or that lies there for who wants no movement, is heard this long after the match begins. */
const DEALT = 0.45;

/** What the board shows is heard with its first picture, and not while that is still being drawn (a blow was heard 100 to 180 ms before its
 * flash where the page draws 20 pictures a second, 2026-12-29). A move that begins answers at once. */
const letHear = ({ voice, ...cue }: Cue, theirs: boolean, shown: boolean): void => say(voice, { ...cue, theirs, picture: shown });

/** A card of theirs that is held up stands there so long after it set out (`comesUp`), and one that was up for longer than this is heard to go. */
const STANDS_S = 0.34, READ_MS = 700;
/** What the game itself says so long after the move began is how a card of its own comes up. */
const OWN_S = 0.1;

/** `covered`: something lies over the board, and the match has not begun for the person. `opens`: it begins now, though moves were made in it already.
 * `ends`: its last page stands there. */
export function Sounds({ covered = false, opens = false, ends = false }: { covered?: boolean; opens?: boolean; ends?: boolean }) {
  const { table, board, game } = usePlay();
  const { step, steps, coming, beat, beatMs, lookingBack, over } = table;
  const was = useRef<{ n: number; board: Board; beat: Beat | null; lookingBack: boolean } | null>(null);
  const ended = useRef(over !== null); // one that was over when it was opened ends without a sound
  const begun = useRef(step?.n !== 0 && !opens); // gone on with, and not begun
  const comesItself = useRef(false);
  useEffect(listen, []);

  useEffect(() => {
    if (!lookingBack) enter(game.id, over ? { page: 'end', board, won: over.won } : { page: 'match', board });
  }, [game.id, board, over, lookingBack]);
  useEffect(() => () => leave(game.id), [game.id]);

  useEffect(() => {
    if (covered || begun.current) return;
    begun.current = true;
    say('begin');
    if (handOf(board).length && (game.dealsItself || still())) say(game.dealsItself ? 'deal' : 'dealt', { after: DEALT }); // else motion.tsx deals it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [covered]);

  useEffect(() => {
    const acting = coming ?? step;
    if (!acting) return;
    const prev = was.current;
    was.current = { n: acting.n, board, beat, lookingBack };
    // Only what follows from what was on the screen: not looking back, nor several steps at once, nor a move taken back.
    if (!prev || lookingBack || prev.lookingBack || acting.undoes !== null || acting.n < prev.n || acting.n > prev.n + 1) return;
    const theirs = acting.by === 'foe';
    const hear = (moment: Omit<Moment, 'step' | 'steps' | 'theirs' | 'told'>) => {
      let own: Cue[] | null | undefined;
      try {
        own = soundsOf(game.id)?.hears?.({ ...moment, step: acting, steps, theirs, told: theirs || !!table.page?.watch });
      } catch { /* a board it did not expect: as the frame reads it */ }
      const cues = own === undefined ? moment.usual : own ?? [];
      if (moment.is === 'move') comesItself.current = cues.some((cue) => cue.voice === 'shown' || (cue.after ?? 0) >= OWN_S);
      for (const cue of cues) letHear(cue, theirs, moment.is === 'beat');
    };
    const first = acting.n > prev.n ? heardFirst(acting, prev.board) : [];
    if (acting.n > prev.n) hear({ is: 'move', beat: null, before: prev.board, after: acting.board, usual: first });
    if (board === prev.board && beat === prev.beat) return;
    const lands = landsAt(game, beat ?? acting, beat ? beatMs : undefined);
    let usual = heardIn(prev.board, board, acting, beat, acting.n === prev.n && prev.beat !== null, game.dies, steps[0]?.board, lands === null ? null : lands / 1000);
    if (!still() && !game.dealsItself && dealsHand(prev.board, board, steps[0]?.board ?? prev.board)) usual = usual.filter((cue) => cue.voice !== 'draw'); // each is heard as it lies down (motion.tsx)
    hear({ is: 'beat', beat, before: prev.board, after: board, usual: first.length ? usual.map((cue) => ({ ...cue, after: (cue.after ?? 0) + THEN })) : usual });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, coming, board, beat, lookingBack, game]);

  // A card of theirs was held up for two seconds and more in silence (two who filmed Yu-Gi-Oh!, 2026-12-29): one hears it come to stand, and go into what it does. Each is said only where the
  // game, or what happens then, says nothing itself. `shown` and `goes` may be voices of the game; else it is the stuff its cards are made of.
  const up = table.shows && coming && (coming.by !== 'you' || table.page?.watch) ? `${coming.n} ${table.shows.id}` : null;
  useEffect(() => {
    if (up === null) return;
    const own = soundsOf(game.id)?.voices, since = performance.now(), turned = beat !== null; // one that a beat turns up has the sound of that beat
    if (!turned && !comesItself.current && table.upMs >= READ_MS) say(own?.shown ? 'shown' : 'lift', { after: STANDS_S, theirs: true, ...(!own?.shown && { gain: 5 }) });
    return () => {
      if (performance.now() - since < READ_MS) return;
      const before = saidSoFar();
      setTimeout(() => saidSoFar() === before && say(own?.goes ? 'goes' : 'drop', { theirs: true, ...(!own?.goes && { gain: 2 }) }));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up, game.id]);

  useEffect(() => {
    if (!over || ended.current) return;
    const voice = over.won === null ? null : over.won ? 'win' : 'loss';
    if (voice && !ends) ahead(voice);
    if (!ends) return;
    ended.current = true;
    if (voice) say(voice, { picture: true }); // it is drawn to what moves on the last page
  }, [over, ends]);

  useHandHeard();
  useLandingHeard(game.id, (coming ?? step)?.by === 'foe');
  return null;
}

/** A thing touches the table: the heavier, the louder, and from where it stands. What its game says itself in that moment is not said twice. */
function useLandingHeard(game: string, theirs: boolean): void {
  const by = useRef(theirs);
  by.current = theirs;
  useEffect(() => {
    let before = 0;
    const begins = () => void (before = saidSoFar());
    const lands = ({ detail: { id, heavy, x } }: CustomEvent<Lands>) => {
      const waited = touched(id), own = soundsOf(game)?.voices;
      if (waited || saidSoFar() !== before || (own?.play && !own.down)) return; // paper on wood is not what its cards are made of
      say('down', { gain: 6 * heavy - 2, pan: (x / window.innerWidth - 0.5) * 0.8, theirs: by.current });
    };
    document.body.addEventListener('t-lands', begins, true);
    document.body.addEventListener('t-lands', lands);
    return () => {
      document.body.removeEventListener('t-lands', begins, true);
      document.body.removeEventListener('t-lands', lands);
    };
  }, [game]);
}

/** How much louder than under a mouse, in dB: a finger comes there on purpose, and seldom. */
const OPENS = 7;
const STOPS_MS = 90;
/** A touch that takes a card up at once is heard as that alone. */
const TAKES_MS = 40;
/** What the person's hand does: a card comes under the pointer, is marked, taken up, held over a place that takes it, let go there or put back. */
function useHandHeard(): void {
  const { raised, hold, sent, aim, marked, gathered, notes, table, pointer, pressedAt, looking } = usePlay();
  // Under a finger nothing ticks as it passes: what is heard is that a card or a sign has opened to be read, and that it has closed.
  const read = looking && pointer.current.touch && !hold ? looking.id : null, open = useRef(read);
  useEffect(() => {
    const before = open.current;
    open.current = read;
    if (read !== before) say('over', { gain: read === null ? OPENS - 4 : OPENS });
  }, [read]);
  const source = hold?.source ?? null;
  const now = { raised, source, sent, gathered, note: notes?.n ?? 0, n: table.step?.n };
  const was = useRef(now);
  const letGo = useRef<number>(); // on the board with this number
  useEffect(() => {
    const prev = was.current;
    was.current = prev.n === now.n ? now : { ...now, source: null }; // a new board puts down what was held
    if (prev.n !== now.n) return;
    if (sent && !prev.sent) {
      letGo.current = now.n;
      return source || (pressedAt.current!.word === undefined && aim?.startsWith('thing:')) ? say('drop') : undefined; // a card chosen out of several is given with it: five were, one after another, and nothing was heard (Yu-Gi-Oh!, 2026-12-29)
    }
    if (notes && now.note !== prev.note && !hold && notes.at !== null) return say('refuse');
    if ([...gathered].some((id) => !prev.gathered.has(id))) return say('aim');
    if (gathered.size < prev.gathered.size && table.moves.length) return say('back'); // while they are on their way all marks go by themselves
    if (source && source !== prev.source) return say('lift');
    if (!source && prev.source && letGo.current !== now.n) return say('back');
    if (raised === null || raised === prev.raised || hold) return;
    if (!pointer.current.touch) return say('over');
    setTimeout(() => was.current.source === null && was.current.raised === raised && say('over', { gain: 7 }), TAKES_MS); // a finger passes over nothing: the card it touches is meant, and that made no sound on a phone (2026-12-29)
  });
  // What a finger points out in answer to a question, before a second touch gives it: a card to be thrown away was chosen in silence (Yu-Gi-Oh!, 29 December 2026).
  const points = pointer.current.touch && !hold ? marked?.id ?? null : null;
  useEffect(() => { if (points !== null) say('aim'); }, [points]);
  // Every creature a dragged card only passes over ticked, and the last of them right under the drop: heard is where it stops.
  const aimed = useRef(aim);
  useEffect(() => {
    const fresh = aim !== aimed.current;
    aimed.current = aim;
    if (!fresh || aim === null || marked || sent) return;
    const stops = setTimeout(() => say('aim'), STOPS_MS);
    return () => clearTimeout(stops);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aim, sent, source]);
}
