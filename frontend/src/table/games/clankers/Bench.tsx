/** Under your hands: what you can build with, the gauge of your compute, and the crane's own control box. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Controls, Hand, MoveButton, usePlay } from '../../kit';
import { toReader } from '../../kit/sides';
import { isUnsure } from '../../types';
import { cutOf, hangOf } from './art';
import { Photo } from './Floor';
import type { Hall } from './layout';
import SAID from './said.json';
import { Cutout, Duo, useStands } from './Machine';
import { useRollsUp } from './Shift';
import { Crate, Digits, Price, Sign, says } from './signs';
import { isPart, type Card, type Clankers } from './types';

const KIND: Record<string, string> = { chassis: 'Chassis', weapon: 'Weapon', armour: 'Armour', gadget: 'Gadget', program: 'Program', machine: 'Machine' };
const LEAN = [-3, 2.4, -1.8, 1.4, -2.6, 2];

/** A card of the first hand has a sheet of paper to itself: its picture, its name, its words and its numbers. The words were decided by the coordinator, 29 December 2026: "It is the one quiet
 * moment in which one reads one's cards, nothing moves, and nobody can choose what to give back without knowing what it does". `box`: the sheet inside its edges; the picture has what the words leave. */
function Job({ card, box, i, letter }: { card: Card; box: { w: number; h: number }; i: number; /** The height of its small letters, in px. */ letter: number }) {
  // What all drones do is one long sentence: beside what only this one does it ran out of the sheet on a phone (2026-12-29). There "drone" says it, and whoever holds the card reads the rest.
  const all = toReader(card) || KIND[card.kind], shared = card.drone ? all.indexOf('Drone:') : -1, text = shared > 0 ? all.slice(0, shared).trim() : all, takes = card.takes_mounts ?? 1;
  const mounts = card.mounts ? `${card.mounts} mount${card.mounts > 1 ? 's' : ''}` : takes > 1 ? `takes ${takes} mounts` : shared > 0 ? 'drone' : null, lines = Math.ceil((text.length * letter * (box.w < 9 * letter ? 0.6 : 0.54)) / box.w + 0.15);
  const high = Math.max(box.w * 0.3, Math.min(box.w * 1.05, box.h - letter * (2.9 + (mounts ? 1.05 : 0) + lines * 1.14 + 3.4)));
  const cut = cutOf(card), k = cut ? Math.min((box.w * 0.92) / cut.w, high / cut.h) : 0;
  return (
    <span className="clk-job" style={{ fontSize: letter }}>
      <span className="clk-job-pic" style={{ height: high }}>{cut ? <span className="clk-lies" style={{ width: cut.w * k, height: cut.h * k }}><Cutout card={card} shade turn={0} className="clk-under" /><Cutout card={card} turn={isPart(card) ? LEAN[i % 6] : 0} /></span> : <Photo card={card} small />}</span>
      <b>{card.name}</b>
      {mounts && <small>{mounts}</small>}
      <span className="clk-job-says">{text}</span>
      {card.body !== undefined && <span className="clk-job-sums"><Duo card={card} /></span>}
      <Price n={card.cost ?? card.printed_cost} />
    </span>
  );
}

