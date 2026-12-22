/** The machine hall. Two shops face each other over a yellow line; the crane is in your hands on your turn. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Place, usePlay, type Preview } from '../../kit';
import type { BoardProps } from '../../module';
import type { Who } from '../../types';
import { benchOf, hallOf } from './art';
import { Bench } from './Bench';
import { Clock, Crane, Plate } from './Crane';
import { Chalk, Core, MachineAt, Programs, RobotAt, TheirStore, YardAt, coreAt } from './Floor';
import { foresee } from './foresee';
import { hallFor, placesOf, yardOf, type Hall } from './layout';
import { Smash } from './Smash';
import { shopOf, type Clankers } from './types';

function useHall(): [(el: HTMLElement | null) => void, Hall] {
  const [el, setEl] = useState<HTMLElement | null>(null);
  // The window's own size until it is measured, so that everything a move is about stands there from the first moment.
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight - (window.innerWidth <= 700 ? 44 : 40) }));
  useLayoutEffect(() => {
    if (!el) return;
    const measure = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [el]);
  return [setEl, useMemo(() => hallFor(size.w || 1280, size.h || 720), [size])];
}

/** When a whole crowd is sent, the ones after the first follow on its heels. */
function useCrowd({ coming, step, next }: BoardProps<Clankers>['table']) {
  const on = useRef(next);
  on.current = next;
  const follows = coming?.kind === 'send' && step?.kind === 'send' && coming.by === step.by ? coming.n : null;
  useEffect(() => {
    if (follows === null) return;
    const timer = setTimeout(() => on.current(), 170);
    return () => clearTimeout(timer);
  }, [follows]);
}

/** What the crane's sign says: what a card asks, or what is asked of you at the start. */
function asks(board: Clankers, yours: boolean): string | null {
  if (board.question) return board.question.side === 'you' ? board.question.words : null;
  if (board.phase === 'mulligan' && yours) return 'Put back what you do not want: you draw as many';
  if (board.phase === 'blocks' && board.to_move === 'you' && yours) return 'Put a robot in the way?';
  return null;
}

export function Board({ board, table }: BoardProps<Clankers>) {
  const play = usePlay<Clankers>();
  const [ref, hall] = useHall();
  useCrowd(table);
  const { zone, hold, by, preview, bind } = play;
  const happening = !!table.beat || (!!table.coming && table.beats.length > 0);
  const seen = useMemo(() => foresee(board, preview as Preview | null, happening), [board, preview, happening]);

  const you = zone('you.robots'), foe = zone('foe.robots');
  const key = [...you.map((c) => c.id), '|', ...foe.map((c) => c.id)].join();
  const places = useMemo(
    () => placesOf(hall, withGhosts(board, preview as Preview | null), (who) => (who === 'you' ? you : foe).map((c) => c.id)),
    // `key` says who stands there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hall, board, key],
  );
  const cores = useMemo(() => ({ you: coreAt(hall, 'you'), foe: coreAt(hall, 'foe') }), [hall]);
  const fight = !!board.attack;
  const lying = useMemo(() => yardOf(hall, board.yard.length, fight), [hall, board.yard.length, fight]);
  const { s } = hall;
  const shops: Record<Who, ReturnType<typeof shopOf>> = { you: shopOf(board.cards[board.you.core]?.name), foe: shopOf(board.cards[board.foe.core]?.name) };
  const mine = hold?.source ? board.you.robots.includes(hold.source) : false;
  const lifts = hold?.source ? board.you.hand.includes(hold.source) || board.yard.includes(hold.source) : !!table.coming && /^(weld|yard)$/.test(table.coming.kind);
  // One of your own robots, picked up and let go on your half, stays there: it goes only over the line (the place "over").
  const stays = mine && by === 'drag' && !(hold?.source && board.attack?.lanes.some((l) => l.attacker === hold.source));
  const sent = mine && by === 'drag' && !stays; // and one that is sent already comes back only on your own half
  const goes = mine && !seen.attack?.lanes.some((l) => l.attacker === hold!.source) && table.moves.some((m) => m.kind === 'send' && m.source === hold!.source && !m.why_not) ? hold!.source : null;
  const eyes = table.over ? (table.over.won ? '^' : 'x') : board.active === 'you' ? 'o' : 'O';
  const words = asks(board, table.yours);
  const half = (who: Who) => (
    <>
      <div className="clk-half" data-side={who} data-rests={board.phase !== 'mulligan' && board.active !== who ? '' : undefined}
        style={{ height: (hall.bench + (hall.phone ? 24 : 40)) * s, backgroundImage: `url(${hallOf(hall.phone, shops[who], who)})` }} />
      <div className="clk-side" ref={bind(`zone:${who}.robots`)}>
        <Programs who={who} board={board} hall={hall} />
        {board[who].machines.map((id, i) => <MachineAt key={id} id={id} i={i} who={who} board={board} hall={hall} />)}
        <Core who={who} board={board} hall={hall} next={seen.shop[who]} open={seen.if[who]} at={cores[who]} />
      </div>
      {(who === 'you' ? you : foe).map(({ id, ghost }) => {
        const spot = places.get(id);
        return spot ? <RobotAt key={`${id}${ghost ? ' ghost' : ''}`} id={id} ghost={ghost} who={who} board={board} spot={spot} hall={hall} seen={seen} /> : null;
      })}
    </>
  );
  return (
    <div ref={ref} className="clk" data-phone={hall.phone ? '' : undefined} data-phase={board.phase} data-active={board.active} data-lift={lifts ? '' : undefined}
      data-beat={happening ? '' : undefined} data-fight={board.attack ? '' : undefined} style={{ '--s': s, '--bench': `${hall.bench * s}px` } as CSSProperties}>
      <Place name="floor" className="clk-floor" data-hand={stays ? '' : undefined} style={{ height: (hall.bench + (hall.phone ? 24 : 40)) * s }}>
        <Place name="over" exact className="clk-over" data-hand={sent ? '' : undefined}>{half('foe')}</Place>
        {half('you')}
        <Chalk hall={hall} goes={goes} places={places} seen={seen} cores={cores} />
        {board.yard.map((id, i) => <YardAt key={id} id={id} board={board} at={lying[i]} hall={hall} taken={hold?.source === id} />)}
      </Place>
      <div className="clk-bench-top" style={{ top: (hall.bench - 8) * s, backgroundImage: `url(${benchOf(hall.phone)})` }} />
      <TheirStore board={board} hall={hall} />
      <Clock board={board} hall={hall} />
      <Smash board={board} hall={hall} places={places} cores={cores} />
      <Plate hall={hall} words={words} eyes={eyes} shop={shops[board.active]} />
      <Crane board={board} hall={hall} places={places} aside={!!words} />
      <Bench board={board} hall={hall} />
    </div>
  );
}

/** The board with the cards of a preview that stand on it as ghosts, for their sizes. */
function withGhosts(board: Clankers, preview: Preview | null): Clankers {
  return preview ? { ...board, cards: { ...preview.board.cards, ...board.cards } as Clankers['cards'] } : board;
}
