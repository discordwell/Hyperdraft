import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { BoardProps } from '../../module';
import { MoveButton, usePlay } from '../../kit';
import { Corridor, HallLight } from './Corridor';
import { Face } from './Face';
import { House, HouseLight } from './House';
import { Filters, Sign } from './marks';
import { Near } from './Near';
import { site, type Site } from './plan';
import { Reveal, Spread, usePaintings } from './Reveal';
import { Says } from './Says';
import { placeNumber, type Run, type Scp } from './types';
import type { Shown } from './words';

function useSite(): [React.RefObject<HTMLDivElement>, Site] {
  const own = useRef<HTMLDivElement>(null);
  const [s, setSite] = useState(() => site(window.innerWidth || 1728, (window.innerHeight || 934) - 40));
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    const measure = () => el.clientWidth && setSite((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : site(el.clientWidth, el.clientHeight)));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [own, s];
}

/** Keeps the last of something on the screen for a moment after it is over, for it to leave. */
function useLeaving<T>(now: T | null, ms: number): { shown: T | null; gone: boolean } {
  const [last, setLast] = useState<T | null>(now);
  useEffect(() => {
    if (now !== null) {
      setLast(now);
      return;
    }
    const timer = setTimeout(() => setLast(null), ms);
    return () => clearTimeout(timer);
  }, [now, ms]);
  return { shown: now ?? last, gone: now === null };
}

/** What a card asks of you, when the cards to choose from are on the board. */
function Asks() {
  const { board, table } = usePlay<Scp>(), q = board.question;
  if (q?.who === 'you' && table.yours) {
    const card = board.cards[q.card], answers = q.kind === 'press' ? table.moves : []; // both stand here, side by side; the cell shows too
    return (
      <div className="scp-asks">
        <span data-look={q.card}><Face id={q.card} card={card} size="tiny" /></span>
        <div>
          <p><b>{card?.name}</b>{answers.length ? 'What do they get?' : card?.text}</p>
          {answers.length > 0 && <div className="scp-answers">{answers.map((m) => <MoveButton key={m.id} move={m} twice className="scp-tape"><Sign is={m.placement ? 'eye' : 'coin'} />{m.label}</MoveButton>)}</div>}
        </div>
      </div>
    );
  }
  if (table.moves.some((m) => m.kind === 'drop')) return <div className="scp-asks"><p><b>You may keep {board.you.hand_limit} cards</b>Carry {board.you.hand_size - board.you.hand_limit === 1 ? 'one' : board.you.hand_size - board.you.hand_limit} out of your hand to throw away.</p></div>;
  return null;
}

export function Table({ board, table }: BoardProps<Scp>) {
  const [own, s] = useSite();
  const [flame, setFlame] = useState<{ x: number; y: number } | null>(null);
  const beat = table.beat, reveal = beat?.kind === 'reveal' ? (beat as Shown) : null;
  const scene = useLeaving<Run>(board.run, 320), veil = useLeaving(reveal, 260);
  const run = scene.shown;
  usePaintings(table.steps);
  useLayoutEffect(() => {
    const top = own.current?.closest<HTMLElement>('.t-table');
    for (const [name, value] of [['--u', `${s.u}px`], ['--t-card-w', `${(s.phone ? 84 : 154) * s.u}px`]]) top?.style.setProperty(name, value);
  }, [own, s]);
  const dive = useMemo<CSSProperties | undefined>(() => {
    if (!run) return undefined;
    const p = placeNumber(run.place), r = s.phone ? s.house.halls[p] : s.house.shafts[p];
    return { transformOrigin: `${s.x + ((r[0] + r[2]) / 2) * s.u}px ${s.y + ((r[1] + r[3]) / 2) * s.u}px` };
  }, [run, s]);
  const onFlame = useCallback((at: { x: number; y: number } | null) => setFlame(at), []);
  const inside = scene.shown !== null && !scene.gone;
  return (
    <div ref={own} className="scp" data-phone={s.phone ? '' : undefined} data-side={board.you.side} data-inside={inside ? '' : undefined} data-carrying={flame ? '' : undefined} data-asked={board.question?.who === 'you' ? '' : undefined}>
      <Filters />
      <div className="scp-dive" style={dive}>
        <HouseLight s={s} flame={flame} on={!inside} />
        <div className="scp-house" style={{ left: s.x, top: s.y }}>
          <House s={s} />
          <Near s={s} onFlame={onFlame} away={inside} />
        </div>
      </div>
      <HallLight run={run} s={s} on={inside} />
      {run && <Corridor run={run} s={s} gone={scene.gone} />}
      {(beat?.kind === 'burn' || beat?.kind === 'show') && <Spread cards={(beat.cards as string[]) ?? []} burning={beat.kind === 'burn'} />}
      {veil.shown && <Reveal key={`${veil.shown.shows} ${veil.shown.outcome}`} shown={veil.shown} gone={veil.gone} />}
      <Asks />
      <Says board={board} />
    </div>
  );
}
