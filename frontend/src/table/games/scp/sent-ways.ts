/** What the other side does while you look on: the guards' things come out of the office's window, along the upper corridor or the floor,
 *  and the thieves' up out of the water. Which way it goes and when it is there hang on what both sides know: a hidden card goes as any other does. */
import { played } from '../../beats';
import type { Beat, Step } from '../../types';
import { known, placeNumber, placesOf, type Scp } from './types';
import { beat as told, onCurtain } from './words';

export type Sent = { what: 'card' | 'heat'; place: number } | { what: 'door'; place: number; i: number } | { what: 'draw' | 'coin'; n: number };

/** What has a picture of its own (the corridor, the great curtain) does not come out of the window. */
const ELSEWHERE = /^(lock|run|close|leave|end_turn|undo)$/;
export type From = 'office' | 'water' | 'cell';
const homeOf = (board: Scp): From => (board.foe.side === 'guards' ? 'office' : 'water');
/** Where a step of theirs comes from, if it is seen in the house. What a turn of theirs begins with is told with the end of yours. */
export const outOf = ({ by, kind, board }: Pick<Step<Scp>, 'by' | 'kind' | 'board'>): From | null =>
  (board.run === null && (by === 'foe' ? !ELSEWHERE.test(kind) : by === 'you' && kind === 'end_turn') ? homeOf(board) : null);

/** How long it is on its way, in what a step or a beat has: the same for all of it. */
export const wayMs = (has: number): number => Math.min(380, has * 0.72);
export const lands = (of: Beat | Step<Scp>, has: number): number | null => ('board' in of ? (outOf(of as Step<Scp>) ? wayMs(has) : null) : of.sent ? wayMs(has) : null);

/** So much longer lasts the beat of a great curtain with something after it: it has gone before that is seen, and they are on their way down; for the
 *  guards they are home, and the desk with their money and their hand stands there again. */
const GOES = { thieves: 0.5, guards: 0.9 } as const;
const BRINGS = /^(heat|money|draw)$/;
/** The cells once a curtain was opened: what hung there and is gone, is gone with it. */
export const emptied = (place: string, was: Scp, is: Scp): Scp['cells'] => {
  const own = placeNumber(place) - 1;
  return was.cells.map((cell, i) => (i === own && cell.card !== is.cells[i].card ? is.cells[i] : cell));
};
/** What was won is kept from then on, and known to both: its picture has flown there. */
const kept = (is: Scp): Record<string, unknown> => Object.fromEntries((['you', 'foe'] as const).flatMap((who) => [
  [`${who}.score`, is[who].score], [`${who}.won`, is[who].won], ...(is[who].won ?? []).map((id) => [`cards.${id}`, is.cards[id]]),
]));
type Raw = Record<string, unknown> & { what: string; place?: string };
/** Heat on the other cells after a curtain: the cell it comes `out` of, and which of them is told `now`, the `nth` of them: the nearest first. */
function outOfCell(all: Raw[], at: number): { out: number; now: Raw; nth: number } | null {
  const last = all.slice(0, at).map((b) => /^(open|lock)$/.test(b.what)).lastIndexOf(true);
  if (all[at]?.what !== 'heat' || last < 0) return null;
  const next = all.findIndex((b, i) => i > last && /^(open|lock)$/.test(b.what)), out = placeNumber(all[last].place!), far = (b: Raw) => Math.abs(placeNumber(b.place!) - out);
  const heats = all.slice(last, next < 0 ? undefined : next).filter((b) => b.what === 'heat'), nth = heats.indexOf(all[at]);
  return { out, now: [...heats].sort((a, b) => far(a) - far(b))[nth], nth };
}
/** What a card of theirs brings them goes the same way: such a beat is marked. Once a curtain has been opened the break-in is over: whoever it was
 *  comes down again, and what either side has from it is seen in the house. The heat a monster leaves behind runs out of its empty cell. */
export const beat = (raw: Record<string, unknown>, board: Scp, step: Step<Scp>): Beat | null => {
  const all = step.beats as unknown as Raw[], at = all.indexOf(raw as Raw), heats = outOfCell(all, at), own = told(heats?.now ?? raw, board, step);
  if (own?.kind === 'reveal' && step.board.run === null && all.slice(at + 1).some((b) => BRINGS.test(b.what) && !onCurtain(b, all, step.board))) {
    const lasts = own.lasts! + GOES[raw.what === 'open' ? board.you.side : 'thieves']; // behind the shutters there was nobody
    return { ...own, lasts, holds: own.lasts! / lasts };
  }
  if (!own || !BRINGS.test(own.kind)) return own;
  const open = step.board.run === null ? all.slice(0, at).filter((b) => /^(open|lock)$/.test(b.what)).pop() : undefined, home = open !== undefined, from = step.by === 'foe' && homeOf(board) === 'water' && (home || board.run === null) ? 'water' : outOf(step);
  if (heats && own.kind === 'heat') Object.assign(own, { out: heats.out, nth: heats.nth, cell: board.cells[placeNumber(heats.now.place!) - 1].card, lasts: 0.65 });
  const sent = own.kind === 'heat' ? from === 'office' || !!heats : from !== null && own.by === 'foe' && (own.kind === 'draw' || Number(raw.n) > 0);
  return { ...own, ...(home && { set: { ...kept(step.board), cells: emptied(String(open.place), board, step.board), ...own.set, run: null } }), ...(sent && { sent }) };
};

