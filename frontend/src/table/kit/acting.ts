/**
 * From the list of legal moves to what a hand may do: pure, so that it can be tested without a page.
 *
 * A move is made by picking up its source and answering its questions in order: its place, then each target, then its
 * mode or number. A spot is one place such an answer can be given: "thing:<id>", "place:<name>", or "table", the board at
 * large, for a move that asks nothing. Nothing here makes up a move: every answer leads to one from the list.
 */
import type { Move } from '../types';

export type Spot = string;
export const TABLE: Spot = 'table';
export const thing = (id: string): Spot => `thing:${id}`;
export const place = (name: string): Spot => `place:${name}`;

/** What is held: a source, or null for moves that start nowhere (a claim, a target asked for), and the answers so far. */
export interface Hold {
  source: string | null;
  picked: readonly Spot[];
}

export const can = (m: Move): boolean => m.why_not === null;

/** The spots a move is answered at, in order. */
export function spotsOf(m: Move): Spot[] {
  return [...(m.placement !== null ? [place(m.placement)] : []), ...m.targets.map(thing)];
}

export interface Question {
  /** Where the next answer can be given, and the moves each leaves. */
  spots: Map<Spot, Move[]>;
  /** Moves that are whole with the answers given. Beside open spots they are the way to stop there ("up to two targets");
   * more than one differ by mode or number and are to be chosen from. */
  whole: Move[];
}

/** The moves still open to a hold. */
export function openTo(moves: readonly Move[], hold: Hold): Move[] {
  return moves.filter((m) => {
    if (!can(m) || m.source !== hold.source) return false;
    const spots = spotsOf(m);
    return hold.picked.every((p, i) => spots[i] === p);
  });
}

export function question(moves: readonly Move[], hold: Hold): Question {
  const spots = new Map<Spot, Move[]>();
  const whole: Move[] = [];
  const add = (spot: Spot, m: Move) => spots.set(spot, [...(spots.get(spot) ?? []), m]);
  for (const m of openTo(moves, hold)) {
    const next = spotsOf(m)[hold.picked.length];
    if (next === undefined) whole.push(m);
    else add(next, m);
  }
  // Nothing more to ask: letting go anywhere on the board does it.
  if (whole.length && spots.size === 0 && hold.source !== null) spots.set(TABLE, whole);
  // Only one place it can go: the board at large means that place.
  else if (spots.size === 1 && [...spots.keys()][0].startsWith('place:')) spots.set(TABLE, [...spots.values()][0]);
  return { spots, whole };
}

export type Answer =
  /** One move is meant. */
  | { kind: 'move'; move: Move }
  /** The same place and targets, several ways: choose one. */
  | { kind: 'ways'; moves: Move[] }
  /** Another question follows. */
  | { kind: 'more'; hold: Hold };

/** What giving the next answer at `spot` comes to, or null when the spot is no answer. */
export function answer(moves: readonly Move[], hold: Hold, spot: Spot): Answer | null {
  const asked = question(moves, hold);
  const left = asked.spots.get(spot);
  if (!left) return null;
  if (left === asked.whole) return left.length === 1 ? { kind: 'move', move: left[0] } : { kind: 'ways', moves: left };
  const meant = spot === TABLE ? [...asked.spots.keys()][0] : spot;
  const next: Hold = { source: hold.source, picked: [...hold.picked, meant] };
  const after = question(moves, next);
  const more = [...after.spots.keys()].some((s) => s !== TABLE);
  if (more) return { kind: 'more', hold: next };
  return left.length === 1 ? { kind: 'move', move: left[0] } : { kind: 'ways', moves: left };
}

/** What a thing on the board can be to the hand now. */
export type Standing = 'use' | 'spot' | 'held' | 'no' | null;

export function standingOf(moves: readonly Move[], hold: Hold | null, id: string): Standing {
  if (hold?.source === id) return 'held';
  const asked = question(moves, hold ?? { source: null, picked: [] });
  if (asked.spots.has(thing(id))) return 'spot';
  if (hold) return null;
  const own = moves.filter((m) => m.source === id);
  if (own.some(can)) return 'use';
  return own.length ? 'no' : null;
}

/** Why this thing cannot be used, when it has moves and none can be made. */
export function refusalOf(moves: readonly Move[], id: string): string | null {
  const own = moves.filter((m) => m.source === id);
  return own.length && !own.some(can) ? own[0].why_not : null;
}

/** Moves that stand on no thing or place: end the turn, pass, yes and no. */
export function bare(moves: readonly Move[]): Move[] {
  return moves.filter((m) => m.source === null && spotsOf(m).length === 0);
}

const ENDS = new Set(['end_turn', 'end', 'pass', 'done']);
export function endMoveOf(moves: readonly Move[]): Move | undefined {
  return bare(moves).find((m) => ENDS.has(m.kind));
}

/** The moves that nothing on the board leads to, given what stands on it: the frame offers them itself. */
export function outOfReach(moves: readonly Move[], stands: (key: string) => boolean): Move[] {
  return moves.filter((m) => {
    if (!can(m) || stands(`move:${m.id}`)) return false;
    if (m.source !== null && !stands(thing(m.source))) return true;
    const spots = spotsOf(m);
    if (m.source === null && spots.length === 0) return true;
    return !spots.every(stands);
  });
}
