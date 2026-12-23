/** A land that had got up to fight and is a blossom again, struck down or only laid down at the end of the turn: its body is there until then and comes
 *  off the cloth where it stood, like everybody's (`Blow` unravels it), and its thread runs over to its tree and opens there. */
import { useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { copyOf, still } from '../../kit/motion';
import type { Card, MagicBoard } from '../../magic';
import type { Bits } from '../../magic/bits';
import { LAND } from './cloth/dye';
import { opens } from './comings';
import { manaOf } from './cut';
import { sewn } from './flights';
import { coloursOf } from './threads';

const SIDES = ['you', 'foe'] as const;
/** What keeps a blossom shut away until its thread is there. */
const waits = new WeakMap<Element, Animation>();
/** ms after it begins to come undone: when the first end leaves it, and how long each is on its way. */
const LEAVES = 110, RUNS = 330;

/** Lands that fought before and lie among the lands now. */
export const laidDown = (before: MagicBoard, now: MagicBoard): string[] => {
  const lands = new Set(SIDES.flatMap((who) => now[who].lands)), fight = new Set(SIDES.flatMap((who) => now[who].creatures));
  return SIDES.flatMap((who) => before[who].creatures).filter((id) => lands.has(id) && !fight.has(id));
};

/** Lays the body of such a land where the frame lays all that is gone, and keeps its blossom shut away until `runsHome`. To be called before `Blow` looks for the dead. */
export function useReturns(): void {
  const { board, el, table: { lookingBack } } = usePlay<MagicBoard>();
  const was = useRef<{ board: MagicBoard; bodies: Map<string, { body: HTMLElement; rect: DOMRect; lies: boolean }> }>({ board, bodies: new Map() });
  if (was.current.board !== board) { // the page is not drawn anew yet: it still stands there
    const down = still() || lookingBack ? [] : laidDown(was.current.board, board), lies = was.current.board.turn !== board.turn;
    was.current = { board, bodies: new Map(down.flatMap((id) => { const body = el(`thing:${id}`), rect = body?.getBoundingClientRect(); return body?.matches('.ty-fig') && rect?.width ? [[id, { body, rect, lies }] as const] : []; })) };
  }
  useLayoutEffect(() => {
    const { bodies } = was.current, over = document.querySelector('.t-moving');
    was.current = { board, bodies: new Map() };
    for (const [id, { body, rect, lies }] of over ? bodies : []) {
      const rest = copyOf(body), blossom = el(`thing:${id}`);
      if (!blossom?.matches('.ty-land')) continue;
      rest.dataset.gone = 'dies';
      rest.dataset.land = id;
      if (lies) rest.dataset.lies = ''; // nobody struck it: it is only heard softly
      Object.assign(rest.style, { position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, margin: '0', transform: 'none', zIndex: '1' });
      over!.append(rest);
      setTimeout(() => rest.remove(), 1600);
      blossom.dataset.ownWay = ''; // the frame slides nothing over there
      setTimeout(() => delete blossom.dataset.ownWay, 60);
      waits.set(blossom, blossom.animate([{ opacity: 0 }, { opacity: 0 }], 2000));
    }
    // One board, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);
}

/** `after`: ms until its body begins to come undone. */
export function runsHome(rest: HTMLElement, blossom: HTMLElement | null, after: number, bits: Bits | null, table: HTMLElement, land: Card | undefined): void {
  if (!blossom) return;
  const home = table.getBoundingClientRect(), from = rest.getBoundingClientRect(), to = blossom.getBoundingClientRect(), x = from.left + from.width / 2 - home.left, y = from.top + from.height * 0.62 - home.top, there = after + LEAVES + RUNS;
  const dx = to.left + to.width / 2 - home.left - x, dy = to.top + to.height / 2 - home.top - y, dye = LAND[manaOf(land)[0] ?? 'C'].petals, colours = [dye[0], coloursOf(rest.querySelector<HTMLCanvasElement>('.ty-on'))[0], dye[1]]; // it is a flower again already, and seen on a dark ground
  bits?.add(colours.map((colour, i) => ({ ...sewn(x + (i - 1) * 12, y - i * 16, { dx: dx - (i - 1) * 12, dy: dy + i * 16, high: Math.min(120, Math.hypot(dx, dy) * 0.16) }, RUNS, colour, i === 1 ? 4 : 6), after: after + LEAVES + i * 70 })));
  const wait = waits.get(blossom);
  wait?.effect?.updateTiming({ duration: Number(wait.currentTime ?? 0) + there });
  opens(blossom, there, bits, table, land);
}