const FREE = /^(lay|door|heat|gain|draw)$/;
/** One after the other, without a pause: the last one is there, and the next sets out. */
export const goesOn = (step: Step<Scp>, last: Step<Scp>): boolean | undefined => ([step, last].every((s) => FREE.test(s.kind) && s.by === 'foe' && s.source === null && outOf(s) !== null) || undefined);
/** The card held up has gone under, or whoever it is has come up out of the water: so many parts of the pace, by what is read on it. */
const UNDER = 0.3, UP = 0.55;
/** Until then, in parts of the pace. */
export const leaves = (step: Step<Scp>, before: Scp): number => {
  const from = outOf(step), brings = from && sentOf(before, step.board).length && !played(step, before, beat).length ? (step.kind === 'end_turn' ? 0.33 : 0.385) : 0;
  return from === 'water' && step.source !== null && step.kind === 'play' ? Math.max(brings, step.board.foe.table.includes(step.source) ? UP : UNDER) : brings;
};

/** What of theirs has set out on the way from one board to the next. */
export function sentOf(was: Scp, is: Scp): Sent[] {
  const before = placesOf(was), sent: Sent[] = [];
  placesOf(is).forEach((cell, place) => {
    const old = before[place], laid = cell.card !== null && cell.card !== old.card && !known(is.cards[cell.card]);
    if (laid) sent.push({ what: 'card', place });
    else if (place > 0 && cell.card !== null && cell.heat > old.heat) sent.push({ what: 'heat', place });
    if (cell.doors.length > old.doors.length && !known(is.cards[cell.doors[0]])) sent.push({ what: 'door', place, i: 0 }); // it is set before those that stand there: looked for behind them, it was one they knew, and only the first door of a cell was ever seen to come (2026-12-29)
  });
  const cards = is.foe.hand_size - was.foe.hand_size, money = is.foe.money - was.foe.money;
  if (cards > 0 && is.foe.library < was.foe.library) sent.push({ what: 'draw', n: cards });
  if (money > 0) sent.push({ what: 'coin', n: money });
  return sent;
}

/** The house while that is on its way: what it goes to is still as it was. */
export function until(was: Scp, is: Scp, sent: readonly Sent[]): Scp {
  const waits = (place: number) => sent.some((s) => 'place' in s && s.place === place);
  return {
    ...is,
    office: waits(0) ? { ...is.office, doors: was.office.doors } : is.office,
    cells: is.cells.map((cell, i) => (waits(i + 1) ? was.cells[i] : cell)),
    foe: sent.some((s) => s.what === 'draw') ? { ...is.foe, hand: was.foe.hand, hand_size: was.foe.hand_size } : is.foe,
  };
}

/** A point of a way: where, how large, how far turned. */
export type Point = [x: number, y: number, size: number, turn: number];
/** `n` points along the round line through `points`, as far apart as something is that sets out slowly, flies, and comes to rest. */
export function along(points: readonly Point[], n = 14): Point[] {
  const far = points.slice(1).map(([x, y], i) => Math.max(1, Math.hypot(x - points[i][0], y - points[i][1]))), all = far.reduce((a, b) => a + b, 0);
  return Array.from({ length: n + 1 }, (_, k): Point => {
    const t = k / n, eased = t ** 1.5 / (t ** 1.5 + (1 - t) ** 1.5);
    let left = eased * all, i = 0;
    while (i < far.length - 1 && left > far[i]) left -= far[i++];
    const f = Math.min(1, left / far[i]), f2 = f * f, f3 = f2 * f;
    const leans = (j: number, q: number) => (j === 0 || j === far.length ? (points[Math.min(j + 1, far.length)][q] - points[Math.max(j - 1, 0)][q]) / far[Math.min(j, far.length - 1)] : (points[j + 1][q] - points[j - 1][q]) / (far[j - 1] + far[j]));
    return [0, 1, 2, 3].map((q) => (
      (2 * f3 - 3 * f2 + 1) * points[i][q] + (f3 - 2 * f2 + f) * far[i] * leans(i, q) + (3 * f2 - 2 * f3) * points[i + 1][q] + (f3 - f2) * far[i] * leans(i + 1, q)
    )) as Point;
  });
}
