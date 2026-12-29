/**
 * What a move will make of the board stays foreseen until the blow makes it true. A number is what is true, and changes once: when
 * what changes it gets there. What is foreseen of it stands beside it from the aim, through letting go, the wait for the server
 * and the wind-up, until then. `useSeen` gives a board both for a path; `useArrival` for a value the board works out itself.
 */
import { useEffect, useReducer, useRef } from 'react';
import { useMaybePlay, type Preview } from '../here';
import { ARMOUR, LIFE } from '../heard';
import type { Board, Move } from '../types';
import type { Table } from '../useTable';
import { UNKNOWN, changeAt, fatesOf, valueAt, zonesOf, type Change, type Dies, type Value } from './compare';

/** A preview, and the board it was asked on. `part`: only what all the ways of this move have in common, while it still asks which. */
export type Asked = Preview & { from: Board; part?: boolean };
/** Whether what was seen of one move holds for another: it is that one, or one of the ways whose common part it was. */
export const holdsFor = ({ move, part }: Asked, other: Move): boolean => (
  move === other || (!!part && move.kind === other.kind && move.source === other.source && move.targets.every((t, i) => t === other.targets[i])));
/** A move that was let go with its outcome in sight: when `at` was the last step there was. */
export interface Promised { seen: Asked; at: number }

const TOLD = (key: string): boolean => LIFE.test(key) || ARMOUR.test(key) || key === 'damage';
/** The lives it was to change, by their paths. */
function lives({ from, board }: Asked): string[] {
  const of = (at: string, was: Record<string, unknown> | undefined) => Object.keys(was ?? {}).filter((key) => TOLD(key) && changeAt(from, board, `${at}.${key}`)).map((key) => `${at}.${key}`);
  return [...of('you', from.you), ...of('foe', from.foe), ...Object.keys(from.cards).flatMap((id) => of(id, from.cards[id]))];
}
/** Whether something of it has come about, or has come otherwise: a life has moved, or one who was to die is gone from where it stood. */
function begun(seen: Asked, now: Board): boolean | null {
  const paths = lives(seen), dying = Object.keys(seen.from.cards).filter((id) => seen.fate(id)?.kind === 'dies');
  if (!paths.length && !dying.length) return null;
  const was = zonesOf(seen.from), is = zonesOf(now);
  return paths.some((path) => valueAt(now, path) !== valueAt(seen.from, path)) || dying.some((id) => is.get(id) !== was.get(id));
}

/** Whether what was foreseen is still ahead: until its own step has been shown; and where that has not brought the blow (a spell
 * that waits for their answer), through what follows in the same turn, until it has come or you are asked again. */
export function ahead({ seen, at }: Promised, { step, steps, watching, lookingBack }: Pick<Table, 'step' | 'steps' | 'watching' | 'lookingBack'>): boolean {
  if (!step || lookingBack || step.n < at) return false;
  if (step.n === at) return true;
  return watching && steps.slice(at + 1, step.n + 1).every((s) => s.undoes === null && s.board.turn === seen.from.turn && s.board.active === seen.from.active) && begun(seen, step.board) === false;
}

/** The same preview against the board as the beats and steps since have left it: what has come true is no longer ahead, and of a number
 * that has begun to change nothing more is foretold: each blow says its own. Once its own step is over, only lives and deaths are still to come. */
export function against(seen: Asked, now: Board, dies: Dies, later: boolean): Asked {
  if (now === seen.from) return seen;
  const fates = fatesOf(now, seen.board, dies);
  const fate = (id: string) => (later && fates.get(id)?.kind !== 'dies' ? null : fates.get(id) ?? null);
  return {
    ...seen, fate,
    change: (path) => (fate(path.split('.')[0])?.kind === 'dies' || valueAt(now, path) !== valueAt(seen.from, path) || (later && !TOLD(path.slice(path.lastIndexOf('.') + 1))) ? null : changeAt(now, seen.board, path)),
  };
}

