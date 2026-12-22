/**
 * A match as the client holds it: every step so far, and which one is on the screen.
 *
 * The server only ever adds steps, so an answer that arrives late adds nothing and can never put an old board over a
 * new one. The person's own steps show at once; the opponent's show one at a time, `pace` apart. The person may move
 * once the board has caught up.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TableError, table } from './api';
import { cardIn, cardOf, namesHeld, played, type Held } from './beats';
import { aboutOf, type GameModule } from './module';
import type { Beat, Board, Move, Page, Preview, Step } from './types';

/** From one of the opponent's moves to the next. */
export const PACE_MS = 1300;
/** One beat of a step; many of them go quicker. */
export const beatMs = (pace: number, beats: number) => pace * (beats > 6 ? 0.22 : 0.42);
/** A card held up: long enough to be read when it is new to this match, else to be known again. */
const READ = 1.9;
const KNOWN = 0.8;
/** Seen in passing: a plain land. */
const GLANCE = 0.3;
/** What comes of the card that was held up just now (it enters, its ability goes off) needs no second look at it. */
const GOES_ON = { after: 0.15, takes: 0.4 };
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
  /** The card held up over the board for `coming`: the one that is played, or the one its last beat turned up. */
  shows: Held | null;
  /** Steps are still being shown, or somebody else is thinking. */
  watching: boolean;
  thinking: boolean;
  /** It is your move and the board has caught up; `moves` is empty otherwise. */
  yours: boolean;
  /** A move is on its way to the server. */
  busy: boolean;
  /** An earlier step is on the screen. */
  lookingBack: boolean;
  ask: string | null;
  moves: Move[];
  /** What the last refused move was refused for; cleared by the next one made. */
  refused: string | null;
  over: Page<B>['over'];
  /** Resolves once the server has answered, however long the line is down: to the reason the move was not made, or null when it was. */
  act: (move: Move | string) => Promise<string | null>;
  /** What a move would do. Kept until the match moves on; `reason: "late"` is no answer. */
  look: (move: Move | string) => Promise<Preview<B>>;
  undo: { can: boolean; why: string | null; take: () => Promise<string | null> };
  concede: () => Promise<string | null>;
  /** Go on now: from a card that is held up to what it does, and from there to the next step. */
  next: () => void;
  /** While paused no step follows by itself: `next` still shows one. */
  paused: boolean;
  pause: (on: boolean) => void;
  /** The same, for a panel that stands over the board. */
  wait: (on: boolean) => void;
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

