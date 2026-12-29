/**
 * Several Traders in one stroke (2026-12-24): the pointer that holds one of mine is drawn along the row, and each it goes through comes along.
 * They step forward as they are touched, the number at their banner counts with each, and what is let go up the street attacks with all of
 * them. One pulled up the street alone goes alone, also past the others: only a way that runs along the row takes them.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { say } from '../../audio';
import type { Preview } from '../../here';
import { usePlay } from '../../kit';
import { changeAt, fatesOf } from '../../kit/compare';
import type { Move } from '../../types';
import type { Box } from './layout';
import { Fitted } from './signs';
import type { FinanceBoard } from './types';

/** Several of them press by press (2026-12-24: the second one pressed let go of the first): while one of mine is held that can attack the next one
 *  goes with him, and while they are lined up each more that is pressed goes too, and one of them that is pressed goes home. One with a use of its own
 *  (the Magpie) is taken up then as ever: she could go nowhere else but into the attack. */
export function together(pressed: string, held: string | null, moves: readonly Move[], { you }: FinanceBoard): readonly Move[] {
  const does = (id: string, kind: 'send' | 'back') => moves.find((m) => m.source === id && m.kind === kind && m.why_not === null);
  if (pressed === held || (held !== null && !you.floor.includes(held))) return [];
  const home = does(pressed, 'back'), goes = does(pressed, 'send'), first = held === null ? undefined : does(held, 'send');
  if (home || !goes) return home ? [home] : [];
  if (!first && moves.some((m) => m.source === pressed && m.kind === 'use' && m.why_not === null)) return [];
  return first ? [first, goes] : moves.some((m) => m.kind === 'back' && m.why_not === null) ? [goes] : [];
}

/** Everybody who can attack steps forward at one press; whoever is to stay is called back by a press on him, and nothing is fought before "Attack" (2026-12-29: each was sent by himself). */
export function AllAttack() {
  const { table, hold, sent, make } = usePlay<FinanceBoard>(), { moves } = table, all = table.yours && !hold && !sent ? moves.filter((m) => m.kind === 'send' && m.why_not === null) : [];
  if (all.length < 2) return null;
  const lined = moves.some((m) => m.kind === 'back');
  return (
    <button type="button" className="fi-all" data-say={`${lined ? 'The other' : 'All'} ${all.length} that can attack step forward. A press on one calls it back.`} onClick={() => all.forEach((m) => make(m))}>
      <span aria-hidden><Fitted name="pin" /><Fitted name="pin" /><Fitted name="pin" /></span>All attack
    </button>
  );
}

type Point = { x: number; y: number };
/** So much of its width has to be gone through along the row, and along is so many times as far across as up: for the first one more strictly
 *  than for those after it, where the hand is on its way already. The way is looked at in pieces of so many px, or a hand that trembles would go
 *  in all directions. */
const FIRST = { part: 0.25, flat: 4 }, NEXT = { part: 0.12, flat: 3 }, PIECE = 16;

/** How far the way from `a` to `b` goes along and up in a box; null where it does not come through it. */
export function through({ x, y, w, h }: Box, a: Point, b: Point): Point | null {
  let from = 0, to = 1;
  for (const [at, by, low, high] of [[a.x, b.x - a.x, x, x + w], [a.y, b.y - a.y, y, y + h]]) {
    if (!by) {
      if (at < low || at > high) return null;
      continue;
    }
    const [near, far] = [(low - at) / by, (high - at) / by].sort((p, q) => p - q);
    from = Math.max(from, near);
    to = Math.min(to, far);
  }
  return from < to ? { x: (b.x - a.x) * (to - from), y: (b.y - a.y) * (to - from) } : null;
}

/** What a stroke has come through so far of each it could take, and whom it has taken, in order. `foot`: in whose row it began; `up`: from this height
 *  on the one that is held attacks, and nobody in his row is taken any more; `edge`: where the other half begins. */
