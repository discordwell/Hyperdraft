/** The end of a match in the room (last-count.ts): the light, and the heads of the two houses on the sill, each behind the plate with its points. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import type { BoardProps } from '../../module';
import { ahead } from '../../audio';
import { still } from '../../kit/motion';
import { useClears } from './again';
import { Cat, Num } from './Drawn';
import { COMES_MS, HELD_MS, countOf, countedBy, isCounted, type Act } from './last-count';
import type { Layout } from './layout';
import { acrossScene, backToShelves, comesToCount, countsScene, endScene, toldScene } from './scene';
import type { CatsBoard, Who } from './types';

const SIDES = ['foe', 'you'] as const;
export const winnerOf = (won: boolean | null): Who | null => (won === null ? null : won ? 'you' : 'foe');

/** How far the end has got. A match that was over when it was opened stands at its end, and so it does at once for who wants nothing to move. `wakes`: so many waves of the house that won have sat up. */
export function useEnd(at: Layout, board: CatsBoard, { over }: BoardProps<CatsBoard>['table'], fx: RefObject<HTMLElement>, wakes: (wave: number) => void): Act {
  const isOver = over !== null, [act, goOn] = useState<Act | null>(isOver ? 'falls' : null), was = useRef(isOver), counted = isCounted(board);
  useLayoutEffect(() => {
    const ends = isOver && !was.current;
    was.current = isOver;
    if (!isOver) {
      wakes(0);
      goOn(null);
    }
    if (!ends) return;
    const room = fx.current?.closest('.cats') ?? null, winner = winnerOf(over.won), count = countOf(board.you.score, board.foe.score);
    for (const voice of counted ? ['pad', 'count', 'sum', 'stands', 'dark'] : ['pad', 'dark']) ahead(voice); // heard also by a person who came back for the last trick only
    const timers: ReturnType<typeof setTimeout>[] = [], after = (ms: number, run: () => void) => timers.push(setTimeout(run, ms));
    let callOff = () => {};
    const falls = () => {
      goOn('falls');
      if (winner) callOff = endScene(room, winner, at, wakes);
      else if (counted) callOff = acrossScene(room, at, wakes);
    };
    const told = () => {
      goOn('told');
      toldScene(room, winner, at, counted);
      after(HELD_MS, falls);
    };
    // One after the other, each from when the one before it came: on a slow machine the last tick would be heard after the end.
    if (still()) after(420, falls);
    else if (counted) after(COMES_MS, () => {
      goOn('counts');
      countsScene(count, board, at);
      after(count.ms, told);
    });
    else told();
    return () => {
      timers.forEach(clearTimeout);
      callOff();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver]);
  return act ?? (still() ? 'falls' : counted ? 'comes' : 'told');
}

/** How large the plate of who has more becomes while it is counted; who has less stops growing where it stops. */
const GROWS = 0.34;

export function Tally({ at, board, act, won }: { at: Layout; board: CatsBoard; act: Act; won: boolean | null }) {
  const count = countOf(board.you.score, board.foe.score), [n, tell] = useState(count.top), [turned, turn] = useState(act !== 'comes'), own = useRef<HTMLDivElement>(null), clears = useClears(), [empty, empties] = useState(false), done = act === 'told' || act === 'falls';
  useLayoutEffect(() => { // the next match is on its way
    if (!clears || !own.current) return;
    const back = backToShelves(own.current, at), over = setTimeout(() => empties(true), 330);
    return () => {
      clearTimeout(over);
      empties(false);
      back();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clears]);
  useLayoutEffect(() => {
    if (act !== 'comes' || !own.current) return;
    comesToCount(own.current, at);
    const over = setTimeout(() => turn(true), COMES_MS * 0.42); // in the air the plate is turned over: nothing is counted yet
    return () => clearTimeout(over);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (act !== 'counts') return;
    const began = performance.now();
    let frame = 0;
    const goes = () => {
      tell(countedBy(count, performance.now() - began));
      frame = requestAnimationFrame(goes);
    };
    goes();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [act]);
  const winner = winnerOf(won), { plate } = at.tally, big = at.tally.u * at.s;
  return (
    <div ref={own} className="cats-tally" data-act={act}>
      {SIDES.map((who) => {
        const { score, head } = board[who], shows = empty ? 0 : done || !turned ? score : act === 'comes' ? count.from : Math.max(count.from, Math.min(score, n)), lost = !clears && winner !== null && winner !== who;
        const grown = clears || !turned || count.top === count.from ? 1 : 1 + (GROWS * (shows - count.from)) / (count.top - count.from);
        return (
          <span key={who} className="cats-tally-one" data-who={who} data-does={!done || !winner || clears ? undefined : lost ? 'lost' : 'won'} style={{ left: at.tally[who].x, top: at.tally[who].y }}>
            <span className="cats-tally-boss">
              <i data-look={`${who}_head`} data-small="no" style={{ left: -50 * big, top: -116 * big, width: 100 * big, height: 116 * big }} />
              <span className="cats-act"><Cat k={head.key} pose={lost && act === 'falls' ? 'loaf' : 'sit'} mood={lost && done ? 'back' : 'up'} u={big} live={act === 'falls'} first /></span>
            </span>
            <span className="cats-tally-plate" style={{ '--h': `${plate}px`, '--grown': grown.toFixed(3) } as CSSProperties}>
              <span className="cats-tally-grows"><span className="cats-plate" data-look={`${who}_points`}><Num size="calc(var(--h) * .72)">{shows}</Num></span></span>
            </span>
          </span>
        );
      })}
    </div>
  );
}