export function Item({ id, card, i, box, named = true, called }: { id: string; card: Card | undefined; i: number; box: { w: number; h: number }; /** The letters of a name come out large enough to be read. */ named?: boolean; /** Before the first turn: the sheet it lies on, with its words. */ called?: { w: number; h: number; letter: number } }) {
  const { table, preview, board } = usePlay<Clankers>(), stands = useStands(id);
  if (!card) return null;
  if (called) return <Job card={card} box={called} i={i} letter={called.letter} />;
  const cut = cutOf(card), can = !table.yours || stands !== 'no';
  const cost = card.cost ?? card.printed_cost;
  const poor = !can && cost > board.you.compute; // red; grey is what does not go now for another reason
  const most = isPart(card) ? [0.96 * Math.min(1, hangOf(card).size ?? 1), 0.86] : [0.98, 0.94];
  const k = cut ? Math.min((box.w * most[0]) / cut.w, (box.h * most[1]) / cut.h) : 0;
  const shape: CSSProperties = cut ? { width: cut.w * k, height: cut.h * k } : {};
  return (
    <span className="clk-item" data-off={can ? undefined : ''}>
      {cut ? (
        <span className="clk-lies" style={shape}>
          <Cutout card={card} shade turn={isPart(card) ? LEAN[i % 6] : 0} className="clk-under" />
          <Cutout card={card} turn={isPart(card) ? LEAN[i % 6] : 0} />
        </span>
      ) : <span className="clk-lies clk-print-box" style={{ transform: `rotate(${LEAN[i % 6]}deg)` }}><Photo card={card} does small={!named} /></span>}
      <Price n={cost} then={preview && preview.move.kind !== 'end' ? preview.board.cards[id]?.cost : undefined} off={!can && !poor} poor={poor} />
      {cut && <span className="clk-duo"><Duo card={card} /></span>}
    </span>
  );
}

/** Your compute: what is left of this turn's, and how much the next turn brings. */
function Gauge({ board, hall }: { board: Clankers; hall: Hall }) {
  const { preview, table } = usePlay<Clankers>();
  const { you } = board, { s, phone } = hall, mine = table.coming?.by === 'you' && table.beats.length ? table.coming : null;
  const now = mine && mine.board.active === 'you' ? Math.min(you.compute, mine.board.you.compute) : you.compute, // what your own card costs is paid as you let it go, not when all it does has been seen
     then = preview?.change('you.compute')?.to, next = typeof then === 'number' ? then : now;
  const yours = board.active === 'you' && board.phase !== 'mulligan', coming = isUnsure(you.compute_next_turn) ? '?' : you.compute_next_turn;
  const rolls = useRollsUp(now, yours, table.lookingBack), has = rolls ?? now;
  const arc = (i: number) => {
    const a0 = ((130 + i * 28) * Math.PI) / 180, a1 = ((130 + i * 28 + 23) * Math.PI) / 180, p = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;
    return `M${p(a0, 0.8)}A.8 .8 0 0 1 ${p(a1, 0.8)}L${p(a1, 0.62)}A.62 .62 0 0 0 ${p(a0, 0.62)}Z`;
  };
  const changes = then !== undefined && next !== now;
  return (
    <div className="clk-gauge" style={{ fontSize: (phone ? 27 : 54) * s }} {...says(`${now} compute left, ${coming} next turn`, SAID.compute.you)}>
      <svg viewBox="-1.15 -1.15 2.3 2.3" data-over={rolls === null ? undefined : ''}>
        <circle r="1.1" fill="url(#clk-brass)" stroke="#3e2a0a" strokeWidth=".04" /><circle r=".92" fill={yours ? 'url(#clk-glass)' : 'url(#clk-glass-off)'} />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={arc(i)} fill={yours && i < Math.min(has, next) ? '#2c7453' : yours && i < has ? '#fffaf0' : '#cfc6ac'} stroke={yours && i >= next && i < now ? '#cf3f1f' : 'none'} strokeWidth=".05" />)}
        <Digits n={yours ? rolls ?? next : 0} high={0.86} ink={yours ? '#20292c' : '#8b8778'} />
      </svg>
      {changes && <Sign kind="dial" n={now} className="clk-gauge-was" />}
    </div>
  );
}