const COUNTS_MS = 200; // from what it was to what it is
const COUNTS = 6; // so many numbers of those between are seen
const WENT_MS = 220; // the ghost goes into the number

export interface Arrival<T, F> {
  /** It as it is to be seen. */
  now: T;
  /** What is foreseen of it. */
  then: F | null;
  /** What was foreseen of it and has come true this moment: a ghost that goes into the number. */
  went: F | null;
  /** It changed this moment. */
  came: boolean;
}

/** A value on its way: what was foreseen of it as it set out, and when it gets there. */
interface Due<T, F> { value: T; was: F | null; at: number }

/**
 * A value as it is to be seen: until `late` ms after it changed what it was, with what was foreseen of it then, and a number counts
 * from there. Blow after blow it goes down as each of them lands. What was foreseen goes as the first of them does, and does not come
 * back for the rest: the numbers of the blows stand there now. `late` null: it does not follow from what was on the screen, and is there at once.
 */
export function useArrival<T, F>(value: T, then: F | null, late: number | null): Arrival<T, F> {
  const [, look] = useReducer((n: number) => n + 1, 0);
  // `old`: what it was before the first that is due; `told`: the forecast that has begun to come true.
  const held = useRef({ value, old: value, then, told: null as string | null, due: [] as Due<T, F>[] });
  const t = performance.now(), h = held.current, says = (of: F | null) => (of === null ? null : JSON.stringify(of));
  if (!Object.is(h.value, value)) {
    if (late === null) Object.assign(h, { old: value, told: null, due: [] });
    else {
      h.due.push({ value, was: h.then, at: Math.max(t + late, h.due[h.due.length - 1]?.at ?? 0) });
      h.told ??= says(h.then);
    }
    h.value = value;
  }
  if (h.told !== says(then)) h.told = null; // another forecast, or none
  h.then = h.told === null ? then : null;
  while (h.due.length > 1 && h.due[1].at <= t) h.old = h.due.shift()!.value;
  useEffect(() => { // after every picture, by what that one shows, another until one shows it at rest: on a slow machine the count was over before
    // the clock for it began, and the purse with 3 of 4 paid stood at its first step, 3 (2026-12-24, SCP)
    const next = h.due.find(({ at }) => t < at + WENT_MS);
    if (!next) return;
    const timer = setTimeout(look, next.at <= t ? COUNTS_MS / COUNTS : next.at - performance.now() + 1);
    return () => clearTimeout(timer);
  });
  const [first, more] = h.due, since = first ? t - first.at : Infinity, ahead = more ? null : h.then;
  if (since < 0) return { now: h.old, then: first.was, went: null, came: false };
  if (since >= WENT_MS) return { now: first && more ? first.value : value, then: ahead, went: null, came: false };
  const { value: to } = first, { old } = h, far = Math.min(1, (Math.floor((since / COUNTS_MS) * COUNTS) + 1) / COUNTS);
  const now = typeof to === 'number' && typeof old === 'number' ? old + Math.sign(to - old) * Math.ceil(Math.abs(to - old) * far) : to;
  return { now: now as T, then: ahead, went: ahead === null ? first.was : null, came: true };
}

export type Seen = Arrival<Value, Change>;
/** One number of the board by its path: what it is, until what changes it gets there, and what is foreseen of it. `late`: ms until
 * then, for a board with blows of its own; the frame knows when its own land. Outside a match, and without a path, there is none. */
export function useSeen(path: string | undefined, late?: number): Seen {
  const play = useMaybePlay(), at = play && path !== undefined;
  return useArrival<Value, Change>(at ? valueAt(play.board, path) : undefined, (at && play.preview?.change(path)) || null, play?.lands == null ? null : late ?? play.lands);
}

/** Which way a change goes for whom the number belongs to. */
export const wayOf = (change: Change | null, good: 'up' | 'down' = 'up'): 'good' | 'bad' | 'unsure' | undefined => (
  !change ? undefined : change.to === UNKNOWN || change.unsure || change.by === null ? 'unsure' : (change.by > 0) === (good === 'up') ? 'good' : 'bad');
