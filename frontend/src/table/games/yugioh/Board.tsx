/** The court at noon: their side in green stone, yours in pale stone, water between. The sun stands behind whoever's turn it is. */
import { Component, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { BoardProps } from '../../module';
import { Controls, Hand, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { Blow, Sky } from './Blow';
import { Chain, Question, Tray, useAnswers } from './Asked';
import { Dealt } from './Dealt';
import { Face } from './Face';
import { Field, useFight } from './Field';
import { Fight } from './Fight';
import { Guessed } from './Guessed';
import { fetchPaintings } from './paintings';
import { courtOf, type Court } from './layout';
import { Ruin } from './Ruin';
import { Shards } from './Shards';
import { Felt, Life, Piles, Theirs } from './Sides';
import { Place3 } from './Slab';
import { Turns, Water } from './Turns';
import noon from './court.webp';
import low from './court-phone.webp';
import grain from './stone.webp';
import type { Table as Shown } from '../../useTable';
import type { DuelBoard } from './types';

const FLOORS = { court: noon, 'court-phone': low };

function Scene({ board, court }: { board: DuelBoard; court: Court }) {
  const { table, hold, sent, looking, zone, landed } = usePlay<DuelBoard>(), answers = useAnswers(), fight = useFight();
  const asked = answers.length > 0;
  // While an answer does its work it stands in the middle, turned up, with the light behind it.
  const turned = !!board.chain.length && table.beats.some((b) => (b as { what?: string }).what === 'answer') ? board.chain[board.chain.length - 1].by : undefined;
  const carries = !!hold?.source && board.you.monsters.includes(hold.source);
  const lands = !!hold?.source && ['you.monsters', 'you.backs'].some((path) => zone(path).some((c) => c.ghost && c.id === hold.source));
  const picks = (!!hold && !sent) || board.asks?.asked === 'you', over = table.over, sun = board.active === 'you' ? 'noon' : 'dusk';
  return (
    <div
      className="yg-court" data-own-blow="" data-own-light="" data-sun={sun} data-asked={asked ? '' : undefined} data-carry={carries ? '' : undefined} data-picks={picks ? '' : undefined} data-lands={lands ? '' : undefined} data-reads={asked && looking && !looking.pinned && answers.includes(looking.id) ? '' : undefined} data-fight={fight ? '' : undefined}
      data-turned={turned} data-over={over ? '' : undefined} data-chain={board.chain.length ? '' : undefined}
    >
      <img className="yg-floor" decoding="sync" src={FLOORS[court.floor.name]} alt="" draggable={false} style={{ left: court.floor.left, top: court.floor.top, width: court.floor.width, height: court.floor.height }} />
      <Water />
      <div className="yg-dusk" />
      <svg className="yg-defs" aria-hidden><defs><pattern id="yg-grain" width="180" height="180" patternUnits="userSpaceOnUse"><image href={grain} width="180" height="180" /></pattern></defs></svg>
      <div className="yg-grit" data-of="dust" aria-hidden />
      <Turns />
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
      <Sinks asked={asked} />
      <Slides board={board} landed={landed} />
      <Tray />
      <Felt />
      <div className="yg-grit" data-of="chips" aria-hidden />
      <Shards />
      <Thrown />
      <Dealt />
    </div>
  );
}

/** When you are asked, your hand sinks out of the way of the question: a picture of it does, for the hand itself is gone by then. */
class Sinks extends Component<{ asked: boolean }> {
  getSnapshotBeforeUpdate(before: { asked: boolean }) {
    const hand = !before.asked && this.props.asked && !still() ? document.querySelector<HTMLElement>('.yg-hand') : null;
    return hand && typeof hand.animate === 'function' ? hand.cloneNode(true) as HTMLElement : null;
  }

  componentDidUpdate(_props: unknown, _state: unknown, hand: HTMLElement | null) {
    const court = hand && document.querySelector('.yg-court');
    if (!hand || !court) return;
    for (const e of hand.querySelectorAll('[data-thing], [data-hand]')) for (const name of ['data-thing', 'data-hand', 'data-can']) e.removeAttribute(name);
    hand.style.pointerEvents = 'none';
    hand.setAttribute('aria-hidden', 'true');
    court.append(hand);
    const goes = hand.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 70%', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.5, 0, .9, .5)' });
    goes.onfinish = goes.oncancel = () => hand.remove();
  }

  render() {
    return null;
  }
}

/** A card they lay face-down goes out of their hand to its place: the last one that is held there. The frame moves it, from `landed`. */
class Slides extends Component<{ board: DuelBoard; landed: { current: { id: string; rect: DOMRect } | null } }> {
  getSnapshotBeforeUpdate({ board: was }: { board: DuelBoard }) {
    const { board, landed } = this.props;
    if (was === board) return null;
    const lie = (b: DuelBoard) => [...b.foe.backs, ...b.foe.monsters].filter((id): id is string => id !== null), before = lie(was);
    const id = lie(board).find((c) => board.cards[c]?.hidden && !before.includes(c) && !was.cards[c]?.up), hand = document.querySelectorAll('.yg-theirs-card');
    if (id && hand.length) landed.current = { id, rect: hand[hand.length - 1].getBoundingClientRect() };
    return null;
  }