/** Cards come out of the crate so far apart (`drawsApart`), in ms. */
export const APART = 430;
/** Why more than one card comes: six places over the crate, and each that comes fills one. In six rounds somebody asked, and a number over the crate said how many and not why (2026-12-29). */
function Fills({ hand, left }: { hand: number; left: number }) {
  const was = useRef(left), [shown, setShown] = useState<{ from: number; to: number; nth: number } | null>(null);
  useLayoutEffect(() => {
    const n = was.current - left;
    was.current = left;
    if (n > 1 && n <= hand && n < 7) setShown((last) => ({ from: hand - n, to: hand, nth: (last?.nth ?? 0) + 1 }));
    else if (n) setShown(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), (shown.to - shown.from) * APART + 2600);
    return () => clearTimeout(timer);
  }, [shown]);
  return shown && (
    <span key={shown.nth} className="clk-fills" aria-hidden>
      {Array.from({ length: Math.max(SAID.numbers.hand, shown.to) }, (_, i) => <i key={i} data-has={i < shown.from ? '' : undefined} data-comes={i >= shown.from && i < shown.to ? '' : undefined} style={{ animationDelay: `${(i - shown.from) * APART + 400}ms` }} />)}
    </span>
  );
}

export function Bench({ board, hall }: { board: Clankers; hall: Hall }) {
  const { table, bind } = usePlay<Clankers>();
  const { s, phone } = hall, all = table.moves.find((m) => m.kind === 'send_all'), alone = table.moves.filter((m) => m.kind === 'send' && m.why_not === null && board.you.robots.includes(m.source!)), one = board.phase === 'building' && alone.length === 1 ? alone[0] : undefined;
  const n = Math.max(1, board.you.hand.length);
  const lays = board.phase === 'mulligan'; // before the first turn they lie large on the floor, where one chooses among them
  const sheet = phone ? { w: 118, h: 250 } : { w: Math.min(345, (hall.w - 36) / (1 + 0.93 * (Math.max(4, n) - 1))), h: hall.bench - 34 };
  const card = lays ? sheet.w : phone ? Math.min(132, 366 / Math.max(2.8, n * 0.7)) : Math.min(212, (1290 * hall.k) / Math.max(5, n));
  // With ten and more in it, who holds parts and no robot gets one card a turn: each keeps its numbers beside the next one's.
  const free = n > 1 ? Math.min(card * 0.93, (378 - card) / (n - 1)) : card;
  return (
    <div className="clk-bench" data-hand="" data-lays={lays ? '' : undefined} data-spread={lays ? '' : undefined} style={{ top: hall.bench * s, '--hand': `${hall.hand * s}px`, '--t-card-w': `${card * s}px`, '--sheet': `${sheet.h * s}px`, ...(phone && { '--tag': `${Math.min(11, free / 4.8) * s}px` }) } as CSSProperties}>
      <Hand fan={0} above={lays} className="clk-hand">{(c) => <Item id={c.id} card={board.cards[c.id]} i={board.you.hand.indexOf(c.id) + 6} box={{ w: card * s, h: (phone ? hall.hand - 34 : 158) * s }} named={(phone ? 9 : 13) * s >= 8} called={lays ? { w: (sheet.w * (phone ? 0.97 : 0.89) - (phone ? 10 : 22)) * s, h: (sheet.h - (phone ? 16 : 34)) * s, letter: Math.max(12.5, (phone ? 12.5 : 23) * s) } : undefined} />}</Hand>
      {!lays && <Gauge board={board} hall={hall} />}
      <span ref={bind('zone:you.library')} className="clk-left" style={{ fontSize: Math.max(10, (phone ? 11 : 16) * s) }} {...says(`Your deck: ${board.you.library}`, SAID.deck.you)}><Crate n={board.you.library} few />{!lays && <Fills hand={board.you.hand.length} left={board.you.library} />}</span>
      <Controls className="clk-box-of-buttons">{all ? <MoveButton move={all} className="clk-all">Attack with all</MoveButton> : one ? <MoveButton move={one} className="clk-all">Attack with it</MoveButton> : board.active === 'you' && board.phase === 'building' ? <i className="clk-all" aria-hidden /> : null}</Controls>
    </div>
  );
}
