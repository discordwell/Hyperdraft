/**
 * A match as the client holds it: every step so far, and which one is on the screen.
 *
 * The server only ever adds steps, so an answer that arrives late adds nothing and can never put an old board over a
 * new one. The person's own steps show at once; the opponent's show one at a time, `pace` apart. The person may move
 * once the board has caught up.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { brought } from './ahead';
import { LOSES } from './here';
import { TableError, table } from './api';
import { cardOf, type Held } from './beats';
import { markRead, wasRead } from './memory';
import { turnOf, type GameModule } from './module';
import { PACE_MS, atIt, inPart, printed, tellingOf, upFor, type Reader, type Telling } from './pace';
import type { Beat, Board, Move, Page, Preview, Step } from './types';
import { beginsNowhere } from './kit/acting';

/** Held up for so much of the pace, a card has been read. */
const SEEN = 0.3;
/** So much of the pace a turn that is played again is seen as it stood. */
const LOOKED_AT = 0.9;
/** Their answer to what you did in your own turn, ms: thought about for no longer, it is a part of what you did. */
const ANSWERS_MS = 500;
const WAIT_S = 20;
const RETRY_MS = 1500;
/** No answer came, or only word from a server that is going down or coming up. */
const lost = (e: unknown) => !(e instanceof TableError) || [502, 503, 504].includes(e.status);
const NOT_MADE = 'That did not work. Try it again.';

export interface Table<B extends Board = Board> {
  page: Omit<Page<B>, 'steps'> | null;
  steps: Step<B>[];
  /** The step on the screen, and its board; while the next step's beats are shown, the board as they have left it. */
  step: Step<B> | null;
  board: B | null;
  /** A step of the other side (or, when watching, of either) about to be shown: it is announced over the board as it stands,
   * and then it happens. */
  coming: Step<B> | null;
  /** What has happened of `coming` so far; `beat` is the last of them, happening now. */
  beats: Beat[];
  beat: Beat | null;
  /** How long `beat` has, in ms, until the next begins: what a board draws of it is over by then, or goes on beside that. */
  beatMs: number;
  /** How long `coming` is announced, in ms, before the first of its beats or before it happens: what a board does with it until then. */
  standsMs: number;
  /** What all times are parts of, in ms, as the person has set it. */
  pace: number;
  /** How long, in ms, what the step on the screen brought is still at it: something falls, or comes with a moment of its own. */
  rests: () => number;
  /** The card held up over the board for `coming`: the one that is played, or the one its last beat turned up. */
  shows: Held | null;
  /** How long that card is up from when it came, in ms, if nobody keeps it: until what it does takes it down. */
  upMs: number;
  /** It stays up while somebody reads on (the pointer is on it), and goes on at once when they are done. */
  keep: (on: boolean) => void;
  /** Steps are still being shown, or somebody else is thinking. */
  watching: boolean;
  thinking: boolean;
  /** They only answer what you did with a thing of yours in your own turn (a guard, a block, a pass), and have not thought about it for long
   * nor held up a card: your turn goes on. What you could use stays lit, and what you press has its turn afterwards. */
  answers: boolean;
  /** Your own turn goes on, and something of theirs that you have set off is still to be seen, however long it takes. The button that ends the turn stays
   * where it is, unlit, and a press on it has its turn when that is over: it was "Next" for a quarter of a second, and swallowed the press (Yu-Gi-Oh!, 29 December 2026). */
  amid: boolean;
  /** What you could do before that, without the thing you did it with; the next moves once they are known. */
  open: readonly Move[];
  /** It is your move and the board has caught up; `moves` is empty otherwise. */
  yours: boolean;
  /** A move is on its way to the server. */
  busy: boolean;
  /** An earlier step is on the screen. */
  lookingBack: boolean;
  /** Another course of a match that is over is being shown on the table (`replay`): both sides' steps one at a time, and `over` is null for as long. */
  replayed: boolean;
  /** What the big button does once that has been shown to its end. */
  onward?: { word: string; go: () => void };
  /** Show `course` from its step `at` on, which stands there at once; null returns to how the match ended. */
  replay: (course: Step<B>[] | null, at?: number) => void;
  ask: string | null;
  moves: Move[];
  over: Page<B>['over'];
  /** `over`, for as long as the table is to show it: not while an earlier step is on the screen, nor with the last page put aside. Then all
   * that fell off the table for it lies there again. */
  ended: Page<B>['over'];
  /** Resolves once the server has answered, however long the line is down: to the reason the move was not made, or null when it was. */
  act: (move: Move | string) => Promise<string | null>;
  /** `act`, one after another, for as long as each can still be made: what they answer may be over before the last of them. */
  line: (moves: readonly string[]) => Promise<string | null>;
  /** What a move would do. Kept until the match moves on; `reason: "late"` is no answer. */
  look: (move: Move | string) => Promise<Preview<B>>;
  undo: { can: boolean; why: string | null; take: () => Promise<string | null> };
  concede: () => Promise<string | null>;
  /** Go on now: from a card that is held up to what it does, and from there to the next step. */
  next: () => void;
  /** While paused no step follows by itself: `next` still shows one. */
  paused: boolean;
  pause: (on: boolean) => void;
  /** The same, for what stands over the board: a panel, or `by` the game itself its first hand, large and to be read. Each lets go of its own. */
  wait: (on: boolean, by?: 'panel' | 'hand') => void;
  /** The game holds its first hand out to be read: nobody begins, and no turn is called. */
  held?: boolean;
  /** Show the newest board now. */
  skip: () => void;
  /** Look back at an earlier step; null returns to now. */
  revisit: (n: number | null) => void;
  /** The match cannot be reached for good (gone, or begun under rules too unlike today's): the server's answer. */
  gone: TableError | null;
  /** The last request failed and is being tried again. */
  offline: boolean;
}