  componentDidUpdate() { /* what it saw is for the frame */ }

  render() {
    return null;
  }
}

type Box = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

/** How far and how much larger a card starts that goes from one box to another, by what moves it already; nothing for a box that is not seen. */
export function thrown(at: Box | null, to: Box, own = { x: 0, y: 0 }): { x: number; y: number; k: number } | null {
  if (!at?.width || !to.width) return null;
  const k = at.width / to.width, way = (now: number, then: number, was: number) => was - now + then * (1 - k);
  return { x: way(to.left + to.width / 2, own.x, at.left + at.width / 2), y: way(to.top + to.height / 2, own.y, at.top + at.height / 2), k };
}

/** A card you play goes from where you let it go to where it lies while it works; one that lay on the court has not left its hollow. */
function Thrown() {
  const { board, table, sent, hold, landed, el } = usePlay<DuelBoard>(), from = useRef<DOMRect | null>(null);
  const id = table.coming?.by !== 'you' ? undefined : table.shows?.id ?? board.chain.filter((l) => l.by === 'you').pop()?.card;
  useLayoutEffect(() => {
    if (!sent) return;
    const held = document.querySelector('.t-held:not([hidden]) .t-held-card')?.getBoundingClientRect();
    from.current = held?.width ? held : hold?.source ? el(`ghost:${hold.source}`)?.querySelector('.yg-top')?.getBoundingClientRect() ?? null : null; // over its place it is drawn there, and not at the pointer
    const lies = hold?.source && board.you.backs.includes(hold.source) ? el(`thing:${hold.source}`) : null;
    if (lies) landed.current = { id: hold!.source!, rect: lies.getBoundingClientRect() };
  }, [sent]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const card = id && [...document.querySelectorAll<HTMLElement>('.t-announce-card, .yg-link')].find((e) => (e.dataset.card ?? e.dataset.look) === id), at = from.current;
    if (!card) return;
    from.current = null;
    if (!at || still() || typeof card.animate !== 'function') return;
    card.style.animation = 'none';
    const own = new DOMMatrix(getComputedStyle(card).transform), way = thrown(at, (card.querySelector('.yg-face') ?? card).getBoundingClientRect(), { x: own.m41, y: own.m42 });
    if (!way) return void (card.style.animation = '');
    const time = { duration: 240, easing: 'cubic-bezier(.3, .1, .2, 1)' };
    card.animate([{ translate: `${way.x}px ${way.y}px` }, { translate: '0 0' }], { ...time, composite: 'add' });
    card.animate([{ scale: String(way.k) }, { scale: '1' }], time);
  }, [id]);
  return null;
}

function HandCard({ id }: { id: string }) {
  const { card, table } = usePlay<DuelBoard>();
  const able = !table.yours || table.moves.some((m) => m.source === id && m.why_not === null && (m.kind !== 'set' || card(id)?.kind === 'trap'));
  return <span className="yg-held" data-able={able ? '' : undefined}><Face id={id} card={card(id)} size="hand" /></span>;
}

/** Whether what the frame would hold up is no news: a card you put down yourself, which lies where you let it go, and the back of a
 *  card of theirs, which goes straight to its place (`Slides`). */
export function isDull({ shows, coming, page }: Pick<Shown<DuelBoard>, 'shows' | 'coming' | 'page'>): boolean {
  if (!shows || !coming) return false;
  if (coming.by === 'you' && !page?.watch && ['set', 'summon'].includes(coming.kind)) return true;
  return !!(coming.board.cards[shows.id] as { hidden?: true } | undefined)?.hidden;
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
    for (const [name, value] of [['--s', `${court.s}px`], ['--t-card-w', `${court.card[0]}px`], ['--yg-card-h', `${court.card[1]}px`], ['--yg-water', `${Math.round((own.current?.getBoundingClientRect().top ?? 0) + court.project(0, 0, 0)[1])}px`], ['--yg-guess', `"Right: it is destroyed. Wrong: you lose ${cost}."`]]) table?.style.setProperty(name, value);
  }, [court, cost]);
  useEffect(() => fetchPaintings(board, court.phone), [board, court.phone]);
  const dull = isDull(table);
  return (
    <Place3.Provider value={court}>
      <div ref={own} className="yg" data-phone={court.phone ? '' : undefined} data-dull={dull ? '' : undefined} style={{ '--s': `${court.s}px`, '--yg-line': `${court.controls.top}px` } as CSSProperties}><Scene board={board} court={court} /></div>
    </Place3.Provider>
  );
}
