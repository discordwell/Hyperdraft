/** What lifts a whole row (Craterhoof Behemoth, Ouroboroid): it runs along the row from whoever does it, and each has its new numbers as it is reached.
 *  Which and when for both games of Magic; each draws it in its own way (the critic, 2026-12-24: from 2/2 to 11/11 in one picture, eight at a time). */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePlay } from '../kit';
import { still } from '../kit/motion';
import { atRest } from '../kit/Over';
import type { Step } from '../types';
import { has, type Card, type MagicBoard } from './shape';

/** What may end the match comes as what may: by what it costs and how large it is, whoever it is (the critic, 2026-12-24: the Craterhoof came in like a cub). */
export const great = (card: Card | undefined): boolean => has(card, 'Creature') && !card!.token && Math.max(card!.value ?? 0, card!.base?.[0] ?? 0) >= 6;

const stand = (board: MagicBoard): string[] => [...board.you.creatures, ...board.foe.creatures];
const size = ({ power = 0, toughness = 0 }: Card): number => power + toughness;

/** Whoever stood there and is larger now, where that is more than one, and by how much the most of them. */
export function risen({ kind }: Pick<Step, 'kind'>, before: MagicBoard, now: MagicBoard): { ids: string[]; much: number } {
  if (before === now || !/^(resolve|part|choose|land|alone)$/.test(kind)) return { ids: [], much: 0 };
  const stood = new Set(stand(before)), more = (id: string) => size(now.cards[id] ?? {} as Card) - size(before.cards[id] ?? {} as Card), ids = stand(now).filter((id) => stood.has(id) && more(id) > 0);
  return ids.length > 1 ? { ids, much: Math.max(...ids.map(more)) / 2 } : { ids: [], much: 0 };
}

/** One that makes them so much larger has its moment; what comes every turn is quicker, and still one after the other: four counters in 0.17 s were one noise (two filmers, 2026-12-29). */
const GREAT = 4, LEAVES = [80, 170], EVERY = [110, 110], ROW = [440, 660];
/** When each of `n` is reached, in ms after it leaves whoever does it. */
export const reachedAt = (n: number, much: number): number[] => {
  const k = much >= GREAT ? 1 : 0;
  return Array.from({ length: n }, (_, i) => LEAVES[k] + i * Math.min(EVERY[k], ROW[k] / Math.max(1, n - 1)));
};
/** How long it is until the last of them has been seen to be reached, in ms; 0 where no row rises. */
export function rising(step: Pick<Step, 'kind'>, before: MagicBoard, now: MagicBoard): number {
  const { ids, much } = risen(step, before, now);
  return ids.length ? reachedAt(ids.length, much)[ids.length - 1] + (much >= GREAT ? 260 : 220) : 0;
}

/** Whoever makes the row rise: who came with the same step, where the step is of the spell that fetched them. */
export const doer = (source: string | null, came: readonly string[], board: MagicBoard): string | null =>
  source !== null && stand(board).includes(source) ? source : [...came].sort((a, b) => size(board.cards[b]) - size(board.cards[a]))[0] ?? source;

export interface Rise {
  key: number;
  /** Whoever does it, where that one stands. */
  by: string | null;
  /** In the order they are reached, with the ms until then. */
  row: readonly { id: string; late: number }[];
  much: number;
  /** The board on which nobody was larger yet. */
  was: MagicBoard;
}
const Rising = createContext<Rise | null>(null);

/** `lands`: how long one that comes is on its way until it stands, in ms: what it does as it comes begins there. */
export function Rises({ lands, children }: { lands: (card: Card | undefined) => number; children: ReactNode }) {
  const { board, el, lands: follows, table: { step, lookingBack } } = usePlay<MagicBoard>(), last = useRef<{ board: MagicBoard; rise: Rise | null; stands: number }>({ board, rise: null, stands: 0 });
  if (last.current.board !== board) { // the page is not drawn anew yet: they still stand where they stood
    const { board: was, rise: before, stands } = last.current, runs = step && follows !== null && !lookingBack, stood = new Set(stand(was)), now = performance.now();
    const came = runs ? stand(board).filter((id) => !stood.has(id)) : [], until = runs ? Math.max(stands, ...came.map((id) => now + (still() ? 0 : lands(board.cards[id])))) : 0;
    const { ids, much } = runs ? risen(step, was, board) : { ids: [], much: 0 }, by = ids.length ? doer(step!.source, came, board) : null;
    const xOf = (id: string) => { const it = el(`thing:${id}`), r = it && atRest(it, () => it.getBoundingClientRect()); return r?.width ? r.left + r.width / 2 : null; }, from = by === null ? 0 : xOf(by) ?? (came.includes(by) ? 1e5 /* it stands last, and is not drawn yet */ : 0), far = (id: string) => Math.abs((xOf(id) ?? 0) - from);
    const order = ids.map((id) => [id, far(id)] as const).sort((a, b) => a[1] - b[1]), at = reachedAt(ids.length, much), waits = still() ? null : Math.max(0, until - now);
    last.current = { board, stands: until, rise: order.length ? { key: (before?.key ?? 0) + 1, by, much, was, row: order.map(([id], i) => ({ id, late: waits === null ? 0 : waits + at[i] })) } : before && { ...before, row: [] } };
  }
  return <Rising.Provider value={last.current.rise}>{children}</Rising.Provider>;
}

/** The row that rises now; `key` is another one with each. */
export const useRise = (): Rise | null => useContext(Rising);

/** How long until this one is reached, in ms, and its card as it was until then; null for one that is as the board says. */
export function useRises(id: string): { late: number; was: Card } | null {
  const rise = useContext(Rising), late = rise?.row.find((one) => one.id === id)?.late ?? 0, key = late ? rise!.key : 0, [reached, reach] = useState(0);
  useEffect(() => {
    if (!key) return;
    const timer = setTimeout(() => reach(key), late);
    return () => clearTimeout(timer);
  }, [key, late]);
  return key && reached !== key ? { late, was: rise!.was.cards[id] } : null;
}

/** Up the scale of D, a step for each that is reached, in half tones. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
export const climbs = (i: number, n: number): number => SCALE[Math.min(SCALE.length - 1, n > SCALE.length ? Math.round((i / (n - 1)) * (SCALE.length - 1)) : i)];