/** More is to come without a move of ours: the other side's, or an AI that sits down at an empty seat. */
const comes = (page: Omit<Page, 'steps'>): boolean => !page.over && (page.turn === 'foe' || page.guest?.name === null);

/** Your last move, if it was made with a thing of yours and it has been your turn ever since. */
function goingOn<B extends Board>(steps: readonly Step<B>[], game: Pick<GameModule<B>, 'whose'>): Step<B> | null {
  for (let i = steps.length - 1; i > 0 && turnOf(steps[i].board, game) === 'you'; i--) {
    if (steps[i].by === 'you' && steps[i].kind !== 'alone') return steps[i].source === null ? null : steps[i];
  }
  return null;
}

/** `game` reads its own beats; null while it is still loading, and until then nothing goes on. */
const NOBODY: ReadonlySet<string> = new Set();
export function useTable<B extends Board = Board>(id: string, pace = PACE_MS, game?: (Reader & Pick<GameModule, 'whose'>) | null): Table<B> {
  const [page, setPage] = useState<Omit<Page<B>, 'steps'> | null>(null);
  const [went, setSteps] = useState<Step<B>[]>([]);
  const [course, setCourse] = useState<{ steps: Step<B>[]; at: number } | null>(null);
  const steps = course?.steps ?? went;
  const [shown, setShown] = useState(-1);
  const [announced, setAnnounced] = useState(-1);
  const [beaten, setBeaten] = useState({ step: -1, beat: -1 }); // how far the beats of the announced step have been shown
  const [back, setBack] = useState<number | null>(null);
  const [gone, setGone] = useState<TableError | null>(null);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paused, pause] = useState(false);
  const [holds, setHolds] = useState<ReadonlySet<string>>(NOBODY), waits = holds.size > 0;
  const wait = useCallback((on: boolean, by = 'panel') => setHolds((was) => (was.has(by) === on ? was : new Set(on ? [...was, by] : [...was].filter((one) => one !== by)))), []);
  const held = useRef<Step<B>[]>([]);
  const asked = useRef<readonly Move[]>([]); // what you could do when it was last your move
  const looks = useRef(new Map<string, Promise<Preview<B>>>());

  const take = useCallback((said: Page<B>) => {
    const answer = { ...said, moves: said.moves.map(beginsNowhere) };
    const have = held.current.length;
    const fresh = answer.steps.filter((s) => s.n >= have);
    if (fresh.length && fresh[0].n !== have) return; // a gap: the next look asks from what we hold
    if (answer.last < have - 1) return; // older than what is on the screen
    const opening = have === 0;
    held.current = [...held.current, ...fresh];
    looks.current.clear();
    if (answer.turn === 'you') asked.current = answer.moves;
    const { steps: _steps, ...rest } = answer;
    setSteps(held.current);
    setPage(rest);
    setOffline(false);
    // A match opened just now plays from the deal; one come back to is shown as it stands: something was chosen in it.
    if (opening && held.current.some((s) => s.by === (answer.watch ? 'foe' : 'you') && s.kind !== 'alone')) setShown(held.current.length - 1);
  }, []);

  useLayoutEffect(() => { // what came with the press that opened it stands with the first picture of the page
    const page = brought<B>(id);
    if (page) take(page);
  }, [id, take]);

  const failed = useCallback((e: unknown) => {
    if (e instanceof TableError && (e.status === 404 || e.status === 410)) setGone(e);
    else setOffline(true);
  }, []);

  // One request at a time for whatever comes next, for as long as it is not our move; and until the server answers again.
  const asking = !gone && (page === null || offline || comes(page));
  useEffect(() => {
    if (!asking) return;
    const stop = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = () => {
      table.look<B>(id, held.current.length - 1, held.current.length ? WAIT_S : 0, stop.signal)
        .then((answer) => {
          if (stop.signal.aborted) return;
          take(answer);
          // Nothing to wait for ends this effect, unless the answer to a move has just changed that: then it asks on.
          if (comes(answer)) next();
          else timer = setTimeout(next, RETRY_MS);
        })
        .catch((e) => {
          if (stop.signal.aborted) return;
          failed(e);
          timer = setTimeout(next, RETRY_MS);
        });
    };
    timer = setTimeout(next, offline ? RETRY_MS : 0);
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
    // `offline` only says how soon to begin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, asking, take, failed]);

  // Show the steps one after another: the person's own at once, everybody else's announced before it happens (`pace.ts`).
  const last = steps.length - 1;
  const watch = !!page?.watch;
  const gameId = page?.game ?? '';
  const show = useCallback((n: number) => setShown((s) => Math.max(s, n)), []);
  const current = steps[shown] as Step<B> | undefined;
  const begins = course?.at === shown; // the board that a course begins with is seen before anything is done on it
  const next = steps[shown + 1] as Step<B> | undefined;
  const others = useCallback((s: Step | undefined) => s?.by === 'foe' || (s?.by === 'you' && (watch || course !== null || s.kind === 'alone')), [watch, course]);
  const going = useRef<{ by: Step['by']; parts: number }>({ by: null, parts: 0 }); // how long one side has been told without a break
  const rest = useRef({ n: -1, at: 0, still: 0 }); // what the step on the screen had still falling as it came there
  const first = useRef<{ of: Step<B>; as: typeof game; told: Telling<B> } | null>(null);
  const told = useMemo(() => {
    if (!next || !current) return null;
    const { n, at, still } = rest.current;
    const says = tellingOf(steps, next.n, (game ?? {}) as Reader<B>, {
      others, pace,
      read: (name, text) => wasRead(gameId, name, text),
      waited: next.by === null || next.by === going.current.by ? going.current.parts : 0,
      still: n !== current.n ? 0 : others(next) ? still : Math.max(0, still - (Date.now() - at) / pace), // before a move of your own time has gone by that nothing was told in
    });
    // What came after it since says whether the card falls on the person: then it stays longer to be read. All else is as it was begun.
    const { told: was } = first.current?.of === next && first.current.as === game ? first.current : { told: null };
    first.current = { of: next, as: game, told: was ? (says.stands > was.stands ? { ...was, stands: says.stands, read: says.read } : was) : says };
    return first.current.told;
  }, [next, current, game, others, gameId, pace, steps]);
  const begun = next && beaten.step === next.n ? beaten.beat + 1 : 0; // of the beats of `next`
  const stopped = paused || waits || game === null;
  const came = useRef({ step: -1, at: 0 }); // when the step on the screen came there
  const stood = useRef<{ n: number; at: number } | null>(null); // since when the next one is announced
  const hidden = useRef(false); // the match has not been opened yet
  const atOnce = useRef(0); // how many followed in one frame
  const reads = useRef({ up: false, on: false, then: null as (() => void) | null }); // a card is held up; it is being read on; what waits for that
  const keep = useCallback((on: boolean) => {
    const { then } = reads.current;
    reads.current.on = on;
    if (on || !then) return;
    reads.current.then = null;
    then();
  }, []);
  // Before the page is painted: what our own move did follows its preview, and the board does not go back between the two.
  useLayoutEffect(() => {
    if (came.current.step !== shown || hidden.current) came.current = { step: shown, at: Date.now() }; // nobody looked at it behind the page before
    hidden.current = waits && shown <= 0;
    if (stopped || stood.current?.n !== announced) stood.current = null;
    if (!next || (stopped && current)) return; // the deal is always shown
    if (announced === next.n) stood.current ??= { n: announced, at: Date.now() };
    const up = stood.current ? Date.now() - stood.current.at : 0;
    const { before, stands, beats } = told ?? { before: 0, stands: 0, beats: [] };
    const looked = Date.now() - came.current.at; // the board stood there while the next step was still being thought of
    const landed = () => {
      const { by, parts } = going.current;
      const takes = before + stands + beats.reduce((sum, b) => sum + b, 0) - (told?.read ?? 0);
      going.current = next.by === null || next.by === by ? { by, parts: parts + takes } : { by: next.by, parts: takes };
      rest.current = { n: next.n, at: Date.now(), still: told?.still ?? 0 };
      show(next.n);
    };
    let ms: number;
    let then = () => setAnnounced(next.n);
    if (announced < next.n) {
      ms = Math.max(0, pace * (begins ? Math.max(before, LOOKED_AT) : before) - looked);
      if (!beats.length && !stands) then = landed;
    } else if (begun < beats.length) {
      // What the other side did just now (a block) is seen before our own step (the damage) begins.
      ms = begun > 0 ? pace * beats[begun - 1] : Math.max(0, pace * stands - (others(next) ? up : looked));
      then = () => setBeaten({ step: next.n, beat: begun });
    } else {
      ms = beats.length ? pace * beats[beats.length - 1] : Math.max(0, pace * stands - up);
      then = landed;
    }
    if (ms === 0 && atOnce.current < 20) { // React stops a page that follows itself 50 times
      atOnce.current++;
      then();
      return;
    }
    const timer = setTimeout(() => {
      atOnce.current = 0;
      if (reads.current.up && reads.current.on) reads.current.then = then;
      else then();
    }, ms);
    return () => {
      clearTimeout(timer);
      reads.current.then = null;
    };
    // Not on `steps`: one that arrives while another is shown must not hold it up.
  }, [current, next, shown, told, begun, begins, announced, stopped, waits, pace, others, show]);

  const caughtUp = shown >= last;
  const yours = page?.turn === 'you' && caughtUp && back === null && !busy;
  const thinking = page?.turn === 'foe' && caughtUp;

  // One sent is sent again until it is answered: a request names the step it follows, so the server does it once.
  const left = useRef(false);
  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
    };
  }, []);
  const send = useCallback(async (request: (at: number) => Promise<Page<B>>) => {
    setBusy(true);
    setBack(null);
    const at = held.current.length - 1;
    try {
      while (!left.current) {
        try {
          const answer = await request(at);
          take(answer);
          // Sent twice, it was made the first time; or the match moved on without it, as after a deploy that changed the cards.
          const made = !!answer.over || answer.steps.some((s) => s.n > at && s.by === 'you');
          return answer.refused ?? (answer.late && !made ? NOT_MADE : answer.loses ? LOSES : null);
        } catch (e) {
          failed(e);
          if (!lost(e)) return NOT_MADE;
          await new Promise((again) => setTimeout(again, RETRY_MS));
        }
      }
      return null;
    } finally {
      setBusy(false);
    }
  }, [take, failed]);

  const warned = useRef(''); // the line that is known to lose the match, and the step it was told at
  const line = useCallback(async (ids: readonly string[]) => {
    let open: readonly Move[] | null = null;
    for (const move of ids) {
      if (open && !(open as readonly Move[]).some((m) => m.id === move && m.why_not === null)) break;
      const why = await send((n) => {
        const all = JSON.stringify([n, ids]);
        return table.move<B>(id, move, n, open || warned.current === all ? undefined : ids).then((answer) => {
          open = answer.turn === 'you' ? answer.moves : [];
          warned.current = answer.loses ? all : '';
          return answer;
        });
      });
      if (why || left.current) return why;
    }
    return null;
  }, [id, send]);

  /** Taken back is the last press, with all that was answered by it. */
  const undo = useCallback(async () => {
    for (;;) {
      let goes = false;
      const why = await send((n) => table.undo<B>(id, n).then((answer) => {
        goes = answer.turn === 'you' && answer.undo.can;
        return answer;
      }));
      if (why || left.current || !goes || !game?.between?.(held.current[held.current.length - 1].board)) return why;
    }
  }, [id, send, game]);

  const idOf = (move: Move | string) => (typeof move === 'string' ? move : move.id);
  const at = back ?? Math.min(shown, last);
  const step = steps[at] ?? null;
  const coming = back === null && announced === shown + 1 ? steps[announced] ?? null : null;
  const beats = useMemo(() => (coming && told ? told.inside.slice(0, begun).map((b) => b.beat) : []), [coming, told, begun]);
  const shows = coming && told ? told.turned[begun - 1] ?? (beats.some((b) => b.down) ? null : told.own) : null;
  reads.current.up = shows !== null;
  const upMs = shows && told ? pace * upFor(told, begun) : 0;
  const board = (coming && begun ? told?.inside[begun - 1]?.board : null) ?? step?.board ?? null;
  // An answer that takes its time, or shows a card, is theirs: until it is your move again nothing of yours comes back in between.
  const did = useMemo(() => (watch || !page || page.over ? null : goingOn(steps, (game ?? {}) as Pick<GameModule<B>, 'whose'>)), [watch, page, steps, game]);
  const [long, setLong] = useState(false);
  const holdsUp = shows !== null && coming?.by === 'foe';
  useEffect(() => {
    if (yours || holdsUp) setLong(holdsUp);
    if (!thinking) return;
    const timer = setTimeout(() => setLong(true), ANSWERS_MS);
    return () => clearTimeout(timer);
  }, [yours, holdsUp, thinking]);
  const amid = did !== null && !yours && !busy && back === null && (page!.turn === 'foe' || steps.slice(shown + 1).some((s) => s.by === 'foe')), answers = amid && !long && !holdsUp;
  const open = useMemo(() => (!page || page.turn === 'you' ? page?.moves ?? [] : asked.current.filter((m) => did === null || m.source !== did.source)), [page, did]);
  const beatMs = pace * (told?.beats[begun - 1] ?? 0), standsMs = coming ? pace * (told?.stands ?? 0) : 0;

  // A card is read once it has been held up for a while, or played by the person: no match holds it up as new again.
  const fresh = shows?.fresh ? shows.id : null;
  useEffect(() => {
    if (fresh === null || !coming) return;
    const since = Date.now();
    return () => {
      const there = fresh in coming.board.cards ? coming.board : steps[coming.n - 1].board;
      if (Date.now() - since >= pace * SEEN && there.cards[fresh] && !inPart(game ?? {}, fresh, there)) markRead(gameId, there.cards[fresh].name, printed(game ?? {}, fresh, there));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh, coming?.n]);
  useEffect(() => {
    const id = current?.by === 'you' && !watch && current.n > 0 ? cardOf(current, steps[current.n - 1].board) : null;
    const card = id === null ? undefined : current!.board.cards[id];
    if (card) markRead(gameId, card.name, printed(game ?? {}, id!, current!.board));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, watch, gameId, game]);

  const replay = useCallback((to: Step<B>[] | null, at = 0) => {
    const n = to ? at : held.current.length - 1;
    setCourse(to && { steps: to, at });
    setBack(null);
    setShown(n);
    setAnnounced(n);
    setBeaten({ step: -1, beat: -1 });
    going.current = { by: null, parts: 0 };
    rest.current = { n: -1, at: 0, still: 0 };
  }, []);

  const moves = useMemo(() => (yours && board ? (game as Reader<B> | null)?.moves?.(page!.moves, board) ?? page!.moves : []), [yours, page, board, game]);

  return useMemo<Table<B>>(() => ({
    page, steps, step, board, coming, beats, beat: beats[beats.length - 1] ?? null, beatMs, standsMs, pace, shows, upMs, keep,
    rests: () => (rest.current.n !== at ? 0 : Math.max(0, pace * atIt(steps, at, (game ?? {}) as Reader<B>, rest.current.still) - (Date.now() - rest.current.at))),
    watching: page !== null && (page.turn === 'foe' || !caughtUp),
    thinking, answers, amid, open,
    yours, busy, lookingBack: back !== null, ask: yours ? page!.ask : null, moves,
    over: caughtUp && !course ? page?.over ?? null : null, ended: caughtUp && back === null && !course ? page?.over ?? null : null,
    replayed: course !== null, replay,
    act: (move) => line([idOf(move)]),
    line,
    look: (move) => {
      const key = idOf(move);
      const known = looks.current.get(key);
      if (known) return known;
      const asked = table.preview<B>(id, key, held.current.length - 1)
        .then((seen) => {
          if (!seen.ok && seen.reason === 'late') {
            looks.current.delete(key); // not an answer about the move: the match has moved on
            table.look<B>(id, held.current.length - 1).then(take, failed);
          }
          return seen;
        }, (e): Preview<B> => {
          looks.current.delete(key);
          failed(e);
          return { ok: false, reason: 'late' };
        });
      looks.current.set(key, asked);
      return asked;
    },
    undo: { can: yours && !!page?.undo.can, why: page?.undo.why ?? null, take: undo },
    concede: () => send((n) => table.concede<B>(id, n)),
    next: () => {
      const to = !coming || !told ? -1 : begun === 0 ? 0 : told.turned.findIndex((c, i) => i >= begun && c !== null);
      if (coming && to >= 0 && to < told!.inside.length) setBeaten({ step: coming.n, beat: to });
      else show(Math.min(shown + 1, last));
    },
    paused, pause, wait, held: holds.has('hand'),
    skip: () => show(last),
    revisit: setBack,
    gone, offline,
  }), [game, at, page, moves, steps, step, board, coming, beats, beatMs, pace, shows, upMs, told, begun, back, paused, shown, show, caughtUp, thinking, answers, amid, open, yours, busy, watch, gone, offline, id, send, line, undo, keep, course, replay, last]);
}
