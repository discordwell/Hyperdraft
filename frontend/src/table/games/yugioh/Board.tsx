/** The court at noon: their side in green stone, yours in pale stone, water between. The sun stands behind whoever's turn it is. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { BoardProps } from '../../module';
import { Controls, Hand, usePlay } from '../../kit';
import { Blow, Sky } from './Blow';
import { Chain, Question, Tray, useAnswers } from './Asked';
import { Face } from './Face';
import { Field, useFight } from './Field';
import { Fight } from './Fight';
import { courtOf, type Court } from './layout';
import { Ruin } from './Ruin';
import { Shards } from './Shards';
import { Life, Piles, Theirs } from './Sides';
import { MOMENTS, Sign } from './signs';
import { Place3 } from './Slab';
import noon from './court.webp';
import low from './court-phone.webp';
import grain from './stone.webp';
import type { DuelBoard } from './types';

const FLOORS = { court: noon, 'court-phone': low };

/** Tells what a guess came to, on the card it was made at. */
function Guessed() {
  const { table, el } = usePlay<DuelBoard>(), beat = table.beat as { what?: string; card?: string; said?: string; right?: boolean } | null;
  const own = useRef<HTMLDivElement>(null), on = beat?.what === 'guess' ? beat : null;
  useLayoutEffect(() => {
    const box = own.current, at = on && el(`thing:${on.card}`)?.getBoundingClientRect(), base = box?.offsetParent?.getBoundingClientRect();
    if (box && at && base) Object.assign(box.style, { left: `${at.left + at.width / 2 - base.left}px`, top: `${at.top + at.height / 2 - base.top}px` });
  }, [on, el]);
  return on && <div ref={own} className="yg-guessed" data-right={on.right ? '' : undefined}><Sign name={on.said === 'neither' ? 'asks' : MOMENTS[on.said ?? '']?.sign ?? 'asks'} /><Sign name={on.right ? 'yes' : 'no'} /></div>;
}

function Scene({ board, court }: { board: DuelBoard; court: Court }) {
  const { table, hold, looking, zone } = usePlay<DuelBoard>(), answers = useAnswers(), fight = useFight();
  const asked = answers.length > 0;
  // While an answer does its work it stands in the middle, turned up, with the light behind it.
  const turned = !!board.chain.length && table.beats.some((b) => (b as { what?: string }).what === 'answer') ? board.chain[board.chain.length - 1].by : undefined;
  const carries = !!hold?.source && board.you.monsters.includes(hold.source);
  const lands = !!hold?.source && ['you.monsters', 'you.backs'].some((path) => zone(path).some((c) => c.ghost && c.id === hold.source));
  const picks = !!hold || board.asks?.asked === 'you', over = table.over, sun = board.active === 'you' ? 'noon' : 'dusk';
  return (
    <div
      className="yg-court" data-sun={sun} data-asked={asked ? '' : undefined} data-carry={carries ? '' : undefined} data-picks={picks ? '' : undefined} data-lands={lands ? '' : undefined} data-reads={asked && looking && !looking.pinned && answers.includes(looking.id) ? '' : undefined} data-fight={fight ? '' : undefined}
      data-turned={turned} data-over={over ? '' : undefined} data-chain={board.chain.length ? '' : undefined}
    >
      <img className="yg-floor" src={FLOORS[court.floor.name]} alt="" draggable={false} style={{ left: court.floor.left, top: court.floor.top, width: court.floor.width, height: court.floor.height }} />
      <div className="yg-dusk" />
      <svg className="yg-defs" aria-hidden><defs><pattern id="yg-grain" width="180" height="180" patternUnits="userSpaceOnUse"><image href={grain} width="180" height="180" /></pattern></defs></svg>
      <Ruin />
      <Life side="foe" /><Life side="you" />
      <Theirs />
      <Piles side="foe" /><Piles side="you" />
      <Field risen={answers} />
      <Blow />
      <Sky />
      <Fight />
      {turned && table.shows && <div className="yg-rays" data-by={turned} />}
      <Chain />
      <Guessed />
      {asked ? <Question answers={answers} /> : (
        <>
          <div className="yg-hand" style={{ ...court.hand }}><Hand fan={court.phone ? 7 : 3}>{(c) => <HandCard id={c.id} />}</Hand></div>
          <div className="yg-corner" style={{ ...court.controls }}><Controls className="yg-controls" /></div>
        </>
      )}
      <Tray />
      <Shards />
    </div>
  );
}

function HandCard({ id }: { id: string }) {
  const { card, table } = usePlay<DuelBoard>();
  const able = !table.yours || table.moves.some((m) => m.source === id && m.why_not === null && (m.kind !== 'set' || card(id)?.kind === 'trap'));
  return <span className="yg-held" data-able={able ? '' : undefined}><Face id={id} card={card(id)} size="hand" /></span>;
}

export function Table({ board }: BoardProps<DuelBoard>) {
  const own = useRef<HTMLDivElement>(null), { table } = usePlay<DuelBoard>();
  const [size, setSize] = useState<[number, number]>([1728, 894]);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    const measure = () => box.clientWidth > 0 && setSize((was) => (was[0] === box.clientWidth && was[1] === box.clientHeight ? was : [box.clientWidth, box.clientHeight]));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  const [court, setCourt] = useState(() => courtOf(...size));
  if (court.W !== size[0] || court.H !== size[1]) setCourt(courtOf(...size));
  // On the table itself, so that what the frame draws over the board has the same measure.
  const { cost } = board.guess;
  useLayoutEffect(() => {
    const table = own.current?.closest<HTMLElement>('.t-table');
    for (const [name, value] of [['--s', `${court.s}px`], ['--t-card-w', `${court.card[0]}px`], ['--yg-card-h', `${court.card[1]}px`], ['--yg-guess', `"Right: it is destroyed. Wrong: you lose ${cost}."`]]) table?.style.setProperty(name, value);
  }, [court, cost]);
  // One more card laid face-down is no news: it is held up the first time, with the rule. What you put down yourself never is.
  const dull = !!table.shows && ((table.coming?.by === 'you' && !table.watching && ['set', 'summon'].includes(table.coming.kind)) || (!table.shows.fresh && !!(table.coming?.board.cards[table.shows.id] as { hidden?: true } | undefined)?.hidden));
  return (
    <Place3.Provider value={court}>
      <div ref={own} className="yg" data-phone={court.phone ? '' : undefined} data-dull={dull ? '' : undefined} style={{ '--s': `${court.s}px`, '--yg-line': `${court.controls.top}px` } as CSSProperties}><Scene board={board} court={court} /></div>
    </Place3.Provider>
  );
}