export class Taking {
  readonly along: string[] = [];
  private readonly went = new Map<string, number>();
  constructor(private last: Point, private readonly held: Box, private readonly up: number, private readonly edge: number) {}
  /** The pointer goes on to `to`. */
  on(to: Point, boxes: Iterable<readonly [string, Box]>): void {
    const from = this.last, x = Math.abs(to.x - from.x), y = Math.abs(to.y - from.y);
    if (Math.hypot(x, y) < PIECE) return;
    this.last = to;
    for (const [id, box] of boxes) {
      if (this.along.includes(id)) continue;
      const foot = box.y + box.h, beside = Math.abs(foot - this.held.y - this.held.h) < this.held.h / 2, top = Math.max(box.y, beside ? this.up : this.edge);
      const part = foot > top ? through({ ...box, y: top, h: foot - top }, from, to) : null;
      const is = this.along.length ? NEXT : FIRST;
      if (!part || x < y * is.flat) continue;
      const went = (this.went.get(id) ?? 0) + Math.abs(part.x);
      this.went.set(id, went);
      if (went >= box.w * is.part) this.along.push(id);
    }
  }
}

export interface Taken {
  /** Who comes along with the one that is held. */
  along: readonly string[];
  /** What all of them do together, worked out by the rules. */
  seen: Preview | null;
}
/** What the one who is held does, and then those who come along; `gone`: they were let go, and go one after another. */
interface Several { moves: readonly Move[]; gone: boolean }
/** Several moves as the server is asked what they come to together. */
const lineOf = (moves: readonly Move[]): string => moves.map((m) => m.id).join('\n');
const NOBODY: Taken = { along: [], seen: null }, STREET = 'place:street';

/** `up`, `edge`: the heights of `Taking` on the page, px, while a Trader is held that can attack; else undefined. */
export function useStroke(up: number | undefined, edge: number): Taken {
  const { hold, by, aim, sent, queued, table, board, el, make, pressedAt } = usePlay<FinanceBoard>(), { look } = table;
  const held = up !== undefined && by === 'drag' ? hold?.source ?? null : null;
  const [several, take] = useState<Several | null>(null);
  const [ahead, see] = useState<{ line: string; board: FinanceBoard; sure: boolean } | null>(null);
  const live = useRef({ up, edge, moves: table.moves });
  useLayoutEffect(() => { live.current = { up, edge, moves: table.moves }; });

  useEffect(() => {
    const own = held && el(`thing:${held}`), { up, edge, moves } = live.current;
    if (!held || !own || up === undefined) return;
    const sends = new Map(moves.flatMap((m) => (m.kind === 'send' && m.why_not === null ? [[m.source!, m] as const] : [])));
    const box = (it: HTMLElement): Box => { const { left: x, top: y, width: w, height: h } = it.getBoundingClientRect(); return { x, y, w, h }; };
    const boxes = [...sends.keys()].flatMap((id) => { const it = id !== held && el(`thing:${id}`); return it ? [[id, box(it)] as const] : []; });
    if (!boxes.length) return;
    const taking = new Taking(pressedAt.current, box(own), up, edge);
    const move = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      const had = taking.along.length, way = e.getCoalescedEvents?.() ?? []; // a slow page is told of several at once, and a corner between them is lost
      for (const { clientX: x, clientY: y } of [...way, e]) taking.on({ x, y }, boxes);
      if (taking.along.length === had) return;
      say('slip');
      take({ moves: [held, ...taking.along].map((id) => sends.get(id)!), gone: false });
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [held, el, pressedAt]);

  // Let go up the street, they follow him one after another; let go anywhere else, nobody goes.
  const holds = !!several && by === 'drag' && hold?.source === several.moves[0].source, goes = holds && !several.gone && sent && aim === STREET;
  useLayoutEffect(() => {
    if (!goes) return;
    take({ ...several, gone: true });
    several.moves.slice(1).forEach(make);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goes]);
  const over = !!several && !goes && (several.gone ? !sent && !queued && table.yours : !holds);
  useLayoutEffect(() => { if (over) take(null); }, [over]);

  const line = several && !several.gone ? lineOf(several.moves) : null;
  useEffect(() => {
    if (line === null) return;
    let on = true;
    void look(line).then((then) => { if (on && then.ok) see({ line, board: then.board as FinanceBoard, sure: then.sure }); });
    return () => { on = false; };
  }, [line, look]);

  return useMemo(() => {
    if (!several || over || (holds && aim !== null && aim !== STREET)) return NOBODY; // over the pump it is he alone who borrows
    const [move, ...others] = several.moves, along = others.map((m) => m.source!), then = ahead?.line === lineOf(several.moves) ? ahead : null;
    if (!then) return { along, seen: null };
    const fates = fatesOf(board, then.board);
    return { along, seen: { move, board: then.board, sure: then.sure, change: (path) => changeAt(board, then.board, path), fate: (id) => fates.get(id) ?? null } };
  }, [several, over, holds, aim, ahead, board]);
}