/** `game` reads its own beats; null while it is still loading, and until then nothing goes on. */
export function useTable<B extends Board = Board>(id: string, pace = PACE_MS, game?: Pick<GameModule, 'beat' | 'about' | 'reads'> | null): Table<B> {
  const [page, setPage] = useState<Omit<Page<B>, 'steps'> | null>(null);
  const [steps, setSteps] = useState<Step<B>[]>([]);
  const [shown, setShown] = useState(-1);
  const [announced, setAnnounced] = useState(-1);
  const [beaten, setBeaten] = useState({ step: -1, beat: -1 }); // how far the beats of the announced step have been shown
  const [back, setBack] = useState<number | null>(null);
  const [refused, setRefused] = useState<string | null>(null);
  const [gone, setGone] = useState<TableError | null>(null);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paused, pause] = useState(false);
  const [waits, wait] = useState(false);
  const held = useRef<Step<B>[]>([]);
  const looks = useRef(new Map<string, Promise<Preview<B>>>());

  const take = useCallback((answer: Page<B>) => {
    const have = held.current.length;
    const fresh = answer.steps.filter((s) => s.n >= have);
    if (fresh.length && fresh[0].n !== have) return; // a gap: the next look asks from what we hold
    if (answer.last < have - 1) return; // older than what is on the screen
    const opening = have === 0;
    held.current = [...held.current, ...fresh];
    looks.current.clear();
    const { steps: _steps, ...rest } = answer;
    setSteps(held.current);
    setPage(rest);
    setOffline(false);
    // A match opened just now plays from the deal; one come back to is shown as it stands.
    if (opening && held.current.some((s) => s.by === (answer.watch ? 'foe' : 'you'))) setShown(held.current.length - 1);
  }, []);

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

  // Show the steps one after another: the person's own at once, everybody else's `pace` apart, each announced before it happens.
  const last = steps.length - 1;
  const watch = !!page?.watch;
  const show = useCallback((n: number) => setShown((s) => Math.max(s, n)), []);
  const current = steps[shown] as Step<B> | undefined;
  const next = steps[shown + 1] as Step<B> | undefined;
  const inside = useMemo(() => played(next, current?.board, game?.beat as GameModule<B>['beat']), [next, current, game]);
  const begun = next && beaten.step === next.n ? beaten.beat + 1 : 0; // of the beats of `next`
  const others = useCallback((s: Step<B> | undefined) => s?.by === 'foe' || (watch && s?.by === 'you'), [watch]);

  const acts = inside.some((b) => b.beat.acts); // what is used is seen to do it itself

  /** The cards `next` holds up: its own, and what each beat turns up. */
  const holds = useMemo(() => {
    if (!next || !current) return { own: null, beats: [] };
    const seen = new Set(steps.slice(1, next.n).flatMap((s) => namesHeld(s, steps[s.n - 1].board)));
    const hold = (id: string | null, board: B, read = true): Held | null => {
      if (id === null) return null;
      const card = next.board.cards[id] ?? board.cards[id];
      const about = card?.name ? aboutOf(game ?? {}, card, id, next.board) : null;
      const fresh = read && !!about?.text && !seen.has(card.name);
      if (card?.name) seen.add(card.name);
      return { id, fresh, glance: about?.glance };
    };
    const own = hold(cardOf(next, current.board), current.board, others(next) && game?.reads?.(next) !== false);
    return { own: acts && !own?.fresh ? null : own, beats: inside.map((b) => hold(cardIn(b.beat), b.board)) };
    // Not on `steps`: those before `next` do not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, current, inside, game, others]);
  const stopped = paused || waits || game === null;
  const came = useRef({ step: -1, at: 0 }); // when the step on the screen came there
  const atOnce = useRef(0); // how many followed in one frame
  // Before the page is painted: what our own move did follows its preview, and the board does not go back between the two.
  useLayoutEffect(() => {
    if (came.current.step !== shown) came.current = { step: shown, at: Date.now() };
    if (!next || (stopped && current)) return; // the deal is always shown
    const count = inside.length;
    const { own } = holds;
    const known = own && (next.board.cards[own.id] ?? current?.board.cards[own.id])?.name;
    const goesOn = others(next) && others(current) && !own && next.source !== null && next.source === current?.source;
    const card = own?.fresh ? READ : own?.glance ? GLANCE : known ? KNOWN : acts ? 0.15 : goesOn ? GOES_ON.takes : 0.55;
    const beat = (i: number) => (holds.beats[i] ? pace * (holds.beats[i]!.fresh ? READ : KNOWN) : beatMs(pace, count) * (inside[i].beat.lasts ?? 1));
    const bare = next.source === null && next.placement === null && next.targets.length === 0;
    const again = others(next) && others(current) && next.source === null && next.label === current?.label && !count; // "Chooses a card", three times
    let ms: number;
    let then = () => setAnnounced(next.n);
    if (announced < next.n) {
      if (!others(next) || again) ms = 0;
      else if (bare && !count) ms = pace * 0.5;
      else ms = pace * (goesOn ? GOES_ON.after : others(current) ? 0.45 : 0.2);
      if (!count && (bare || again || !others(next))) then = () => show(next.n);
    } else if (begun < count) {
      // What the other side did just now (a block) is seen before our own step (the damage) begins.
      ms = begun > 0 ? beat(begun - 1) : others(next) ? pace * card : others(current) ? Math.max(0, pace * 0.45 - (Date.now() - came.current.at)) : 0;
      then = () => setBeaten({ step: next.n, beat: begun });
    } else {
      ms = count ? beat(count - 1) : pace * card;
      then = () => show(next.n);
    }
    if (ms === 0 && atOnce.current < 20) { // React stops a page that follows itself 50 times
      atOnce.current++;
      then();
      return;
    }
    const timer = setTimeout(() => {
      atOnce.current = 0;
      then();
    }, ms);
    return () => clearTimeout(timer);
    // Not on `steps`: one that arrives while another is shown must not hold it up.
  }, [current, next, shown, inside, holds, begun, announced, stopped, pace, others, show]);

  const caughtUp = shown >= last;
  const yours = page?.turn === 'you' && caughtUp && back === null && !busy;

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
          const why = answer.refused ?? (answer.late && !made ? NOT_MADE : null);
          setRefused(why);
          return why;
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

  const idOf = (move: Move | string) => (typeof move === 'string' ? move : move.id);
  const at = back ?? Math.min(shown, last);
  const step = steps[at] ?? null;
  const coming = back === null && announced === shown + 1 ? steps[announced] ?? null : null;
  const beats = useMemo(() => (coming ? inside.slice(0, begun).map((b) => b.beat) : []), [coming, inside, begun]);
  const shows = coming ? holds.beats[begun - 1] ?? (beats.some((b) => b.down) ? null : holds.own) : null;
  const board = (coming && begun ? inside[begun - 1]?.board : null) ?? step?.board ?? null;

  return useMemo<Table<B>>(() => ({
    page, steps, step, board, coming, beats, beat: beats[beats.length - 1] ?? null, shows,
    watching: page !== null && (page.turn === 'foe' || !caughtUp),
    thinking: page?.turn === 'foe' && caughtUp,
    yours, busy, lookingBack: back !== null, ask: yours ? page!.ask : null, moves: yours ? page!.moves : [],
    refused, over: caughtUp ? page?.over ?? null : null,
    act: (move) => send((n) => table.move<B>(id, idOf(move), n)),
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
    undo: { can: yours && !!page?.undo.can, why: page?.undo.why ?? null, take: () => send((n) => table.undo<B>(id, n)) },
    concede: () => send((n) => table.concede<B>(id, n)),
    next: () => {
      const to = !coming ? -1 : begun === 0 ? 0 : holds.beats.findIndex((c, i) => i >= begun && c !== null);
      if (coming && to >= 0 && to < inside.length) setBeaten({ step: coming.n, beat: to });
      else show(Math.min(shown + 1, held.current.length - 1));
    },
    paused, pause, wait,
    skip: () => show(held.current.length - 1),
    revisit: setBack,
    gone, offline,
  }), [page, steps, step, board, coming, beats, shows, holds, inside, begun, back, paused, shown, show, caughtUp, yours, busy, watch, refused, gone, offline, id, send]);
}
